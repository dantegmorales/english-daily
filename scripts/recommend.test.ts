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

const { PLAN, WEEKS, topicLessons, weekOf } = await import('../src/content');
const { isBackup, recoverBackup } = await import('../src/lib/backup');
const { createDraft } = await import('../src/lib/session');
const { addDays, today } = await import('../src/lib/storage');
const { recommendedLesson } = await import('../src/lib/recommend');

const OLD = '2026-01-05T12:00:00.000Z';
const NOW = new Date().toISOString();
const records = (list: number[], at = OLD): Record<number, SessionRecord> =>
  Object.fromEntries(list.map((n) => [n, { n, startedAt: at, finishedAt: at, seconds: 60, score: {}, wrong: [] }]));
const state = (done: number[], extra: Partial<AppState> = {}): AppState =>
  ({ v: 1, records: records(done), cards: {}, ...extra } as unknown as AppState);
const point = (lesson: number, extra: Partial<WeakPoint> = {}): WeakPoint =>
  ({ id: `S${lesson}`, name: 'Present perfect', mistakes: 4, answers: 10, lesson, lessonDone: false, ...extra });
const first = [PLAN[0]];
const beforeWeek = (week: number) => PLAN.filter((n) => weekOf(n) < week);
const grammar = topicLessons('grammar').map((s) => s.n);
const tenses = topicLessons('tenses').map((s) => s.n);

test('there is no recommendation before the diagnostic is done', () => {
  assert.equal(recommendedLesson(state([]), []), undefined);
  assert.equal(recommendedLesson(state([]), [point(314)]), undefined);
});

test('the first weak point that still needs its lesson is recommended, with the real number of mistakes', () => {
  const found = recommendedLesson(state(first), [point(319, { lessonDone: true }), point(314), point(317)]);
  assert.equal(found?.lesson.n, 314);
  assert.equal(found?.reason, 'You missed 4 answers about the present perfect.');
  assert.equal(found?.open, false);
  assert.equal(recommendedLesson(state(first), [point(999), point(314, { mistakes: 0 }), point(317)])?.lesson.n, 317);
});

test('the name of the point reads well inside the sentence', () => {
  const about = (name: string, mistakes = 1) => recommendedLesson(state(first), [point(314, { name, mistakes })])?.reason;
  assert.equal(about('Passive voice'), 'You missed 1 answer about the passive voice.');
  assert.equal(about('Pronouns: I, me, my, mine, myself', 2), 'You missed 2 answers about pronouns.');
  assert.equal(about('The subjunctive'), 'You missed 1 answer about the subjunctive.');
  assert.equal(about('You’re leaving? You did what?'), 'You missed 1 answer about “You’re leaving? You did what?”.');
});

test('a lesson finished today is not recommended again', () => {
  const st = state(first);
  Object.assign(st.records, records([314], NOW));
  assert.equal(recommendedLesson(st, [point(314), point(317)])?.lesson.n, 317);
});

test('new lessons go before a repeat, and a repeat is recommended only some days after the mistake', () => {
  const st = state([...first, 314]);
  const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
  assert.equal(recommendedLesson(st, [point(314, { last: NOW }), point(317)])?.lesson.n, 317);
  assert.equal(recommendedLesson(st, [point(314, { last: daysAgo(2) })])?.lesson.n, 314);
  assert.notEqual(recommendedLesson(st, [point(314, { last: daysAgo(20) })])?.lesson.n, 314);
});

test('with no mistakes, it is a lesson for the week of the plan, and the reason says so', () => {
  const found = recommendedLesson(state(beforeWeek(4)), []);
  assert.equal(found?.lesson.n, 319);
  assert.equal(found?.reason, 'It goes with the grammar of week 4 in your plan.');
  for (const { n } of WEEKS) {
    const lesson = recommendedLesson(state([...first, ...beforeWeek(n)]), [])?.lesson;
    assert.ok(lesson && ['grammar', 'tenses'].includes(lesson.topic!), `week ${n}`);
  }
});

test('with the lessons of the week done, it is the next one from B1, then the tenses, then the basic ones, then nothing', () => {
  const found = recommendedLesson(state([...beforeWeek(4), 319]), []);
  assert.equal(found?.lesson.n, 313);
  assert.equal(found?.reason, 'Next in Grammar.');
  assert.equal(recommendedLesson(state([...beforeWeek(4), ...grammar.filter((n) => n > 312)]), [])?.reason, 'Next in Verb tenses.');
  assert.equal(recommendedLesson(state([...beforeWeek(4), ...grammar.filter((n) => n > 312), ...tenses]), [])?.lesson.n, 301);
  assert.equal(recommendedLesson(state([...beforeWeek(4), ...grammar, ...tenses]), []), undefined);
});

test('an open draft of the lesson is something to continue', () => {
  const st = state(first);
  assert.equal(recommendedLesson({ ...st, active: createDraft(st, 314, true) }, [point(314)])?.open, true);
  assert.equal(recommendedLesson({ ...st, pausedSession: createDraft(st, 314, true) }, [point(314)])?.open, true);
  assert.equal(recommendedLesson({ ...st, active: createDraft(st, 317, true) }, [point(314)])?.open, false);
});

test('after the session of the day, only a mistake is a reason for one more lesson', () => {
  const st = state([]);
  Object.assign(st.records, records(first, NOW));
  assert.equal(recommendedLesson(st, []), undefined);
  assert.equal(recommendedLesson(st, [point(314)])?.lesson.n, 314);
});

test('"Not now" hides it only for that day', () => {
  const st = state(first, { recommendationHidden: today() });
  assert.equal(recommendedLesson(st, [point(314)]), undefined);
  assert.equal(recommendedLesson(st, [point(314)], addDays(today(), 1))?.lesson.n, 314);
});

test('old data without the new field loads the same, and a damaged value is dropped alone', () => {
  const old = { v: 1, records: records(first) };
  assert.ok(isBackup(old));
  assert.ok(isBackup({ ...old, recommendationHidden: '2026-12-23' }));
  assert.ok(!isBackup({ ...old, recommendationHidden: 'soon' }));
  assert.deepEqual(recoverBackup({ ...old, recommendationHidden: 5 })?.backup, old);
});
