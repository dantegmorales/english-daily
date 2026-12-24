import { CONTENT_SESSIONS, isLibrary, SESSIONS, WEEKS } from '../content';
import type { AppState, Settings } from './storage';
import { isPalette, THEME_IDS } from './themes';

type Check = (value: unknown) => boolean;
/** Checks one entry of a keyed collection. The key is given too: a record must sit under its own number. */
type EntryCheck = (value: unknown, key: string) => boolean;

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

// Session numbers are content numbers: S1…S91 with the extra lessons, and the ranges of the library.
const sessionNumber: Check = (value) => integer(1)(value) && ((value as number) <= CONTENT_SESSIONS || isLibrary(value as number));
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
  speakingPrompt: count, speakingDrafts: map(string), text: string, model: boolean, checked: boolean,
  reflectGood: string, reflectImprove: string, reflectPlan: string, introName: string, introPlan: string,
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
  // A grammar lesson has three sentences to order, and each one saves under its own id: wordOrders335-o2.
  const field = key.slice(key.indexOf(':') + 1).replace(/^(wordOrderFirst|wordOrder)s\d+-o\d+$/, '$1');
  return !Object.hasOwn(scratchFields, field) || scratchFields[field](item);
});

const draftFields = shape({
  n: sessionNumber, practice: boolean, step: integer(0, 12), startedAt: timestamp,
  elapsed: array(nullable(range(0, Infinity))), rec: sessionRecord, scratch, layout: optional(integer(1, 99)),
});
// An open session needs its content. A saved result does not.
const draft: Check = (value) => object(value) && draftFields(value)
  && object(value.rec) && value.n === value.rec.n && !!SESSIONS[value.n as number];

// "HH:MM" on the 24-hour clock: the two reminder times follow the same rule.
const clockTime: Check = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
/**
 * The longest "About you" text (Settings > You). The text goes into the prompts for ChatGPT,
 * and with this length the link that opens ChatGPT with a prompt inside is still short enough.
 */
export const ABOUT_MAX = 300;
const aboutText: Check = (value) => typeof value === 'string' && value.length <= ABOUT_MAX;
const settingFields: Record<string, Check> = {
  name: optional(string), about: optional(aboutText), coachProjectUrl: optional(string), intention: optional(string),
  theme: optional(oneOf('system', 'dark', 'light')), palette: optional(oneOf(...THEME_IDS, 'own')),
  ownColors: optional(shape({ dark: optional(isPalette), light: optional(isPalette) })), voiceURI: optional(string), rate: optional(range(0.1, 10)),
  sounds: optional(boolean), quietDesk: optional(boolean), showTranslations: optional(boolean),
  reminderTime: optional(clockTime), callReminderTime: optional(clockTime),
  reminderAlarm: optional(count),
};

/**
 * One rule per saved field. isBackup() needs every rule to pass.
 * recoverBackup() uses the same rules to keep the valid parts of damaged data.
 */
type Rule =
  | { kind: 'whole'; check: Check } // one value: kept or dropped as a whole
  | { kind: 'fields'; fields: Record<string, Check> } // an object: each field is checked alone
  | { kind: 'keyed'; entry: EntryCheck; required?: boolean } // a collection by key: each entry is checked alone
  | { kind: 'list'; item: Check }; // a list: each item is checked alone

const whole = (check: Check): Rule => ({ kind: 'whole', check });
const keyed = (entry: EntryCheck): Rule => ({ kind: 'keyed', entry });
const listOf = (item: Check): Rule => ({ kind: 'list', item });

