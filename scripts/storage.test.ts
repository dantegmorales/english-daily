import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ABOUT_MAX, countsInWords, isBackup, recoverBackup } from '../src/lib/backup';
import { blockLayout } from '../src/lib/layouts';
import { migrate, SCHEMA } from '../src/lib/migrate';
import { getState, importBackup, previousBackup, setState } from '../src/lib/storage';

const storage = new Map<string, string>();
const progressKey = 'english-daily:v1';
const restoreKey = 'english-daily:before-restore';
const copyKey = 'english-daily:unreadable:';
const factsKey = 'english-daily:unreadable-facts:';
let blockedKey: string | undefined; // writes to keys that start with this fail, like a full storage
let droppedKey: string | undefined; // writes to keys that start with this do nothing, and report no error
let writes = 0;

Object.defineProperty(globalThis, 'localStorage', {
  value: {
    get length() {
      return storage.size;
    },
    key: (index: number) => [...storage.keys()][index] ?? null,
    getItem: (key: string) => storage.get(key) ?? null,
    removeItem: (key: string) => storage.delete(key),
    setItem: (key: string, value: string) => {
      if (blockedKey !== undefined && key.startsWith(blockedKey)) throw new DOMException('Test quota error', 'QuotaExceededError');
      if (droppedKey !== undefined && key.startsWith(droppedKey)) return;
      writes++;
      storage.set(key, value);
    },
  },
});

const backup = (value: unknown) => new File([JSON.stringify(value)], 'backup.json');

type Store = typeof import('../src/lib/storage');
let visits = 0;
/** Opens the app again, like a page load: a new copy of the module reads the saved data. */
const openApp = (): Promise<Store> => import(`../src/lib/storage?visit=${++visits}`);
const keysWith = (prefix: string) => [...storage.keys()].filter((key) => key.startsWith(prefix));
const savedState = () => JSON.parse(storage.get(progressKey) ?? 'null');

const stamp = '2026-12-01T10:00:00.000Z';
const date = '2026-12-01';
const savedCard = (id: string) => ({ id, kind: 'vocab' as const, front: 'f', back: 'b', session: 2, box: 1, due: date, reps: 1, lapses: 0, created: date });
const savedRecord = (n: number) => ({ n, startedAt: stamp, finishedAt: stamp, seconds: 60, score: {}, wrong: [] });
const savedDraft = (practice: boolean) => ({
  n: 3, practice, step: 1, startedAt: stamp, elapsed: [10],
  rec: { n: 3, startedAt: stamp, seconds: 0, score: {}, wrong: [] }, scratch: {}, layout: 2,
});
/** Saved data with a bit of everything. Each test damages one part of it. */
const savedData = () => ({
  v: 1, schema: SCHEMA, created: stamp,
  settings: { name: 'Ana', theme: 'light', rate: 1.1, reminderTime: '07:30' },
  records: { 2: savedRecord(2), 3: savedRecord(3) },
  cards: { a: savedCard('a'), b: savedCard('b'), c: savedCard('c') },
  parked: [{ id: 'p1', text: 'Call Luis', when: 'Tomorrow', created: stamp, done: false }],
  breaks: [{ id: 'b1', date: stamp, minutes: 3, seconds: 170, correct: 4, total: 5 }],
  journal: { [date]: { date, mood: 4, text: 'A good day.', updated: stamp } },
  active: savedDraft(false),
  lastBackup: stamp,
});
/** Saves damaged data as the app key, then opens the app. */
const openWith = (raw: string) => {
  storage.clear();
  blockedKey = undefined;
  storage.set(progressKey, raw);
  return openApp();
};

test('restore validates the backup before changing progress and keeps the previous data', async () => {
  setState((s) => ({ ...s, settings: { ...s.settings, name: 'Before restore' } }));
  const before = storage.get(progressKey);
  const oldState = getState();
  for (const malformed of [
    { v: 1, records: null },
    { v: 1, records: [] },
    { v: 1, records: {}, cards: { bad: null } },
    { v: 1, records: {}, journal: { '2026-11-30': { text: 1 } } },
  ]) {
    assert.match((await importBackup(backup(malformed))) ?? '', /invalid/);
    assert.equal(storage.get(progressKey), before);
    assert.equal(getState(), oldState);
    assert.equal(previousBackup(), null);
  }

  const legacy = backup({ v: 1, records: {}, settings: { name: 'Legacy learner' } });
  blockedKey = restoreKey;
  assert.match((await importBackup(legacy)) ?? '', /keep a copy/);
  assert.equal(storage.get(progressKey), before);
  assert.equal(getState(), oldState);

  blockedKey = undefined;
  assert.equal(await importBackup(legacy), null);
  assert.equal(previousBackup(), JSON.stringify(oldState));
  assert.equal(getState().settings.name, 'Legacy learner');
  assert.deepEqual(getState().journal, {});
});

test('a backup keeps the real time per block and rejects bad values', async () => {
  const now = new Date().toISOString();
  const record = { n: 2, startedAt: now, finishedAt: now, seconds: 2400, score: {}, wrong: [] };
  assert.equal(await importBackup(backup({ v: 1, records: { 2: { ...record, blockSeconds: { read: 610, speak: 720.5 } } } })), null);
  assert.deepEqual(getState().records[2].blockSeconds, { read: 610, speak: 720.5 });
  assert.match((await importBackup(backup({ v: 1, records: { 2: { ...record, blockSeconds: { read: -1 } } } }))) ?? '', /invalid/);
  assert.match((await importBackup(backup({ v: 1, records: { 2: { ...record, blockSeconds: { read: 'long' } } } }))) ?? '', /invalid/);
});

test('a backup keeps two-part progress, briefings and word-order drafts', async () => {
  const now = new Date().toISOString();
  const record = { n: 2, startedAt: now, seconds: 0, score: {}, wrong: [] };
  const active = {
    n: 2, practice: true, step: 6, startedAt: now, elapsed: [],
    rec: { n: 2, startedAt: now, seconds: 0, score: {}, wrong: [] },
    scratch: { '6:wordOrder': [2, 0, 1], '6:wordOrderFirst': 0.5 },
  };
  assert.equal(await importBackup(backup({
    v: 1,
    schema: SCHEMA,
    records: { 2: { ...record, part1FinishedAt: now, briefing: 'Say hello, then ask a question.' } },
    active,
  })), null);
  assert.equal(getState().records[2].part1FinishedAt, now);
  assert.equal(getState().records[2].briefing, 'Say hello, then ask a question.');
  assert.deepEqual(getState().active?.scratch['6:wordOrder'], [2, 0, 1]);
  assert.equal(getState().active?.scratch['6:wordOrderFirst'], 0.5);

  for (const malicious of [
    { v: 1, records: { 2: { ...record, part1FinishedAt: 'yesterday' } } },
    { v: 1, records: { 2: { ...record, part2FinishedAt: 5 } } },
    { v: 1, records: { 2: { ...record, briefing: 42 } } },
    { v: 1, records: {}, active: { ...active, step: 13 } },
    { v: 1, records: {}, active: { ...active, scratch: { '6:wordOrder': [-1] } } },
    { v: 1, records: {}, active: { ...active, scratch: { '6:wordOrder': ['bad'] } } },
    { v: 1, records: {}, active: { ...active, scratch: { '6:wordOrderFirst': 2 } } },
    // A grammar lesson saves each of its three sentences under the id of the sentence.
    { v: 1, records: {}, active: { ...active, scratch: { '1:wordOrders335-o2': 'bad' } } },
    { v: 1, records: {}, active: { ...active, scratch: { '1:wordOrders335-o2': [0, -1] } } },
    { v: 1, records: {}, active: { ...active, scratch: { '1:wordOrderFirsts335-o2': 5 } } },
  ]) {
    assert.match((await importBackup(backup(malicious))) ?? '', /invalid/, JSON.stringify(malicious));
  }
  const grammar = { ...active, n: 335, step: 1, rec: { ...active.rec, n: 335 }, scratch: { '1:wordOrders335-o2': [2, 0, 1], '1:wordOrderFirsts335-o2': 0.78, '1:wordOrderFirsts335-o3': null } };
  assert.equal(await importBackup(backup({ v: 1, schema: SCHEMA, records: {}, active: grammar })), null);
  assert.deepEqual(getState().active?.scratch, grammar.scratch);
});

