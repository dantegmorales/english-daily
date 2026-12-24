import { getState, setState, type AppState, type ActiveSession, type SessionRecord } from './storage';
import { partDone, partStart, blocksFor, blockSecondsOf } from './plan';
import { LAYOUT_VERSION } from './layouts';
import { go } from './route';
import { chime } from './speech';

/** Chrome can stop the timers of a hidden tab for a minute. A longer stop means that the computer was asleep. */
const LONGEST_STOP = 90;
/** A hidden tab counts for an hour at most, so a session that stays open all night does not count the night. */
export const HIDDEN_LIMIT = 60 * 60;

/** The whole seconds between two ticks of the session clock (in ms). The time that the computer was asleep does not count. */
export function secondsBetween(last: number, now: number): number {
  const seconds = Math.round((now - last) / 1000);
  return seconds < 0 || seconds > LONGEST_STOP ? 0 : seconds;
}

export function sessionDraft(state: AppState, practice = false): ActiveSession | undefined {
  if (state.active?.practice === practice) return state.active;
  if (state.pausedSession?.practice === practice) return state.pausedSession;
  return undefined;
}

/** A new active session. If Part 1 is done, continue at Part 2 with Part 1 saved. */
export function createDraft(state: AppState, n: number, practice: boolean): ActiveSession {
  const now = new Date().toISOString();
  const existing = !practice ? state.records[n] : undefined;
  const continuing = existing && partDone(existing, 'desk') && !partDone(existing, 'call');
  const step = continuing ? partStart(n, 'call') : 0;
  const elapsed: number[] = [];
  if (continuing && existing) {
    const blocks = blocksFor(n);
    for (let i = 0; i < step; i++) elapsed[i] = existing.blockSeconds?.[blocks[i].id] ?? 0;
  }
  const rec: SessionRecord = existing
    ? { ...existing, seconds: 0, blockSeconds: undefined }
    : { n, startedAt: now, seconds: 0, score: {}, wrong: [] };
  return { n, practice, step, startedAt: existing?.startedAt ?? now, elapsed, rec, scratch: {}, layout: LAYOUT_VERSION };
}

/**
 * Starts (or resumes) a session and opens focus mode.
 * practice = repeat a finished session without touching records.
 */
export function startSession(n: number, practice = false) {
  const state = getState();
  if (state.active?.n !== n || state.active.practice !== practice) {
    const draft = sessionDraft(state, practice);
    setState((s) => ({
      ...s,
      active: draft?.n === n ? draft : createDraft(s, n, practice),
      pausedSession: sessionDraft(s, !practice),
    }));
  }
  // After the draft exists, so Part 1 can stay quiet.
  chime('start');
  go('session');
}

/** Builds the saved record when Part 2 ends. Keeps Part 1 notes, timers and scores. */
export function finishRecord(active: ActiveSession, selfRating: number | undefined, existing: SessionRecord | undefined, now = new Date().toISOString()): SessionRecord {
  const seconds = active.elapsed.reduce((a, b) => a + (b || 0), 0);
  return {
    ...(existing ?? {}),
    ...active.rec,
    selfRating,
    seconds,
    blockSeconds: blockSecondsOf(active.n, active.elapsed),
    part1FinishedAt: active.rec.part1FinishedAt ?? existing?.part1FinishedAt ?? now,
    part2FinishedAt: now,
    finishedAt: now,
  };
}

export function discardDraft(draft: ActiveSession) {
  // Another tab can replace state objects while the confirm dialog is open, so match by draft identity fields.
  const same = (d?: ActiveSession) => !!d && d.n === draft.n && d.practice === draft.practice && d.startedAt === draft.startedAt;
  setState((s) => ({
    ...s,
    active: same(s.active) ? undefined : s.active,
    pausedSession: same(s.pausedSession) ? undefined : s.pausedSession,
  }));
}
