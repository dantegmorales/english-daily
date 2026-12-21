import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SessionRecord } from '../src/lib/storage';

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { studyStreak } = await import('../src/lib/streak');

const stamp = (date: string, hour = 20) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, hour).toISOString();
};
const record = (n: number, extra: Partial<SessionRecord>): SessionRecord => ({
  n, startedAt: stamp('2026-01-05'), seconds: 0, score: {}, wrong: [], ...extra,
});

test('each finished part counts as a study day and the same day counts once', () => {
  const records = {
    2: record(2, { part1FinishedAt: stamp('2026-01-05'), part2FinishedAt: stamp('2026-01-05'), finishedAt: stamp('2026-01-05') }),
  };
  const sameDay = studyStreak(records, [], '2026-01-05');
  assert.equal(sameDay.current, 1);
  assert.equal(sameDay.doneToday, true);
  assert.equal(sameDay.week.filter((d) => d.done).length, 1);
});

test('Part 1 and Part 2 on different days make a streak across both days', () => {
  const records = {
    2: record(2, { part1FinishedAt: stamp('2026-01-05'), part2FinishedAt: stamp('2026-01-06'), finishedAt: stamp('2026-01-06') }),
  };
  const streak = studyStreak(records, [], '2026-01-06');
  assert.equal(streak.current, 2);
  assert.equal(streak.best, 2);
  assert.deepEqual(streak.week.filter((d) => d.done).map((d) => d.day), ['2026-01-05', '2026-01-06']);
});

test('a Part 1 done today keeps the streak alive before Part 2', () => {
  const records = {
    2: record(2, { part1FinishedAt: stamp('2026-01-05') }),
  };
  const streak = studyStreak(records, [], '2026-01-05');
  assert.equal(streak.doneToday, true);
  assert.equal(streak.current, 1);
});

test('old records with only finishedAt still count, and Saturday links to Monday', () => {
  const records = {
    2: record(2, { finishedAt: stamp('2026-01-10') }),
    3: record(3, { part1FinishedAt: stamp('2026-01-12') }),
  };
  const streak = studyStreak(records, [], '2026-01-12');
  assert.equal(streak.current, 2);
  assert.equal(streak.best, 2);
  assert.equal(streak.doneToday, true);
});

test('a long gap resets the current streak but keeps the best', () => {
  const records = {
    2: record(2, { finishedAt: stamp('2026-01-05') }),
    3: record(3, { finishedAt: stamp('2026-01-07') }),
  };
  const streak = studyStreak(records, [], '2026-01-09');
  assert.equal(streak.current, 0);
  assert.equal(streak.best, 1);
  assert.equal(streak.doneToday, false);
});
