import { useSyncExternalStore } from 'react';
import { isBackup, isRecoveryFacts, recoverBackup, type Backup, type RecoveryFacts } from './backup';
import { downloadText } from './clipboard';
import type { BlockId } from './layouts';
import { fromNewerVersion, migrate, SCHEMA } from './migrate';
import type { Mode, Palette, ThemeId } from './themes';

// 'dictation' is the old listening exercise (older sessions); 'order' is Word order.
export type ScoreKey = 'mc' | 'errors' | 'gaps' | 'dictation' | 'order' | 'recall' | 'placement' | 'mixed';
export type CoachFeedbackKind = 'speaking' | 'writing';

export interface CoachFeedback {
  text: string;
  cardCount: number;
}

export interface Card {
  id: string;
  kind: 'vocab' | 'fix' | 'custom' | 'chunk';
  front: string; // what you see (definition / wrong sentence)
  back: string; // what you recall (term / corrected sentence)
  es?: string;
  example?: string;
  session: number;
  box: number; // 0 = new … 5 = mastered (older backups may have 6)
  due: string; // YYYY-MM-DD
  reps: number;
  lapses: number;
  created: string;
}

export interface SessionRecord {
  n: number;
  startedAt: string;
  part1FinishedAt?: string; // Part 1 Desk: silent keyboard work
  part2FinishedAt?: string; // Part 2 Call: voice with ChatGPT
  finishedAt?: string; // both parts done (old backups have only this)
  seconds: number;
  blockSeconds?: Partial<Record<BlockId, number>>; // real time per block, to compare with the plan
  briefing?: string; // plan written in Prepare the call, shown in Part 2
  score: Partial<Record<ScoreKey, [number, number]>>;
  wrong: string[];
  fluency?: number;
  speakScore?: number;
  writeScore?: number;
  writing?: string;
  open?: Record<string, string>;
  selfRating?: number;
  coachFeedback?: Partial<Record<CoachFeedbackKind, CoachFeedback>>;
}

export interface Parked {
  id: string;
  text: string;
  when: string;
  created: string;
  done: boolean;
  session?: number;
}

export interface Reflection {
  week: number;
  good: string;
  improve: string;
  intention: string;
  date: string;
}

export interface ActiveSession {
  n: number;
  practice: boolean;
  step: number;
  startedAt: string;
  elapsed: number[]; // seconds spent per step
  rec: SessionRecord;
  scratch: Record<string, unknown>; // per-block UI progress so a reload resumes
  layout?: number; // block order version (see layouts.ts); older drafts have none
}

/** A saved break attempt. Older backups may omit completed. */
export interface BreakLog {
  id: string;
  date: string; // ISO
  minutes: number; // planned length: 3 | 5 | 10
  seconds: number; // real time spent
  correct: number;
  total: number;
  completed?: boolean;
}

/** A STAR story for interviews (Interview prep page). */
export interface Story {
  id: string;
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  tags: string[];
  updated: string;
}

/** Unsaved edits to a STAR story (key = story id, or 'new' for a new story). */
export interface StoryDraft {
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  tags: string[];
}

/** Practice log per interview question id. */
export interface QuestionPractice {
  count: number;
  last: string; // ISO
  score?: number; // 1–5 from ChatGPT or self-rating
  storyId?: string;
  notes?: string;
}

/** One diary entry per day (key = YYYY-MM-DD). Stays only in this browser. */
export interface JournalEntry {
  date: string; // YYYY-MM-DD
  mood: number; // 1–5
  energy?: number; // 1–5
  text: string; // the paragraph, in English
  corrected?: string; // corrected version pasted from ChatGPT
  tags?: string[];
  updated: string; // ISO
}

/** Pronunciation practice log per item id. */
export interface PronounceLog {
  tries: number;
  best: number; // 0–1 accuracy of the best try
  last: string; // ISO
}

export interface Settings {
  name: string;
  about?: string; // "About you", in the learner's words, for the ChatGPT prompts. Not set or blank: DEFAULT_ABOUT (prompts.ts)
  coachProjectUrl?: string;
  intention: string;
  theme: 'system' | 'dark' | 'light'; // dark or light. The colors come from `palette`
  palette?: ThemeId; // the color theme (themes.ts). Not set: English Daily
  ownColors?: Partial<Record<Mode, Palette>>; // the colors of the theme "Your colors", one set for each mode
  voiceURI: string;
  rate: number;
  sounds: boolean;
  quietDesk: boolean; // no sounds during Part 1 and breaks (at work)
  showTranslations: boolean;
  reminderTime: string; // "HH:MM", local time, Mon–Sat: the start of Part 1 · Desk
  callReminderTime?: string; // "HH:MM": the start of Part 2 · Call. Not set: right after Part 1
  reminderAlarm: number; // minutes before each of the two events
}

