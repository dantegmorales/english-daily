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
