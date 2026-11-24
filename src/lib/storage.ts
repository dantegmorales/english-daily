import { useSyncExternalStore } from 'react';

export type ScoreKey = 'mc' | 'errors' | 'gaps' | 'dictation' | 'recall' | 'placement' | 'mixed';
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
  box: number; // 0 = new … 6 = mastered
  due: string; // YYYY-MM-DD
  reps: number;
  lapses: number;
  created: string;
}

export interface SessionRecord {
  n: number;
  startedAt: string;
  finishedAt?: string;
  seconds: number;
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
  showSpanish: boolean;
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
}

const KEY = 'english-daily:v1';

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
  created: new Date().toISOString(),
  settings: {
    name: 'Dante',
    intention: 'When I finish dinner, I will open English Daily and press Start.',
    theme: 'system',
    voiceURI: '',
    rate: 0.95,
    sounds: true,
    showSpanish: true,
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

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw) as AppState;
    if (parsed?.v !== 1) return fresh();
    const base = fresh();
    return { ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } };
  } catch {
    return fresh();
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save progress', err);
  }
}

export function getState() {
  return state;
}

export function setState(fn: (s: AppState) => AppState) {
  state = fn(state);
  persist();
  listeners.forEach((l) => l());
}

export function useStore<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => select(state),
  );
}

export function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `english-daily-backup-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  setState((s) => ({ ...s, lastBackup: new Date().toISOString() }));
}

export async function importBackup(file: File): Promise<string | null> {
  try {
    const parsed = JSON.parse(await file.text()) as AppState;
    if (parsed?.v !== 1 || typeof parsed.records !== 'object') return 'This file is not an English Daily backup.';
    const base = fresh();
    setState(() => ({ ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } }));
    return null;
  } catch {
    return 'The file could not be read. Choose a .json backup exported from this app.';
  }
}

export function resetAll() {
  setState(() => fresh());
}

export const uid = () => Math.random().toString(36).slice(2, 10);
