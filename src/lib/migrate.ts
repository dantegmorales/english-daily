import type { Backup } from './backup';
import { blockLayout, legacyLayout, LAYOUT_VERSION } from './layouts';

/** Increase with each change to saved data, and add the step to migrate(). */
export const SCHEMA = 2;

/** True for saved data from a newer version of the app: this version may not read all of it. */
export function fromNewerVersion(saved: unknown): boolean {
  const schema = typeof saved === 'object' && saved !== null ? (saved as { schema?: unknown }).schema : undefined;
  return typeof schema === 'number' && schema > SCHEMA;
}

type Draft = NonNullable<Backup['active']>;

/** Moves a draft saved with the old block order to the same blocks in the new order. */
export function migrateDraft(draft: Draft): Draft {
  if ((draft.layout ?? 1) >= LAYOUT_VERSION) return draft;
  const oldIds = legacyLayout(draft.n);
  const newIds = blockLayout(draft.n).map(([id]) => id);
  const indexOf = (key: string) => Number(key.slice(0, key.indexOf(':')));
  // A draft made by a test build with the new order but without the layout mark.
  const usesNewSteps = draft.step > oldIds.length || draft.elapsed.length > oldIds.length + 1 ||
    Object.keys(draft.scratch).some((key) => indexOf(key) >= oldIds.length) ||
    !!draft.rec.part1FinishedAt || draft.rec.briefing !== undefined;
  if (usesNewSteps) return { ...draft, layout: LAYOUT_VERSION };

  const done = new Set(oldIds.slice(0, draft.step));
  const first = newIds.findIndex((id) => !done.has(id));
  const moved = (i: number) => newIds.indexOf(oldIds[i]);
  const scratch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(draft.scratch)) {
    const to = moved(indexOf(key));
    if (to >= 0) scratch[`${to}${key.slice(key.indexOf(':'))}`] = value;
  }
  const elapsed = Array.from({ length: newIds.length }, () => 0);
  draft.elapsed.forEach((seconds, i) => {
    const to = moved(i);
    if (to >= 0) elapsed[to] = seconds ?? 0;
  });
  return { ...draft, step: first < 0 ? newIds.length : first, scratch, elapsed, layout: LAYOUT_VERSION };
}

/** Brings saved data or a backup from an older version up to date. Runs once. */
export function migrate(state: Backup): Backup {
  if ((state.schema ?? 1) >= SCHEMA) return state;
  // Version 2: the review intervals lost their first box (0 days), so each card moves down one box
  // and keeps the same gap before its next review.
  const cards = state.cards && Object.fromEntries(
    Object.entries(state.cards).map(([id, card]) => [id, { ...card, box: Math.max(0, card.box - 1) }]),
  );
  return {
    ...state,
    schema: SCHEMA,
    ...(cards ? { cards } : {}),
    active: state.active && migrateDraft(state.active),
    pausedSession: state.pausedSession && migrateDraft(state.pausedSession),
  };
}