test('a failed write reports failure and keeps journal text available for retry', async (t) => {
  t.mock.method(console, 'warn', () => {});
  const oldState = getState();
  const before = storage.get(progressKey);
  const beforeRecovery = previousBackup();
  const date = '2026-11-30';
  const entry = { date, text: 'My draft', mood: 0, updated: new Date().toISOString() };
  blockedKey = progressKey;

  assert.match((await importBackup(backup({ v: 1, records: {} }))) ?? '', /save the restored backup/);
  assert.equal(storage.get(progressKey), before);
  assert.equal(getState(), oldState);
  assert.equal(previousBackup(), beforeRecovery);
  assert.equal(setState((s) => ({ ...s, journal: { ...s.journal, [date]: entry } })), false);
  assert.equal(getState().journal[date].text, 'My draft');
  assert.equal(storage.get(progressKey), before);

  blockedKey = undefined;
  assert.equal(setState((s) => s), true);
  assert.deepEqual(JSON.parse(storage.get(progressKey) ?? '{}').journal[date], entry);
});

test('an old backup moves card boxes to the new intervals and old drafts to the new block order', async () => {
  const now = new Date().toISOString();
  const day = '2026-12-01';
  const card = (id: string, box: number) => ({ id, kind: 'vocab', front: 'f', back: 'b', session: 2, box, due: day, reps: 1, lapses: 0, created: day });
  const old = {
    v: 1,
    records: { 1: { n: 1, startedAt: now, finishedAt: now, seconds: 0, score: {}, wrong: [] } },
    cards: { a: card('a', 0), b: card('b', 1), c: card('c', 6) },
    // Old order: read, speak, recall, words, focus, retell, write. Read and Speak are done.
    active: {
      n: 2, practice: false, step: 2, startedAt: now, elapsed: [500, 400, 30],
      rec: { n: 2, startedAt: now, seconds: 0, score: {}, wrong: [] },
      scratch: { '0:readingPosition': 3, '1:speakingPrompt': 1, '2:queue': ['a'] },
    },
  };
  assert.equal(await importBackup(backup(old)), null);
  const state = getState();
  assert.equal(state.schema, SCHEMA);
  assert.deepEqual([state.cards.a.box, state.cards.b.box, state.cards.c.box], [0, 0, 5]);
  const draft = state.active!;
  assert.equal(draft.layout, 2);
  // New order: recall, read, words, focus, write, prep, retell, speak, feedback.
  assert.equal(draft.step, 0, 'continues at Recall, the first block not done');
  assert.deepEqual(draft.scratch, { '1:readingPosition': 3, '7:speakingPrompt': 1, '0:queue': ['a'] });
  assert.deepEqual(draft.elapsed, [30, 500, 0, 0, 0, 0, 0, 400, 0]);

  // Saved again with the new version, nothing moves a second time.
  assert.equal(await importBackup(backup(state)), null);
  assert.equal(getState().cards.c.box, 5);
  assert.equal(getState().active?.step, 0);
});

test('data from version 2 keeps its cards, and an open final session starts its new test again', () => {
  const draft = (n: number, practice: boolean) => ({
    ...savedDraft(practice), n, step: 2,
    rec: { n, startedAt: stamp, seconds: 0, score: { placement: [3, 5] as [number, number], recall: [2, 4] as [number, number] }, wrong: [] },
    scratch: { '0:queue': ['a'], '1:idx': 5, '1:answers': { 's1-q1': 0 }, '2:text': 'My text' },
  });
  const old = { ...savedData(), v: 1 as const, schema: 2, active: draft(91, false), pausedSession: draft(1, true) };
  assert.ok(isBackup(old));
  const now = migrate(old);
  assert.equal(now.schema, SCHEMA);
  assert.deepEqual(now.cards, old.cards, 'the boxes moved in version 2 already');
  assert.equal(now.active?.step, 1, 'back to the test');
  assert.deepEqual(now.active?.scratch, { '0:queue': ['a'], '2:text': 'My text' });
  assert.deepEqual(now.active?.rec.score, { recall: [2, 4] });
  assert.deepEqual(now.pausedSession, old.pausedSession, 'the test of session 1 did not change');
  assert.equal(migrate(now), now);

  // Part 1 is done and Part 2 is open: the finished test and its result stay.
  const call = draft(91, false);
  const inPart2 = { ...old, active: { ...call, step: 5, rec: { ...call.rec, part1FinishedAt: stamp } }, pausedSession: undefined };
  assert.ok(isBackup(inPart2));
  const later = migrate(inPart2);
  assert.equal(later.active?.step, 5, 'Part 2 continues where it was');
  assert.deepEqual(later.active?.rec.score, call.rec.score, 'the result of the finished test stays');
  assert.deepEqual(later.active?.scratch, call.scratch);

  // A repeat of the final session never marks the end of Part 1. In Part 2 it stays where it was; in Part 1 it goes back to the test.
  const repeat = draft(91, true);
  const update = (value: unknown) => {
    assert.ok(isBackup(value));
    return migrate(value);
  };
  for (const step of [3, 4, 5]) {
    const kept: ReturnType<typeof migrate>['pausedSession'] = update({ ...old, active: undefined, pausedSession: { ...repeat, step } }).pausedSession;
    assert.equal(kept?.step, step, `a repeat at step ${step} stays in Part 2`);
    assert.deepEqual(kept?.scratch, { '0:queue': ['a'], '2:text': 'My text' }, 'without the answers of the old test');
    assert.deepEqual(kept?.rec.score, { recall: [2, 4] }, 'and without its result');
  }
  const early = update({ ...old, active: undefined, pausedSession: repeat });
  assert.equal(early.pausedSession?.step, 1, 'a repeat in Part 1 goes back to the test');
  assert.deepEqual(early.pausedSession?.scratch, { '0:queue': ['a'], '2:text': 'My text' });
});

