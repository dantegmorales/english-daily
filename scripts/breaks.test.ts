import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { ActiveSession, AppState, Card, SessionRecord, Settings } from '../src/lib/storage';
import type { BreakDraft, ItemResult } from '../src/lib/breakDraft';
import type { BreakItem, BreakLength } from '../src/lib/breaks';

// speech.ts loads the neural voice worker as text. Node needs a hook for that file.
registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

// The sessionStorage of one tab, with a switch that makes every call fail.
const tab = new Map<string, string>();
let storageFails = false;
const mayFail = () => {
  if (storageFails) throw new DOMException('Test storage error', 'QuotaExceededError');
};
Object.defineProperty(globalThis, 'sessionStorage', {
  value: {
    getItem: (key: string) => (mayFail(), tab.get(key) ?? null),
    setItem: (key: string, value: string) => (mayFail(), tab.set(key, value)),
    removeItem: (key: string) => (mayFail(), tab.delete(key)),
  },
});

// An AudioContext without sound: it counts the tones that chime() starts.
let tones = 0;
class SilentAudioContext {
  state = 'running';
  currentTime = 0;
  destination = {};
  createOscillator() {
    tones++;
    return { type: '', frequency: { value: 0 }, connect: (node: unknown) => node, start() {}, stop() {} };
  }
  createGain() {
    return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (node: unknown) => node };
  }
}
Object.defineProperty(globalThis, 'AudioContext', { value: SilentAudioContext });

const { BREAK_SPECS, ORDER_PASS, buildBreak, finishedContentSessions, itemFromKey, itemKey, logBreak, spreadKinds } = await import('../src/lib/breaks');
const { BREAK_DRAFT_KEY, BREAK_DRAFT_MAX_AGE, clearBreakDraft, loadBreakDraft, readDraft, saveBreakDraft, writeDraft } = await import('../src/lib/breakDraft');
const { chime, enterQuietZone } = await import('../src/lib/speech');
const { getState, setState, today } = await import('../src/lib/storage');
const { partStart } = await import('../src/lib/plan');
const { seededShuffle } = await import('../src/lib/text');
const { PLAN, SESSIONS, isSaturday } = await import('../src/content');

const now = Date.now();
const stamp = new Date(now).toISOString();
const LENGTHS: BreakLength[] = [3, 5, 10];

/* ---------- A learner with six finished lessons and fourteen due cards ---------- */
const lessons = PLAN.filter((n) => n > 1 && !isSaturday(n)).slice(0, 6);
const record = (n: number, wrong: string[] = []): SessionRecord => ({ n, startedAt: stamp, part1FinishedAt: stamp, seconds: 0, score: {}, wrong });
const card = (id: string, due = '2000-01-01'): Card => ({ id, kind: 'vocab', front: `Meaning of ${id}`, back: id, session: lessons[0], box: 1, due, reps: 1, lapses: 0, created: '2000-01-01' });
const cardIds = Array.from({ length: 14 }, (_, i) => `card-${i}`);
const learner = (extra: Partial<AppState> = {}): AppState => ({
  records: Object.fromEntries(lessons.map((n) => [n, record(n)])),
  cards: Object.fromEntries(cardIds.map((id) => [id, card(id)])),
  breaks: [],
  ...extra,
} as AppState);

/* ---------- The order of the mixed items ---------- */
type Kinded = { kind: string };
const sameKindPairs = (items: Kinded[]) => items.filter((it, i) => i > 0 && items[i - 1].kind === it.kind).length;
/** A kind with more than half of the items (rounded up) must have neighbors: each other item can only separate two of them. */
const fewestPairs = (items: Kinded[]) => {
  const counts = new Map<string, number>();
  for (const it of items) counts.set(it.kind, (counts.get(it.kind) ?? 0) + 1);
  return Math.max(0, 2 * Math.max(0, ...counts.values()) - items.length - 1);
};

