import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { AppState, SessionRecord } from '../src/lib/storage';
import type { WeakPoint } from '../src/lib/weakPoints';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { FINAL_SESSION, PLAN, SESSIONS } = await import('../src/content');
const { blocksFor } = await import('../src/lib/plan');
const { recommendedLesson } = await import('../src/lib/recommend');
const { resumePoint } = await import('../src/lib/resume');
const { createDraft } = await import('../src/lib/session');
const { addDays, today } = await import('../src/lib/storage');
const { weakPoints } = await import('../src/lib/weakPoints');

const OLD = '2026-01-05T12:00:00.000Z';
const NOW = new Date().toISOString();
const records = (list: number[], at = OLD): Record<number, SessionRecord> =>
  Object.fromEntries(list.map((n) => [n, { n, startedAt: at, finishedAt: at, seconds: 60, score: {}, wrong: [] }]));
const state = (done: number[], extra: Partial<AppState> = {}): AppState =>
  ({ v: 1, records: records(done), cards: {}, ...extra } as unknown as AppState);
const point = (lesson: number, extra: Partial<WeakPoint> = {}): WeakPoint =>
  ({ id: `S${lesson}`, name: SESSIONS[lesson]?.grammar?.grammar ?? 'Present perfect', mistakes: 2, answers: 4, lesson, lessonDone: false, ...extra });
const first = [PLAN[0]];

test('a library lesson finished today ends the day for recommendations too, unless there is a mistake', () => {
  const st = state(first);
  Object.assign(st.records, records([101], NOW));
  assert.equal(recommendedLesson(st, []), undefined);
  assert.equal(recommendedLesson(st, [point(314)])?.lesson.n, 314);

  const shortOnly = state(first);
  Object.assign(shortOnly.records, records([201], NOW));
  assert.ok(recommendedLesson(shortOnly, []));
});

test('a lesson finished on the same day as a wrong weekly grammar question counts as done after it', () => {
  const yesterday = addDays(today(), -1);
  const twoDaysAgo = addDays(today(), -2);
  const localIso = (day: string, time: string) => new Date(`${day}T${time}`).toISOString();
  const lessonAt = (day: string, time: string): Record<number, SessionRecord> => ({
    314: {
      n: 314,
      startedAt: localIso(day, time),
      part1FinishedAt: localIso(day, time),
      part2FinishedAt: localIso(day, time),
      finishedAt: localIso(day, time),
      seconds: 60,
      score: { errors: [0, 3], gaps: [0, 4] },
      wrong: [],
    },
  });
  const base: Partial<AppState> = {
    goalAttempts: { 'grammar:3': { day: yesterday, correct: false, hinted: false } },
  };

  const morning = state(first, base);
  Object.assign(morning.records, lessonAt(yesterday, '10:00:00'));
  assert.equal(weakPoints(morning).find((p) => p.lesson === 314)?.lessonDone, true);
  assert.notEqual(recommendedLesson(morning)?.lesson.n, 314);

  const afternoon = state(first, base);
  Object.assign(afternoon.records, lessonAt(yesterday, '13:00:00'));
  assert.equal(weakPoints(afternoon).find((p) => p.lesson === 314)?.lessonDone, true);

  const before = state(first, base);
  Object.assign(before.records, lessonAt(twoDaysAgo, '23:00:00'));
  assert.equal(weakPoints(before).find((p) => p.lesson === 314)?.lessonDone, false);
  assert.equal(recommendedLesson(before)?.lesson.n, 314);
});

test('every grammar name of the library reads cleanly inside the recommendation sentence', () => {
  const grammarLessons = Object.values(SESSIONS).filter((s) => s.grammar).sort((a, b) => a.n - b.n);
  const reasons = new Map<number, string>();
  for (const s of grammarLessons) {
    const rec = recommendedLesson(state(first), [point(s.n)]);
    assert.ok(rec, `missing recommendation for S${s.n}`);
    reasons.set(s.n, rec.reason);
    assert.doesNotMatch(rec.reason, /about the .* questions\.$/, `S${s.n}: ${rec.reason}`);
    assert.doesNotMatch(rec.reason, /about A /, `S${s.n}: ${rec.reason}`);
    assert.doesNotMatch(rec.reason, /about choose /, `S${s.n}: ${rec.reason}`);
    assert.doesNotMatch(rec.reason, /about (to be|used to|will|in|must|should|have|wish|how|questions about)\b/, `S${s.n}: ${rec.reason}`);
    assert.doesNotMatch(rec.reason, /about order of /, `S${s.n}: ${rec.reason}`);
    assert.doesNotMatch(rec.reason, /  /, `S${s.n}: ${rec.reason}`);
    assert.ok(rec.reason.endsWith('.'), `S${s.n}: ${rec.reason}`);
  }
  assert.equal(reasons.get(161), 'You missed 2 answers about “A map of the tenses”.');
  assert.equal(reasons.get(162), 'You missed 2 answers about “Choose the tense from the question”.');
  assert.equal(reasons.get(302), 'You missed 2 answers about “To be, there is and there are”.');
  assert.equal(reasons.get(332), 'You missed 2 answers about “Have and get something done”.');
  assert.equal(reasons.get(342), 'You missed 2 answers about “Questions about the past”.');
  assert.equal(reasons.get(159), 'You missed 2 answers about “Will, going to and the present for the future”.');
  assert.equal(reasons.get(309), 'You missed 2 answers about the order of adjectives and adverbs of frequency.');
  assert.equal(reasons.get(346), 'You missed 2 answers about future perfect questions.');
  assert.equal(reasons.get(351), 'You missed 2 answers about passive questions.');

  const pronoun = recommendedLesson(state(first), [point(301, { name: 'I, me' })]);
  assert.equal(pronoun?.reason, 'You missed 2 answers about I, me.');
  const firstPerson = recommendedLesson(state(first), [point(301, { name: 'I am and you are' })]);
  assert.equal(firstPerson?.reason, 'You missed 2 answers about I am and you are.');
});

test('resume text shows results for the placement and final tests only when every question has an answer', () => {
  for (const n of [1, FINAL_SESSION]) {
    const step = blocksFor(n).findIndex((b) => b.id === 'placement');
    assert.ok(step >= 0, `no placement block in S${n}`);
    const mc = SESSIONS[n].questions.filter((q) => q.kind === 'mc');
    const allAnswers = Object.fromEntries(mc.map((q) => [q.id, 0]));
    const missingOne = Object.fromEntries(mc.slice(0, -1).map((q) => [q.id, 0]));
    const base = { ...createDraft(state([]), n, false), step };

    assert.deepEqual(
      resumePoint({ ...base, scratch: { [`${step}:idx`]: mc.length, [`${step}:answers`]: allAnswers } }),
      { label: 'Placement test · results', cue: 'Check your result and continue.' },
    );
    assert.equal(
      resumePoint({ ...base, scratch: { [`${step}:idx`]: mc.length - 1, [`${step}:answers`]: allAnswers } }).label,
      `Placement test · exercise ${mc.length}`,
    );
    assert.equal(
      resumePoint({ ...base, scratch: { [`${step}:idx`]: mc.length, [`${step}:answers`]: missingOne } }).label,
      `Placement test · exercise ${mc.length}`,
    );
    assert.equal(
      resumePoint({ ...base, scratch: { [`${step}:idx`]: mc.length } }).label,
      `Placement test · exercise ${mc.length}`,
    );
  }
});
