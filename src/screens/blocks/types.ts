import type { SessionContent } from '../../content';
import type { BlockDef } from '../../lib/plan';
import type { ScoreKey, SessionRecord } from '../../lib/storage';
import { getState, setState } from '../../lib/storage';
import { useStore } from '../../lib/storage';
import { diffWords } from '../../lib/text';

export interface BlockProps {
  n: number;
  s: SessionContent;
  block: BlockDef;
  step: number;
  practice: boolean;
  rec: SessionRecord;
  update: (fn: (r: SessionRecord) => SessionRecord) => void;
  done: () => void;
}

/** Per-block UI state persisted in the active session, so a reload resumes exactly. */
export function useScratch<T>(step: number, key: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const k = `${step}:${key}`;
  const value = useStore((s) => (s.active?.scratch[k] as T | undefined)) ?? init;
  const set = (v: T | ((p: T) => T)) =>
    setState((s) => {
      if (!s.active) return s;
      const prev = (s.active.scratch[k] as T | undefined) ?? init;
      const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
      return { ...s, active: { ...s.active, scratch: { ...s.active.scratch, [k]: next } } };
    });
  return [value, set];
}

export function addScore(r: SessionRecord, key: ScoreKey, correct: boolean, id?: string): SessionRecord {
  const [c, t] = r.score[key] ?? [0, 0];
  return {
    ...r,
    score: { ...r.score, [key]: [c + (correct ? 1 : 0), t + 1] },
    wrong: !correct && id && !r.wrong.includes(id) ? [...r.wrong, id] : r.wrong,
  };
}

/** Share of words in the right order (longest common sequence), like the old dictation score. */
export function orderAccuracy(words: string[], order: number[]): number {
  return diffWords(words.join(' '), order.map((index) => words[index]).join(' ')).accuracy;
}

/** Word order is saved as a percentage (100 points per sentence). */
export function addOrderScore(r: SessionRecord, accuracy: number): SessionRecord {
  const [c, t] = r.score.order ?? [0, 0];
  return { ...r, score: { ...r.score, order: [c + Math.round(accuracy * 100), t + 100] } };
}

export const showTranslations = () => getState().settings.showTranslations;