export interface GoalAttempt {
  day: string;
  correct: boolean;
  hinted: boolean;
}

export interface AppState {
  v: 1;
  created: string;
  settings: Settings;
  records: Record<number, SessionRecord>;
  cards: Record<string, Card>;
  parked: Parked[];
  reflections: Record<number, Reflection>;
  active?: ActiveSession;
  pausedSession?: ActiveSession; // draft in the other mode, while the course or practice is open
  coachReady?: boolean;
  lastBackup?: string;
  breaks: BreakLog[];
  stories: Story[];
  storyDrafts?: Record<string, StoryDraft>;
  interview: Record<string, QuestionPractice>;
  journal: Record<string, JournalEntry>;
  pronounce: Record<string, PronounceLog>;
  goalHints?: Record<string, boolean>;
  goalAttempts?: Record<string, GoalAttempt>;
  reminderExported?: string; // ISO date when the .ics was downloaded
  recommendationHidden?: string; // YYYY-MM-DD: the learner hid the recommended lesson for that day
  schema?: number; // saved data version (see migrate.ts); older data has none
  saves?: number; // how many times this data was saved: persist() writes it, and only syncFromOtherTab() uses it
}

/** Saved data that the app could not read. The recovery notice shows one of these for each case. */
export interface Unreadable {
  id: string; // when the app found it (ISO time)
  facts?: RecoveryFacts; // what was kept and lost, when the app knows it
  // Set while the data has no copy. It is still the saved data, and saving is off until the learner decides.
  waiting?: 'no-copy' | 'newer';
  downloaded?: boolean; // the learner downloaded it in this visit
}

const KEY = 'english-daily:v1';
const PREVIOUS_BACKUP_KEY = 'english-daily:before-restore';
// Saved text that the app could not read is copied here before anything is saved over it.
// Each key ends with the time (ISO). The facts for the notice sit next to the copy, with the same ending.
const UNREADABLE_KEY = 'english-daily:unreadable:';
const UNREADABLE_FACTS_KEY = 'english-daily:unreadable-facts:';

export const today = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const addDays = (iso: string, days: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return today(dt);
};

const fresh = (): AppState => ({
  v: 1,
  schema: SCHEMA,
  created: new Date().toISOString(),
  settings: {
    name: 'Dante',
    intention: 'When I finish dinner, I will open English Daily and press Start.',
    theme: 'system',
    voiceURI: '',
    rate: 0.95,
    sounds: true,
    quietDesk: true,
    showTranslations: false,
    reminderTime: '20:00',
    reminderAlarm: 5,
  },
  records: {},
  cards: {},
  parked: [],
  reflections: {},
  breaks: [],
  stories: [],
  interview: {},
  journal: {},
  pronounce: {},
});

function withDefaults(saved: Backup): AppState {
  const base = fresh();
  const backup = migrate(saved);
  const restored = { ...base, ...backup, settings: { ...base.settings, ...backup.settings } };
  for (const draft of [restored.active, restored.pausedSession]) {
    if (draft) draft.elapsed = draft.elapsed.map((seconds) => seconds ?? 0);
  }
  return restored;
}

/** The text under the app key now, or null when there is none (or no storage). */
function savedText(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** The state in a saved text. When the app cannot read all the text: also what was kept and lost. */
function read(raw: string): { state: AppState; facts?: RecoveryFacts } {
  let newer = false;
  try {
    const parsed: unknown = JSON.parse(raw);
    newer = fromNewerVersion(parsed);
    if (isBackup(parsed)) return { state: withDefaults(parsed) };
    const found = recoverBackup(parsed);
    if (found) {
      // A damaged version number becomes the current one, like the other values that fall back to fresh().
      // Without it, migrate() would take the data for old data and move every card again.
      const backup = found.facts.lost.schema ? { ...found.backup, schema: SCHEMA } : found.backup;
      return { state: withDefaults(backup), facts: newer ? { ...found.facts, newer } : found.facts };
    }
  } catch {
    // Not JSON, or data that the app cannot load: it starts fresh below, and the text is still kept.
  }
  return { state: fresh(), facts: newer ? { kept: {}, lost: {}, newer } : { kept: {}, lost: {} } };
}

/** The keys in this browser that start with a prefix, in order. */
function storedKeys(prefix: string): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(prefix)) keys.push(key);
  }
  return keys.sort();
}

