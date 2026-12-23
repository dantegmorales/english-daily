// The break in progress, kept in sessionStorage so that a reload or a discarded tab does not lose it.
// sessionStorage belongs to one tab: it survives a reload and goes away when the tab closes.
import type { AppState } from './storage';
import { today } from './storage';
import { BREAK_SPECS, ORDER_PASS, finishedContentSessions, itemFromKey, itemKey } from './breaks';
import type { BreakItem, BreakLength, BreakPlan } from './breaks';
import { HIDDEN_LIMIT, secondsBetween } from './session';

export const BREAK_DRAFT_KEY = 'english-daily:break';
/** A break that was left for an hour is over: its draft is not used again. */
export const BREAK_DRAFT_MAX_AGE = 60 * 60 * 1000;
// A save time a little in the future is a clock correction. Further in the future, the draft is not real.
const CLOCK_SLACK = 60 * 1000;
const FORMAT = 1;

export type ItemResult = { ok?: boolean; data: unknown };

/** How far the learner is in a break. */
export interface BreakProgress {
  idx: number; // current step: the cards first (when the break has cards), then one step per item
  res: Record<number, ItemResult>; // answers, by step
  queue: string[]; // cards still to review
  cardScore: [number, number]; // cards remembered, cards reviewed
  secs: number; // time spent
  firstTry: number | null; // the score of a wrong first try at the sentence to put in order (a break has one at most)
}

/** Everything the Breaks screen needs to continue a break. */
export interface BreakDraft extends BreakProgress {
  minutes: BreakLength;
  plan: BreakPlan;
  started: number; // when the break started: a duplicated tab has the same break, and the log keeps it once
  open: boolean; // true while the break is on screen, false after the learner went to another screen
}

/** The clock of a break between two ticks: when it counted last (in ms), and the seconds it counted since the tab was hidden. */
export interface BreakClock {
  last: number;
  away: number;
}

/**
 * One tick of the clock. A browser delays the timers of a hidden tab, so a tick adds the real time since the last one.
 * As in a session, the time that the computer was asleep does not count, and a hidden tab counts for an hour at most.
 */
