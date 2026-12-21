import { parseContent } from '../lib/parser';
import type { SessionContent } from './types';
import diagnostic from './diagnostic';
import w01 from './week01';
import w02 from './week02';
import w03 from './week03';
import w04 from './week04';
import w05 from './week05';
import w06 from './week06';
import w07 from './week07';
import w08 from './week08';
import w09 from './week09';
import w10 from './week10';
import w11 from './week11';
import w12 from './week12';
import w13 from './week13';

const all = [diagnostic, w01, w02, w03, w04, w05, w06, w07, w08, w09, w10, w11, w12, w13].flatMap(parseContent);

export const SESSIONS: Record<number, SessionContent> = Object.fromEntries(all.map((s) => [s.n, s]));
export const DIAGNOSTIC = SESSIONS[1];
export {
  WEEKS, weekOf, dayIndexOf, firstOfWeek, isSaturday, isAiDay, DAY_NAMES, TOTAL_SESSIONS, SESSIONS_PER_WEEK,
  CONTENT_SESSIONS, FINAL_SESSION, EXTRA_LESSONS, PLAN, isExtra, positionOf, sessionAt, sessionName, nextInPlan, weekSessions,
} from './weeks';
export type * from './types';
