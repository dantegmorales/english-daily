import { SESSIONS } from '../content';
import { keepsResult } from '../lib/plan';
import { sessionDraft, startSession } from '../lib/session';
import { getState } from '../lib/storage';
import { ask } from './ui';

/**
 * Starts or continues a session out of the plan: an extra lesson, the library, or a repeat. Only one of them can be
 * open, so this asks before it drops another one that would count when it ends.
 */
export async function startPractice(n: number) {
  const state = getState();
  const open = sessionDraft(state, true);
  const answered = open && (open.step > 0 || Object.keys(open.scratch).length > 0);
  if (open && open.n !== n && answered && keepsResult(state, open)
    && !(await ask(`“${SESSIONS[open.n].title}” is not finished. Start this one and lose your answers there?`))) return;
  startSession(n, true);
}
