// Week-level plan: theme + grammar focus. Grammar tips are written in very basic
// English, with English examples.
import type { GrammarNote } from './types';

export interface WeekInfo extends GrammarNote {
  n: number;
  month: 1 | 2 | 3;
  theme: string;
}

export const WEEKS: WeekInfo[] = [
  {
    n: 1, month: 1,
    theme: 'Docs & daily basics',
    grammar: 'Present simple vs. present continuous',
    tip: 'Docs describe what the code ALWAYS does, so use the present simple ("The function returns a promise"). Use the present continuous for things that happen NOW or for a short time ("I am fixing the login bug this week"). With he, she and it, the present simple takes -s: it returns, she works, the app runs.',
    examples: ['The CLI creates a new folder.', 'We are migrating the database this sprint.', 'This endpoint returns a list of users.'],
    watchOut: 'Do not forget the -s: "The API return…" ✗ → "The API returns…" ✓',
  },
  {
    n: 2, month: 1,
    theme: 'Instructions & setup',
    grammar: 'Imperatives & modal verbs (must, should, can, need to)',
    tip: 'Instructions use the imperative, with no subject: "Run npm install", "Do not commit the .env file". After a modal verb, use the base verb WITHOUT "to": must use, should check, can skip. Exception: "need to" and "have to" do use "to".',
    examples: ['Run the migrations before you start the server.', 'You should not store secrets in the repository.', 'You need to restart the terminal.'],
    watchOut: '"You must to install…" ✗ → "You must install…" ✓',
  },
  {
    n: 3, month: 1,
    theme: 'Reporting work',
    grammar: 'Past simple vs. present perfect',
    tip: 'Past simple = a finished, specific time (yesterday, last week, in 2023): "I fixed the bug yesterday". Present perfect = the result matters now, and there is no specific time. Also use it with for, since, already, yet and just: "I have already fixed it", "We have used React since 2021".',
    examples: ['Yesterday I reviewed two pull requests.', 'We have deployed version 2.1.', 'Have you merged the branch yet?'],
    watchOut: '"I have fixed it yesterday" ✗ → "I fixed it yesterday" ✓',
  },
  {
    n: 4, month: 1,
    theme: 'How systems work',
    grammar: 'Passive voice',
    tip: 'Use the passive voice (be + past participle) when the action matters more than the person who does it. It is VERY common in docs: "The request is validated", "The token is signed with a secret", "The data was deleted". To say who does the action, use "by".',
    examples: ['The password is hashed before it is saved.', 'The service was deployed last night.', 'Requests are handled by the controller.'],
    watchOut: '"The request is validate" ✗ → "The request is validated" ✓',
  },
  {
    n: 5, month: 2,
    theme: 'Errors & edge cases',
    grammar: 'Zero & first conditionals (if, when, unless)',
    tip: 'Zero conditional = always true: If + present, present ("If the token expires, the API returns 401"). First conditional = possible in the future: If + present, will + verb ("If we cache this, the page will load faster"). In both, the part with "if" takes the present, not "will". "Unless" means "if not".',
    examples: ['If the input is invalid, the API returns a 400 error.', 'If you push now, the pipeline will fail.', 'The job does not run unless the server is ready.'],
    watchOut: '"If it will fail, …" ✗ → "If it fails, …" ✓',
  },
  {
    n: 6, month: 2,
    theme: 'Trade-offs',
    grammar: 'Comparatives, superlatives & quantifiers',
    tip: 'Short adjectives: -er / the -est (faster, the fastest). Long adjectives: more / the most (more scalable). Irregular: good → better → the best; bad → worse → the worst. With countable nouns, use many and fewer. With uncountable nouns, use much and less ("fewer requests", "less memory").',
    examples: ['GraphQL is more flexible than REST for complex screens.', 'This query is the slowest one in the app.', 'The new version has fewer bugs and uses less memory.'],
    watchOut: '"more fast" ✗ → "faster" ✓ · "more better" ✗ → "better" ✓',
  },
  {
    n: 7, month: 2,
    theme: 'Defining concepts',
    grammar: 'Relative clauses (that, which, who, where)',
    tip: 'To define something, say: "A browser is a program THAT opens web pages". Use who for people, which/that for things, and where for places. In technical definitions, "that" is the most natural. With a comma (extra information), use which, not that.',
    examples: ['A migration is a file that describes a change to the database.', 'The developer who wrote this module left the company.', 'Docker Hub is the place where images are stored.'],
    watchOut: '"A hook is a function what…" ✗ → "A hook is a function that…" ✓',
  },
  {
    n: 8, month: 2,
    theme: 'Planning',
    grammar: 'Future forms (will, going to, present continuous)',
    tip: '"Going to" = a plan or intention you already decided ("We are going to move to a new database"). "Will" = a decision you make now, a promise or a prediction ("I will check it now"). Present continuous = a meeting or plan with a date ("We are releasing on Friday").',
    examples: ['We are going to split the monolith next quarter.', 'Don\'t worry, I will review it after lunch.', 'We are meeting the client on Thursday.'],
    watchOut: '"I will to deploy" ✗ → "I will deploy" ✓',
  },
  {
    n: 9, month: 2,
    theme: 'Data & information',
    grammar: 'Articles & countable / uncountable nouns',
    tip: 'Some nouns are uncountable in English (no plural, no "a"): information, feedback, advice, software, hardware, equipment, research, code (as a mass), data (usually singular). To count them, use "a piece of". Use "a" before a consonant sound and "an" before a vowel sound: an API, an SQL query (/es/), a user (/yu/). Do NOT use "the" when you talk in general: "Users hate slow apps".',
    examples: ['Can you give me some feedback on my code?', 'I need an API key.', 'Data is stored in two tables.'],
    watchOut: '"informations / feedbacks / softwares" ✗ · "The users hate…" (general) ✗',
  },
  {
    n: 10, month: 3,
    theme: 'Work style & teamwork',
    grammar: 'Gerunds vs. infinitives',
    tip: 'After some verbs, use -ing: enjoy, avoid, consider, finish, suggest, keep, mind ("I enjoy pairing"). After other verbs, use to + verb: decide, want, plan, need, agree, learn ("We decided to refactor"). After a preposition, ALWAYS use -ing: "I\'m good at debugging", "Thanks for helping", "I\'m used to working remotely".',
    examples: ['I avoid pushing directly to main.', 'We agreed to use TypeScript strict mode.', 'I am interested in learning Go.'],
    watchOut: '"I\'m used to work remotely" ✗ → "I\'m used to working remotely" ✓',
  },
  {
    n: 11, month: 3,
    theme: 'Hypotheticals & diplomacy',
    grammar: 'Second conditional & polite language (would, could)',
    tip: 'Second conditional = an imagined situation: If + past, would + verb ("If traffic grew 10x, I would add a load balancer"). In interviews, people ask "What would you do if…?" Answer with would. To sound polite, say "Could you…?", "Would it be possible to…?" or "I would suggest…".',
    examples: ['If I had more time, I would add more tests.', 'Would it be possible to move the deadline?', 'I would start by measuring the problem.'],
    watchOut: '"If I would have time…" ✗ → "If I had time…" ✓',
  },
  {
    n: 12, month: 3,
    theme: 'Telling stories',
    grammar: 'Linkers & narrative tenses (past continuous, past perfect)',
    tip: 'To tell a story (STAR), use the past continuous for the background ("We were migrating the API when…"). Use the past simple for the actions. Use the past perfect for something that happened before ("The team had already released it"). Linkers: first, then, however, therefore, although, as a result, in the end.',
    examples: ['We were deploying when the database went down.', 'Although the deadline was tight, we delivered on time.', 'As a result, response time dropped by 40%.'],
    watchOut: 'Do not use "However" with only a comma to join two sentences. Put a period or a semicolon before it.',
  },
  {
    n: 13, month: 3,
    theme: 'Interview-ready',
    grammar: 'Reported speech & consolidation',
    tip: 'To report what someone said, the verb usually moves one tense back: "We need more tests" → "She said (that) they needed more tests". Use "told + person" and "said (to + person)": "He told me…", "He said…". For questions, say "She asked if we could…": the subject goes before the verb ("we could", not "could we").',
    examples: ['The client said they wanted a dark mode.', 'My manager told me the release was delayed.', 'She asked if I had experience with NestJS.'],
    watchOut: '"He said me…" ✗ → "He told me…" ✓',
  },
];