test('an extra lesson that was open as practice goes back to New words, so its words become cards', () => {
  const words = blockLayout(4).findIndex(([id]) => id === 'words');
  assert.ok(words > 0);
  const draft = (n: number, step: number) => ({ ...savedDraft(true), n, step, rec: { ...savedDraft(true).rec, n }, scratch: { [`${words + 1}:idx`]: 2, [`${words + 2}:text`]: 'My text' } });
  const old = (active: ReturnType<typeof draft>, records = {}) => ({ ...savedData(), v: 1 as const, schema: 2, records: { 2: savedRecord(2), ...records }, active, pausedSession: undefined });

  const update = (value: unknown) => {
    assert.ok(isBackup(value));
    return migrate(value);
  };

  // S4 is an extra lesson. Its draft is past New words, and the old version made no card there.
  const past = old(draft(4, words + 2));
  const now = update(past);
  assert.equal(now.active?.step, words, 'back to New words');
  assert.deepEqual(now.active?.scratch, past.active.scratch, 'the answers of the later blocks stay');
  assert.equal(migrate(now), now);

  // Before New words, or in it, nothing moves.
  for (const step of [0, words]) assert.equal(update(old(draft(4, step))).active?.step, step);
  // A repeat of a finished extra lesson, and a repeat of a plan session, stay where they are: they make no card.
  assert.equal(update(old(draft(4, words + 2), { 4: savedRecord(4) })).active?.step, words + 2);
  assert.equal(update(old(draft(3, words + 2), { 3: savedRecord(3) })).active?.step, words + 2);
  // A paused draft moves in the same way, and data of this version is not touched.
  assert.equal(update({ ...past, active: undefined, pausedSession: past.active }).pausedSession?.step, words);
  const current = update({ ...past, schema: SCHEMA });
  assert.equal(current.active?.step, words + 2);
});

test('saved results and open sessions of the library are valid, and numbers out of its ranges are not', () => {
  const record = (n: number) => ({ v: 1, records: { [n]: savedRecord(n) } });
  for (const n of [1, 91, 101, 199, 201, 299]) assert.ok(isBackup(record(n)), `S${n}`);
  for (const n of [0, 92, 100, 200, 300, 1.5]) assert.ok(!isBackup(record(n)), `S${n}`);
  const open = (n: number) => ({ v: 1, records: {}, active: { ...savedDraft(true), n, rec: { ...savedDraft(true).rec, n } } });
  assert.ok(isBackup(open(101)) && isBackup(open(201)));
  assert.ok(!isBackup(open(199)), 'an open session needs its content');
});

test('corrupt saved data: the app starts fresh, keeps the text in a copy, and saves again', async () => {
  const raw = JSON.stringify(savedData()).slice(0, -20);
  const app = await openWith(raw);
  assert.deepEqual(app.getState().records, {});
  assert.deepEqual(app.getState().cards, {});
  assert.equal(app.getState().settings.name, 'Dante');

  const copies = keysWith(copyKey);
  assert.equal(copies.length, 1);
  assert.equal(storage.get(copies[0]), raw);
  const [notice] = app.getUnreadable();
  assert.equal(copies[0], copyKey + notice.id);
  assert.ok(Number.isFinite(Date.parse(notice.id)));
  assert.deepEqual(notice.facts, { kept: {}, lost: {} });
  assert.equal(notice.waiting, undefined);

  // The fresh state was saved right away, so the app key is readable again.
  assert.ok(isBackup(savedState()));
  assert.equal(app.getSaveFailure(), false);
  assert.equal(app.setState((s) => ({ ...s, settings: { ...s.settings, name: 'After' } })), true);
  assert.equal(savedState().settings.name, 'After');

  // The next visit is clean. The notice is still there, because the copy is.
  const next = await openApp();
  assert.equal(next.getState().settings.name, 'After');
  assert.deepEqual(keysWith(copyKey), copies);
  assert.deepEqual(next.getUnreadable(), [notice]);
});

test('one invalid top-level field falls back to its default and the other fields survive', async () => {
  const app = await openWith(JSON.stringify({ ...savedData(), lastBackup: 'last week', breaks: 'none', later: { any: 1 } }));
  const state = app.getState();
  assert.equal(state.lastBackup, undefined);
  assert.deepEqual(state.breaks, []);
  assert.deepEqual((state as unknown as Record<string, unknown>).later, { any: 1 }, 'a field from a later version stays');
  assert.equal(state.created, stamp);
  assert.equal(state.settings.name, 'Ana');
  assert.deepEqual(Object.keys(state.records), ['2', '3']);
  assert.deepEqual(Object.keys(state.cards), ['a', 'b', 'c']);
  assert.equal(state.parked.length, 1);
  assert.equal(state.journal[date].text, 'A good day.');
  assert.equal(state.active?.n, 3);

  const [notice] = app.getUnreadable();
  assert.deepEqual(notice.facts?.lost, { lastBackup: 1, breaks: 'all' });
  assert.equal(notice.facts?.kept.cards, 3);
  // The recovered state replaced the damaged one, and the damaged one is in the copy.
  assert.ok(isBackup(savedState()));
  assert.equal(savedState().settings.name, 'Ana');
  assert.equal(JSON.parse(storage.get(copyKey + notice.id) ?? '{}').lastBackup, 'last week');
  assert.deepEqual((await openApp()).getState().records, state.records);
  assert.equal(keysWith(copyKey).length, 1);
});

test('one invalid card among valid cards: only that card is dropped', async () => {
  const data = savedData();
  const app = await openWith(JSON.stringify({ ...data, cards: { ...data.cards, b: { ...savedCard('b'), box: 9 } } }));
  // Schema 2 data is not migrated again: the boxes stay.
  assert.deepEqual(app.getState().cards, { a: savedCard('a'), c: savedCard('c') });
  assert.deepEqual(app.getState().records, data.records);
  assert.deepEqual(app.getUnreadable()[0].facts?.lost, { cards: 1 });
  assert.equal(app.getUnreadable()[0].facts?.kept.cards, 2);
});

test('invalid entries of other collections and lists are dropped one by one', async () => {
  const data = savedData();
  const app = await openWith(JSON.stringify({
    ...data,
    records: { 2: savedRecord(2), 3: { ...savedRecord(3), seconds: -1 }, 5: savedRecord(4) },
    parked: [...data.parked, { id: 'p2', text: 42 }, null],
    journal: { ...data.journal, '2026-12-02': { text: 1 } },
    goalHints: { 'goal:1:first': true, 'goal:2:first': 'yes' },
  }));
  const state = app.getState();
  assert.deepEqual(state.records, { 2: savedRecord(2) }, 'a record under the wrong number is dropped too');
  assert.deepEqual(state.parked, data.parked);
  assert.deepEqual(state.journal, data.journal);
  assert.deepEqual(state.goalHints, { 'goal:1:first': true });
  assert.deepEqual(app.getUnreadable()[0].facts?.lost, { records: 2, parked: 2, journal: 1, goalHints: 1 });
});

