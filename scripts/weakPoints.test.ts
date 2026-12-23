import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AppState, SessionRecord } from '../src/lib/storage';

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });
const { SESSIONS, WEEKS } = await import('../src/content');
const { mixedSituations } = await import('../src/content/mixedPractice');
const { OTHER_GRAMMAR, SITUATIONS, WEEK_LESSON, lessonFor, weakPoints } = await import('../src/lib/weakPoints');

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const record = (n: number, wrong: string[], days = 1, score: SessionRecord['score'] = {}): SessionRecord =>
  ({ n, startedAt: ago(days), part1FinishedAt: ago(days), part2FinishedAt: ago(days), finishedAt: ago(days), seconds: 60, score, wrong });
const state = (...records: SessionRecord[]) => ({ v: 1, records: Object.fromEntries(records.map((r) => [r.n, r])) }) as unknown as AppState;
const focus = (errors: number, gaps: number): SessionRecord['score'] => ({ errors: [0, errors], gaps: [0, gaps] });

test('the tables name exercises, situations and lessons that exist', () => {
  assert.deepEqual(Object.keys(WEEK_LESSON).map(Number), WEEKS.map((week) => week.n));
  const lessons = [...Object.values(WEEK_LESSON), ...Object.values(SITUATIONS), ...Object.keys(OTHER_GRAMMAR).map(Number)];
  for (const n of lessons) if (n) assert.ok(SESSIONS[n]?.grammar, `S${n}`);
  const exercises = new Set(Object.values(SESSIONS).flatMap((s) => [...s.errors, ...s.gaps].map((item) => item.id)));
  const ids = Object.values(OTHER_GRAMMAR).flat();
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(exercises.has(`s${id}`), id);
  const situations = new Set(WEEKS.flatMap((week) => mixedSituations(week.n).map((s) => s.question.id)));
  for (const id of Object.keys(SITUATIONS)) assert.ok(situations.has(id), id);
});

test('no data, old records and unknown sessions give no error', () => {
  assert.deepEqual(weakPoints(state()), []);
  const old = { n: 23, startedAt: ago(9) } as SessionRecord;
  assert.deepEqual(weakPoints(state(old, record(999, ['s999-e1', 's23-e99', 'order', 'v:cache']))), []);
});

test('reading questions, words and situations about meaning do not count', () => {
  const ids = ['s23-q1', 's1-q3', 's34-g2', 'mixed-clarify-scope'];
  for (const id of ids) assert.equal(lessonFor(id), 0, id);
  assert.deepEqual(weakPoints(state(record(28, ids))), []);
});

test('a week, a topic lesson and the grammar lesson are one point', () => {
  const [point, ...rest] = weakPoints(state(
    record(23, ['s23-e1'], 5, focus(4, 4)), record(105, ['s105-e1'], 4, focus(4, 4)), record(319, ['s319-g1', 's319-g2'], 3, focus(6, 8)),
  ));
  assert.equal(rest.length, 0);
  assert.deepEqual({ ...point, last: undefined }, { id: 'S319', name: 'Passive voice', mistakes: 4, answers: 30, last: undefined, lesson: 319, lessonDone: true });
});

test('a mistake about other grammar goes to the lesson that explains it', () => {
  assert.equal(lessonFor('s9-e1'), 311);
  assert.equal(lessonFor('s9-e2'), 305);
  assert.equal(lessonFor('s157-e1'), 314);
});

test('the weekly review adds its mistakes to the week of the exercise', () => {
  const [passive, conditional] = weakPoints(state(record(23, ['s23-e1'], 9, focus(4, 4)), record(35, ['s23-e1', 'mixed-usual-failure'], 2)));
  assert.deepEqual([passive.lesson, passive.mistakes, passive.answers], [319, 2, 9]);
  assert.deepEqual([conditional.lesson, conditional.mistakes, conditional.answers], [317, 1, 1]);
  assert.equal(passive.last!.slice(0, 10), ago(2).slice(0, 10));
});

test('more mistakes and recent mistakes go first', () => {
  const four = ['s23-e1', 's23-e2', 's23-g1', 's23-g2'];
  assert.deepEqual(weakPoints(state(record(23, four, 2, focus(4, 4)), record(44, ['s44-e1'], 2, focus(4, 4)))).map((p) => p.lesson), [319, 322]);
  assert.deepEqual(weakPoints(state(record(23, ['s23-e1'], 60, focus(4, 4)), record(44, ['s44-e1'], 2, focus(4, 4)))).map((p) => p.lesson), [322, 319]);
});

test('one answer proves little: 1 mistake in 1 goes after 2 in 8', () => {
  const points = weakPoints(state(record(35, ['s23-e1'], 2), record(44, ['s44-e1', 's44-e2'], 2, focus(4, 4))));
  assert.deepEqual(points.map((p) => [p.lesson, p.mistakes, p.answers]), [[322, 2, 8], [319, 1, 1]]);
});

test('a point goes down after its lesson went well, and not before new mistakes', () => {
  const passive = record(23, ['s23-e1', 's23-e2', 's23-g1', 's23-g2'], 10, focus(4, 4));
  const other = record(44, ['s44-e1'], 10, focus(4, 4));
  const order = (...records: SessionRecord[]) => weakPoints(state(passive, other, ...records)).map((p) => [p.lesson, p.lessonDone]);
  assert.deepEqual(order(record(319, [], 5, focus(6, 8))), [[322, false], [319, true]]);
  assert.deepEqual(order(record(319, ['s319-e1', 's319-e2', 's319-e3', 's319-g1'], 5, focus(6, 8))), [[319, true], [322, false]]);
  assert.deepEqual(order(record(319, [], 20, focus(6, 8))), [[319, false], [322, false]]);
});

test('the later question about the grammar of a week counts', () => {
  const day = ago(3).slice(0, 10);
  const s = { ...state(), goalAttempts: {
    'grammar:4': { day, correct: false, hinted: false }, 'grammar:7': { day, correct: true, hinted: false }, 'goal:4:first': { day, correct: false, hinted: false },
  } } as AppState;
  assert.deepEqual(weakPoints(s).map((p) => [p.lesson, p.mistakes, p.answers]), [[319, 1, 1]]);
});