export function tickBreak({ last, away }: BreakClock, now: number, hidden: boolean): { clock: BreakClock; add: number } {
  const passed = secondsBetween(last, now);
  const add = Math.min(passed, HIDDEN_LIMIT - away);
  // Less than half a second waits for the next tick. After a sleep, the clock starts again from now.
  const next = passed ? last + passed * 1000 : Math.abs(now - last) < 1000 ? last : now;
  return { clock: { last: next, away: hidden ? away + add : 0 }, add };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
/** A list of texts with no repeats. */
const isIds = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((id) => typeof id === 'string') && new Set(value).size === value.length;

/** The draft as text. Items are saved as keys and answers without their score: both are worked out again when reading. */
export function writeDraft(draft: BreakDraft, now: number): string {
  const { minutes, plan, started, open, idx, res, queue, cardScore, secs, firstTry } = draft;
  const answers = Object.fromEntries(Object.entries(res).map(([step, result]) => [step, result.data]));
  return JSON.stringify({ v: FORMAT, savedAt: now, started, open, minutes, cardIds: plan.cardIds, items: plan.items.map(itemKey), idx, answers, queue, cardScore, secs, firstTry });
}

/**
 * The answer saved for an item, with its score. Null when the saved data does not fit the item.
 * The shapes are the ones that the Breaks screen records (ItemView in Breaks.tsx).
 */
function readAnswer(it: BreakItem, data: unknown): ItemResult | null {
  if (it.kind === 'mc') return isCount(data) && data < it.q.options.length ? { ok: data === it.q.answer, data } : null;
  if (!isObject(data)) return null;
  const { idx, ok, value, match, accuracy } = data;
  if (it.kind === 'err') return isCount(idx) && typeof ok === 'boolean' ? { ok, data: { idx, ok } } : null;
  if (typeof value !== 'string') return null;
  // A sentence with a word has no score: the learner compares it with the example.
  if (it.kind === 'say') return { ok: undefined, data: { value } };
  if (it.kind === 'gap') return match === 'exact' || match === 'close' || match === 'wrong' ? { ok: match !== 'wrong', data: { value, match } } : null;
  return typeof accuracy === 'number' && accuracy >= 0 && accuracy <= 1 ? { ok: accuracy >= ORDER_PASS, data: { value, accuracy } } : null;
}

/**
 * Reads a draft saved by writeDraft. The text is not trusted: every field is checked.
 * Returns null when the draft is too old, malformed, or does not fit the lessons and the progress in `st`.
 * Cards that are not there any more, or not due any more, leave the queue.
 */
export function readDraft(text: string | null, st: AppState, now: number): BreakDraft | null {
  let saved: unknown;
  try {
    saved = JSON.parse(text ?? '');
  } catch {
    return null;
  }
  if (!isObject(saved) || saved.v !== FORMAT) return null;
  const { savedAt, started, open, minutes, cardIds, items: keys, idx, answers, queue, cardScore, secs, firstTry } = saved;
  if (typeof savedAt !== 'number' || !(now - savedAt < BREAK_DRAFT_MAX_AGE) || savedAt - now > CLOCK_SLACK) return null;
  if (typeof open !== 'boolean' || (minutes !== 3 && minutes !== 5 && minutes !== 10)) return null;
  const spec = BREAK_SPECS[minutes];
  if (!isIds(cardIds) || cardIds.length > spec.cards) return null;
  if (!isIds(keys) || keys.length > spec.mixed + (spec.order ? 1 : 0) + spec.say) return null;

  // The items are read again from the finished sessions. If one is not there any more, the draft is over.
  const done = finishedContentSessions(st);
  const items: BreakItem[] = [];
  for (const key of keys) {
    const it = itemFromKey(key, done);
    if (!it) return null;
    items.push(it);
  }
  const firstItem = cardIds.length ? 1 : 0; // the cards, when there are any, are step 0
  if (!isCount(idx) || idx >= firstItem + items.length) return null;

  // Every item before the current step has an answer. The current one can have it. Later ones have none.
  if (!isObject(answers)) return null;
  const res: Record<number, ItemResult> = {};
  for (let step = firstItem; step <= idx; step++) {
    if (!Object.hasOwn(answers, step)) {
      if (step < idx) return null;
      continue;
    }
    const result = readAnswer(items[step - firstItem], answers[step]);
    if (!result) return null;
    res[step] = result;
  }
  if (Object.keys(answers).length !== Object.keys(res).length) return null;

  if (!isIds(queue) || !queue.every((id) => cardIds.includes(id))) return null;
  if (!Array.isArray(cardScore) || cardScore.length !== 2 || !cardScore.every(isCount)) return null;
  const [remembered, reviewed] = cardScore;
  if (remembered > reviewed || reviewed + queue.length > cardIds.length) return null;
  if (!isCount(secs) || !isCount(started)) return null;
  if (firstTry !== null && !(typeof firstTry === 'number' && firstTry >= 0 && firstTry <= 1)) return null;

  // A card can be deleted, or reviewed in a session, while the break waits. It must not be graded again.
  const day = today(new Date(now));
  const due = queue.filter((id) => Object.hasOwn(st.cards, id) && st.cards[id].due <= day);
  // cardIds stays as it was saved, also with cards that are gone: it decides whether step 0 is the cards.
  return { minutes, plan: { cardIds, items }, started, open, idx, res, queue: due, cardScore: [remembered, reviewed], secs, firstTry };
}

// sessionStorage can be missing, blocked or full. A break still works then.
// After a reload it continues from the last save that worked, or it is lost.
export function saveBreakDraft(draft: BreakDraft, now = Date.now()) {
  try {
    sessionStorage.setItem(BREAK_DRAFT_KEY, writeDraft(draft, now));
  } catch {
    /* no draft this time */
  }
}

/** The saved break, ready to continue, or null. A draft that cannot be used is removed. */
export function loadBreakDraft(st: AppState, now = Date.now()): BreakDraft | null {
  let text: string | null;
  try {
    text = sessionStorage.getItem(BREAK_DRAFT_KEY);
  } catch {
    return null;
  }
  if (text === null) return null;
  const draft = readDraft(text, st, now);
  if (!draft) clearBreakDraft();
  return draft;
}

export function clearBreakDraft() {
  try {
    sessionStorage.removeItem(BREAK_DRAFT_KEY);
  } catch {
    /* nothing to remove */
  }
}
