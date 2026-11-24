import { getState, setState } from './storage';
import { go } from './route';
import { chime } from './speech';

/**
 * Starts (or resumes) a session and opens focus mode.
 * practice = repeat a finished session without touching records.
 */
export function startSession(n: number, practice = false) {
  const st = getState();
  chime('start');
  if (st.active && st.active.n === n && st.active.practice === practice) {
    go('session');
    return;
  }
  setState((s) => ({
    ...s,
    active: {
      n,
      practice,
      step: 0,
      startedAt: new Date().toISOString(),
      elapsed: [],
      rec: { n, startedAt: new Date().toISOString(), seconds: 0, score: {}, wrong: [] },
      scratch: {},
    },
  }));
  go('session');
}

export function discardActive() {
  setState((s) => ({ ...s, active: undefined }));
}
