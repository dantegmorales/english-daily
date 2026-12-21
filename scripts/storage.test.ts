import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getState, importBackup, previousBackup, setState } from '../src/lib/storage';

const storage = new Map<string, string>();
const progressKey = 'english-daily:v1';
const restoreKey = 'english-daily:before-restore';
let blockedKey: string | undefined;

Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    removeItem: (key: string) => storage.delete(key),
    setItem: (key: string, value: string) => {
      if (key === blockedKey) throw new DOMException('Test quota error', 'QuotaExceededError');
      storage.set(key, value);
    },
  },
});

const backup = (value: unknown) => new File([JSON.stringify(value)], 'backup.json');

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
  assert.equal(previousBackup(), before);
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
    schema: 2,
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
  ]) {
    assert.match((await importBackup(backup(malicious))) ?? '', /invalid/, JSON.stringify(malicious));
  }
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
  assert.equal(state.schema, 2);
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