const rules: Record<string, Rule> = {
  v: whole((value) => value === 1), schema: whole(optional(integer(1, 99))), saves: whole(optional(count)), created: whole(optional(timestamp)),
  settings: { kind: 'fields', fields: settingFields },
  records: { kind: 'keyed', required: true, entry: (record, key) => object(record) && sessionRecord(record) && key === String(record.n) },
  cards: keyed(shape({
    id: string, kind: oneOf('vocab', 'fix', 'custom', 'chunk'), front: string, back: string,
    es: optional(string), example: optional(string), session: sessionNumber, box: integer(0, 6),
    due: day, reps: count, lapses: count, created: day,
  })),
  parked: listOf(shape({ id: string, text: string, when: string, created: timestamp, done: boolean, session: optional(sessionNumber) })),
  reflections: keyed(shape({ week: weekNumber, good: string, improve: string, intention: string, date: timestamp })),
  active: whole(optional(draft)), pausedSession: whole(optional(draft)),
  coachReady: whole(optional(boolean)), lastBackup: whole(optional(timestamp)), reminderExported: whole(optional(timestamp)),
  recommendationHidden: whole(optional(day)),
  breaks: listOf(shape({ id: string, date: timestamp, minutes: count, seconds: range(0, Infinity), correct: count, total: count, completed: optional(boolean) })),
  stories: listOf(shape({ id: string, title: string, situation: string, task: string, action: string, result: string, tags: strings, updated: timestamp })),
  storyDrafts: keyed(shape({ title: string, situation: string, task: string, action: string, result: string, tags: strings })),
  interview: keyed(shape({ count, last: timestamp, score: optional(range(1, 5)), storyId: optional(string), notes: optional(string) })),
  journal: keyed(shape({ date: day, mood: integer(0, 5), energy: optional(rating), text: string, corrected: optional(string), tags: optional(strings), updated: timestamp })),
  pronounce: keyed(shape({ tries: count, best: range(0, 1), last: timestamp })),
  goalHints: keyed(boolean),
  goalAttempts: keyed(shape({ day, correct: boolean, hinted: boolean })),
};

/** True when the whole field follows its rule. Only records are required. */
function follows(rule: Rule, value: unknown): boolean {
  if (rule.kind === 'whole') return rule.check(value);
  if (value === undefined) return !(rule.kind === 'keyed' && rule.required);
  if (rule.kind === 'list') return Array.isArray(value) && value.every((item) => rule.item(item));
  if (!object(value)) return false;
  if (rule.kind === 'keyed') return Object.entries(value).every(([key, item]) => rule.entry(item, key));
  return Object.entries(rule.fields).every(([key, check]) => check(value[key]));
}

export type Backup = Partial<Omit<AppState, 'settings'>> & Pick<AppState, 'v' | 'records'> & {
  settings?: Partial<Settings>;
};

export function isBackup(value: unknown): value is Backup {
  if (!object(value) || !Object.entries(rules).every(([field, rule]) => follows(rule, value[field]))) return false;
  return !object(value.active) || !object(value.pausedSession) || value.active.practice !== value.pausedSession.practice;
}

/**
 * What the app kept and lost when it could not read all the saved data.
 * Each number is a count of entries for one saved field ('all' = the whole field was damaged).
 * The recovery notice shows these facts. They are saved next to the copy of the old data.
 */
export interface RecoveryFacts {
  kept: Record<string, number>;
  lost: Record<string, number | 'all'>;
  newer?: boolean; // the data comes from a newer version of the app
}

const recoveryFacts = shape({
  kept: map(count), lost: map((value) => value === 'all' || count(value)), newer: optional(boolean),
});

export function isRecoveryFacts(value: unknown): value is RecoveryFacts {
  return recoveryFacts(value);
}

// Plain words for the saved fields that the recovery notice names: [one, many], the most important first.
// Fields with the same words are counted together. A field that is not here is a small detail.
const fieldWords: Partial<Record<keyof AppState, [string, string]>> = {
  records: ['session', 'sessions'],
  active: ['unfinished session', 'unfinished sessions'],
  pausedSession: ['unfinished session', 'unfinished sessions'],
  cards: ['review card', 'review cards'],
  journal: ['journal entry', 'journal entries'],
  parked: ['parked thought', 'parked thoughts'],
  reflections: ['weekly reflection', 'weekly reflections'],
  stories: ['interview story', 'interview stories'],
  storyDrafts: ['story draft', 'story drafts'],
  interview: ['interview practice result', 'interview practice results'],
  breaks: ['practice break', 'practice breaks'],
  pronounce: ['pronunciation result', 'pronunciation results'],
  goalAttempts: ['weekly goal result', 'weekly goal results'],
  settings: ['setting', 'settings'],
};

