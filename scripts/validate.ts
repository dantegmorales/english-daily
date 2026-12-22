// Content validator: pnpm validate
// Shows only some sessions or files: pnpm validate S8 S9 week02 react
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseContent } from '../src/lib/parser';
import {
  DIAGNOSTIC, FINAL_SESSION, CONTENT_SESSIONS, TOTAL_SESSIONS, SESSIONS_PER_WEEK, SESSIONS, WEEKS, EXTRA_LESSONS, TOPICS, TENSES,
  isAiDay, isGrammarLesson, isSaturday, isShortText, isTopicLesson, topicOf, weekOf, weekSessions,
} from '../src/content';
import type { MCQuestion, SessionContent } from '../src/content';
import { LINKS, linksOf, type LinkKind } from '../src/content/links';
import { mixedSituations } from '../src/content/mixedPractice';
import { highlightTerms, hintGivesAnswer, optionOrder, splitSentences, usesTerm, wordCount } from '../src/lib/text';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../src/content');
const files = readdirSync(dir).filter((f) => /^week\d+\.ts$/.test(f)).sort();
const only = process.argv.slice(2);
const problems: string[] = [];
const seenTerms = new Map<string, number>();
const seenSessions = new Set([DIAGNOSTIC.n]);
const words: number[] = [];
let missingReadCheck = 0;

const isMc = (q: SessionContent['questions'][number]): q is MCQuestion => q.kind === 'mc';
const lengths = (q: MCQuestion) => ({ right: q.options[q.answer].length, wrong: q.options.filter((_, i) => i !== q.answer).map((o) => o.length) });

/** The right option of a question, and the options as a group. */
function checkOptions(q: MCQuestion, p: (m: string) => void, atLeast = 3) {
  if (q.answer < 0 || q.options.length < atLeast) return p(`bad MC "${q.prompt}"`);
  if (new Set(q.options.map((o) => o.toLowerCase())).size !== q.options.length) p(`two equal options in "${q.prompt}"`);
  const { right, wrong } = lengths(q);
  if (right > Math.max(...wrong) * 1.15 + 3) p(`the right option is much longer than the others in "${q.prompt}"`);
}

/** Over many questions, nobody should be able to find the right option by its length. */
function checkLengths(where: string, all: MCQuestion[], most = 0.4) {
  const questions = all.filter((q) => q.options[q.answer] !== undefined); // a question without a right option is a bad MC already
  if (questions.length < 4) return;
  const share = (test: (q: MCQuestion) => boolean) => questions.filter(test).length / questions.length;
  const longest = share((q) => lengths(q).right > Math.max(...lengths(q).wrong));
  const shortest = share((q) => lengths(q).right < Math.min(...lengths(q).wrong));
  const percent = (value: number) => `${Math.round(value * 100)} %`;
  if (longest > most) problems.push(`${where}: the right option is the longest one in ${percent(longest)} of the questions (${percent(most)} at most)`);
  if (shortest > most + 0.1) problems.push(`${where}: the right option is the shortest one in ${percent(shortest)} of the questions (${percent(most + 0.1)} at most)`);
}

/** The placement test and the final test: the same size and the same parts, with different questions. */
function checkPlacement(s: SessionContent) {
  const p = (m: string) => problems.push(`S${s.n} ${s.title}: ${m}`);
  const mc = s.questions.filter(isMc);
  if (mc.length !== 24) p(`expected 24 placement questions, found ${mc.length}`);
  if (mc.filter((q) => q.prompt.startsWith('(Text)')).length !== 5) p('expected 5 questions about the text');
  if (!s.reading.length || !s.write?.model || !s.mock?.questions.length) p('missing reading, writing model or interview questions');
  for (const q of mc) checkOptions(q, p);
  // On the page each question has its own order of options (optionOrder). In a test, the place of the right one must not help.
  const sure = mc.filter((q) => q.options[q.answer] !== undefined);
  const places = sure.map((q) => optionOrder(q.options.length, q.id).indexOf(q.answer));
  const whatToDo = 'move the right option in the file in some of these questions, or change ORDER_SEED in src/lib/text.ts';
  for (let place = 0; place < 4; place++) {
    const times = places.filter((x) => x === place).length;
    const expected = sure.reduce((sum, q) => sum + (place < q.options.length ? 1 / q.options.length : 0), 0);
    if (times > expected + 2.5) p(`on the page, the right option is in place ${place + 1} in ${times} of ${places.length} questions: ${whatToDo}`);
  }
  if (places.some((place, i) => i >= 3 && places.slice(i - 3, i).every((x) => x === place))) p(`on the page, the right option is in the same place four times in a row: ${whatToDo}`);
}

