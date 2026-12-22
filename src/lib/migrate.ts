import type { Backup } from './backup';
import { FINAL_SESSION, PLAN } from '../content/weeks';
import { blockLayout, legacyLayout, LAYOUT_VERSION, partOf } from './layouts';

/** Increase with each change to saved data, and add the step to migrate(). */
export const SCHEMA = 3;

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

/**
 * The final session has its own test now. A draft that is open there goes back to the start of the test.
 * A draft with Part 1 done stays as it is: its test is finished, and Part 2 continues where it was.
 */
function restartFinalTest(draft: Draft): Draft {
  if (draft.n !== FINAL_SESSION || draft.rec.part1FinishedAt) return draft;
  const blocks = blockLayout(FINAL_SESSION);
  const test = blocks.findIndex(([id]) => id === 'placement');
  // A repeat never marks the end of Part 1: its place tells that it is in Part 2. It stays there, but the answers
  // of the old test go away, or a step back to the test would show the new questions with the old answers.
  const call = blocks.findIndex(([id]) => partOf(id) === 'call');
  const inPart2 = draft.practice && call >= 0 && draft.step >= call;
  const { placement: _old, ...score } = draft.rec.score;
  return {
    ...draft,
    step: inPart2 ? draft.step : Math.min(draft.step, test),
    rec: { ...draft.rec, score },
    scratch: Object.fromEntries(Object.entries(draft.scratch).filter(([key]) => key !== `${test}:idx` && key !== `${test}:answers`)),
  };
}

/**
 * The first time in an extra lesson keeps its result now, and New words is the block that makes its review cards.
 * In an older version this draft was only practice and made no card, so it goes back to New words.
 */
function backToNewWords(draft: Draft, records: Backup['records']): Draft {
  const rec = records[draft.n];
  const done = !!rec && (!!rec.finishedAt || (!!rec.part1FinishedAt && !!rec.part2FinishedAt));
  if (!draft.practice || PLAN.includes(draft.n) || done) return draft;
  const words = blockLayout(draft.n).findIndex(([id]) => id === 'words');
  return words >= 0 && draft.step > words ? { ...draft, step: words } : draft;
}

/** Brings saved data or a backup from an older version up to date. Runs once. */
export function migrate(state: Backup): Backup {
  const from = state.schema ?? 1;
  if (from >= SCHEMA) return state;
  let { cards, active, pausedSession } = state;
  if (from < 2) {
    // Version 2: the review intervals lost their first box (0 days), so each card moves down one box
    // and keeps the same gap before its next review. The blocks also have another order.
    cards = cards && Object.fromEntries(Object.entries(cards).map(([id, card]) => [id, { ...card, box: Math.max(0, card.box - 1) }]));
    active = active && migrateDraft(active);
    pausedSession = pausedSession && migrateDraft(pausedSession);
  }
  // Version 3: other questions in the final test, and the first time in an extra lesson keeps its result.
  active = active && backToNewWords(restartFinalTest(active), state.records);
  pausedSession = pausedSession && backToNewWords(restartFinalTest(pausedSession), state.records);
  return { ...state, schema: SCHEMA, ...(cards ? { cards } : {}), active, pausedSession };
}