/** 0 to 12 items of 1 to 4 kinds, in a seeded order. The first kind is more common, so some mixes have a big majority. */
function mix(seed: number) {
  let x = (seed * 2654435761) >>> 0;
  const rand = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 2 ** 32;
  };
  const size = Math.floor(rand() * 13);
  const kinds = ['mc', 'err', 'gap', 'order'].slice(0, 1 + Math.floor(rand() * 4));
  const items = Array.from({ length: size }, (_, id) => ({ id, kind: kinds[Math.floor(rand() ** 2 * kinds.length)] }));
  return seededShuffle(items, `mix-${seed}`);
}

test('the order helper keeps the same items and has no equal neighbors when an order without them exists', () => {
  let free = 0;
  let forced = 0;
  for (let seed = 1; seed <= 3000; seed++) {
    const input = mix(seed);
    const before = [...input];
    const output = spreadKinds(input);
    assert.deepEqual(input, before, `mix ${seed}: the input is not changed`);
    assert.deepEqual([...output].sort((a, b) => a.id - b.id), [...input].sort((a, b) => a.id - b.id), `mix ${seed}: same items`);
    assert.ok(output.every((it) => input.includes(it)), `mix ${seed}: the items themselves, not copies`);
    assert.deepEqual(spreadKinds(input), output, `mix ${seed}: same input, same output`);

    const kinds = input.map((it) => it.kind);
    const most = Math.max(0, ...[...new Set(kinds)].map((kind) => kinds.filter((k) => k === kind).length));
    if (most <= Math.ceil(input.length / 2)) {
      free++;
      assert.equal(sameKindPairs(output), 0, `mix ${seed}: ${output.map((it) => it.kind).join(' ')}`);
    } else {
      forced++;
      assert.equal(sameKindPairs(output), fewestPairs(input), `mix ${seed}: ${output.map((it) => it.kind).join(' ')}`);
    }
  }
  // Both situations were really tested.
  assert.ok(free > 500 && forced > 500, `${free} mixes without a majority, ${forced} with one`);
});

test('the order helper follows its rule: most items left first, then the item that comes first', () => {
  const item = (name: string) => ({ name, kind: name.replace(/\d/, '') });
  const order = (...names: string[]) => spreadKinds(names.map(item)).map((it) => it.name);

  assert.deepEqual(order(), []);
  assert.deepEqual(order('gap1'), ['gap1']);
  // The kind with the most items goes first. Items of one kind keep their order.
  assert.deepEqual(order('mc1', 'err1', 'gap1', 'err2'), ['err1', 'mc1', 'gap1', 'err2']);
  assert.deepEqual(order('mc1', 'gap1', 'gap2', 'err1', 'gap3'), ['gap1', 'mc1', 'gap2', 'err1', 'gap3']);
  // Same number left (mc and err): the one whose next item comes first in the input.
  assert.deepEqual(order('gap1', 'gap2', 'err1', 'mc1'), ['gap1', 'err1', 'gap2', 'mc1']);
  assert.deepEqual(order('gap1', 'gap2', 'mc1', 'err1'), ['gap1', 'mc1', 'gap2', 'err1']);
  // Two kinds with the same number of items take turns.
  assert.deepEqual(order('err1', 'err2', 'err3', 'gap1', 'gap2', 'gap3'), ['err1', 'gap1', 'err2', 'gap2', 'err3', 'gap3']);
  // More than half are gaps: the other items separate as many as they can, and the rest stay together at the end.
  assert.deepEqual(order('gap1', 'gap2', 'gap3', 'gap4', 'mc1'), ['gap1', 'mc1', 'gap2', 'gap3', 'gap4']);
  assert.deepEqual(order('err1', 'err2', 'err3'), ['err1', 'err2', 'err3']);
});

