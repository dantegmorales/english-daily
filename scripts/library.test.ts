import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { ActiveSession, AppState, SessionRecord } from '../src/lib/storage';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { parseContent } = await import('../src/lib/parser');
const { SESSIONS, TOPICS, WEEKS, PLAN, EXTRA_LESSONS, grammarOf, sessionName, topicLessons, topicTexts, weekOf } = await import('../src/content');
const { blocksFor, hasTwoParts, isSessionDone, keepsResult, nextSession, doneCount, sessionDoneToday, sessionLabel, sessionMinutes } = await import('../src/lib/plan');
const { doneInTopic, moreForToday, nextInTopic } = await import('../src/lib/library');
const { createDraft, finishRecord } = await import('../src/lib/session');

const now = new Date().toISOString();
const finished = (n: number, extra: Partial<SessionRecord> = {}): SessionRecord => ({ n, startedAt: now, finishedAt: now, seconds: 60, score: {}, wrong: [], ...extra });
const state = (...done: number[]): AppState => ({ records: Object.fromEntries(done.map((n) => [n, finished(n)])), cards: {} } as unknown as AppState);
const draft = (n: number, practice: boolean): ActiveSession => createDraft(state(), n, practice);
const topics = TOPICS.map((topic) => topic.id);

test('the parser reads the place, the code and the grammar note of a library lesson', () => {
  const [s] = parseContent(String.raw`
## S101 | Values that change | library | javascript/basic
READ:
First paragraph.
CODE: Two variables
const a = 1;
if (a) {

  run(a);
}
Q: What is it? | *A value | A type
GRAMMAR: Past simple
TIP: Use it for finished events.
FORM: Past simple | I worked. | I did not work. | Did you work?
EXAMPLE: I worked yesterday.
EXAMPLE: We did not deploy.
SIGNALS: yesterday, last week
WATCH: No “have” with “yesterday”.
`);
  assert.deepEqual([s.n, s.topic, s.unit, s.tag], [101, 'javascript', 'basic', 'library']);
  assert.deepEqual(s.reading, ['First paragraph.']);
  assert.deepEqual(s.code, { title: 'Two variables', code: 'const a = 1;\nif (a) {\n\n  run(a);\n}' });
  assert.equal(s.questions.length, 1, 'the code ends at the next tag');
  assert.deepEqual(s.grammar, {
    grammar: 'Past simple', tip: 'Use it for finished events.', examples: ['I worked yesterday.', 'We did not deploy.'],
    watchOut: 'No “have” with “yesterday”.', signals: 'yesterday, last week',
    forms: [{ name: 'Past simple', yes: 'I worked.', no: 'I did not work.', question: 'Did you work?' }],
  });
  assert.throws(() => parseContent('## S101 | T | library | tenses/past\nFORM: Past simple | I worked.'), /bad FORM/);
});

test('a session takes its grammar from its own note, from another lesson or from a week', () => {
  const [week, lesson] = parseContent('## S102 | T | library | javascript/basic\nGRAMMAR: week 4\n## S202 | T | library | javascript/basic\nGRAMMAR: S151\nWORDS: deploy ; bug');
  assert.deepEqual([week.grammarWeek, week.grammarLesson, week.grammar], [4, undefined, undefined]);
  assert.deepEqual([lesson.grammarWeek, lesson.grammarLesson, lesson.reuse], [undefined, 151, ['deploy', 'bug']]);
  assert.equal(grammarOf(week), WEEKS[3]);
  assert.equal(grammarOf(lesson), SESSIONS[151].grammar);
  assert.equal(grammarOf(SESSIONS[151]), SESSIONS[151].grammar);
  assert.equal(grammarOf(SESSIONS[9]), WEEKS[weekOf(9) - 1]);
  for (const s of Object.values(SESSIONS)) assert.ok(grammarOf(s)?.grammar, `S${s.n} has a grammar`);
});

test('the library is keyboard work only, out of the weeks and out of the count of the plan', () => {
  assert.deepEqual(blocksFor(101).map((b) => b.id), ['read', 'words', 'focus', 'write']);
  assert.deepEqual(blocksFor(201).map((b) => b.id), ['read', 'write']);
  assert.deepEqual([sessionMinutes(101), sessionMinutes(201)], [30, 15]);
  assert.deepEqual([hasTwoParts(101), hasTwoParts(201), hasTwoParts(2), hasTwoParts(4)], [false, false, true, true]);
  assert.equal(weekOf(101), 0);
  assert.equal(sessionName(101), 'JavaScript lesson');
  assert.equal(sessionName(201), 'JavaScript reading');
  assert.equal(sessionName(4), 'Extra lesson');
  assert.equal(sessionName(5), 'Session 4');
  assert.equal(sessionLabel(101), 'JavaScript, basic');
  const s = state(101, 201);
  assert.equal(doneCount(s), 0);
  assert.equal(nextSession(s), 1);
  assert.equal(sessionDoneToday(s), false, 'the session of the plan is still to do');
  assert.equal(sessionDoneToday(state(1)), true);
});

test('the first time in an extra or library session keeps the result, and a repeat does not', () => {
  const extra = EXTRA_LESSONS[0];
  for (const n of [extra, 101, 201]) {
    assert.equal(keepsResult(state(), draft(n, true)), true, `S${n}, first time`);
    assert.equal(keepsResult(state(n), draft(n, true)), false, `S${n}, repeat`);
  }
  assert.equal(keepsResult(state(), draft(PLAN[1], false)), true);
  assert.equal(keepsResult(state(), draft(PLAN[1], true)), false, 'practice of a plan session');
  // The saved record of a session with one part is complete.
  assert.equal(isSessionDone(finishRecord(draft(201, true), 4, undefined, now)), true);
});

test('the next session of a topic is of the same kind first, and never the same session', () => {
  for (const topic of topics) {
    const [lessons, texts] = [topicLessons(topic), topicTexts(topic)];
    if (!lessons.length || !texts.length) continue;
    const all = [...lessons, ...texts].map((s) => s.n);
    assert.equal(nextInTopic(state(), topic, lessons[0].n)?.n, (lessons[1] ?? texts[0]).n);
    assert.equal(nextInTopic(state(), topic, texts[0].n)?.n, (texts[1] ?? lessons[0]).n);
    assert.equal(nextInTopic(state(...lessons.map((s) => s.n)), topic, lessons[0].n)?.n, texts[0].n, 'the other kind when one kind is done');
    assert.equal(nextInTopic(state(...all), topic, all[0]), undefined);
    assert.equal(doneInTopic(state(...all), topic), all.length);
    assert.equal(doneInTopic(state(1, 2), topic), 0);
  }
});

test('after the session of the day, the app offers short texts of different topics that are not done', () => {
  const first = moreForToday(state());
  assert.ok(first.length > 0 && first.length <= 3);
  assert.equal(new Set(first.map((s) => s.topic)).size, first.length);
  const next = moreForToday(state(first[0].n));
  assert.ok(!next.some((s) => s.n === first[0].n));
  assert.deepEqual(moreForToday(state(...topics.flatMap((id) => topicTexts(id).map((s) => s.n)))), []);
});
