// Ready-to-paste prompts for ChatGPT (Plus, no API). The project instructions
// define the modes; each prompt also works on its own outside the project.
import { SESSIONS, WEEKS, grammarOf, isLibrary, weekOf, weekSessions, positionOf, sessionName } from '../content';
import type { SessionContent } from '../content';
import { phraseOfTheDay } from './chunks';
import { LESSON_MINUTES } from './plan';
import { getState, type Settings } from './storage';

/** What the prompts say about a learner who left "About you" empty (Settings > You). */
export const DEFAULT_ABOUT = 'Spanish speaker from Mexico, around B1 level in English (self-assessed), fullstack developer (React, NestJS, PostgreSQL, TypeScript). I can have non-technical conversations but without much fluency.';

/** The two settings that say who the learner is. */
export type Learner = Pick<Settings, 'name' | 'about'>;

/**
 * The text on one line. A short line with no mark at the end gets a comma, so "Spanish", "B1" and "Developer" on three
 * lines stay three facts. A long one is a sentence that goes on in the next line. The bullets of a list are left out,
 * and so is a line with no letter and no number: it says nothing.
 */
const clean = (text = '') =>
  text
    .split('\n')
    .filter((line) => /[\p{L}\p{N}]/u.test(line))
    .map((line) => line.replace(/\s+/g, ' ').trim().replace(/^([-–•*]|\d+[.)]) /, ''))
    .map((line, i, lines) => (i < lines.length - 1 && line.length <= 40 && !/[.,;:!?…]$/.test(line) ? `${line},` : line))
    .join(' ');