test('a break puts its mixed items in that order, with the sentence and the words at the end', () => {
  const lesson = SESSIONS[lessons[0]];
  // With missed items first, one kind can fill a short break.
  const states = [learner(), learner({ records: { ...learner().records, [lesson.n]: record(lesson.n, lesson.gaps.map((g) => g.id)) } })];
  let forced = 0;
  for (const st of states) {
    for (const minutes of LENGTHS) {
      const spec = BREAK_SPECS[minutes];
      for (let seed = 1; seed <= 150; seed++) {
        const plan = buildBreak(st, minutes, String(seed));
        assert.deepEqual(buildBreak(st, minutes, String(seed)), plan, 'same seed, same break');
        assert.equal(plan.cardIds.length, spec.cards);

        const kinds = plan.items.map((it) => it.kind);
        const mixed = plan.items.slice(0, spec.mixed);
        assert.ok(mixed.every((it) => it.kind === 'mc' || it.kind === 'err' || it.kind === 'gap'), kinds.join(' '));
        assert.equal(sameKindPairs(mixed), fewestPairs(mixed), `${minutes} min, seed ${seed}: ${kinds.join(' ')}`);
        if (fewestPairs(mixed) > 0) forced++;
        assert.deepEqual(kinds.slice(spec.mixed), [...(spec.order ? ['order'] : []), ...Array.from({ length: spec.say }, () => 'say')]);
      }
    }
  }
  assert.ok(forced > 0, 'some breaks had to put two items of the same kind together');
});

/* ---------- The log ---------- */
test('a break that two tabs end is logged once, with the best end', () => {
  const log = (id: string, total: number, completed: boolean) => ({ id, date: new Date(now).toISOString(), minutes: 3, seconds: 60, correct: total, total, completed });
  const other = log('break-1', 5, true);
  const stopped = log('break-2', 2, false);
  const complete = log('break-2', 9, true);
  assert.deepEqual(logBreak([other], stopped), [other, stopped], 'another break is added');
  assert.deepEqual(logBreak([other, stopped], complete), [other, complete], 'the complete end replaces the stopped one');
  assert.deepEqual(logBreak([other, complete], stopped), [other, complete], 'a copy that stops later does not take the streak away');
  assert.deepEqual(logBreak([other, complete], log('break-2', 9, true)), [other, complete], 'a copy that ends later is not a second break');
  assert.deepEqual(logBreak([log('break-2', 4, false)], stopped), [log('break-2', 4, false)], 'the end with more answers stays');
});

/* ---------- The draft of a break in progress ---------- */
/** An answer as the Breaks screen records it. */
function answer(it: BreakItem, right = true): ItemResult {
  if (it.kind === 'mc') return { ok: right, data: right ? it.q.answer : (it.q.answer + 1) % it.q.options.length };
  if (it.kind === 'err') return { ok: right, data: { idx: 2, ok: right } };
  if (it.kind === 'gap') return { ok: right, data: { value: right ? it.g.answers[0] : 'something else', match: right ? 'exact' : 'wrong' } };
  if (it.kind === 'order') return { ok: right, data: { value: it.sentence, accuracy: right ? 1 : 0.5 } };
  // A sentence with the word has no score. Without a sentence, the answer is empty.
  return { ok: undefined, data: { value: right ? `We ${it.v.term} every day.` : '' } };
}

/** A 10-minute break at its last step: 4 of 12 cards reviewed, every item answered (every second one wrong). */
function longDraft(st: AppState): BreakDraft {
  const plan = buildBreak(st, 10, 'draft');
  const res: Record<number, ItemResult> = {};
  plan.items.forEach((it, i) => (res[i + 1] = answer(it, i % 2 === 0)));
  return { minutes: 10, plan, started: now - 500_000, open: true, idx: plan.items.length, res, queue: plan.cardIds.slice(4), cardScore: [3, 4], secs: 431, firstTry: 0.5 };
}

/** What writeDraft saved, as an object that a test can break. */
type Saved = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const broken = (draft: BreakDraft, st: AppState, change: (saved: Saved) => void) => {
  const saved: Saved = JSON.parse(writeDraft(draft, now));
  change(saved);
  return readDraft(JSON.stringify(saved), st, now);
};
/** The lesson that an item comes from. */
const lessonOf = (it: BreakItem, finished: number[]) => {
  if (it.kind === 'order') return it.n;
  return finished.find((n) => [...SESSIONS[n].questions, ...SESSIONS[n].errors, ...SESSIONS[n].gaps, ...SESSIONS[n].vocab].some((x) => x.id === itemKey(it)));
};
/** The step of the first item of a kind. */
const stepOf = (draft: BreakDraft, kind: BreakItem['kind']) => draft.plan.items.findIndex((it) => it.kind === kind) + (draft.plan.cardIds.length ? 1 : 0);