/** Each word of a session shows its meaning in the reading, and the model text uses two of them or more. */
function checkWords(s: SessionContent, p: (m: string) => void) {
  const highlighted = new Set(s.reading.flatMap((text) => highlightTerms(text, s.vocab)).flatMap((part) => (typeof part === 'string' ? [] : [part.word.id])));
  for (const v of s.vocab) if (!highlighted.has(v.id)) p(`the word is not in the reading, so it cannot be highlighted: "${v.term}"`);
  if (!s.write?.model) return p('missing WRITE');
  const used = s.vocab.filter((v) => usesTerm(v.term, s.write!.model));
  if (used.length < 2) p(`the model text uses ${used.length} of the words of the lesson (2 at least)`);
}

/** The rules of every lesson with a reading, words, exercises and a writing task. */
function checkLesson(s: SessionContent, p: (m: string) => void, size = { mc: 2, errors: 4, gaps: 4 }) {
  words.push(wordCount(s.reading.join(' ')));
  if (s.reading.length < 3) p(`reading has ${s.reading.length} paragraphs`);
  const mc = s.questions.filter(isMc);
  const open = s.questions.filter((q) => q.kind === 'open');
  if (mc.length !== size.mc || open.length !== 1) p(`questions mc=${mc.length} open=${open.length}`);
  for (const q of mc) checkOptions(q, p);
  for (const q of open) if (q.kind === 'open' && !q.model) p(`open w/o model "${q.prompt}"`);
  if (s.vocab.length !== 6) p(`vocab=${s.vocab.length}`);
  for (const v of s.vocab) {
    if (!v.term || !v.es || !v.def || !v.example) p(`vocab incomplete "${v.term}"`);
    const key = v.term.toLowerCase();
    if (seenTerms.has(key)) p(`duplicate term "${v.term}" (also S${seenTerms.get(key)})`);
    seenTerms.set(key, s.n);
  }
  checkWords(s, p);
  if (s.errors.length !== size.errors) p(`errors=${s.errors.length}`);
  for (const e of s.errors) if (!e.why) p(`error without why: ${e.wrong}`);
  if (s.gaps.length !== size.gaps) p(`gaps=${s.gaps.length}`);
  for (const g of s.gaps) {
    if (!g.hint) p(`gap without hint: ${g.before}___`);
    else if (hintGivesAnswer(g.hint, g.answers)) p(`the hint gives the answer: ${g.before}___${g.after} = ${g.answers.join(', ')} | ${g.hint}`);
  }
  if (!s.readCheck) missingReadCheck++;
  if (!s.speak || !s.speak.kind || !s.speak.aiRole || !s.speak.userRole || !s.speak.situation || !s.speak.goal) p('incomplete SPEAK');
}