/**
 * The kept or lost counts of RecoveryFacts in plain words for the learner: "12 sessions", "1 review card".
 * With withDetails, the fields that have no words are named together as "some small details".
 */
export function countsInWords(counts: Record<string, number | 'all'>, withDetails = false): string[] {
  const totals = new Map<string, { one: string; count: number | 'all' }>();
  for (const [field, [one, many]] of Object.entries(fieldWords)) {
    const count = Object.hasOwn(counts, field) ? counts[field] : 0;
    if (!count) continue;
    const before = totals.get(many)?.count ?? 0;
    totals.set(many, { one, count: before === 'all' || count === 'all' ? 'all' : before + count });
  }
  const words = [...totals].map(([many, { one, count }]) => (count === 'all' ? `all your ${many}` : `${count} ${count === 1 ? one : many}`));
  const details = withDetails && Object.keys(counts).some((field) => !Object.hasOwn(fieldWords, field));
  return details ? [...words, 'some small details'] : words;
}

/** The valid part of one field (undefined when nothing is left), with the entries kept and dropped. */
function validPart(rule: Rule, value: unknown): [part: unknown, kept: number, lost: number | 'all'] {
  if (rule.kind === 'whole') return rule.check(value) ? [value, 1, 0] : [undefined, 0, 1];
  if (rule.kind === 'list') {
    if (!Array.isArray(value)) return [undefined, 0, 'all'];
    const good = value.filter((item) => rule.item(item));
    return [good, good.length, value.length - good.length];
  }
  if (!object(value)) return [undefined, 0, 'all'];
  const entries = Object.entries(value);
  if (rule.kind === 'keyed') {
    const good = entries.filter(([key, item]) => rule.entry(item, key));
    return [Object.fromEntries(good), good.length, entries.length - good.length];
  }
  // isBackup() does not check a field that the app does not know, so it stays and is not counted.
  const known = entries.filter(([key]) => Object.hasOwn(rule.fields, key));
  const bad = known.filter(([key, item]) => !rule.fields[key](item)).map(([key]) => key);
  return [Object.fromEntries(entries.filter(([key]) => !bad.includes(key))), known.length - bad.length, bad.length];
}

/**
 * Keeps every valid part of saved data that isBackup() rejects, with the same rules:
 * a damaged entry is dropped alone, and a damaged value is left out, so it gets its default.
 * Returns null when nothing can be kept.
 */
export function recoverBackup(value: unknown): { backup: Backup; facts: RecoveryFacts } | null {
  if (!object(value)) return null;
  const facts: RecoveryFacts = { kept: {}, lost: {} };
  // Built from entry lists, not with assignments: a saved key such as "__proto__" must stay a plain key.
  const fields = Object.entries(value).flatMap(([field, item]): [string, unknown][] => {
    if (item === undefined) return []; // the same as a missing field
    const rule = Object.hasOwn(rules, field) ? rules[field] : undefined;
    if (!rule) return [[field, item]]; // isBackup() accepts fields that it does not know, so they stay
    const [part, kept, lost] = validPart(rule, item);
    if (kept) facts.kept[field] = kept;
    if (lost) facts.lost[field] = lost;
    return part === undefined ? [] : [[field, part]];
  });
  const backup: Record<string, unknown> = { v: 1, records: {}, ...Object.fromEntries(fields) };
  // Two drafts in the same mode cannot both be right. The one in use stays.
  if (object(backup.active) && object(backup.pausedSession) && backup.active.practice === backup.pausedSession.practice) {
    delete backup.pausedSession;
    delete facts.kept.pausedSession;
    facts.lost.pausedSession = 1;
  }
  // The strict check has the last word: the app never loads data that it would reject in a backup.
  return isBackup(backup) ? { backup, facts } : null;
}