test('a draft comes back as it was written', () => {
  const st = learner();
  const draft = longDraft(st);
  assert.deepEqual(draft.plan.items.map((it) => it.kind).filter((kind, i, all) => all.indexOf(kind) === i).sort(), ['err', 'gap', 'mc', 'order', 'say'], 'the draft has every kind of item');
  const text = writeDraft(draft, now);
  assert.deepEqual(readDraft(text, st, now), draft);
  assert.deepEqual(readDraft(text, st, now + BREAK_DRAFT_MAX_AGE - 1), draft, 'one moment before it is too old');
  // Items are saved as keys, not with the text of the lessons.
  assert.deepEqual(JSON.parse(text).items, draft.plan.items.map(itemKey));
  assert.ok(text.length < 1500, `the draft is small: ${text.length} characters`);

  // A break that is waiting, and the first break of a new learner (three questions, no cards).
  const waiting = { ...draft, open: false, idx: 0, res: {}, queue: draft.plan.cardIds, cardScore: [0, 0] as [number, number], secs: 0, firstTry: null };
  assert.deepEqual(readDraft(writeDraft(waiting, now), st, now), waiting);
  const newLearner = learner({ records: {}, cards: {} });
  const plan = buildBreak(newLearner, 3, 'first');
  assert.deepEqual(plan.cardIds, []);
  const first: BreakDraft = { minutes: 3, plan, started: now, open: true, idx: 1, res: { 0: answer(plan.items[0]) }, queue: [], cardScore: [0, 0], secs: 20, firstTry: null };
  assert.deepEqual(readDraft(writeDraft(first, now), newLearner, now), first);
});

test('a draft that is too old, or from the future, is not used', () => {
  const st = learner();
  const draft = longDraft(st);
  const text = writeDraft(draft, now);
  assert.equal(readDraft(text, st, now + BREAK_DRAFT_MAX_AGE), null, '60 minutes');
  assert.equal(readDraft(text, st, now + 24 * BREAK_DRAFT_MAX_AGE), null, 'the next day');
  // The clock of the computer can move back a little, but not much.
  assert.deepEqual(readDraft(text, st, now - 30_000), draft);
  assert.equal(readDraft(text, st, now - 5 * 60_000), null);
  // JSON reads 1e400 as a number with no end.
  const endless = text.replace(`"savedAt":${now}`, '"savedAt":1e400');
  assert.equal(JSON.parse(endless).savedAt, Infinity);
  assert.equal(readDraft(endless, st, now), null);
  assert.equal(readDraft(text.replace(`"savedAt":${now}`, '"savedAt":-1e400'), st, now), null);
});

test('text that is not a draft is not used', () => {
  const st = learner();
  for (const text of [null, '', 'not json', '{', 'null', 'true', '42', '"draft"', '[]', '{}', '{"v":1}', '{"__proto__":{"v":1}}']) {
    assert.equal(readDraft(text, st, now), null, String(text));
  }
});

