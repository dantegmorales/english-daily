import { useSyncExternalStore } from 'react';
import { isBackup, type Backup } from './backup';
import { downloadText } from './clipboard';
import type { BlockId } from './layouts';
import { migrate, SCHEMA } from './migrate';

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
  coachProjectUrl?: string;
  intention: string;
  theme: 'system' | 'dark' | 'light';
  voiceURI: string;
  rate: number;
  sounds: boolean;
  quietDesk: boolean; // no sounds during Part 1 (at work)
  showTranslations: boolean;
  reminderTime: string; // "HH:MM", local time, Mon–Sat
  reminderAlarm: number; // minutes before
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
  interview: Record<string, QuestionPractice>;
  journal: Record<string, JournalEntry>;
  pronounce: Record<string, PronounceLog>;
  goalHints?: Record<string, boolean>;
  goalAttempts?: Record<string, GoalAttempt>;
  reminderExported?: string; // ISO date when the .ics was downloaded
  schema?: number; // saved data version (see migrate.ts); older data has none
}

const KEY = 'english-daily:v1';
const PREVIOUS_BACKUP_KEY = 'english-daily:before-restore';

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

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed: unknown = JSON.parse(raw);
    return isBackup(parsed) ? withDefaults(parsed) : fresh();
  } catch {
    return fresh();
  }
}

let state: AppState = load();
let saveFailed = false;
const listeners = new Set<() => void>();

function persist(next: AppState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    return true;
  } catch (err) {
    console.warn('Could not save progress', err);
    return false;
  }
}

export function getState() {
  return state;
}

function publish(next: AppState, saved: boolean) {
  state = next;
  saveFailed = !saved;
  listeners.forEach((l) => l());
}

export function setState(fn: (s: AppState) => AppState) {
  const next = fn(state);
  const saved = persist(next);
  publish(next, saved);
  return saved;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useStore<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => select(state));
}

export function useSaveFailure() {
  return useSyncExternalStore(subscribe, () => saveFailed);
}

export function exportBackup() {
  downloadText(`english-daily-backup-${today()}.json`, JSON.stringify(state, null, 2), 'application/json');
  setState((s) => ({ ...s, lastBackup: new Date().toISOString() }));
}

export function previousBackup(): string | null {
  try {
    return localStorage.getItem(PREVIOUS_BACKUP_KEY);
  } catch {
    return null;
  }
}

export async function importBackup(file: File): Promise<string | null> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    return 'The file could not be read. Choose a .json backup exported from this app.';
  }
  if (!isBackup(parsed)) return 'This English Daily backup is invalid or incompatible.';

  const restored = withDefaults(parsed);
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
  if (!persist(next)) return false;
  publish(next, true);
  try {
    localStorage.removeItem(PREVIOUS_BACKUP_KEY);
    return true;
  } catch {
    return false;
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10);

/** Spanish translations of words and phrases are optional; everything else is in English. */
export const useTranslations = () => useStore((s) => s.settings.showTranslations);
