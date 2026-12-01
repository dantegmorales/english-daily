import { getState, setState, type AppState, type ActiveSession } from './storage';
import { go } from './route';
import { chime } from './speech';

export function sessionDraft(state: AppState, practice = false): ActiveSession | undefined {
  if (state.active?.practice === practice) return state.active;
  if (state.pausedSession?.practice === practice) return state.pausedSession;
  return undefined;
}

/**
 * Starts (or resumes) a session and opens focus mode.
 * practice = repeat a finished session without touching records.
 */
export function startSession(n: number, practice = false) {
  chime('start');
  const state = getState();
  if (state.active?.n !== n || state.active.practice !== practice) {
    const draft = sessionDraft(state, practice);
    const startedAt = new Date().toISOString();
    setState((s) => ({
      ...s,
      active: draft?.n === n ? draft : {
        n,
        practice,
        step: 0,
        startedAt,
        elapsed: [],
        rec: { n, startedAt, seconds: 0, score: {}, wrong: [] },
        scratch: {},
      },
      pausedSession: sessionDraft(s, !practice),
    }));
  }
  go('session');
}

export function discardDraft(draft: ActiveSession) {
  setState((s) => ({
    ...s,
    active: s.active === draft ? undefined : s.active,
    pausedSession: s.pausedSession === draft ? undefined : s.pausedSession,
  }));
}