/**
 * Keeps unreadable text under its own key. True when a copy is safely in this browser after the call.
 * The same text is never kept twice, so a reload cannot add a copy.
 */
function keepCopy(raw: string, facts: RecoveryFacts): boolean {
  try {
    if (storedKeys(UNREADABLE_KEY).some((key) => localStorage.getItem(key) === raw)) return true;
    let time = Date.now();
    while (localStorage.getItem(UNREADABLE_KEY + new Date(time).toISOString()) !== null) time += 1;
    const id = new Date(time).toISOString();
    localStorage.setItem(UNREADABLE_KEY + id, raw);
    if (localStorage.getItem(UNREADABLE_KEY + id) !== raw) return false;
    try {
      localStorage.setItem(UNREADABLE_FACTS_KEY + id, JSON.stringify(facts));
    } catch {
      // The copy is safe. The notice still works without the facts.
    }
    return true;
  } catch {
    return false;
  }
}

const savedRaw = savedText();
const loaded = savedRaw ? read(savedRaw) : { state: fresh() };
let state: AppState = loaded.state;
// The last data that this tab saved or took. A field of `state` that is another object was changed after that and is not saved.
let common = state;
// The number of the last save that this tab made or took.
let saves = state.saves ?? 0;
// The saved text that this tab wrote or took last. Other text under the key is a save of another tab that this tab did not take yet.
let seen = savedRaw;
let saveFailed = false;
// Unreadable data that has no copy. It is still under the app key, so nothing is saved while this is set.
let held: (Required<Unreadable> & { raw: string }) | null = null;
const listeners = new Set<() => void>();

if (savedRaw && loaded.facts) {
  // Data from a newer version is not copied and replaced: it stays, so that version still finds all of it.
  if (!loaded.facts.newer && keepCopy(savedRaw, loaded.facts)) {
    // With the copy safe, the recovered state is saved right away: the next load is clean.
    saveFailed = !persist(state);
  } else {
    hold(savedRaw, loaded.facts);
    saveFailed = true;
  }
}

/** Protects saved text that has no copy: nothing is saved until the learner decides. */
function hold(raw: string, facts: RecoveryFacts) {
  held = { id: held?.id ?? new Date().toISOString(), raw, facts, waiting: facts.newer ? 'newer' : 'no-copy', downloaded: false };
}

function persist(next: AppState): boolean {
  if (held) return false; // never write over data that has no copy
  try {
    const text = JSON.stringify({ ...next, saves: saves + 1 });
    localStorage.setItem(KEY, text);
    seen = text;
    saves += 1;
    return true;
  } catch (err) {
    console.warn('Could not save progress', err);
    return false;
  }
}

export function getState() {
  return state;
}

function notify() {
  listeners.forEach((l) => l());
}

function publish(next: AppState, saved: boolean) {
  state = next;
  if (saved) common = next;
  saveFailed = !saved;
  notify();
}

export function setState(fn: (s: AppState) => AppState) {
  // Another tab can save just before this change, and its event comes later. This tab takes that save first.
  const raw = savedText();
  if (raw !== seen) syncFromOtherTab({ key: KEY, newValue: raw });
  const next = fn(state);
  const saved = persist(next);
  publish(next, saved);
  return saved;
}

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useStore<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => select(state));
}

/** True while what this tab shows is not saved: the last save failed, or saving is off. */
export function getSaveFailure() {
  return saveFailed;
}

export function useSaveFailure() {
  return useSyncExternalStore(subscribe, getSaveFailure);
}

function readFacts(id: string): RecoveryFacts | undefined {
  try {
    const facts: unknown = JSON.parse(localStorage.getItem(UNREADABLE_FACTS_KEY + id) ?? 'null');
    return isRecoveryFacts(facts) ? facts : undefined;
  } catch {
    return undefined;
  }
}

/** What the notice shows: the data that waits for the learner first, then the copies, the newest first. */
function listUnreadable(): Unreadable[] {
  let copies: Unreadable[] = [];
  try {
    copies = storedKeys(UNREADABLE_KEY).reverse().map((key) => {
      const id = key.slice(UNREADABLE_KEY.length);
      return { id, facts: readFacts(id) };
    });
  } catch {
    // No storage, so no copies.
  }
  if (!held) return copies;
  const { id, facts, waiting, downloaded } = held;
  return [{ id, facts, waiting, downloaded }, ...copies];
}