/** One point of grammar (S301…): a short text with the grammar in color, the explanation, 17 exercises and a text to write. */
function checkGrammar(s: SessionContent, p: (m: string) => void) {
  const { grammar: note, orders = [], keys = [], marked = [] } = s;
  if (!s.es) p('the header needs the name in Spanish at the end');
  if (marked.length < 2 || marked.length > 12) p(`the reading has ${marked.length} paragraphs (2 to 12)`);
  if (marked.reduce((sum, text) => sum + text.split('*').length - 1, 0) < 8 || marked.some((text) => text.split('*').length % 2 === 0)) p('mark the grammar of the reading with *asterisks*, four times or more, and in pairs');
  const mc = s.questions.filter(isMc);
  if (mc.length !== 2 || s.questions.length !== 2) p(`questions=${s.questions.length} (2 with options)`);
  for (const q of mc) checkOptions(q, p);
  if (!note?.tip || !note.watchOut || note.examples.length < 3) return p('the note needs TIP, WATCH and three or more EXAMPLE lines');
  const tip = wordCount(note.tip);
  if (tip < 30 || tip > 90) p(`TIP has ${tip} words (30 to 90)`);
  if (!note.table || note.table.head.length < 2 || note.table.head.length > 3 || note.table.rows.length < 3 || note.table.rows.length > 9) p('TABLE needs 2 or 3 columns, and 3 to 9 rows');
  if (!note.pairs || note.pairs.length < 3) p('three or more PAIR lines');
  if (!note.examples[0].includes('*') || wordCount(note.examples[0]) > 9) p('the first EXAMPLE is in the list of the Library: 9 words at most, with the grammar between *asterisks*');
  const noted = [note.tip, note.watchOut, ...note.examples, ...(note.table?.rows.flat() ?? []), ...(note.pairs ?? []).map((pair) => pair.en), ...s.errors.map((e) => e.why)];
  for (const text of noted) if (text.split('*').length % 2 === 0) p(`an asterisk without its pair: "${text}"`);
  // The other parts are shown as plain text: an asterisk there would be on the page, and in an answer it would be a part of the answer.
  const plainParts = [
    s.title, ...mc.flatMap((q) => [q.prompt, ...q.options]), ...s.gaps.flatMap((g) => [g.before, g.after, g.hint, ...g.answers]),
    ...s.errors.flatMap((e) => [e.before, e.wrong, e.right, e.after]), ...orders.flatMap((o) => [o.sentence, o.es]), ...keys,
    s.write?.prompt, s.write?.model, s.speak?.aiRole, s.speak?.userRole, s.speak?.situation, s.speak?.goal, note.signals,
    ...(note.table?.head ?? []), ...(note.pairs ?? []).map((pair) => pair.es),
  ];
  for (const text of plainParts) if (text?.includes('*')) p(`an asterisk in a part that has no color: "${text}"`);
  if (s.errors.length !== 6 || s.errors.some((e) => !e.why || wordCount(e.why) > 14)) p(`errors=${s.errors.length} (6, each with a reason of 14 words at most)`);
  if (s.gaps.length !== 8) p(`gaps=${s.gaps.length} (8)`);
  for (const g of s.gaps) if (!g.hint || hintGivesAnswer(g.hint, g.answers)) p(`a gap needs a hint that does not give the answer: ${g.before}___${g.after} = ${g.answers.join(', ')} | ${g.hint}`);
  if (orders.length !== 3) p(`orders=${orders.length} (3)`);
  for (const o of orders) {
    const size = o.sentence.split(/\s+/).length;
    if (size < 5 || size > 12 || !/[.!?]$/.test(o.sentence) || splitSentences(o.sentence).length > 1) p(`ORDER needs one sentence of 5 to 12 words: "${o.sentence}"`);
  }
  if (!s.speak?.kind || !s.speak.aiRole || !s.speak.userRole || !s.speak.situation || !s.speak.goal) p('incomplete SPEAK');
  if (keys.length < 3 || keys.length > 6) p('KEYS needs 3 to 6 words or phrases');
  const used = keys.filter((key) => usesTerm(key, s.write?.model ?? ''));
  if (used.length < 2) p(`the model text uses ${used.length} of the KEYS (2 at least)`);
}

/** The rules of the library: full lessons (S101…), short texts (S201…) and points of grammar (S301…) about a topic. */
function checkLibrary(s: SessionContent, file: string, p: (m: string) => void) {
  if (s.tag !== 'library' || s.topic !== file || !topicOf(s.topic)?.units.some((u) => u.id === s.unit)) {
    return p(`the header needs "library | ${file}/<unit>", with a unit of the topic`);
  }
  const tenses = s.topic === 'tenses';
  if (isTopicLesson(s.n)) {
    checkLesson(s, p, tenses ? { mc: 3, errors: 6, gaps: 8 } : { mc: 3, errors: 4, gaps: 4 });
    if (!s.readCheck) p('missing READ-CHECK');
  } else if (isShortText(s.n)) {
    const mc = s.questions.filter(isMc);
    if (mc.length !== 4 || mc.length !== s.questions.length) p('a short text has 4 questions with options');
    for (const q of mc) checkOptions(q, p);
    const missing = s.reuse?.filter((term) => !s.vocab.some((v) => v.term.toLowerCase() === term.toLowerCase())) ?? [];
    if (missing.length) p(`WORDS has terms that no lesson teaches: ${missing.join(', ')}`);
    if (!s.reuse || s.reuse.length < 4 || s.reuse.length > 5) p('WORDS needs 4 or 5 terms');
    checkWords(s, p);
  } else if (isGrammarLesson(s.n)) {
    checkGrammar(s, p);
  } else p('a library session is S101…S199, S201…S299 or S301…S399');

  const [least, most] = isShortText(s.n) ? [100, 220] : isGrammarLesson(s.n) ? [80, 180] : [130, 290];
  const size = wordCount(s.reading.join(' '));
  if (size < least || size > most) p(`the reading has ${size} words (${least} to ${most})`);
  for (const sentence of s.reading.flatMap(splitSentences)) if (wordCount(sentence) > 30) p(`a sentence with more than 30 words: "${sentence.slice(0, 60)}…"`);
  const model = wordCount(s.write?.model ?? '');
  if (model < 30 || model > 100) p(`the model text has ${model} words (30 to 100)`);
  if (s.code && (!s.code.title || !s.code.code || s.code.code.split('\n').length > 16 || s.code.code.split('\n').some((line) => line.length > 64))) {
    p('CODE needs a title, and 16 lines of 64 characters at most');
  }
  const own = s.grammar;
  if (isGrammarLesson(s.n)) return;
  if (own ? !own.grammar || !own.tip || own.examples.length < 3 || !own.watchOut || !own.forms || !own.signals
    : s.grammarLesson ? !SESSIONS[s.grammarLesson]?.grammar : !WEEKS[(s.grammarWeek ?? 0) - 1]) p('GRAMMAR needs "week N", a lesson with its own grammar note ("S151"), or a complete note');
}

