import type { AppState } from './storage';

/** A point of grammar where the learner makes mistakes, and the lesson that explains it. */
export interface WeakPoint {
  id: string; // stable: "S314" or "w3"
  name: string; // in English, as the lesson says it
  mistakes: number; // how many answers were wrong in this point
  answers: number; // how many answers the app knows in this point (0 when it does not know)
  last?: string; // ISO time of the last mistake, when the app knows it
  lesson: number; // the library lesson that explains it (SESSIONS)
  lessonDone: boolean; // the learner finished that lesson after the last mistake
}

/** The points with mistakes, the one that needs the most work first. */
export function weakPoints(_state: AppState): WeakPoint[] {
  return [];
}
