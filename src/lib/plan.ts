import { SESSIONS, WEEKS, weekOf, isSaturday, TOTAL_SESSIONS, dayIndexOf } from '../content';
import type { SessionContent } from '../content';
import type { AppState } from './storage';
import { today } from './storage';

export type BlockId =
  | 'intro' | 'placement' | 'setup'
  | 'recall' | 'words' | 'read' | 'focus' | 'retell' | 'speak' | 'write'
  | 'mixed' | 'mock' | 'reflect' | 'celebrate';

export type Strand = 'input' | 'language' | 'fluency' | 'output' | 'setup';

export interface BlockDef {
  id: BlockId;
  minutes: number;
  title: string;
  help: string; // short instruction in basic English
  strand: Strand;
}

const B: Record<BlockId, Omit<BlockDef, 'minutes'>> = {
  intro: { id: 'intro', title: 'Welcome', help: 'How the app works and your habit plan', strand: 'setup' },
  placement: { id: 'placement', title: 'Placement test', help: 'Find your level: 24 questions, no pressure', strand: 'language' },
  setup: { id: 'setup', title: 'Set up your coach', help: 'Set up your project in ChatGPT', strand: 'setup' },
  recall: { id: 'recall', title: 'Recall', help: 'Spaced review: remember before you see the answer', strand: 'language' },
  words: { id: 'words', title: 'New words', help: 'Review the words from the reading. Remember the meaning, then check.', strand: 'language' },
  read: { id: 'read', title: 'Listen & read', help: 'Read or listen part by part. Tap a highlighted word to see its meaning.', strand: 'input' },
  focus: { id: 'focus', title: 'Language focus', help: 'Grammar of the week: errors, gaps and dictation', strand: 'language' },
  retell: { id: 'retell', title: 'Retell', help: 'Fluency: tell the same story three times in short rounds, then get feedback', strand: 'fluency' },
  speak: { id: 'speak', title: 'Speak', help: 'Talk with ChatGPT about today’s lesson, in a voice role-play.', strand: 'output' },
  write: { id: 'write', title: 'Write', help: 'Write, compare and ask for corrections', strand: 'output' },
  mixed: { id: 'mixed', title: 'Mixed practice', help: 'Mixed practice with this week’s topics', strand: 'language' },
  mock: { id: 'mock', title: 'Mock interview', help: 'Practice an interview in English, one question at a time.', strand: 'output' },
  reflect: { id: 'reflect', title: 'Reflect', help: 'Think about your week and plan the next one', strand: 'setup' },
  celebrate: { id: 'celebrate', title: 'Your three months', help: 'Compare where you started and where you are now', strand: 'setup' },
};

const make = (list: [BlockId, number][]): BlockDef[] => list.map(([id, minutes]) => ({ ...B[id], minutes }));

export function blocksFor(n: number): BlockDef[] {
  if (n === 1) return make([['intro', 3], ['placement', 15], ['write', 8], ['mock', 10], ['setup', 4]]);
  if (n === TOTAL_SESSIONS) return make([['recall', 5], ['placement', 15], ['write', 7], ['mock', 10], ['celebrate', 3]]);
  if (isSaturday(n)) return make([['recall', 8], ['mixed', 10], ['retell', 6], ['mock', 13], ['reflect', 3]]);
  return make([['recall', 4], ['read', 9], ['words', 3], ['focus', 7], ['retell', 5], ['speak', 9], ['write', 3]]);
}

export const sessionOf = (n: number): SessionContent => SESSIONS[n];
export const weekInfo = (n: number) => WEEKS[weekOf(n) - 1];

export function nextSession(s: AppState): number {
  for (let n = 1; n <= TOTAL_SESSIONS; n++) if (!s.records[n]?.finishedAt) return n;
  return TOTAL_SESSIONS + 1;
}

export const doneCount = (s: AppState) => Object.values(s.records).filter((r) => r.finishedAt).length;

export function doneToday(s: AppState): boolean {
  const t = today();
  return Object.values(s.records).some((r) => r.finishedAt && today(new Date(r.finishedAt)) === t);
}

const DAY_FULL = ['day 1', 'day 2', 'day 3', 'day 4', 'day 5', 'AI day', 'review day'];

export function sessionLabel(n: number) {
  return `Week ${weekOf(n)}, ${DAY_FULL[dayIndexOf(n)]}`;
}

export function kindLabel(n: number) {
  const s = SESSIONS[n];
  if (!s) return '';
  if (s.tag === 'diagnostic') return 'Diagnostic';
  if (s.tag === 'final') return 'Final assessment';
  if (s.tag === 'checkpoint') return 'Monthly checkpoint';
  if (s.tag === 'review') return 'Review and mock interview';
  if (s.tag === 'general') return 'General English';
  if (s.tag === 'soft') return 'Soft skills';
  if (s.tag === 'ai') return 'AI English';
  return 'Technical English';
}

export const STRAND_LABEL: Record<Strand, string> = {
  input: 'Input (listening and reading)',
  language: 'Language focus',
  fluency: 'Fluency',
  output: 'Output (speaking and writing)',
  setup: 'Setup and reflection',
};