// The content files keep 7 sessions per week (S1…S91): 5 lessons, 1 AI lesson and a review.
// Session numbers are the content numbers everywhere (records, cards, exercise ids).
const CONTENT_PER_WEEK = 7;
export const CONTENT_SESSIONS = 13 * CONTENT_PER_WEEK; // 91
export const FINAL_SESSION = CONTENT_SESSIONS;

// The course plan has 6 sessions per week, Monday to Saturday: one lesson of each content
// week is left out of the plan and stays available as an optional extra lesson.
export const EXTRA_LESSONS: readonly number[] = [4, 11, 18, 25, 31, 40, 43, 54, 57, 65, 72, 80, 88];
export const PLAN: readonly number[] = Array.from({ length: CONTENT_SESSIONS }, (_, i) => i + 1)
  .filter((n) => !EXTRA_LESSONS.includes(n));
export const SESSIONS_PER_WEEK = 6;
export const TOTAL_SESSIONS = PLAN.length; // 78 plan sessions

// The library is not part of the plan or of a week. Its numbers start far from the plan, and a number never changes:
// saved results, cards and exercise ids use it. Some numbers have no content.
/** S101…S199: a full lesson about one topic. */
export const isTopicLesson = (session: number) => session > 100 && session < 200;
/** S201…S299: a short text to read and write about. */
export const isShortText = (session: number) => session > 200 && session < 300;
/** S301…S399: one point of grammar, with its explanation, exercises and a short text. */
export const isGrammarLesson = (session: number) => session > 300 && session < 400;
export const isLibrary = (session: number) => isTopicLesson(session) || isShortText(session) || isGrammarLesson(session);