let unreadable = listUnreadable();

/** Reads the list for the notice again. The list is a new object only when its content changed (true). */
function refreshUnreadable(): boolean {
  const next = listUnreadable();
  if (JSON.stringify(next) === JSON.stringify(unreadable)) return false;
  unreadable = next;
  return true;
}

/** Saved data that the app could not read. The notice stays until this list is empty. */
export function getUnreadable() {
  return unreadable;
}

export function useUnreadable() {
  return useSyncExternalStore(subscribe, getUnreadable);
}

/** Downloads unreadable data: a copy from this browser, or the data that has no copy yet. */
export function downloadUnreadable(id: string, save = downloadText): boolean {
  let text: string | null = held?.id === id ? held.raw : null;
  try {
    text ??= localStorage.getItem(UNREADABLE_KEY + id);
  } catch {
    // No storage: handled below.
  }
  if (text === null) {
    // Another tab deleted the copy.
    if (refreshUnreadable()) notify();
    return false;
  }
  let json = true;
  try {
    JSON.parse(text);
  } catch {
    json = false;
  }
  const found = Date.parse(id);
  const date = today(Number.isFinite(found) ? new Date(found) : new Date()); // the same day as in the notice
  save(`english-daily-unreadable-${date}.${json ? 'json' : 'txt'}`, text, json ? 'application/json' : 'text/plain;charset=utf-8');
  if (held?.id === id && !held.downloaded) {
    held = { ...held, downloaded: true };
    if (refreshUnreadable()) notify();
  }
  return true;
}

/** Deletes a copy of unreadable data and its facts. The notice for it goes away. */
export function deleteUnreadable(id: string): boolean {
  let removed = true;
  try {
    localStorage.removeItem(UNREADABLE_KEY + id);
    localStorage.removeItem(UNREADABLE_FACTS_KEY + id);
  } catch {
    removed = false;
  }
  if (refreshUnreadable()) notify();
  return removed;
}

/**
 * The learner downloaded the unreadable data and chose to continue: the app saves again, over that data.
 * A copy also stays in this browser when there is room for it now.
 */
export function replaceUnreadable(): boolean {
  if (!held?.downloaded) return false;
  const waiting = held;
  keepCopy(waiting.raw, waiting.facts);
  held = null;
  const saved = persist(state);
  if (!saved) held = waiting; // nothing was replaced: the notice stays, and the learner can try again
  refreshUnreadable();
  publish(state, saved);
  return saved;
}

/**
 * The fields that this tab changed and could not save (the storage is full, for example). They exist only here.
 * A field that the other tab changed too is not one of them: the saved work there is newer.
 */
function unsavedFields(theirs: AppState): Partial<AppState> {
  // The clock of a draft moves in each tab that shows it, so the clock alone is not a change.
  const work = (s: AppState, field: keyof AppState) => JSON.stringify(s[field], (key, value) => (key === 'elapsed' ? undefined : value));
  // The two drafts go together: two drafts in the same mode are not valid saved data.
  const drafts: (keyof AppState)[] = ['active', 'pausedSession'];
  const others = (Object.keys(state) as (keyof AppState)[]).filter((field) => !drafts.includes(field));
  const mine = [drafts, ...others.map((field) => [field])].filter((group) =>
    group.some((field) => state[field] !== common[field]) && group.every((field) => work(theirs, field) === work(common, field)));
  return Object.fromEntries(mine.flat().map((field) => [field, state[field]]));
}

/**
 * Another tab saved its data: this tab takes the same data, so the two tabs do not write over each other.
 * What only this tab has, because it could not save it, stays on top of that data. The warning about it stays too.
 *
 * Data with an older number comes from a tab that did not take the last save of this tab. A version of the app
 * from before this function never does, and its session timer saves every few seconds. So the newer data goes back.
 *
 * Data from a newer version that this tab cannot read is protected, as when the app opens with it. So is text that
 * comes after protected text: "Continue" must not replace what the learner did not download. Other unreadable text is ignored.
 */
