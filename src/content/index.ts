import { parseContent } from '../lib/parser';
import type { GrammarNote, SessionContent, TopicId, VocabItem } from './types';
import { isExtra, isGrammarLesson, isShortText, isTopicLesson, positionOf, WEEKS, weekOf } from './weeks';
import { topicOf } from './library';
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

import { VISUALS } from './visuals';
import grammar from './library/grammar';
import questions from './library/questions';
import javascript from './library/javascript';
import typescript from './library/typescript';
import react from './library/react';
import node from './library/node';
import postgres from './library/postgres';
import tenses from './library/tenses';
import ai from './library/ai';
import work from './library/work';

const plan = [diagnostic, w01, w02, w03, w04, w05, w06, w07, w08, w09, w10, w11, w12, w13].flatMap(parseContent);
const library = [javascript, typescript, react, node, postgres, tenses, grammar, questions, ai, work].flatMap(parseContent);
const all = [...plan, ...library];

// A short text of the library practices words of other lessons, so one word keeps one meaning and one review card.
const words = new Map<string, VocabItem>(all.flatMap((s) => s.vocab.map((v) => [v.term.toLowerCase(), v] as const)));
for (const s of library) if (s.reuse) s.vocab = s.reuse.flatMap((term) => words.get(term.toLowerCase()) ?? []);

export const SESSIONS: Record<number, SessionContent> = Object.fromEntries(all.map((s) => [s.n, s]));
export const DIAGNOSTIC = SESSIONS[1];

// Each explanation gets its drawings.
for (const [key, visuals] of Object.entries(VISUALS)) {
  const note = key.startsWith('w') ? WEEKS[Number(key.slice(1)) - 1] : SESSIONS[Number(key)]?.grammar;
  if (note) note.visuals = visuals;
}

/** The full lessons and the short texts of a topic, in order. */
export const topicLessons = (topic: TopicId): SessionContent[] => library.filter((s) => s.topic === topic && !isShortText(s.n));
export const topicTexts = (topic: TopicId): SessionContent[] => library.filter((s) => s.topic === topic && isShortText(s.n));

/** "Session 4" (its place in the plan), "Extra lesson", "React lesson" or "React reading". */
export function sessionName(session: number): string {
  const s = SESSIONS[session];
  if (s?.topic) return `${topicOf(s.topic).name} ${isShortText(session) ? 'reading' : 'lesson'}`;
  return isExtra(session) ? 'Extra lesson' : `Session ${positionOf(session)}`;
}

/** The grammar that a session practices: its own note, the note of the library lesson that it names, or the grammar of a week. */
export function grammarOf(s: SessionContent): GrammarNote {
  return s.grammar ?? SESSIONS[s.grammarLesson ?? 0]?.grammar ?? WEEKS[(s.grammarWeek ?? weekOf(s.n)) - 1];
}

export {
  WEEKS, weekOf, dayIndexOf, firstOfWeek, isSaturday, isAiDay, DAY_NAMES, TOTAL_SESSIONS, SESSIONS_PER_WEEK,
  CONTENT_SESSIONS, FINAL_SESSION, EXTRA_LESSONS, PLAN, isExtra, isLibrary, isTopicLesson, isShortText, isGrammarLesson, positionOf, sessionAt, nextInPlan, weekSessions,
} from './weeks';
export { TOPICS, TENSES, topicOf, unitName } from './library';
export type { TenseRow, Topic, Unit } from './library';
export type * from './types';