export const isExtra = (session: number) => EXTRA_LESSONS.includes(session);
/** 1-based place of a session in the plan (0 for extra lessons and the library). */
export const positionOf = (session: number) => PLAN.indexOf(session) + 1;
export const sessionAt = (position: number) => PLAN[position - 1];
/** The plan session after this one, or undefined after the last one. */
export const nextInPlan = (session: number) => PLAN.find((n) => n > session);
/** The content week of a session: 1 … 13, or 0 in the library. */
export const weekOf = (session: number) => (isLibrary(session) ? 0 : Math.ceil(session / CONTENT_PER_WEEK));
/** Plan sessions of a week, in order (6 per week). */
export const weekSessions = (week: number) => PLAN.filter((n) => weekOf(n) === week);
export const firstOfWeek = (week: number) => weekSessions(week)[0];
/** Day of the session in its plan week: 0 … 5 (extra lessons use their content day), or -1 in the library. */
export const dayIndexOf = (session: number) => {
  const day = weekSessions(weekOf(session)).indexOf(session);
  return day < 0 ? Math.min(SESSIONS_PER_WEEK - 2, contentDay(session)) : day;
};
const contentDay = (session: number) => (isLibrary(session) ? -1 : (session - 1) % CONTENT_PER_WEEK);
export const isSaturday = (session: number) => contentDay(session) === CONTENT_PER_WEEK - 1; // weekly review
export const isAiDay = (session: number) => contentDay(session) === CONTENT_PER_WEEK - 2;
export const DAY_NAMES = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'AI', 'Review'];