test('a draft with a wrong shape is not used', () => {
  const st = learner();
  const draft = longDraft(st);
  const keys = draft.plan.items.map(itemKey);
  // Two keys that are good, but not for this break: an open question, and the sentence of another lesson.
  const openQuestion = lessons.flatMap((n) => SESSIONS[n].questions).find((q) => q.kind !== 'mc');
  const otherSentence = lessons.map((n) => `order:${n}`).find((key) => !keys.includes(key));
  assert.ok(openQuestion && otherSentence);
  assert.equal(keys.length, 12, 'a 10-minute break is full with 12 items');
  const changes: [string, (saved: Saved) => void][] = [
    ['another format', (s) => (s.v = 2)],
    ['no save time', (s) => delete s.savedAt],
    ['a save time as text', (s) => (s.savedAt = String(s.savedAt))],
    ['open is not true or false', (s) => (s.open = 'yes')],
    ['a length that does not exist', (s) => (s.minutes = 4)],
    ['a length as text', (s) => (s.minutes = '10')],
    ['cards that are not a list', (s) => (s.cardIds = 'card-0')],
    ['a card id that is not text', (s) => (s.cardIds[0] = 7)],
    ['the same card twice', (s) => (s.cardIds[1] = s.cardIds[0])],
    ['more cards than a 10-minute break has', (s) => s.cardIds.push('card-12')],
    ['items that are not a list', (s) => (s.items = { 0: s.items[0] })],
    ['an item that is not text', (s) => (s.items[0] = { kind: 'gap' })],
    ['an item that does not exist', (s) => (s.items[0] = `s${lessons[0]}-g99`)],
    ['an open question, which is not a break item', (s) => (s.items[0] = openQuestion.id)],
    ['the same item twice', (s) => (s.items[1] = s.items[0])],
    ['more items than a 10-minute break has', (s) => s.items.push(otherSentence)],
    ['a step as text', (s) => (s.idx = '3')],
    ['a negative step', (s) => (s.idx = -1)],
    ['half a step', (s) => (s.idx = 1.5)],
    ['a step after the last one', (s) => (s.idx = s.items.length + 1)],
    ['answers that are a list', (s) => (s.answers = Object.values(s.answers))],
    ['no answers', (s) => delete s.answers],
    ['an answer for the cards step', (s) => (s.answers[0] = 1)],
    ['an answer for a step after the current one', (s) => (s.idx = 3)],
    ['a missing answer before the current step', (s) => delete s.answers[2]],
    ['an answer under a key that is not a step', (s) => (s.answers.extra = true)],
    ['a queue that is not a list', (s) => (s.queue = null)],
    ['a card in the queue that is not in the break', (s) => (s.queue[0] = 'card-13')],
    ['the same card twice in the queue', (s) => (s.queue[1] = s.queue[0])],
    ['a score that is not two numbers', (s) => (s.cardScore = [3])],
    ['a score with three numbers', (s) => (s.cardScore = [3, 4, 5])],
    ['a score as text', (s) => (s.cardScore = ['3', '4'])],
    ['more cards remembered than reviewed', (s) => (s.cardScore = [5, 4])],
    ['a negative score', (s) => (s.cardScore = [-1, 4])],
    ['more cards reviewed and waiting than the break has', (s) => (s.cardScore = [3, 5])],
    ['a negative time', (s) => (s.secs = -1)],
    ['a time with a fraction', (s) => (s.secs = 431.5)],
    ['a time as text', (s) => (s.secs = '431')],
    ['no time', (s) => (s.secs = null)],
    ['no start time', (s) => delete s.started],
    ['a start time as text', (s) => (s.started = String(s.started))],
    ['no first try', (s) => delete s.firstTry],
    ['a first try as text', (s) => (s.firstTry = '0.5')],
    ['a first try above 100%', (s) => (s.firstTry = 1.5)],
    ['a first try below 0%', (s) => (s.firstTry = -0.5)],
  ];
  for (const [name, change] of changes) assert.equal(broken(draft, st, change), null, name);
  assert.equal(readDraft(writeDraft(draft, now).replace('"secs":431', '"secs":1e400'), st, now), null, 'a time with no end');
  // The same checks pass when nothing is changed.
  assert.deepEqual(broken(draft, st, () => {}), draft);
});

