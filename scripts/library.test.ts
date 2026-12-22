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
const { readingSteps, readingStepIndex } = await import('../src/lib/readingSteps');
const { resumePoint } = await import('../src/lib/resume');
const { buildBreak, itemKey, itemFromKey } = await import('../src/lib/breaks');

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

test('the parser reads a grammar lesson: its Spanish name, the marked text, the table, the pairs, the sentences to order and the key words', () => {
  const [s, plain] = parseContent(String.raw`
## S306 | Past simple and used to | library | grammar/basic | pasado simple y hábitos del pasado
READ:
Lucía *worked* at a bank. She *used to take* two buses.

Now she works from home.
Q: What is true? | *She worked at a bank | She works at a bank
TIP: Use *used to* for a habit of the past.
TABLE: Form | Past simple | Used to
ROW: + | I *worked* there. | I *used to work* there.
ROW: − | I *did not work* there. | I *did not use to work* there.
EXAMPLE: I *used to work* at a bank.
PAIR: Antes tomaba dos camiones. | I *used to take* two buses.
WATCH: "I use to work there" ✗ → "I *used to* work there" ✓
ORDER: We used to print every report. | Antes imprimíamos todos los reportes.
ORDER: Did you use to work with Marco? | ¿Antes trabajabas con Marco?
KEYS: used to; did not use to ; ago
## S101 | A lesson | library | javascript/basic
READ:
A text with one *star*.
`);
  assert.equal(s.es, 'pasado simple y hábitos del pasado');
  assert.deepEqual([s.topic, s.unit], ['grammar', 'basic']);
  assert.deepEqual(s.marked, ['Lucía *worked* at a bank. She *used to take* two buses.', 'Now she works from home.']);
  assert.deepEqual(s.reading, ['Lucía worked at a bank. She used to take two buses.', 'Now she works from home.'], 'the plain text has no asterisks');
  assert.equal(s.grammar?.grammar, 'Past simple and used to', 'the title of the lesson names its grammar');
  assert.deepEqual(s.grammar?.table, {
    head: ['Form', 'Past simple', 'Used to'],
    rows: [['+', 'I *worked* there.', 'I *used to work* there.'], ['−', 'I *did not work* there.', 'I *did not use to work* there.']],
  });
  assert.deepEqual(s.grammar?.pairs, [{ es: 'Antes tomaba dos camiones.', en: 'I *used to take* two buses.' }]);
  assert.deepEqual(s.orders, [
    { id: 's306-o1', sentence: 'We used to print every report.', es: 'Antes imprimíamos todos los reportes.' },
    { id: 's306-o2', sentence: 'Did you use to work with Marco?', es: '¿Antes trabajabas con Marco?' },
  ]);
  assert.deepEqual(s.keys, ['used to', 'did not use to', 'ago']);
  // Only a grammar lesson marks its text.
  assert.deepEqual([plain.marked, plain.reading, plain.es], [undefined, ['A text with one *star*.'], undefined]);
  // A row needs as many cells as the head of its table. A pair and a sentence to order need their two parts.
  const lesson = (line: string) => `## S306 | T | library | grammar/basic | t\nTABLE: A | B\n${line}`;
  assert.throws(() => parseContent(lesson('ROW: only one')), /bad ROW/);
  assert.throws(() => parseContent('## S306 | T | library | grammar/basic | t\nROW: no | table'), /bad ROW/);
  assert.throws(() => parseContent(lesson('PAIR: solo español')), /bad PAIR/);
  assert.throws(() => parseContent(lesson('ORDER: No Spanish here.')), /bad ORDER/);
  // An empty cell and an empty Spanish side would show an empty place on the page.
  assert.throws(() => parseContent(lesson('ROW: one | ')), /bad ROW/);
  assert.throws(() => parseContent(lesson('PAIR: | Only English.')), /bad PAIR/);
});

test('the parser stops at a line that the app would drop or read in a wrong way', () => {
  const lesson = (line: string) => `## S306 | T | library | grammar/basic | t\nTABLE: A | B\n${line}`;
  // A typo in a tag: the line has no tag, so it would be lost with no message.
  for (const line of ['Row: one | two', 'EXAMPLE : I *worked* there.', 'PAIRS: Hola. | Hello.']) {
    assert.throws(() => parseContent(lesson(line)), /a line without a tag/, line);
  }
  // Inside a text or a code sample, a line needs no tag.
  const [s] = parseContent('## S101 | T | library | javascript/basic\nREAD:\nOne line.\n\nRow: this is text.\nCODE: sample.js\nconst a = 1;\n  Row: code too\nQ: Which? | *One | Two | Three');
  assert.deepEqual(s.reading, ['One line.', 'Row: this is text.']);
  assert.equal(s.code?.code, 'const a = 1;\n  Row: code too');
  // A gap without its answer, or with "=" and no spaces: pieces of the sentence would be the answers.
  assert.throws(() => parseContent(lesson('GAP: My boss looks young, but she ___ fifty years old. | be (present)')), /bad GAP/);
  assert.throws(() => parseContent(lesson('GAP: She ___ fifty years old.=is | be (present)')), /bad GAP/);
  // Two options with an asterisk: the first one would be the right answer.
  assert.throws(() => parseContent(lesson("Q: Whose eggs are gone? | *Sam's* eggs | *Omar's eggs | Ingrid's eggs")), /two options with an asterisk/);
  assert.equal(parseContent(lesson("Q: Whose eggs are gone? | Sam's eggs | *Omar's eggs | Ingrid's eggs"))[0].questions[0].kind, 'mc');
});