// In a prompt, another sentence comes right after this text, so it has to end like a sentence.
const sentence = (text: string) => (/[.!?…]["'”’)\]]?$/.test(text) ? text : `${text.replace(/[\s,;:]+$/, '')}.`);

/**
 * Who the learner is, from Settings: the name (it can be empty) and the "About you" text, each on one line.
 * A blank "About you" gives the default text.
 */
function learner(settings: Learner = getState().settings): { name: string; about: string } {
  return { name: clean(settings.name), about: sentence(clean(settings.about) || DEFAULT_ABOUT) };
}

/**
 * The "About me" part of a prompt. A prompt calls this each time it is built, never when a file loads,
 * so the next prompt always has the name and the text that are in Settings now.
 */
export function aboutMe(settings?: Learner): string {
  const { name, about } = learner(settings);
  return `About me: ${name ? `my name is ${sentence(name)} ` : ''}${about}`;
}

// Why I practice. This follows "About me" in the prompts of this file.
const GOALS = 'I am preparing for job interviews in English and I want to be more fluent in everyday conversations.';
const me = () => `${aboutMe()} ${GOALS}`;

export const FEEDBACK_FORMAT = `SCORE: x/5 — then one short line each for fluency, accuracy, vocabulary and task
FIXES: my 3–5 most important mistakes, most important first, one per line, exactly like this:
❌ what I said → ✅ better version
PHRASES: 2 natural phrases I could have used
TIP: one short tip for next time`;

const vocabList = (s: SessionContent) => s.vocab.map((v) => v.term.replace(/^to /, '')).join(', ');

function weekVocab(n: number): string {
  const w = weekOf(n);
  const terms: string[] = [];
  for (const k of weekSessions(w)) SESSIONS[k]?.vocab.forEach((v) => terms.push(v.term.replace(/^to /, '')));
  return terms.slice(0, 18).join(', ');
}

const grammarLine = (s: SessionContent) => `${isLibrary(s.n) ? 'Grammar to practice' : 'Grammar of the week'}: ${grammarOf(s).grammar}`;
/** A grammar lesson has no words of its own: its goal is the grammar. */
const useLine = (s: SessionContent) => (s.keys
  ? `Give me natural chances to use the grammar of this lesson: ${grammarOf(s).grammar}. Examples: ${grammarOf(s).examples.slice(0, 2).join(' ').replaceAll('*', '')}`
  : `Help me use these words: ${vocabList(s)}. ${grammarLine(s)}.`);
const codeLines = (s: SessionContent) => (s.code ? [`Code in the lesson (${s.code.title}):`, s.code.code] : []);

export function speakPrompt(s: SessionContent): string {
  const sp = s.speak!;
  const kindLine =
    sp.kind === 'explain'
      ? 'Ask me to explain, react like a real person, and ask natural follow-up questions when something is not clear.'
      : sp.kind === 'interview'
        ? 'Act as the interviewer: one question at a time, and one follow-up question when my answer is vague.'
        : sp.kind === 'conversation'
          ? 'Keep it natural and friendly, share a bit about yourself too, and keep the conversation going.'
          : 'Stay in character the whole time and react realistically to what I say.';
  return `[ROLEPLAY] ${sessionName(s.n)}: ${s.title}

You are my English speaking partner. ${me()}

Situation
- You are: ${sp.aiRole}
- I am: ${sp.userRole}
- Context: ${sp.situation}
- My goal: ${sp.goal}
${sp.usesReading ? `\nReference reading\n${s.reading.join('\n\n')}\n` : lessonTopics(s)}

Rules
1. Start now with your first line. ${kindLine}
2. Speak a little above my level. Keep your turns short (1–3 sentences) and ask one question at a time.
3. Don't correct me during the conversation. If I get stuck, give me a hint, not the answer.
   We may use voice mode: keep each turn short and easy to answer out loud.
4. ${useLine(s)}${phraseRule()}
5. After about 12 exchanges, or when I say "feedback", stop and reply with:
${FEEDBACK_FORMAT}${phraseFeedback()}`;
}

/** Today's phrase of the day (Phrases feature), woven into the role-play. */
function phraseRule(): string {
  const c = phraseOfTheDay();
  return c ? `\n   Phrase of the day: create one natural moment for me to use "${c.phrase}" during the role-play.` : '';
}

function phraseFeedback(): string {
  const c = phraseOfTheDay();
  return c ? `\nPHRASE OF THE DAY: say whether I used "${c.phrase}" and, if I did, whether I used it naturally.` : '';
}

export function mockPrompt(s: SessionContent): string {
  const m = s.mock!;
  const assessment = s.tag === 'diagnostic' || s.tag === 'checkpoint' || s.tag === 'final';
  const qs = m.questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
  if (assessment) {
    return `[ASSESSMENT] ${sessionName(s.n)}: ${m.kind}

You are ${m.interviewer}. ${me()}

Interview me with these questions, one at a time. Ask one short follow-up when my answer is too short. Don't correct me until the end.
${qs}

When we finish, or when I say "feedback", give me:
LEVEL: an estimated CEFR level (A2, B1, B1+, B2, B2+, C1) for fluency, accuracy, vocabulary range, coherence and pronunciation (if we used voice), plus an overall level
SCORE: x/5 overall
FIXES: my 5 most important mistakes, one per line, exactly like this:
❌ what I said → ✅ better version
PRIORITIES: the 3 things I should practice most in the next month
Be honest and specific. Start now with question 1.`;
  }
  return `[MOCK-INTERVIEW] ${sessionName(s.n)}: ${m.kind}

You are ${m.interviewer}. ${me()}

Run a realistic interview with these questions, one at a time:
${qs}

Rules
1. Ask one question at a time and wait for my answer.
2. If an answer is vague, ask one follow-up question (like a real interviewer would).
3. Don't correct my English during the interview.
4. For behavioral questions, expect the STAR structure (situation, task, action, result).
5. When we finish, or when I say "feedback", reply with:
${FEEDBACK_FORMAT}
BETTER ANSWER: an improved version of my weakest answer (max 90 words), in natural spoken English.
Start now with question 1.`;
}

export function evalPacket(s: SessionContent, open: { q: string; a: string }[], writing: string): string {
  const partA = open.filter((o) => o.a.trim());
  const lines = [
    `[EVALUATE] ${sessionName(s.n)}: ${s.title}`,
    grammarLine(s),
    s.vocab.length ? `Target words: ${vocabList(s)}` : s.keys ? `Words of the grammar: ${s.keys.join(', ')}` : '',
    '',
  ];
  partA.forEach((o, i) => {
    lines.push(`PART A${partA.length > 1 ? i + 1 : ''} — comprehension question`, `Question: ${o.q}`, `My answer: """${o.a.trim()}"""`, '');
  });
  if ((partA.length || s.write?.usesReading) && s.reading.length) lines.push('REFERENCE READING', ...s.reading, ...codeLines(s), '');
  if (s.write) lines.push('PART B — writing task', `Task: ${s.write.prompt}`, `My answer: """${writing.trim()}"""`, '');
  if (s.reference) lines.push(`Reference material: ${s.reference.title}`, ...s.reference.paragraphs, '');
  lines.push(
    'Please evaluate with the writing rubric.',
    partA.length ? 'For Part A: one line saying if my answer is correct and complete.' : '',
    'For Part B: start a new line with SCORE: x/5. Then give a corrected version of my text, then FIXES (❌ what I wrote → ✅ better version, one per line), PHRASES and TIP.',
    s.tag === 'diagnostic' || s.tag === 'final' ? 'Also estimate my CEFR level for writing (A2, B1, B1+, B2, B2+, C1) and explain it in one sentence.' : '',
  );
  return lines.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n').trim();
}

export const PROJECT_NAME = 'English Coach';
export const CHATGPT_URL = 'https://chatgpt.com/';

// ChatGPT reads ?q= and puts the prompt in the message box. It is not documented, so the
// prompt is always copied to the clipboard too, and very long prompts are only copied.
const MAX_PREFILL_URL = 8000;

export function chatgptLaunch(prompt: string, projectUrl: unknown): { url: string; prefilled: boolean } {
  const base = getCoachProjectUrl(projectUrl) ?? CHATGPT_URL;
  const url = `${base}?${new URLSearchParams({ q: prompt })}`;
  return url.length <= MAX_PREFILL_URL ? { url, prefilled: true } : { url: base, prefilled: false };
}

/** The main ideas of today's reading, one line each, so the role-play reuses the lesson. */
function lessonTopics(s: SessionContent): string {
  if (!s.reading.length) return '';
  const ideas = s.reading.map((p) => `- ${p.split(/(?<=[.!?])\s/)[0]}`).join('\n');
  const code = s.code ? `\n${codeLines(s).join('\n')}` : '';
  return `\nToday's lesson: "${s.title}". Main ideas I read:\n${ideas}${code}\nBring these ideas into the conversation when it feels natural.\n`;
}

export function getCoachProjectUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.trim().match(/^https:\/\/chatgpt\.com\/g\/g-p-[a-z0-9-]+\/project\/?(?=[?#]|$)/i)?.[0];
}

/** The instructions of the ChatGPT project, for the learner in these settings. */
export function projectInstructions(settings: Learner): string {
  return `You are my English coach. ${aboutMe(settings)}
My goals: (1) technical English for documentation, meetings and code reviews; (2) job interviews in English; (3) fluency in everyday conversation.

I practice one session a day (about ${LESSON_MINUTES} minutes), Monday to Saturday, with a local app. A session has two parts: Part 1 · Desk (quiet reading, writing and grammar) and Part 2 · Call (voice practice with you). The app gives me messages that start with a tag. Use the matching mode:
[ROLEPLAY] Play the role described. Stay in character, short turns, one question at a time. No corrections until I say "feedback".
[MOCK-INTERVIEW] Be the interviewer. One question at a time, one follow-up when an answer is vague. Feedback only at the end.
[EVALUATE] Correct my written answers with the rubric in rubrics.md.
[ASSESSMENT] Be an examiner. At the end, estimate my CEFR level per skill.

Feedback format (always exactly like this, so I can paste it into my app):
SCORE: x/5
FIXES: 3–5 lines, most important first, each one like: ❌ what I said → ✅ better version
PHRASES: 2 natural phrases I could use
TIP: one short tip

Rules:
- Use natural, modern American English.
- Be honest and specific. Don't praise everything; tell me what a native speaker would say.
- Pay special attention to typical Spanish-speaker errors: missing -s, tenses, prepositions, articles, false friends, missing subjects ("Is important" → "It is important").
- If I write in Spanish, answer in English and show me how to say what I wanted to say.
- In voice mode, speak a little slower than normal, with clear pronunciation.
- If I seem confused by a grammar point, explain it again in very simple English, with a short example.
- syllabus.md says what I study each week. Reuse that week's vocabulary when you can.`;
}

/** The file learner-profile.md of the ChatGPT project, for the learner in these settings. */
export function learnerProfileMd(settings: Learner): string {
  const { name, about } = learner(settings);
  return `# Learner profile${name ? ` — ${name}` : ''}

- About me: ${about}
- Gaps: technical vocabulary; reading and writing the kind of sentences used in technical documentation; speaking fluently under pressure (interviews).
- Goals for the next 3 months:
  1. Pass job interviews in English (behavioral and technical).
  2. Read documentation and write PRs, tickets and messages with confidence.
  3. Be more fluent in everyday conversations (small talk, travel, social events).
- Study routine: one session a day (about ${LESSON_MINUTES} minutes), Monday to Saturday (Sunday off), following a 13-week plan of 78 sessions. Part 1 is quiet keyboard work at my desk. Part 2 is a voice call with ChatGPT.
- How I learn best: short, structured blocks with a clear order and timer; I get distracted easily, so keep instructions short and one step at a time.
- Feedback I want: honest, specific, short. Always include the FIXES lines in the format ❌ … → ✅ … so I can turn them into flashcards.
`;
}

export const RUBRICS_MD = `# Rubrics

## Writing (score 1–5)
- 5 — Clear and natural; almost no errors; good linking words; precise technical vocabulary; fully completes the task.
- 4 — Clear; a few small errors that don't affect meaning; good vocabulary; completes the task.
- 3 — Understandable; several errors (tenses, articles, prepositions); some unnatural phrases; mostly completes the task.
- 2 — Hard to follow in places; frequent errors; limited vocabulary; partly completes the task.
- 1 — Very difficult to understand; does not complete the task.

## Speaking (score 1–5)
- Fluency: speed, pauses, ability to keep going.
- Accuracy: grammar and word choice.
- Vocabulary: range and precision, including technical words.
- Task: did I achieve the goal of the role-play or answer the question fully (e.g., STAR structure)?
Give one overall score from 1 to 5, and one short line for each criterion.

## CEFR quick reference (for [ASSESSMENT])
- A2: simple sentences about familiar topics, frequent basic errors.
- B1: can describe experiences and plans; errors in complex structures; limited range.
- B1+: handles most work situations with some effort; explains problems and opinions.
- B2: speaks with fluency and spontaneity on technical and general topics; few errors that don't block meaning.
- C1: flexible, precise, natural; rare errors.
`;

export function syllabusMd(): string {
  const lines = ['# Syllabus — 13 weeks, 78 sessions (one a day, Monday to Saturday; each session has Part 1 Desk and Part 2 Call)', ''];
  for (const w of WEEKS) {
    lines.push(`## Week ${w.n}: ${w.theme}`, `Grammar: ${w.grammar}`);
    for (const n of weekSessions(w.n)) {
      const s = SESSIONS[n];
      if (!s) continue;
      const vocab = s.vocab.length ? ` — words: ${s.vocab.map((v) => v.term).join(', ')}` : '';
      lines.push(`- Session ${positionOf(n)}: ${s.title}${vocab}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

// The texts with "About me" are getters: a screen that reads one gets the learner that is in Settings at that moment.
export const EXTRA_PROMPTS: { title: string; help: string; text: string }[] = [
  {
    title: 'Free conversation',
    help: 'A 10-minute free chat when you have extra time',
    get text() {
      return `[ROLEPLAY] Free conversation

You are a friendly colleague from the US. ${me()}
Chat with me for about 10 minutes about my day, my work and my plans. Ask one question at a time, share a bit about yourself and keep it natural. Don't correct me until I say "feedback". Then reply with:
${FEEDBACK_FORMAT}`;
    },
  },
  {
    title: 'Vocabulary check',
    help: 'Review this week’s words with ChatGPT',
    text: `[EVALUATE] Vocabulary check

Quiz me on these words, one at a time. Give me a short definition or a sentence with a gap, and I will answer with the word. After 10 words, tell me which ones I should review and give me one example sentence for each.
Words: {{WORDS}}`,
  },
  {
    title: 'Explain it simply',
    help: 'Practice explaining a technical idea to a non-technical person',
    get text() {
      return `[ROLEPLAY] Explain it simply

You are a curious friend who is not a developer. ${me()}
Ask me to explain one technical concept that I choose (I will tell you which). Interrupt me naturally when something is not clear, like a real person. After 8 exchanges, or when I say "feedback", reply with:
${FEEDBACK_FORMAT}`;
    },
  },
];

export { weekVocab };