checkPlacement(DIAGNOSTIC);
for (const f of files) {
  const raw = readFileSync(join(dir, f), 'utf8');
  const body = raw.slice(raw.indexOf('`') + 1, raw.lastIndexOf('`'));
  if (body.includes('${')) problems.push(`${f}: contains \${`);
  if (body.includes('`')) problems.push(`${f}: contains backtick`);
  if (/\bHmm\b/.test(body)) problems.push(`${f}: contains a draft note (Hmm)`);
  const week = Number(f.match(/\d+/)![0]);
  const sessions = parseContent(body);
  for (const s of sessions) {
    if (seenSessions.has(s.n)) problems.push(`S${s.n}: duplicate session`);
    seenSessions.add(s.n);
    const expectedWeek = weekOf(s.n);
    if (expectedWeek !== week) problems.push(`S${s.n} is in ${f} but belongs to week ${expectedWeek}`);
    const p = (m: string) => problems.push(`S${s.n} ${s.title}: ${m}`);
    if (isAiDay(s.n) && s.tag !== 'ai') p('AI day must use the ai tag');
    if (s.tag === 'ai' && !isAiDay(s.n)) p('ai sessions belong on the AI day');
    if (s.reference && (!s.reference.title || !s.reference.paragraphs.length)) p('REFERENCE needs a title and content');
    if (s.readCheck && (!Number.isInteger(s.readCheck.after) || s.readCheck.after < 1 || s.readCheck.after >= s.reading.length || !s.readCheck.prompt || !s.readCheck.answer)) {
      p('READ-CHECK needs a prompt and answer after a paragraph in the middle of the reading');
    }
    if (s.speak?.usesReading && !s.reading.length) p('SPEAK-READ needs a reading passage');
    if (s.write?.usesReading && !s.reading.length) p('WRITE-READ needs a reading passage');
    if (isSaturday(s.n)) {
      if (!s.talk) p('missing TALK');
      if (!s.mock || s.mock.questions.length < 4) p('MOCK needs ≥4 questions');
      if (s.n === FINAL_SESSION) {
        checkPlacement(s);
        if (s.write?.prompt !== DIAGNOSTIC.write?.prompt) p('WRITE must be the task of S1, so the two texts compare fairly');
        const first = new Set(DIAGNOSTIC.questions.map((q) => q.prompt));
        for (const q of s.questions) if (first.has(q.prompt)) p(`the placement test of S1 has the same question: "${q.prompt}"`);
        const size = [DIAGNOSTIC, s].map((x) => wordCount(x.reading.join(' ')));
        if (Math.abs(size[0] - size[1]) > size[0] * 0.1) p(`the text has ${size[1]} words, and the one of S1 has ${size[0]}`);
      }
      continue;
    }
    checkLesson(s, p);
  }
  checkLengths(f, sessions.filter((s) => s.n !== FINAL_SESSION).flatMap((s) => s.questions.filter(isMc)));
}

