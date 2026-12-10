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
  es: string; // Spanish helper
  strand: Strand;
}

const B: Record<BlockId, Omit<BlockDef, 'minutes'>> = {
  intro: { id: 'intro', title: 'Welcome', es: 'Cómo funciona y tu plan de hábito', strand: 'setup' },
  placement: { id: 'placement', title: 'Placement test', es: 'Prueba de ubicación: 24 preguntas, sin presión', strand: 'language' },
  setup: { id: 'setup', title: 'Set up your coach', es: 'Configura tu proyecto en ChatGPT', strand: 'setup' },
  recall: { id: 'recall', title: 'Recall', es: 'Repaso espaciado: recuerda antes de ver la respuesta', strand: 'language' },
  words: { id: 'words', title: 'New words', es: 'Repasa las palabras de la lectura: recuerda su significado y compara', strand: 'language' },
  read: { id: 'read', title: 'Listen & read', es: 'Lee o escucha por partes; toca las palabras resaltadas para ver su significado', strand: 'input' },
  focus: { id: 'focus', title: 'Language focus', es: 'Gramática de la semana: errores, huecos y dictado', strand: 'language' },
  retell: { id: 'retell', title: 'Retell', es: 'Fluidez: cuenta lo mismo tres veces, cada vez más rápido', strand: 'fluency' },
  speak: { id: 'speak', title: 'Speak', es: 'Responde en tres partes cortas y vuelve a intentarlo con una pista.', strand: 'output' },
  write: { id: 'write', title: 'Write', es: 'Escribe, compara y pide corrección', strand: 'output' },
  mixed: { id: 'mixed', title: 'Mixed practice', es: 'Práctica intercalada con lo de la semana', strand: 'language' },
  mock: { id: 'mock', title: 'Mock interview', es: 'Practica una entrevista en inglés, una pregunta a la vez.', strand: 'output' },
  reflect: { id: 'reflect', title: 'Reflect', es: 'Reflexión semanal y plan para la próxima', strand: 'setup' },
  celebrate: { id: 'celebrate', title: 'Your three months', es: 'Compara dónde empezaste y dónde estás', strand: 'setup' },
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
