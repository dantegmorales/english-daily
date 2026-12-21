import { CONTENT_SESSIONS, WEEKS } from '../content/weeks';
import type { AppState, Settings } from './storage';

type Check = (value: unknown) => boolean;

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const string = (value: unknown) => typeof value === 'string';
const boolean = (value: unknown) => typeof value === 'boolean';
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const range = (min: number, max: number): Check => (value) => number(value) && min <= value && value <= max;
const integer = (min = 0, max = Number.MAX_SAFE_INTEGER): Check =>
  (value) => number(value) && Number.isInteger(value) && min <= value && value <= max;
const count = integer();
const timestamp = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value));
const day = (value: unknown) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && timestamp(value);
const optional = (check: Check): Check => (value) => value === undefined || check(value);
const nullable = (check: Check): Check => (value) => value === null || check(value);
const oneOf = (...choices: string[]): Check => (value) => typeof value === 'string' && choices.includes(value);
const array = (check: Check): Check => (value) => Array.isArray(value) && value.every(check);
const map = (check: Check): Check => (value) => object(value) && Object.values(value).every(check);
const shape = (fields: Record<string, Check>): Check =>
  (value) => object(value) && Object.entries(fields).every(([key, check]) => check(value[key]));

// Session numbers are content numbers (S1…S91), including the extra lessons.
const sessionNumber = integer(1, CONTENT_SESSIONS);
const weekNumber = integer(1, WEEKS.length);
const rating = integer(1, 5);
const strings = array(string);
const score: Check = (value) => Array.isArray(value) && value.length === 2
  && value.every(count) && value[0] <= value[1];
const feedback = shape({ text: string, cardCount: count });
const sessionRecord = shape({
  n: sessionNumber, startedAt: timestamp, part1FinishedAt: optional(timestamp), part2FinishedAt: optional(timestamp),
  finishedAt: optional(timestamp), seconds: range(0, Infinity), briefing: optional(string),
  blockSeconds: optional(map(range(0, Infinity))), score: map(score), wrong: strings, fluency: optional(rating), speakScore: optional(range(1, 5)),
  writeScore: optional(range(1, 5)), writing: optional(string), open: optional(map(string)),
  selfRating: optional(rating), coachFeedback: optional(shape({ speaking: optional(feedback), writing: optional(feedback) })),
});

const match = oneOf('exact', 'close', 'wrong');
const exerciseResult = shape({
  ok: boolean,
  data: (value) => count(value)
    || shape({ idx: count, ok: boolean })(value)
    || shape({ value: string, match })(value)
    || shape({ value: string, accuracy: range(0, 1) })(value),
});
const scratchFields: Record<string, Check> = {
  idx: count, answers: map(count), queue: nullable(strings),
  res: map(exerciseResult), mixedAnswers: map(exerciseResult),
  round: integer(0, 3), retellCues: string, rating, fixes: string,
  speakingPrompt: count, speakingDrafts: map(string), text: string, model: boolean,
  wordPosition: count, wordReveal: map(boolean), wordGuesses: map(string), wordChoices: map(string), wordOrder: array(count), wordOrderFirst: nullable(range(0, 1)),
  readingPosition: count, readingStage: string, readingRecall: boolean, readingRecallText: string,
  readingMainIdea: string, readingMainIdeaAttempt: nullable(oneOf('written', 'aloud', 'skipped')),
  mc: map(count), open: map(string), shown: map(boolean),
  recallProgress: shape({
    pos: count, typedText: string, match: nullable(match), revealed: boolean,
    attempt: optional(oneOf('spoken', 'skipped')), repairPick: optional(count),
    tileOrder: optional(array(count)), writeVersion: optional(boolean),
    variant: optional(shape({ prompt: string, answer: string })),
  }),
};
const scratch: Check = (value) => object(value) && Object.entries(value).every(([key, item]) => {
  const field = key.slice(key.indexOf(':') + 1);
  return !Object.hasOwn(scratchFields, field) || scratchFields[field](item);
});

const draftFields = shape({
  n: sessionNumber, practice: boolean, step: integer(0, 12), startedAt: timestamp,
  elapsed: array(nullable(range(0, Infinity))), rec: sessionRecord, scratch, layout: optional(integer(1, 99)),
});
const draft: Check = (value) => object(value) && draftFields(value)
  && object(value.rec) && value.n === value.rec.n;

const settings = shape({
  name: optional(string), coachProjectUrl: optional(string), intention: optional(string),
  theme: optional(oneOf('system', 'dark', 'light')), voiceURI: optional(string), rate: optional(range(0.1, 10)),
  sounds: optional(boolean), quietDesk: optional(boolean), showTranslations: optional(boolean),
  reminderTime: optional((value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)),
  reminderAlarm: optional(count),
});

const backupFields = shape({
  v: (value) => value === 1, schema: optional(integer(1, 99)), created: optional(timestamp), settings: optional(settings),
  records: (value) => object(value) && Object.entries(value).every(([key, record]) =>
    object(record) && sessionRecord(record) && key === String(record.n)),
  cards: optional(map(shape({
    id: string, kind: oneOf('vocab', 'fix', 'custom', 'chunk'), front: string, back: string,
    es: optional(string), example: optional(string), session: sessionNumber, box: integer(0, 6),
    due: day, reps: count, lapses: count, created: day,
  }))),
  parked: optional(array(shape({ id: string, text: string, when: string, created: timestamp, done: boolean, session: optional(sessionNumber) }))),
  reflections: optional(map(shape({ week: weekNumber, good: string, improve: string, intention: string, date: timestamp }))),
  active: optional(draft), pausedSession: optional(draft),
  coachReady: optional(boolean), lastBackup: optional(timestamp), reminderExported: optional(timestamp),
  breaks: optional(array(shape({ id: string, date: timestamp, minutes: count, seconds: range(0, Infinity), correct: count, total: count, completed: optional(boolean) }))),
  stories: optional(array(shape({ id: string, title: string, situation: string, task: string, action: string, result: string, tags: strings, updated: timestamp }))),
  interview: optional(map(shape({ count, last: timestamp, score: optional(range(1, 5)), storyId: optional(string), notes: optional(string) }))),
  journal: optional(map(shape({ date: day, mood: integer(0, 5), energy: optional(rating), text: string, corrected: optional(string), tags: optional(strings), updated: timestamp }))),
  pronounce: optional(map(shape({ tries: count, best: range(0, 1), last: timestamp }))),
  goalHints: optional(map(boolean)),
  goalAttempts: optional(map(shape({ day, correct: boolean, hinted: boolean }))),
});

export type Backup = Partial<Omit<AppState, 'settings'>> & Pick<AppState, 'v' | 'records'> & {
  settings?: Partial<Settings>;
};

export function isBackup(value: unknown): value is Backup {
  if (!object(value) || !backupFields(value)) return false;
  return !object(value.active) || !object(value.pausedSession) || value.active.practice !== value.pausedSession.practice;
}
