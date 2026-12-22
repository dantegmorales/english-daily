// Content validator: pnpm validate
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseContent } from '../src/lib/parser';
import { DIAGNOSTIC, FINAL_SESSION, CONTENT_SESSIONS, TOTAL_SESSIONS, SESSIONS_PER_WEEK, SESSIONS, WEEKS, EXTRA_LESSONS, weekOf, weekSessions, isSaturday, isAiDay } from '../src/content';
import { termPattern, hintGivesAnswer } from '../src/lib/text';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../src/content');
const files = readdirSync(dir).filter((f) => /^week\d+\.ts$/.test(f)).sort();
const problems: string[] = [];
const warnings: string[] = [];
const seenTerms = new Map<string, number>();
const seenSessions = new Set([DIAGNOSTIC.n]);
const words: number[] = [];
let leakingHints = 0;
let missingReadCheck = 0;
if (DIAGNOSTIC.questions.filter((q) => q.kind === 'mc' && q.answer >= 0).length !== 24) problems.push('S1: expected 24 placement questions');
if (!DIAGNOSTIC.reading.length || !DIAGNOSTIC.write?.model || !DIAGNOSTIC.mock?.questions.length) problems.push('S1: missing reading, writing model or interview questions');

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
    const sat = isSaturday(s.n);
    const p = (m: string) => problems.push(`S${s.n} ${s.title}: ${m}`);
    if (isAiDay(s.n) && s.tag !== 'ai') p('AI day must use the ai tag');
    if (s.tag === 'ai' && !isAiDay(s.n)) p('ai sessions belong on the AI day');
    if (s.reference && (!s.reference.title || !s.reference.paragraphs.length)) p('REFERENCE needs a title and content');
    if (s.readCheck && (!Number.isInteger(s.readCheck.after) || s.readCheck.after < 1 || s.readCheck.after >= s.reading.length || !s.readCheck.prompt || !s.readCheck.answer)) {
      p('READ-CHECK needs a prompt and answer after a paragraph in the middle of the reading');
    }
    if (s.speak?.usesReading && !s.reading.length) p('SPEAK-READ needs a reading passage');
    if (s.write?.usesReading && !s.reading.length) p('WRITE-READ needs a reading passage');
    if (sat) {
      if (!s.talk) p('missing TALK');
      if (!s.mock || s.mock.questions.length < 4) p('MOCK needs ≥4 questions');
      if (s.n === FINAL_SESSION && s.write?.prompt !== DIAGNOSTIC.write?.prompt) p('WRITE must be the task of S1, so the two texts compare fairly');
      continue;
    }
    const wc = s.reading.join(' ').split(/\s+/).length;
    words.push(wc);
    if (s.reading.length < 3) p(`reading has ${s.reading.length} paragraphs`);
    const mc = s.questions.filter((q) => q.kind === 'mc');
    const open = s.questions.filter((q) => q.kind === 'open');
    if (mc.length !== 2 || open.length !== 1) p(`questions mc=${mc.length} open=${open.length}`);
    for (const q of mc) {
      if (q.kind === 'mc' && (q.answer < 0 || q.options.length < 3)) p(`bad MC "${q.prompt}"`);
    }
    for (const q of open) if (q.kind === 'open' && !q.model) p(`open w/o model "${q.prompt}"`);
    if (s.vocab.length !== 6) p(`vocab=${s.vocab.length}`);
    for (const v of s.vocab) {
      if (!v.term || !v.es || !v.def || !v.example) p(`vocab incomplete "${v.term}"`);
      const key = v.term.toLowerCase();
      if (seenTerms.has(key)) p(`duplicate term "${v.term}" (also S${seenTerms.get(key)})`);
      seenTerms.set(key, s.n);
      const stem = key.replace(/^to /, '').split(' ')[0].slice(0, 5);
      const reading = s.reading.join(' ');
      if (!reading.toLowerCase().includes(stem.slice(0, 4)) && !new RegExp(`\\b${termPattern(v.term)}`, 'i').test(reading)) {
        warnings.push(`S${s.n}: term not in reading: "${v.term}"`);
      }
    }
    if (s.errors.length !== 4) p(`errors=${s.errors.length}`);
    for (const e of s.errors) if (!e.why) p(`error without why: ${e.wrong}`);
    if (s.gaps.length !== 4) p(`gaps=${s.gaps.length}`);
    for (const g of s.gaps) {
      if (!g.hint) p(`gap without hint: ${g.before}___`);
      else if (hintGivesAnswer(g.hint, g.answers)) leakingHints++;
    }
    if (!s.readCheck) missingReadCheck++;
    if (!s.speak || !s.speak.kind || !s.speak.aiRole || !s.speak.userRole || !s.speak.situation || !s.speak.goal) p('incomplete SPEAK');
    if (!s.write || !s.write.model) p('missing WRITE');
  }
}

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
console.log(`files=${files.length + 1} sessions=${seenSessions.size} terms=${seenTerms.size}`);
if (words.length) console.log(`reading words: min=${Math.min(...words)} max=${Math.max(...words)} avg=${Math.round(words.reduce((a, b) => a + b, 0) / words.length)}`);
if (warnings.length) console.log('warnings:\n- ' + warnings.join('\n- '));
// Content notes (the app handles them: hints that give the answer stay hidden; readings without READ-CHECK use the last paragraph).
console.log(`notes: ${leakingHints} gap hints show the answer (hidden until you check), ${missingReadCheck} lessons without READ-CHECK`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):\n- ` + problems.join('\n- '));
  process.exit(1);
} else console.log('OK');
