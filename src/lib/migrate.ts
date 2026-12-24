import type { Backup } from './backup';
import { SESSIONS } from '../content';
import { FINAL_SESSION, PLAN } from '../content/weeks';
import { blockLayout, legacyLayout, LAYOUT_VERSION, partOf, type BlockId } from './layouts';

/** Increase with each change to saved data, and add the step to migrate(). */
export const SCHEMA = 3;

/** True for saved data from a newer version of the app: this version may not read all of it. */
export function fromNewerVersion(saved: unknown): boolean {
  const schema = typeof saved === 'object' && saved !== null ? (saved as { schema?: unknown }).schema : undefined;
  return typeof schema === 'number' && schema > SCHEMA;
}

type Draft = NonNullable<Backup['active']>;

const OLD_PER_WEEK = 6;
const OLD_MAX_SESSION = 13 * OLD_PER_WEEK; // 78
const SESSION_ID = /^s([1-9]\d*)-(.*)$/;
const SCRATCH_ID_MAPS = new Set(['answers', 'mc', 'open', 'shown']);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Maps an old 6-sessions-per-week number (1–78) to its 7-sessions-per-week number (1–91). */
function renumberSession(n: number): number {
  if (n < 1 || n > OLD_MAX_SESSION) return n;
  const week = Math.ceil(n / OLD_PER_WEEK);
  const day = (n - 1) % OLD_PER_WEEK;
  return (week - 1) * 7 + (day === OLD_PER_WEEK - 1 ? 7 : day + 1);
}

function idSession(id: string): number | undefined {
  const match = SESSION_ID.exec(id);
  return match ? Number(match[1]) : undefined;
}

function renumberId(id: string): string {
  const match = SESSION_ID.exec(id);
  if (!match) return id;
  const n = Number(match[1]);
  return n <= OLD_MAX_SESSION ? `s${renumberSession(n)}-${match[2]}` : id;
}

/** True only when the saved data clearly uses the old 6-per-week numbering (S1–S78). */
function usesOldNumbers(state: Backup): boolean {
  if (state.schema !== undefined) return false;
  const settings = state.settings as Record<string, unknown> | undefined;
  if (!settings || settings.showSpanish === undefined || settings.showTranslations !== undefined) return false;

  const over = (n: number | undefined) => n !== undefined && n > OLD_MAX_SESSION;
  const recordOver = (rec: Backup['records'][number]) =>
    over(rec.n)
    || rec.wrong.some((id) => over(idSession(id)))
    || (rec.open !== undefined && Object.keys(rec.open).some((id) => over(idSession(id))));
  const draftOver = (draft: Draft | undefined): boolean => {
    if (!draft) return false;
    if (over(draft.n) || recordOver(draft.rec)) return true;
    return Object.entries(draft.scratch).some(([key, value]) => {
      const field = key.slice(key.indexOf(':') + 1);
      if (SCRATCH_ID_MAPS.has(field) && isRecord(value)) return Object.keys(value).some((id) => over(idSession(id)));
      if (field === 'queue' && Array.isArray(value)) return value.some((id) => typeof id === 'string' && over(idSession(id)));
      if (field === 'readingStage' && typeof value === 'string') return over(idSession(value));
      return false;
    });
  };

  if (Object.entries(state.records).some(([key, rec]) => over(Number(key)) || recordOver(rec))) return false;
  if (Object.entries(state.cards ?? {}).some(([key, card]) => over(card.session) || over(idSession(key)) || over(idSession(card.id)))) return false;
  if ((state.parked ?? []).some((item) => over(item.session))) return false;
  if (draftOver(state.active) || draftOver(state.pausedSession)) return false;
  // The first files with seven sessions a week have the same settings. There, a word card is in the session that has its word.
  return !Object.values(state.cards ?? {}).some((card) =>
    card.session > OLD_PER_WEEK - 1 && SESSIONS[card.session]?.vocab.some((word) => word.id === card.id));
}

/** Renumbers every saved session number and s<n>-... id from the old 6-per-week plan to 7-per-week. */
function renumberOldBackup(state: Backup): Backup {
  const renumberRecord = (rec: Backup['records'][number]) => ({
    ...rec,
    n: renumberSession(rec.n),
    wrong: rec.wrong.map(renumberId),
    ...(rec.open ? { open: Object.fromEntries(Object.entries(rec.open).map(([id, text]) => [renumberId(id), text])) } : {}),
  });
  const renumberDraft = (draft: Draft): Draft => ({
    ...draft,
    n: renumberSession(draft.n),
    rec: renumberRecord(draft.rec),
    scratch: Object.fromEntries(Object.entries(draft.scratch).map(([key, value]) => {
      const field = key.slice(key.indexOf(':') + 1);
      if (SCRATCH_ID_MAPS.has(field) && isRecord(value)) {
        return [key, Object.fromEntries(Object.entries(value).map(([id, item]) => [renumberId(id), item]))];
      }
      if (field === 'queue' && Array.isArray(value)) {
        return [key, value.map((id) => (typeof id === 'string' ? renumberId(id) : id))];
      }
      if (field === 'readingStage' && typeof value === 'string') {
        return [key, renumberId(value)];
      }
      return [key, value];
    })),
  });

  const records = Object.fromEntries(Object.values(state.records).map((rec) => {
    const moved = renumberRecord(rec);
    return [moved.n, moved];
  }));
  const cards = state.cards && Object.fromEntries(
    Object.entries(state.cards).map(([key, card]) => [
      renumberId(key),
      { ...card, id: renumberId(card.id), session: renumberSession(card.session) },
    ]),
  );
  const parked = state.parked?.map((item) =>
    item.session === undefined ? item : { ...item, session: renumberSession(item.session) });
  const active = state.active && renumberDraft(state.active);
  const pausedSession = state.pausedSession && renumberDraft(state.pausedSession);
  return {
    ...state,
    records,
    ...(cards ? { cards } : {}),
    ...(parked ? { parked } : {}),
    active,
    pausedSession,
  };
}

/** The blocks of a draft with the old numbers, after its number changed. Only the normal lessons had another order then. */
function sixDayLayout(n: number): BlockId[] {
  const ids = legacyLayout(n);
  return ids[0] === 'read' ? ['recall', 'words', 'read', 'focus', 'retell', 'speak', 'write'] : ids;
}

/** Moves a draft saved with the old block order to the same blocks in the new order. */
export function migrateDraft(draft: Draft, oldIds = legacyLayout(draft.n)): Draft {
  if ((draft.layout ?? 1) >= LAYOUT_VERSION) return draft;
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
  const oldNumbers = usesOldNumbers(state);
  const base = oldNumbers ? renumberOldBackup(state) : state;
  let { cards, active, pausedSession } = base;
  if (from < 2) {
    // Version 2: the review intervals lost their first box (0 days), so each card moves down one box
    // and keeps the same gap before its next review. The blocks also have another order.
    cards = cards && Object.fromEntries(Object.entries(cards).map(([id, card]) => [id, { ...card, box: Math.max(0, card.box - 1) }]));
    const move = (draft: Draft) => (oldNumbers ? migrateDraft(draft, sixDayLayout(draft.n)) : migrateDraft(draft));
    active = active && move(active);
    pausedSession = pausedSession && move(pausedSession);
  }
  // Version 3: other questions in the final test, and the first time in an extra lesson keeps its result.
  active = active && backToNewWords(restartFinalTest(active), base.records);
  pausedSession = pausedSession && backToNewWords(restartFinalTest(pausedSession), base.records);
  return { ...base, schema: SCHEMA, ...(cards ? { cards } : {}), active, pausedSession };
}