test('a saved answer must fit its item, and its score is worked out again', () => {
  const st = learner();
  const draft = longDraft(st);
  const mc = stepOf(draft, 'mc');
  const question = draft.plan.items[mc - 1];
  assert.ok(question.kind === 'mc');
  const bad: [BreakItem['kind'], unknown][] = [
    ['mc', question.q.options.length], ['mc', -1], ['mc', 0.5], ['mc', '1'], ['mc', null], ['mc', { idx: 1, ok: true }],
    ['err', 2], ['err', { idx: -1, ok: true }], ['err', { idx: 1.5, ok: true }], ['err', { idx: 1 }], ['err', { idx: 1, ok: 'yes' }], ['err', [1, true]],
    ['gap', 'explains'], ['gap', { value: 5, match: 'exact' }], ['gap', { value: 'explains', match: 'perfect' }], ['gap', { value: 'explains' }],
    ['order', { value: 'A sentence.', accuracy: 1.5 }], ['order', { value: 'A sentence.', accuracy: -0.1 }], ['order', { value: 'A sentence.', accuracy: '1' }], ['order', { accuracy: 1 }],
    ['say', true], ['say', 'A sentence.'], ['say', { value: 5 }], ['say', {}], ['say', null],
  ];
  for (const [kind, data] of bad) {
    assert.equal(broken(draft, st, (s) => (s.answers[stepOf(draft, kind)] = data)), null, `${kind}: ${JSON.stringify(data)}`);
  }

  // The saved text has the answers without a score. The score comes from the answer and the lesson.
  assert.deepEqual(JSON.parse(writeDraft(draft, now)).answers[mc], draft.res[mc].data);
  const scored = (kind: BreakItem['kind'], data: unknown) => broken(draft, st, (s) => (s.answers[stepOf(draft, kind)] = data))?.res[stepOf(draft, kind)];
  assert.deepEqual(scored('mc', question.q.answer), { ok: true, data: question.q.answer });
  assert.equal(scored('mc', (question.q.answer + 1) % question.q.options.length)?.ok, false);
  assert.deepEqual(scored('err', { idx: 4, ok: false, extra: 'dropped' }), { ok: false, data: { idx: 4, ok: false } });
  assert.equal(scored('gap', { value: 'explans', match: 'close' })?.ok, true);
  assert.equal(scored('gap', { value: 'explain', match: 'wrong' })?.ok, false);
  assert.equal(scored('order', { value: 'A sentence.', accuracy: ORDER_PASS })?.ok, true);
  assert.equal(scored('order', { value: 'A sentence.', accuracy: ORDER_PASS - 0.01 })?.ok, false);
  assert.deepEqual(scored('say', { value: 'We deploy on Fridays.', ok: true }), { ok: undefined, data: { value: 'We deploy on Fridays.' } });
  assert.deepEqual(scored('say', { value: '' }), { ok: undefined, data: { value: '' } }, 'the example was shown without a sentence');
});

test('cards that are gone, or not due any more, leave the queue', () => {
  const st = learner();
  const draft = longDraft(st);
  const text = writeDraft(draft, now);
  const [deleted, reviewed, ...rest] = draft.queue;

  const cards = { ...st.cards, [reviewed]: card(reviewed, '2999-01-01') };
  delete cards[deleted];
  const back = readDraft(text, { ...st, cards }, now);
  assert.deepEqual(back?.queue, rest);
  assert.deepEqual(back?.plan.cardIds, draft.plan.cardIds, 'the plan keeps its cards: the steps do not move');
  assert.deepEqual({ ...back, queue: draft.queue }, draft, 'nothing else changes');
  // Saved again with a shorter queue, it is still a good draft.
  assert.deepEqual(readDraft(writeDraft(back!, now), { ...st, cards }, now), back);

  // A card that is due today stays. With no cards left, the break continues with an empty queue.
  assert.deepEqual(readDraft(text, { ...st, cards: { ...st.cards, [reviewed]: card(reviewed, today(new Date(now))) } }, now), draft);
  const atCards = { ...draft, idx: 0, res: {} };
  assert.deepEqual(readDraft(writeDraft(atCards, now), { ...st, cards: {} }, now), { ...atCards, queue: [] });
});