// The library: one file for each topic.
for (const topic of TOPICS) {
  const f = `library/${topic.id}.ts`;
  const raw = readFileSync(join(dir, f), 'utf8');
  const body = raw.slice(raw.indexOf('`') + 1, raw.lastIndexOf('`'));
  if (/`|\$\{/.test(body)) problems.push(`${f}: contains a backtick or \${`);
  const sessions = parseContent(body);
  for (const s of sessions) {
    if (seenSessions.has(s.n)) problems.push(`S${s.n}: duplicate session`);
    seenSessions.add(s.n);
    // The content index adds the words of a short text.
    checkLibrary({ ...s, vocab: SESSIONS[s.n].vocab }, topic.id, (m) => problems.push(`S${s.n} ${s.title}: ${m}`));
  }
  for (const unit of topic.units) {
    const here = sessions.filter((s) => s.unit === unit.id);
    const complete = here.some((s) => isGrammarLesson(s.n)) || (here.some((s) => isTopicLesson(s.n)) && here.some((s) => isShortText(s.n)));
    if (!complete) problems.push(`${f}: "${unit.name}" needs a lesson and a short text, or a lesson of grammar`);
  }
  checkLengths(f, sessions.flatMap((s) => s.questions.filter(isMc)));
}
for (const row of TENSES) if (!topicOf('tenses').units.some((u) => u.id === row.unit)) problems.push(`library.ts: ${row.name} has a unit that does not exist`);

// The links to other sites. This does not open them: a page can disappear, so try them again from time to time.
const HOSTS: Partial<Record<LinkKind, RegExp>> = { video: /(^|\.)(youtube|vimeo)\.com$/, reel: /(^|\.)instagram\.com$/, tiktok: /(^|\.)tiktok\.com$/ };
const seenLinks = new Set<string>();
for (const link of LINKS) {
  const p = (m: string) => problems.push(`links.ts: ${m}: ${link.url}`);
  const url = URL.canParse(link.url) ? new URL(link.url) : undefined;
  if (url?.protocol !== 'https:') { p('a link needs a complete https address'); continue; }
  if (seenLinks.has(link.url)) p('this link is here two times');
  seenLinks.add(link.url);
  if ([...url.searchParams.keys()].some((key) => key !== 'v' && key !== 'list')) p('take the extra parameters out of the address');
  const host = Object.entries(HOSTS).find(([, pattern]) => pattern.test(url.hostname))?.[0] ?? 'blog';
  if (host !== link.kind) p(`"${link.kind}" is not the right kind`);
  if (!topicOf(link.topic)?.units.some((u) => u.id === link.unit)) p(`"${link.unit}" is not a unit of ${link.topic}`);
  if (!link.title || !link.by || !link.note.endsWith('.') || wordCount(link.note) > 25) p('a link needs a title, an author, and a note of one or two short sentences');
  if (link.minutes !== undefined && (!Number.isInteger(link.minutes) || link.minutes < 1)) p('the minutes are not a whole number');
}
for (const topic of TOPICS) for (const kind of ['blog', 'video'] as const) if (!linksOf(topic.id).some((link) => link.kind === kind)) problems.push(`links.ts: ${topic.name} has no ${kind}`);

// The work situations of the weekly review have two options each, and several weeks share one.
const situations = new Map(WEEKS.flatMap((w) => mixedSituations(w.n)).map((s) => [s.question.id, s.question]));
for (const q of situations.values()) checkOptions(q, (m) => problems.push(`mixedPractice.ts: ${m}`), 2);
checkLengths('mixedPractice.ts', [...situations.values()], 0.5);

for (let n = 1; n <= CONTENT_SESSIONS; n++) {
  if (!seenSessions.has(n)) problems.push(`S${n}: missing session`);
}

// The plan: 6 sessions a week, ending with the review, with one AI lesson and one extra lesson per week.
if (TOTAL_SESSIONS !== WEEKS.length * SESSIONS_PER_WEEK) problems.push(`plan has ${TOTAL_SESSIONS} sessions`);
for (const w of WEEKS) {
  const plan = weekSessions(w.n);
  if (plan.length !== SESSIONS_PER_WEEK) problems.push(`week ${w.n}: ${plan.length} plan sessions`);
  if (!isSaturday(plan[plan.length - 1])) problems.push(`week ${w.n}: the last session is not the review`);
  if (plan.filter(isAiDay).length !== 1) problems.push(`week ${w.n}: needs one AI lesson`);
  const extras = EXTRA_LESSONS.filter((n) => weekOf(n) === w.n);
  if (extras.length !== 1) problems.push(`week ${w.n}: needs one extra lesson`);
}
for (const n of EXTRA_LESSONS) {
  if (n === 1 || isSaturday(n) || isAiDay(n) || !['tech', 'general', 'soft'].includes(SESSIONS[n]?.tag)) problems.push(`S${n}: only regular lessons can be extra lessons`);
}

console.log(`files=${files.length + 1 + TOPICS.length} sessions=${seenSessions.size} terms=${seenTerms.size}`);
if (words.length) console.log(`reading words: min=${Math.min(...words)} max=${Math.max(...words)} avg=${Math.round(words.reduce((a, b) => a + b, 0) / words.length)}`);
// A content note (the app handles it: a reading without READ-CHECK uses the last paragraph).
console.log(`notes: ${missingReadCheck} lessons without READ-CHECK`);
const shown = only.length ? problems.filter((m) => only.some((id) => m.startsWith(`${id} `) || m.startsWith(`${id}:`) || m.includes(`${id}.ts:`))) : problems;
if (shown.length) console.log(`\n${shown.length} problem(s):\n- ` + shown.join('\n- '));
else console.log(only.length ? `OK: ${only.join(', ')}` : 'OK');
if (problems.length) process.exit(1);