test('one invalid setting goes back to its default and the other settings stay', async () => {
  const data = savedData();
  const app = await openWith(JSON.stringify({ ...data, settings: { ...data.settings, theme: 'pink', later: 'kept' } }));
  const { settings } = app.getState();
  assert.equal(settings.theme, 'system');
  assert.equal(settings.name, 'Ana');
  assert.equal(settings.rate, 1.1);
  assert.equal(settings.reminderTime, '07:30');
  assert.equal(settings.sounds, true, 'a setting that was not saved has its default');
  assert.equal((settings as unknown as Record<string, unknown>).later, 'kept', 'a setting from a later version stays');
  assert.deepEqual(app.getUnreadable()[0].facts?.lost, { settings: 1 });
  assert.equal(app.getUnreadable()[0].facts?.kept.settings, 3);
});

test('the Call reminder time is optional, and a bad value is rejected', async () => {
  const data = savedData();
  const withSetting = (field: string, value: unknown) => ({ ...data, settings: { ...data.settings, [field]: value } });
  // Old saved data and old backups have no Call time: they load, and the new setting gets no default.
  assert.ok(isBackup(data));
  const app = await openWith(JSON.stringify(data));
  assert.equal(app.getState().settings.reminderTime, '07:30');
  assert.equal('callReminderTime' in app.getState().settings, false);
  assert.deepEqual(app.getUnreadable(), []);

  // With a Call time: a backup restores it, and it is still there after a reload.
  const withCall = withSetting('callReminderTime', '21:15');
  assert.ok(isBackup(withCall));
  assert.equal(await app.importBackup(backup(withCall)), null);
  assert.equal(app.getState().settings.callReminderTime, '21:15');
  const next = await openApp();
  assert.equal(next.getState().settings.callReminderTime, '21:15');
  assert.deepEqual(next.getUnreadable(), []);

  // The same rule as the Part 1 time: "HH:MM" on the 24-hour clock.
  for (const bad of ['24:00', '21:60', '9:15', '21:15:00', ' 21:15', '21:15\n', '', 2115, null, true]) {
    for (const field of ['callReminderTime', 'reminderTime']) {
      const damaged = withSetting(field, bad);
      assert.equal(isBackup(damaged), false, `${field}: ${JSON.stringify(bad)}`);
      assert.match((await next.importBackup(backup(damaged))) ?? '', /invalid/, `${field}: ${JSON.stringify(bad)}`);
    }
  }
  assert.equal(next.getState().settings.callReminderTime, '21:15');

  // Back to "right after Part 1": the time is not in the saved data any more, and that data is valid.
  assert.equal(next.setState((s) => ({ ...s, settings: { ...s.settings, callReminderTime: undefined } })), true);
  assert.equal('callReminderTime' in savedState().settings, false);
  assert.ok(isBackup(savedState()));
  assert.equal((await openApp()).getState().settings.callReminderTime, undefined);

  // A damaged Call time in saved data is dropped alone, so Part 2 goes back to right after Part 1.
  const reopened = await openWith(JSON.stringify(withSetting('callReminderTime', '25:00')));
  assert.equal(reopened.getState().settings.callReminderTime, undefined);
  assert.equal(reopened.getState().settings.reminderTime, '07:30');
  assert.equal(reopened.getState().settings.name, 'Ana');
  assert.deepEqual(reopened.getUnreadable()[0].facts?.lost, { settings: 1 });
});

test('the About text is optional, and a bad value is rejected', async () => {
  const data = savedData();
  const withAbout = (about: unknown) => ({ ...data, settings: { ...data.settings, about } });
  // Old saved data and old backups have no About text: they load, and the new setting gets no default.
  const app = await openWith(JSON.stringify(data));
  assert.equal('about' in app.getState().settings, false);
  assert.deepEqual(app.getUnreadable(), []);

  // With an About text: a backup restores it, and it is still there after a reload.
  const about = 'Spanish speaker from Peru, around A2 level in English, nurse.';
  assert.ok(isBackup(withAbout(about)));
  assert.equal(await app.importBackup(backup(withAbout(about))), null);
  assert.equal(app.getState().settings.about, about);
  const next = await openApp();
  assert.equal(next.getState().settings.about, about);
  assert.deepEqual(next.getUnreadable(), []);

  // The learner can leave the field empty, and can fill it to the end.
  for (const fine of ['', ' ', 'a'.repeat(ABOUT_MAX)]) {
    assert.equal(next.setState((s) => ({ ...s, settings: { ...s.settings, about: fine } })), true);
    assert.ok(isBackup(savedState()), JSON.stringify(fine));
    assert.equal((await openApp()).getState().settings.about, fine);
  }

  // Only text, and not longer than the Settings field allows.
  for (const bad of ['a'.repeat(ABOUT_MAX + 1), 42, null, true, ['text'], { text: 'About me' }]) {
    assert.equal(isBackup(withAbout(bad)), false, JSON.stringify(bad));
    assert.match((await next.importBackup(backup(withAbout(bad)))) ?? '', /invalid/, JSON.stringify(bad));
  }
  assert.equal(next.getState().settings.about, 'a'.repeat(ABOUT_MAX));

  // A damaged About text in saved data is dropped alone, so the prompts use the default text again.
  const reopened = await openWith(JSON.stringify(withAbout('a'.repeat(ABOUT_MAX + 1))));
  assert.equal('about' in reopened.getState().settings, false);
  assert.equal(reopened.getState().settings.name, 'Ana');
  assert.equal(reopened.getState().settings.reminderTime, '07:30');
  assert.deepEqual(reopened.getUnreadable()[0].facts?.lost, { settings: 1 });
});

test('an invalid session draft is dropped and the rest survives', async () => {
  const data = savedData();
  const app = await openWith(JSON.stringify({ ...data, active: { ...savedDraft(false), step: 99 }, pausedSession: savedDraft(true) }));
  assert.equal(app.getState().active, undefined);
  assert.equal(app.getState().pausedSession?.practice, true);
  assert.deepEqual(app.getState().records, data.records);
  assert.deepEqual(app.getUnreadable()[0].facts?.lost, { active: 1 });

  // Two drafts in the same mode: the one in use stays.
  const pair = await openWith(JSON.stringify({ ...data, pausedSession: savedDraft(false) }));
  assert.equal(pair.getState().active?.n, 3);
  assert.equal(pair.getState().pausedSession, undefined);
  assert.deepEqual(pair.getUnreadable()[0].facts?.lost, { pausedSession: 1 });
});