test('a draft that does not fit the finished lessons is not used', () => {
  // More finished lessons than one break can use.
  const finished = PLAN.filter((n) => n > 1 && !isSaturday(n)).slice(0, 20);
  const st = learner({ records: Object.fromEntries(finished.map((n) => [n, record(n)])) });
  assert.deepEqual(finishedContentSessions(st), finished);
  const draft = longDraft(st);
  const text = writeDraft(draft, now);
  assert.deepEqual(readDraft(text, st, now), draft);
  assert.equal(readDraft(text, learner({ records: {} }), now), null, 'after a reset');

  // One lesson is not finished any more (an older backup was restored).
  // The draft is over only when the break has an item of that lesson.
  const used = new Set(draft.plan.items.map((it) => lessonOf(it, finished)));
  assert.ok(!used.has(undefined) && used.size > 1 && used.size < finished.length, `${used.size} of ${finished.length} lessons are in the break`);
  for (const n of finished) {
    const records = { ...st.records };
    delete records[n];
    assert.deepEqual(readDraft(text, { ...st, records }, now), used.has(n) ? null : draft, `without lesson ${n}`);
    // A lesson that was started again, with Part 1 not finished, is not a finished lesson.
    const again = { ...st.records, [n]: { ...record(n), part1FinishedAt: undefined } };
    assert.deepEqual(readDraft(text, { ...st, records: again }, now), used.has(n) ? null : draft, `lesson ${n} not finished`);
  }

  // Every item of a break is found again by its key, and only in finished lessons.
  for (const minutes of LENGTHS) {
    for (const it of buildBreak(st, minutes, `keys-${minutes}`).items) {
      assert.deepEqual(itemFromKey(itemKey(it), finished), it);
      assert.equal(itemFromKey(itemKey(it), finished.filter((n) => n !== lessonOf(it, finished))), undefined);
      assert.equal(itemFromKey(itemKey(it), []), undefined);
    }
  }
  // The three questions of the first practice need no finished lesson.
  for (const it of buildBreak(learner({ records: {} }), 3, 'first').items) assert.deepEqual(itemFromKey(itemKey(it), []), it);
});

test('the draft lives in sessionStorage, and a storage that fails does not break anything', () => {
  const st = learner();
  const draft = longDraft(st);
  tab.clear();
  assert.equal(loadBreakDraft(st, now), null);

  saveBreakDraft(draft, now);
  assert.deepEqual([...tab.keys()], [BREAK_DRAFT_KEY], 'one key');
  assert.deepEqual(loadBreakDraft(st, now), draft);
  assert.deepEqual(loadBreakDraft(st, now), draft, 'reading does not remove a good draft');
  saveBreakDraft({ ...draft, secs: 500, open: false }, now);
  assert.deepEqual(loadBreakDraft(st, now), { ...draft, secs: 500, open: false }, 'a new save takes the place of the old one');

  // A draft that cannot be used is removed: too old, malformed, or it does not fit the progress.
  assert.equal(loadBreakDraft(st, now + BREAK_DRAFT_MAX_AGE), null);
  assert.equal(tab.size, 0);
  tab.set(BREAK_DRAFT_KEY, '{"v":1,');
  assert.equal(loadBreakDraft(st, now), null);
  assert.equal(tab.size, 0);
  saveBreakDraft(draft, now);
  assert.equal(loadBreakDraft(learner({ records: {} }), now), null);
  assert.equal(tab.size, 0);

  saveBreakDraft(draft, now);
  clearBreakDraft();
  assert.equal(tab.size, 0);

  // Full or blocked storage: no error, and no draft.
  saveBreakDraft(draft, now);
  storageFails = true;
  assert.doesNotThrow(() => saveBreakDraft({ ...draft, secs: 999 }, now));
  assert.equal(loadBreakDraft(st, now), null);
  assert.doesNotThrow(() => clearBreakDraft());
  storageFails = false;
  assert.equal(loadBreakDraft(st, now)?.secs, draft.secs, 'the last good save is still there');
  tab.clear();
});

/* ---------- Quiet breaks ---------- */
const plays = (kind?: Parameters<typeof chime>[0]) => {
  const before = tones;
  chime(kind);
  return tones > before;
};
const set = (settings: Partial<Settings>, active?: ActiveSession) => setState((s) => ({ ...s, settings: { ...s.settings, ...settings }, active }));
const sessionAt = (step: number): ActiveSession => ({ n: 2, practice: false, step, startedAt: stamp, elapsed: [], rec: record(2), scratch: {} });