export function syncFromOtherTab(event: Pick<StorageEvent, 'key' | 'newValue'>) {
  const raw = event.newValue;
  // The saved data was deleted (a null key means "all cleared"). What any tab saves next is the newest data.
  if (raw === null && (event.key === KEY || event.key === null)) saves = 0;
  if (event.key !== KEY) {
    // A copy of unreadable data was added or deleted in the other tab.
    if (event.key === null || event.key.startsWith(UNREADABLE_KEY) || event.key.startsWith(UNREADABLE_FACTS_KEY)) {
      if (refreshUnreadable()) notify();
    }
    return;
  }
  if (raw === seen) return; // nothing new: the screens get no new object
  seen = raw;
  if (raw === null) return;
  const { state: next, facts } = read(raw);
  let mine: Partial<AppState> = {};
  if (facts) {
    if (!held && !facts.newer) return;
    hold(raw, facts);
  } else {
    if ((next.saves ?? 0) < saves && !held) return publish(state, persist(state));
    // If this tab was protecting unreadable data, the other tab replaced it: this tab then shows exactly what is saved.
    if (!held) mine = unsavedFields(next);
    held = null;
  }
  saves = next.saves ?? 0;
  common = next;
  refreshUnreadable();
  publish({ ...next, ...mine }, !held && !Object.keys(mine).length);
}

let watching = false;

/** Starts to follow the saves of other tabs. It registers once, and does nothing where there is no window. */
export function watchOtherTabs() {
  if (watching || typeof window === 'undefined') return;
  watching = true;
  // When two tabs save at the same moment, an event can be older than the saved data.
  // So this tab takes what is saved now: both tabs end with the same data.
  window.addEventListener('storage', (event) => syncFromOtherTab(event.key === KEY ? { key: KEY, newValue: savedText() } : event));
}

watchOtherTabs();

export function exportBackup() {
  const now = new Date();
  const lastBackup = now.toISOString();
  downloadText(`english-daily-backup-${today(now)}.json`, JSON.stringify({ ...state, lastBackup }, null, 2), 'application/json');
  setState((s) => ({ ...s, lastBackup }));
}

export function previousBackup(): string | null {
  try {
    return localStorage.getItem(PREVIOUS_BACKUP_KEY);
  } catch {
    return null;
  }
}

function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => sameValue(v, b[i]));
  }
  const ao = a as Record<string, unknown>;
  const bo = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(ao), ...Object.keys(bo)]);
  for (const key of keys) {
    if (!sameValue(ao[key], bo[key])) return false;
  }
  return true;
}

function sameBackupData(a: AppState, b: AppState, includeCreated: boolean): boolean {
  const strip = ({ saves: _s, lastBackup: _b, created, ...rest }: AppState) =>
    (includeCreated ? { ...rest, created } : rest);
  return sameValue(strip(a), strip(b));
}

export async function importBackup(file: File): Promise<string | null> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    return 'The file could not be read. Choose a .json backup exported from this app.';
  }
  if (!isBackup(parsed)) return 'This English Daily backup is invalid or incompatible.';
  if (held) return 'The app is not saving now. First follow the notice at the top of the page. Then restore the backup again.';

  const restored = withDefaults(parsed);
  // Restoring the same file twice must not overwrite the saved copy of the earlier progress.
  if (sameBackupData(restored, state, parsed.created !== undefined)) {
    return setState((s) => s) ? null : 'Could not save the restored backup. Check browser storage and try again.';
  }
  const priorCopy = previousBackup();
  try {
    localStorage.setItem(PREVIOUS_BACKUP_KEY, JSON.stringify(state));
  } catch {
    return 'Could not keep a copy of your current progress. Free up browser storage and try again.';
  }
  if (!persist(restored)) {
    try {
      if (priorCopy === null) localStorage.removeItem(PREVIOUS_BACKUP_KEY);
      else localStorage.setItem(PREVIOUS_BACKUP_KEY, priorCopy);
    } catch (error) {
      console.warn('Could not restore the previous recovery copy', error);
    }
    return 'Could not save the restored backup. Check browser storage and try again.';
  }

  publish(restored, true);
  return null;
}

export function resetAll() {
  const next = fresh();
  // The learner asked to delete everything. That includes old data that the app could not read.
  const waiting = held;
  held = null;
  if (!persist(next)) {
    held = waiting;
    return false;
  }
  let removed = true;
  try {
    localStorage.removeItem(PREVIOUS_BACKUP_KEY);
    for (const key of [...storedKeys(UNREADABLE_KEY), ...storedKeys(UNREADABLE_FACTS_KEY)]) localStorage.removeItem(key);
  } catch {
    removed = false;
  }
  refreshUnreadable();
  publish(next, true);
  return removed;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

/** Spanish translations of words and phrases are optional. The rest is in English, except the name of the "Tengo 3 min" button. */
export const useTranslations = () => useStore((s) => s.settings.showTranslations);