test('recovered data always passes the strict check, and a backup file is still checked strictly', async () => {
  const data = savedData();
  for (const damaged of [
    { ...data, v: 2 },
    { ...data, records: null },
    { ...data, schema: 'two', cards: [] },
    { ...data, settings: 'none', stories: [{ id: 1 }], interview: { q: null } },
    { records: { 2: savedRecord(2) } },
    { v: 1 },
    {},
  ]) {
    assert.equal(isBackup(damaged), false, JSON.stringify(damaged));
    const found = recoverBackup(JSON.parse(JSON.stringify(damaged)));
    assert.ok(found && isBackup(found.backup), JSON.stringify(damaged));
    assert.match((await importBackup(backup(damaged))) ?? '', /invalid/, 'importBackup does not recover parts');
  }
  for (const nothing of [null, 42, 'text', [data]]) assert.equal(recoverBackup(nothing), null);

  // Valid data is returned whole, with nothing lost.
  const whole = recoverBackup(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(whole?.backup, data);
  assert.deepEqual(whole?.facts.lost, {});
  // A saved key with a special name stays a plain key.
  const odd = recoverBackup(JSON.parse('{"v":1,"records":{},"cards":7,"__proto__":{"bad":true}}'));
  assert.equal(Object.getPrototypeOf(odd?.backup), Object.prototype);
  assert.equal(({} as Record<string, unknown>).bad, undefined);
});

test('a damaged version number does not move the cards a second time', async () => {
  const app = await openWith(JSON.stringify({ ...savedData(), schema: 'two' }));
  assert.equal(app.getState().schema, SCHEMA);
  assert.equal(app.getState().cards.a.box, 1);
  assert.deepEqual(app.getUnreadable()[0].facts?.lost, { schema: 1 });
});

test('when the copy cannot be stored, nothing is saved over the unreadable data', async (t) => {
  t.mock.method(console, 'warn', () => {});
  const raw = '{"v":1,"records":';
  storage.clear();
  storage.set(progressKey, raw);
  blockedKey = copyKey;
  const app = await openApp();
  assert.equal(app.getSaveFailure(), true);
  assert.equal(app.setState((s) => ({ ...s, settings: { ...s.settings, name: 'New' } })), false);
  assert.equal(storage.get(progressKey), raw);
  assert.equal(app.getSaveFailure(), true);
  assert.equal(app.getState().settings.name, 'New', 'the change stays in memory');
  assert.equal(keysWith(copyKey).length, 0);
  const [notice] = app.getUnreadable();
  assert.equal(notice.waiting, 'no-copy');
  assert.equal(notice.downloaded, false);

  // Restore and "continue" wait for the download. A reload changes nothing and adds no copy.
  assert.match((await app.importBackup(backup({ v: 1, records: {} }))) ?? '', /not saving/);
  assert.equal(previousBackup(), null);
  assert.equal(app.replaceUnreadable(), false);
  const again = await openApp();
  assert.equal(again.getSaveFailure(), true);
  assert.equal(storage.get(progressKey), raw);
  assert.deepEqual([...storage.keys()], [progressKey]);

  // The learner downloads the old data and chooses to continue: saving works again.
  const files: string[][] = [];
  assert.equal(app.downloadUnreadable(notice.id, (name, text, type) => files.push([name, text, type ?? ''])), true);
  assert.deepEqual(files, [[`english-daily-unreadable-${app.today(new Date(notice.id))}.txt`, raw, 'text/plain;charset=utf-8']]);
  assert.equal(app.getUnreadable()[0].downloaded, true);
  assert.equal(storage.get(progressKey), raw, 'the download alone does not start saving');
  // While the browser cannot save at all, "continue" replaces nothing and the wait goes on.
  blockedKey = 'english-daily:';
  assert.equal(app.replaceUnreadable(), false);
  assert.equal(storage.get(progressKey), raw);
  assert.equal(app.getUnreadable()[0].waiting, 'no-copy');
  assert.equal(app.getSaveFailure(), true);
  blockedKey = copyKey;
  assert.equal(app.replaceUnreadable(), true);
  assert.equal(app.getSaveFailure(), false);
  assert.equal(savedState().settings.name, 'New');
  assert.deepEqual(app.getUnreadable(), []);
  blockedKey = undefined;
});

test('when there is room again, a reload keeps the copy and saving works', async () => {
  const raw = JSON.stringify({ ...savedData(), lastBackup: 5 });
  storage.clear();
  storage.set(progressKey, raw);
  blockedKey = copyKey;
  assert.equal((await openApp()).getSaveFailure(), true);
  assert.equal(storage.get(progressKey), raw);

  // A browser that drops the copy without an error: the app reads the copy back, so it still waits.
  blockedKey = undefined;
  droppedKey = copyKey;
  const dropped = await openApp();
  droppedKey = undefined;
  assert.equal(dropped.getUnreadable()[0].waiting, 'no-copy');
  assert.equal(storage.get(progressKey), raw);

  const app = await openApp();
  assert.equal(app.getSaveFailure(), false);
  assert.equal(storage.get(keysWith(copyKey)[0]), raw);
  assert.equal(savedState().lastBackup, undefined);
  assert.equal(app.getUnreadable()[0].waiting, undefined);
});

test('the same unreadable text is kept once, and deleting the copy clears the notice', async () => {
  const raw = 'not json at all';
  const first = await openWith(raw);
  assert.equal(keysWith(copyKey).length, 1);
  const [notice] = first.getUnreadable();

  // The same text is found again (for example, the save after the first recovery failed).
  storage.set(progressKey, raw);
  const second = await openApp();
  assert.deepEqual(keysWith(copyKey), [copyKey + notice.id]);
  assert.deepEqual(second.getUnreadable(), [notice]);

  // A different unreadable text gets its own copy. The notice shows the newest copy first.
  storage.set(progressKey, 'other text');
  const third = await openApp();
  assert.equal(keysWith(copyKey).length, 2);
  assert.equal(third.getUnreadable().length, 2);
  assert.equal(third.getUnreadable()[1].id, notice.id);
  assert.equal(keysWith(factsKey).length, 2);

  // Data that waits for a download comes before the copies.
  const saved = storage.get(progressKey) ?? '';
  storage.set(progressKey, 'text with no copy');
  blockedKey = copyKey;
  const fourth = await openApp();
  blockedKey = undefined;
  assert.deepEqual(fourth.getUnreadable().map((item) => item.waiting), ['no-copy', undefined, undefined]);
  storage.set(progressKey, saved);

  // The file has the day when the app found the problem, not the day of the download.
  const old = '2026-03-05T12:00:00.000Z';
  storage.set(copyKey + old, 'old text');
  const files: string[] = [];
  assert.equal(third.downloadUnreadable(old, (name) => files.push(name)), true);
  assert.deepEqual(files.splice(0), [`english-daily-unreadable-${third.today(new Date(old))}.txt`]);
  storage.delete(copyKey + old);
  assert.equal(third.downloadUnreadable(notice.id, (_name, text) => files.push(text)), true);
  assert.deepEqual(files, [raw]);
  for (const { id } of third.getUnreadable()) assert.equal(third.deleteUnreadable(id), true);
  assert.deepEqual(third.getUnreadable(), []);
  assert.deepEqual([...storage.keys()], [progressKey]);
  assert.equal(third.downloadUnreadable(notice.id, (_name, text) => files.push(text)), false);
  assert.deepEqual((await openApp()).getUnreadable(), []);
});

test('the notice works without its facts, and with damaged facts', async () => {
  storage.clear();
  storage.set(progressKey, 'not json');
  blockedKey = factsKey;
  const app = await openApp();
  blockedKey = undefined;
  assert.equal(app.getSaveFailure(), false, 'the copy is safe, so the app saves');
  const [notice] = app.getUnreadable();
  assert.equal(notice.facts, undefined);
  assert.equal(storage.get(copyKey + notice.id), 'not json');

  storage.set(factsKey + notice.id, JSON.stringify({ kept: { cards: -1 }, lost: {} }));
  assert.equal((await openApp()).getUnreadable()[0].facts, undefined);
  storage.set(factsKey + notice.id, JSON.stringify({ kept: { cards: 2 }, lost: { journal: 'all', parked: 1 } }));
  assert.deepEqual((await openApp()).getUnreadable()[0].facts, { kept: { cards: 2 }, lost: { journal: 'all', parked: 1 } });
});

test('the notice names what was kept and lost in plain words, not field names', async () => {
  const data = savedData();
  const app = await openWith(JSON.stringify({
    ...data, schema: 'two', pausedSession: { ...savedDraft(true), step: 99 },
    cards: { ...data.cards, z: null }, journal: 'none', settings: { ...data.settings, theme: 'pink' },
  }));
  const facts = app.getUnreadable()[0].facts;
  assert.deepEqual(countsInWords(facts?.kept ?? {}), [
    '2 sessions', '1 unfinished session', '3 review cards', '1 parked thought', '1 practice break', '3 settings',
  ]);
  assert.deepEqual(countsInWords(facts?.lost ?? {}, true), [
    '1 unfinished session', '1 review card', 'all your journal entries', '1 setting', 'some small details',
  ]);

  // The two kinds of unfinished session are counted together. Fields without words are named only on request.
  assert.deepEqual(countsInWords({ active: 1, pausedSession: 1, journal: 1, v: 1, created: 1 }), ['2 unfinished sessions', '1 journal entry']);
  assert.deepEqual(countsInWords({ lastBackup: 1, goalHints: 2 }, true), ['some small details']);
  assert.deepEqual(countsInWords({ lastBackup: 1 }), []);
  assert.deepEqual(countsInWords({}, true), []);
});

test('data from a newer version that this version cannot read is left in place', async () => {
  const data = savedData();
  const raw = JSON.stringify({ ...data, schema: SCHEMA + 1, cards: { ...data.cards, z: { ...savedCard('z'), kind: 'idiom' } } });
  const app = await openWith(raw);
  assert.equal(storage.get(progressKey), raw);
  assert.deepEqual([...storage.keys()], [progressKey], 'no copy is needed while the data stays');
  assert.equal(app.getSaveFailure(), true);
  assert.equal(app.setState((s) => s), false);
  assert.equal(storage.get(progressKey), raw);
  const [notice] = app.getUnreadable();
  assert.equal(notice.waiting, 'newer');
  assert.deepEqual(notice.facts?.lost, { cards: 1 });
  assert.equal(notice.facts?.newer, true);
  assert.deepEqual(Object.keys(app.getState().cards), ['a', 'b', 'c']);

  // The learner chooses this version: the data from the newer version goes to a copy first.
  assert.equal(app.replaceUnreadable(), false);
  const files: string[] = [];
  app.downloadUnreadable(notice.id, (name) => files.push(name));
  assert.deepEqual(files, [`english-daily-unreadable-${app.today(new Date(notice.id))}.json`]);
  assert.equal(app.replaceUnreadable(), true);
  assert.equal(storage.get(keysWith(copyKey)[0]), raw);
  assert.equal(savedState().schema, SCHEMA + 1, 'the newer version will not migrate the data again');
  assert.deepEqual(Object.keys(savedState().cards), ['a', 'b', 'c']);
  assert.equal(app.getUnreadable()[0].waiting, undefined);
  assert.equal(app.getUnreadable()[0].facts?.newer, true);

  // Newer data that passes the checks loads as before, with its version number.
  const valid = await openWith(JSON.stringify({ ...data, schema: SCHEMA + 1, later: { any: 1 } }));
  assert.equal(valid.getState().schema, SCHEMA + 1);
  assert.equal(valid.getSaveFailure(), false);
  assert.deepEqual(valid.getUnreadable(), []);
});

test('reset deletes the copies of unreadable data too, and lets the app save again', async () => {
  const app = await openWith('not json');
  assert.equal(app.getUnreadable().length, 1);
  assert.equal(app.resetAll(), true);
  assert.deepEqual(app.getUnreadable(), []);
  assert.deepEqual([...storage.keys()], [progressKey]);

  // Reset also ends the wait for a download: the learner asked to delete everything.
  storage.clear();
  storage.set(progressKey, 'not json');
  blockedKey = copyKey;
  const waiting = await openApp();
  blockedKey = undefined;
  assert.equal(waiting.getUnreadable()[0].waiting, 'no-copy');
  assert.equal(waiting.resetAll(), true);
  assert.deepEqual(waiting.getUnreadable(), []);
  assert.equal(waiting.getSaveFailure(), false);
  assert.deepEqual(savedState().records, {});
  assert.equal(waiting.setState((s) => s), true);
});

test('a reset that cannot be saved changes nothing, and unreadable data stays protected', async (t) => {
  t.mock.method(console, 'warn', () => {});
  storage.clear();
  storage.set(progressKey, 'not json');
  blockedKey = copyKey;
  const app = await openApp();
  const state = app.getState();
  blockedKey = progressKey;
  assert.equal(app.resetAll(), false);
  blockedKey = undefined;
  assert.equal(app.getState(), state);
  assert.equal(app.getUnreadable()[0].waiting, 'no-copy');
  assert.equal(app.setState((s) => s), false, 'nothing is saved over the unreadable data');
  assert.equal(storage.get(progressKey), 'not json');
});

test('a save from another tab is adopted, and nothing is written back', async () => {
  storage.clear();
  const tab = await openApp();
  const other = await openApp();
  let calls = 0;
  const stop = tab.subscribe(() => calls++);
  const sync = (key: string | null, newValue: string | null) => {
    const before = [tab.getState(), calls, writes];
    tab.syncFromOtherTab({ key, newValue });
    return { adopted: tab.getState() !== before[0], called: calls !== before[1], wrote: writes !== before[2] };
  };

  // The other tab saves: this tab shows the same data and tells its screens.
  assert.equal(other.setState((s) => ({ ...s, settings: { ...s.settings, name: 'Other tab' } })), true);
  const saved = storage.get(progressKey) ?? '';
  assert.deepEqual(sync(progressKey, saved), { adopted: true, called: true, wrote: false });
  assert.equal(tab.getState().settings.name, 'Other tab');
  assert.equal(storage.get(progressKey), saved);

  // The same content again: no new object for the screens.
  assert.deepEqual(sync(progressKey, saved), { adopted: false, called: false, wrote: false });
  // A removed key, text that is not JSON, data that the strict check rejects, and other keys.
  for (const [key, value] of [
    [progressKey, null],
    [progressKey, '{"v":1,'],
    [progressKey, JSON.stringify({ v: 1, records: null })],
    [progressKey, JSON.stringify({ ...savedData(), cards: { a: null } })],
    [restoreKey, saved],
    ['another-app', saved],
    [null, null],
  ] as const) {
    assert.deepEqual(sync(key, value), { adopted: false, called: false, wrote: false }, `${key}: ${value}`);
  }
  assert.equal(tab.getState().settings.name, 'Other tab');
  stop();
});

test('a change keeps what another tab saved just before it, also when the event of that save comes later', async () => {
  storage.clear();
  const tab = await openApp();
  const other = await openApp();
  const add = (store: Store, id: string) => store.setState((s) => ({ ...s, cards: { ...s.cards, [id]: savedCard(id) } }));
  add(tab, 'a');
  add(other, 'b');
  add(tab, 'c');
  assert.deepEqual(Object.keys(savedState().cards), ['a', 'b', 'c']);

  // What a tab loaded or saved itself is not a save of another tab: its screens hear of each change once.
  const later = await openApp();
  let calls = 0;
  later.subscribe(() => calls++);
  add(later, 'd');
  add(later, 'e');
  assert.equal(calls, 2);
});

test('a tab with an older version cannot bring back old data', async () => {
  storage.clear();
  const tab = await openApp();
  /** The older version does not follow other tabs: it saves the data that it has, with no number or with the one that it loaded. */
  const oldTabSaves = (data: object) => {
    const raw = JSON.stringify(data);
    storage.set(progressKey, raw);
    tab.syncFromOtherTab({ key: progressKey, newValue: raw });
  };
  const old = { v: 1, records: {}, cards: { a: savedCard('a') } };

  // This tab saved nothing yet, so the data of the other tab is the newest. It goes through the defaults and the migration.
  oldTabSaves(old);
  assert.equal(tab.getState().cards.a.box, 0);
  assert.equal(tab.getState().settings.name, 'Dante');

  // This tab saves a new name. The older version saves its old data again, and the new name stays.
  tab.setState((s) => ({ ...s, settings: { ...s.settings, name: 'New' } }));
  const state = tab.getState();
  oldTabSaves(old);
  assert.equal(tab.getState(), state, 'the screens do not change');
  assert.equal(savedState().settings.name, 'New');
  assert.equal(tab.getSaveFailure(), false);

  // The older version opened again: it has the new name, so what it saves is not old. Until this tab saves something else.
  const opened = savedState();
  oldTabSaves({ ...opened, coachReady: true });
  assert.equal(tab.getState().coachReady, true);
  tab.setState((s) => ({ ...s, settings: { ...s.settings, name: 'Newer' } }));
  oldTabSaves({ ...opened, coachReady: false });
  assert.equal(savedState().settings.name, 'Newer');
  assert.equal(savedState().coachReady, true);

  // A tab with this version takes what was written back, and also a restored backup and a reset, whatever number the file has.
  const other = await openApp();
  assert.equal(other.getState().settings.name, 'Newer');
  for (const [name, change] of [
    ['Restored', () => tab.importBackup(backup({ v: 1, saves: 0, records: {}, settings: { name: 'Restored' } }))],
    ['Restored again', () => tab.importBackup(backup({ v: 1, saves: 900, records: {}, settings: { name: 'Restored again' } }))],
    ['Dante', () => tab.resetAll()],
  ] as const) {
    await change();
    other.syncFromOtherTab({ key: progressKey, newValue: storage.get(progressKey) ?? null });
    assert.equal(other.getState().settings.name, name);
    assert.equal(savedState().settings.name, name);
  }
});

test('after the saved data is deleted, a tab that was open does not bring its data back over a new save', async () => {
  for (const deleted of [{ key: null, newValue: null }, { key: progressKey, newValue: null }]) {
    storage.clear();
    const tab = await openApp();
    for (const name of ['One', 'Two', 'Three']) tab.setState((s) => ({ ...s, settings: { ...s.settings, name } }));
    assert.equal(savedState().saves, 3);

    // The learner clears the data of the browser, opens the app again and restores a backup there.
    storage.clear();
    tab.syncFromOtherTab(deleted);
    const other = await openApp();
    assert.equal(await other.importBackup(backup({ v: 1, records: {}, settings: { name: 'Restored' } })), null);
    tab.syncFromOtherTab({ key: progressKey, newValue: storage.get(progressKey) ?? null });
    assert.equal(tab.getState().settings.name, 'Restored');
    assert.equal(savedState().settings.name, 'Restored');
  }
});

test('data from a newer version in another tab is protected', async () => {
  const data = savedData();
  const tab = await openWith(JSON.stringify(data));
  const newer = (more: object = {}) => JSON.stringify({ ...data, schema: SCHEMA + 1, saves: 7, cards: { ...data.cards, z: { ...savedCard('z'), kind: 'idiom' } }, ...more });
  const save = (raw: string) => {
    storage.set(progressKey, raw);
    tab.syncFromOtherTab({ key: progressKey, newValue: raw });
  };
  save(newer());
  assert.equal(tab.setState((s) => ({ ...s, coachReady: true })), false, 'this tab does not save over it');
  assert.equal(storage.get(progressKey), newer());
  const [notice] = tab.getUnreadable();
  assert.equal(notice.waiting, 'newer');
  assert.deepEqual(notice.facts?.lost, { cards: 1 });
  assert.deepEqual(Object.keys(tab.getState().cards), ['a', 'b', 'c']);

  // The other tab goes on. The notice is the same one, and the download is always the last data.
  tab.downloadUnreadable(notice.id, () => {});
  assert.equal(tab.getUnreadable()[0].downloaded, true);
  save(newer({ coachReady: true }));
  assert.equal(tab.getUnreadable().length, 1);
  assert.equal(tab.getUnreadable()[0].id, notice.id);
  assert.equal(tab.getUnreadable()[0].downloaded, false);
  assert.equal(tab.replaceUnreadable(), false);
  let file = '';
  tab.downloadUnreadable(notice.id, (_name, text) => (file = text));
  assert.equal(file, newer({ coachReady: true }));

  // The learner chooses this version: its data is then the newest one.
  assert.equal(tab.replaceUnreadable(), true);
  assert.deepEqual(Object.keys(savedState().cards), ['a', 'b', 'c']);
  assert.equal(savedState().saves, 8);
});

test('a save from another tab keeps the changes that this tab could not save', async (t) => {
  t.mock.method(console, 'warn', () => {});
  storage.clear();
  const tab = await openApp();
  const entry = { date, mood: 4, text: 'Not saved', updated: stamp };
  blockedKey = progressKey;
  assert.equal(tab.setState((s) => ({ ...s, journal: { ...s.journal, [date]: entry } })), false);
  blockedKey = undefined;
  // The other tab saves again and again, once with the first name. The text exists only in this tab, so it stays, and the warning too.
  for (const name of ['Saved by the other tab', tab.getState().settings.name, 'Saved again']) {
    tab.syncFromOtherTab({ key: progressKey, newValue: JSON.stringify({ v: 1, records: {}, settings: { name } }) });
    assert.equal(tab.getState().settings.name, name);
    assert.equal(tab.getState().journal[date].text, 'Not saved');
    assert.equal(tab.getSaveFailure(), true);
  }
  // There is room again: the next save writes the changes of the two tabs.
  assert.equal(tab.setState((s) => s), true);
  assert.equal(savedState().settings.name, 'Saved again');
  assert.equal(savedState().journal[date].text, 'Not saved');
  assert.equal(tab.getSaveFailure(), false);
  // Nothing waits here now, so this tab takes all the data of the other tab again.
  tab.syncFromOtherTab({ key: progressKey, newValue: JSON.stringify({ v: 1, saves: 9, records: {}, settings: { name: 'Saved later' } }) });
  assert.deepEqual(tab.getState().journal, {});
  assert.equal(tab.getSaveFailure(), false);

  // The other tab shows the same session, and only its clock moved there.
  const draft = savedDraft(false);
  tab.setState((s) => ({ ...s, active: draft }));
  blockedKey = progressKey;
  tab.setState((s) => ({ ...s, active: { ...draft, scratch: { '4:text': 'Not saved' } } }));
  blockedKey = undefined;
  tab.syncFromOtherTab({ key: progressKey, newValue: JSON.stringify({ v: 1, saves: 20, records: {}, active: { ...draft, elapsed: [35] } }) });
  assert.equal(tab.getState().active?.scratch['4:text'], 'Not saved');
  assert.equal(tab.getSaveFailure(), true);
});

test('what this tab could not save does not replace newer work of the other tab', async (t) => {
  t.mock.method(console, 'warn', () => {});
  storage.clear();
  const tab = await openApp();
  const draft = savedDraft(false);
  const entry = (text: string) => ({ date, mood: 4, text, updated: stamp });
  const notSaved = (change: Parameters<typeof tab.setState>[0]) => {
    assert.equal(tab.setState((s) => ({ ...s, active: draft, pausedSession: undefined, journal: {} })), true);
    blockedKey = progressKey;
    assert.equal(tab.setState(change), false);
    blockedKey = undefined;
  };
  const otherTabSaves = (change: object) =>
    tab.syncFromOtherTab({ key: progressKey, newValue: JSON.stringify({ ...savedState(), saves: savedState().saves + 1, ...change }) });

  // The learner went on in the other tab: with the same text, the same journal entry, or a new start.
  notSaved((s) => ({ ...s, active: { ...draft, scratch: { '4:text': 'Not saved' } }, journal: { [date]: entry('Not saved') } }));
  otherTabSaves({ active: { ...draft, scratch: { '4:text': 'Newer text' } }, journal: { [date]: entry('Newer entry') } });
  assert.equal(tab.getState().active?.scratch['4:text'], 'Newer text');
  assert.equal(tab.getState().journal[date].text, 'Newer entry');
  assert.equal(tab.getSaveFailure(), false, 'this tab shows what is saved');
  notSaved((s) => ({ ...s, active: { ...draft, scratch: { '4:text': 'Not saved' } } }));
  otherTabSaves({ active: undefined });
  assert.equal(tab.getState().active, undefined);

  // This tab opened a practice, and the other tab wrote in the session. Two drafts in the same mode are not valid
  // saved data, so this tab takes the two drafts of the other tab.
  notSaved((s) => ({ ...s, active: savedDraft(true), pausedSession: draft }));
  otherTabSaves({ active: { ...draft, scratch: { '4:text': 'Newer text' } } });
  assert.equal(tab.getState().active?.practice, false);
  assert.equal(tab.getState().pausedSession, undefined);
  assert.equal(tab.setState((s) => s), true);
  assert.equal(isBackup(savedState()), true);
});

test('a save from another tab changes what a wait for a download protects, or ends it', async () => {
  // This tab waits for a download.
  storage.clear();
  storage.set(progressKey, 'not json');
  blockedKey = copyKey;
  const waiting = await openApp();
  blockedKey = undefined;
  const { id } = waiting.getUnreadable()[0];
  const files: string[] = [];
  const save = (_name: string, text: string) => files.push(text);
  // The saved data is deleted in another tab. This tab still has the text, so the learner can download it.
  waiting.syncFromOtherTab({ key: progressKey, newValue: null });
  waiting.downloadUnreadable(id, save);
  assert.equal(waiting.getUnreadable()[0].downloaded, true);
  // The other tab saves other text that this tab cannot read: the wait goes on, now for that text.
  storage.set(progressKey, 'still not json');
  waiting.syncFromOtherTab({ key: progressKey, newValue: 'still not json' });
  assert.equal(waiting.getUnreadable()[0].waiting, 'no-copy');
  assert.equal(waiting.getUnreadable()[0].downloaded, false, 'the learner does not have the new text yet');
  assert.equal(waiting.replaceUnreadable(), false);
  assert.equal(storage.get(progressKey), 'still not json');
  waiting.downloadUnreadable(id, save);
  assert.deepEqual(files, ['not json', 'still not json']);
  // The other tab replaces the unreadable data with data that this tab can read: nothing is left to protect.
  const saved = JSON.stringify({ v: 1, records: {}, settings: { name: 'Saved by the other tab' } });
  storage.set(progressKey, saved);
  waiting.syncFromOtherTab({ key: progressKey, newValue: saved });
  assert.deepEqual(waiting.getUnreadable(), []);
  assert.equal(waiting.getSaveFailure(), false);
  assert.equal(waiting.setState((s) => s), true);
});

test('the notice follows the copies that another tab adds or deletes', async () => {
  const tab = await openWith('not json');
  let calls = 0;
  tab.subscribe(() => calls++);
  const [notice] = tab.getUnreadable();
  const state = tab.getState();

  storage.delete(copyKey + notice.id);
  tab.syncFromOtherTab({ key: copyKey + notice.id, newValue: null });
  assert.deepEqual(tab.getUnreadable(), []);
  assert.equal(calls, 1);
  assert.equal(tab.getState(), state);
});

test('other tabs are followed once, and only where there is a window', async () => {
  storage.clear();
  type Listener = (event: { key: string | null; newValue: string | null }) => void;
  const added: [string, Listener][] = [];
  Object.defineProperty(globalThis, 'window', {
    value: { addEventListener: (type: string, listener: Listener) => added.push([type, listener]) },
    configurable: true,
  });
  try {
    const first = await openApp();
    assert.deepEqual(added.map(([type]) => type), ['storage']);
    first.watchOtherTabs();
    assert.equal(added.length, 1);

    // Two tabs save at the same moment. Each one then gets the event of the other, which is already old.
    const second = await openApp();
    first.setState((s) => ({ ...s, settings: { ...s.settings, name: 'First tab' } }));
    const fromFirst = { key: progressKey, newValue: storage.get(progressKey) ?? null };
    second.setState((s) => ({ ...s, settings: { ...s.settings, name: 'Second tab' } }));
    const fromSecond = { key: progressKey, newValue: storage.get(progressKey) ?? null };
    added[1][1](fromFirst);
    added[0][1](fromSecond);
    // Both tabs show what is saved: the last save.
    assert.equal(savedState().settings.name, 'Second tab');
    assert.equal(first.getState().settings.name, 'Second tab');
    assert.equal(second.getState().settings.name, 'Second tab');

    // Also when the old event has the same number as the saved data: neither tab saw the save of the other.
    const data = savedState();
    const save = (name: string) => JSON.stringify({ ...data, saves: data.saves + 1, settings: { ...data.settings, name } });
    storage.set(progressKey, save('Saved now'));
    added[0][1]({ key: progressKey, newValue: save('Saved just before') });
    assert.equal(first.getState().settings.name, 'Saved now');
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
  // No window (as in the other tests): nothing is registered and nothing fails.
  (await openApp()).watchOtherTabs();
  assert.equal(added.length, 2);
});