test('a grammar lesson takes 20 minutes: the text, the practice and the writing', () => {
  assert.deepEqual(blocksFor(306).map((b) => [b.id, b.minutes]), [['read', 3], ['focus', 11], ['write', 6]]);
  assert.equal(sessionMinutes(306), 20);
  assert.equal(hasTwoParts(306), false);
  assert.equal(weekOf(306), 0);
  assert.equal(sessionName(306), 'Grammar lesson');
  assert.equal(sessionName(347), 'Questions lesson');
  assert.equal(sessionLabel(306), 'Grammar, basic (A1–A2)', 'the levels stay in capitals');
  assert.equal(sessionLabel(347), 'Questions, order and structure');
  // The help of a block does not name a week or words to tap, because a grammar lesson has neither.
  const help = Object.fromEntries(blocksFor(306).map((b) => [b.id, b.help]));
  assert.match(help.read, /words in color/);
  assert.doesNotMatch(help.focus, /week/i);
  assert.doesNotMatch(Object.fromEntries(blocksFor(101).map((b) => [b.id, b.help])).focus, /week/i);
  assert.match(Object.fromEntries(blocksFor(9).map((b) => [b.id, b.help])).focus, /of the week/);
  for (const n of [306, 333, 347]) {
    assert.equal(keepsResult(state(), draft(n, true)), true, `S${n}, first time`);
    assert.equal(keepsResult(state(n), draft(n, true)), false, `S${n}, repeat`);
    assert.equal(grammarOf(SESSIONS[n]), SESSIONS[n].grammar);
  }
});

test('the text of a grammar lesson is one page with its questions, and the saved place stays valid', () => {
  const s = SESSIONS[306];
  const steps = readingSteps(s);
  assert.deepEqual(steps.map((step) => step.kind), ['read', ...s.questions.map((q) => q.kind)]);
  assert.deepEqual(steps[0], { kind: 'read', id: 'text', paragraphs: s.marked, part: 1 });
  assert.ok(s.marked!.some((paragraph) => paragraph.includes('*')) && !s.reading.some((paragraph) => paragraph.includes('*')));
  assert.equal(readingStepIndex(steps, undefined, undefined), 0);
  assert.equal(readingStepIndex(steps, s.questions[1].id, 0), 2, 'the saved step wins');
  assert.equal(readingStepIndex(steps, 'a step that is gone', 1), 1, 'an old position is not moved: there is no main idea step');
  assert.equal(readingStepIndex(steps, undefined, 99), steps.length - 1);
  // A lesson of a topic still reads paragraph by paragraph.
  const topic = readingSteps(SESSIONS[101]);
  assert.deepEqual(topic[0], { kind: 'read', id: 'paragraph-0', paragraphs: [SESSIONS[101].reading[0]], part: 1 });
  assert.ok(topic.some((step) => step.kind === 'main-idea'));

  const open = draft(306, true);
  assert.equal(resumePoint(open).label, 'Reading · the text');
  assert.equal(resumePoint({ ...open, scratch: { '0:readingStage': s.questions[0].id } }).label, `Reading · question 1 of ${s.questions.length}`);
  assert.equal(resumePoint({ ...open, step: 1 }).label, 'Language focus · exercise 1');
});

test('a break takes the sentence to order of a grammar lesson with its Spanish, and finds it again by its key', () => {
  const st = { ...state(306), parked: [], breakLogs: [], settings: {} } as unknown as AppState;
  const orders = ['a', 'b', 'c', 'd'].flatMap((seed) => buildBreak(st, 10, seed).items).filter((item) => item.kind === 'order');
  assert.ok(orders.length > 0, 'a long break has a sentence to order');
  for (const item of orders) {
    assert.deepEqual(item, { kind: 'order', n: 306, sentence: SESSIONS[306].orders![0].sentence, es: SESSIONS[306].orders![0].es });
    assert.deepEqual(itemFromKey(itemKey(item), [306]), item);
  }
});