test('in a quiet zone no chime plays while the quiet setting is on', () => {
  set({ sounds: true, quietDesk: true });
  assert.equal(getState().settings.quietDesk, true);
  assert.equal(plays('start'), true, 'before the zone opens');

  const leave = enterQuietZone();
  // The chimes of a break: start, next step, time is up, finish, and the answers of its items.
  for (const kind of ['start', 'advance', 'soft', 'complete', 'select', 'correct', 'close', 'retry'] as const) {
    assert.equal(plays(kind), false, kind);
  }

  set({ quietDesk: false });
  assert.equal(plays('start'), true, 'quiet setting off: the chimes play as before');
  assert.equal(plays('complete'), true);
  set({ quietDesk: undefined as unknown as boolean });
  assert.equal(plays('start'), false, 'older saved settings have no value: that means on');
  set({ quietDesk: false, sounds: false });
  assert.equal(plays('start'), false, 'sounds off: no chime at all');

  leave();
  set({ sounds: true, quietDesk: true });
  assert.equal(plays('start'), true, 'after the zone closes');
});

test('outside a quiet zone the rule of the sessions does not change', () => {
  // Part 1 · Desk is quiet with the setting on. Part 2 · Call and the other screens have sounds.
  set({ sounds: true, quietDesk: true }, sessionAt(0));
  assert.equal(plays('advance'), false);
  set({ quietDesk: false }, sessionAt(0));
  assert.equal(plays('advance'), true);
  set({ quietDesk: true }, sessionAt(partStart(2, 'call')));
  assert.equal(plays('advance'), true);
  set({ quietDesk: true });
  assert.equal(plays('advance'), true);
  set({ sounds: false });
  assert.equal(plays('advance'), false);

  // In a zone, Part 2 is quiet too: the Breaks screen is open, not the call.
  set({ sounds: true, quietDesk: true }, sessionAt(partStart(2, 'call')));
  const leave = enterQuietZone();
  assert.equal(plays('advance'), false);
  leave();
  assert.equal(plays('advance'), true);
  set({});
});

test('quiet zones are counted, and each one closes only once', () => {
  set({ sounds: true, quietDesk: true });
  // React StrictMode runs an effect, its cleanup, and the effect again.
  const first = enterQuietZone();
  first();
  const second = enterQuietZone();
  assert.equal(plays(), false);
  first();
  assert.equal(plays(), false, 'closing the first zone again does not open the second');

  const other = enterQuietZone();
  second();
  assert.equal(plays(), false, 'another zone is still open');
  other();
  assert.equal(plays(), true);
  other();
  second();
  const next = enterQuietZone();
  assert.equal(plays(), false, 'extra calls did not break the count');
  next();
  assert.equal(plays(), true);
});

test('a break never asks for the same word twice, and its draft comes back', () => {
  // A short text uses words of other lessons again: S101 and S203 both have "scope".
  const shared = SESSIONS[101].vocab.filter((v) => SESSIONS[203].vocab.some((w) => w.id === v.id));
  assert.ok(shared.length > 0, 'the two sessions share a word');
  const st = learner({ records: { 101: record(101), 203: record(203) }, cards: {} });
  for (let seed = 0; seed < 300; seed++) {
    const plan = buildBreak(st, 10, `seed-${seed}`);
    const words = plan.items.flatMap((it) => (it.kind === 'say' ? [it.v.id] : []));
    assert.equal(new Set(words).size, words.length, `seed ${seed}: ${words.join(', ')}`);
    const draft: BreakDraft = { minutes: 10, plan, started: now, open: true, idx: 0, res: {}, queue: [], cardScore: [0, 0], secs: 0, firstTry: null };
    assert.deepEqual(readDraft(writeDraft(draft, now), st, now), draft, `seed ${seed}: the open break comes back after a reload`);
  }
});
