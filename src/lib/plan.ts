import { SESSIONS, weekOf, dayIndexOf, PLAN, FINAL_SESSION, isExtra, isGrammarLesson, isLibrary, isShortText, positionOf, topicOf, unitName } from '../content';
import type { SessionContent } from '../content';
import type { ActiveSession, AppState, SessionRecord } from './storage';
import { today } from './storage';
import { blockLayout, partOf, type BlockId, type Part } from './layouts';

export type { BlockId, Part };
export const PARTS: Part[] = ['desk', 'call'];

export type Strand = 'input' | 'language' | 'fluency' | 'output' | 'setup';

export interface BlockDef {
  id: BlockId;
  part: Part;
  minutes: number;
  title: string;
  help: string; // short instruction in basic English
  strand: Strand;
}

const B: Record<BlockId, Omit<BlockDef, 'minutes' | 'part'>> = {
  intro: { id: 'intro', title: 'Welcome', help: 'How the app works and your habit plan', strand: 'setup' },
  placement: { id: 'placement', title: 'Placement test', help: 'Find your level: 24 questions, no pressure', strand: 'language' },
  setup: { id: 'setup', title: 'Set up your coach', help: 'Set up your project in ChatGPT', strand: 'setup' },
  recall: { id: 'recall', title: 'Recall', help: 'Spaced review: remember before you see the answer', strand: 'language' },
  words: { id: 'words', title: 'New words', help: 'Review the words from the reading. Remember the meaning, then check.', strand: 'language' },
  read: { id: 'read', title: 'Read', help: 'Read part by part. Tap a highlighted word to see its meaning.', strand: 'input' },
  focus: { id: 'focus', title: 'Language focus', help: 'Grammar of the week: errors, gaps and word order', strand: 'language' },
  retell: { id: 'retell', title: 'Retell', help: 'Fluency warm-up: tell the same story in shorter rounds', strand: 'fluency' },
  speak: { id: 'speak', title: 'Speak', help: 'Talk with ChatGPT about today’s lesson, in a voice role-play.', strand: 'output' },
  write: { id: 'write', title: 'Write', help: 'Write, compare and ask for corrections', strand: 'output' },
  mixed: { id: 'mixed', title: 'Mixed practice', help: 'Mixed practice with this week’s topics', strand: 'language' },
  mock: { id: 'mock', title: 'Mock interview', help: 'Practice an interview in English, one question at a time.', strand: 'output' },
  reflect: { id: 'reflect', title: 'Reflect', help: 'Think about your week and plan the next one', strand: 'setup' },
  celebrate: { id: 'celebrate', title: 'Your three months', help: 'Compare where you started and where you are now', strand: 'setup' },
  prep: { id: 'prep', title: 'Prepare the call', help: 'Plan what you will say in Part 2. Type a few ideas.', strand: 'output' },
  feedback: { id: 'feedback', title: 'Call feedback', help: 'Paste the feedback from ChatGPT. It becomes review cards for your next Desk part.', strand: 'language' },
};

export const PART_LABEL: Record<Part, string> = {
  desk: 'Part 1 · Desk',
  call: 'Part 2 · Call',
};

export const PART_HELP: Record<Part, string> = {
  desk: 'Quiet work at your desk with the keyboard. No microphone or headphones.',
  call: 'Talk with ChatGPT by voice. Use your phone or computer.',
};

const make = (list: [BlockId, number][]): BlockDef[] => list.map(([id, minutes]) => ({ ...B[id], part: partOf(id), minutes }));

/** In the library, the grammar is not the one of a week, and a grammar lesson has no words to tap. */
const LIBRARY_HELP: Partial<Record<BlockId, string>> = { focus: 'The grammar of this lesson: word order, errors and gaps' };
const GRAMMAR_HELP: Partial<Record<BlockId, string>> = { ...LIBRARY_HELP, read: 'Read the text first. The words in color show the grammar of this lesson.' };

export function blocksFor(n: number): BlockDef[] {
  const help = isGrammarLesson(n) ? GRAMMAR_HELP : isLibrary(n) ? LIBRARY_HELP : {};
  return make(blockLayout(n)).map((block) => ({ ...block, help: help[block.id] ?? block.help }));
}

export const sessionMinutes = (n: number) => blocksFor(n).reduce((sum, block) => sum + block.minutes, 0);

export function partBlocks(n: number, part: Part): BlockDef[] {
  return blocksFor(n).filter((block) => block.part === part);
}

/** False when a session has only one part, so the screens do not name its parts (the library). */
export const hasTwoParts = (n: number) => partBlocks(n, 'call').length > 0;

/** Index in blocksFor(n) of the first block of a part. */
export function partStart(n: number, part: Part): number {
  const index = blocksFor(n).findIndex((block) => block.part === part);
  return index < 0 ? 0 : index;
}

export function partMinutes(n: number, part: Part): number {
  return partBlocks(n, part).reduce((sum, block) => sum + block.minutes, 0);
}

/** Session 2 is the first regular lesson. Most sessions share its blocks and its minutes. */
const REGULAR_LESSON = 2;

/** Minutes of a regular lesson. Texts that say how long a session or a part takes use these numbers. */
export const LESSON_MINUTES = sessionMinutes(REGULAR_LESSON);
export const LESSON_PART_MINUTES: Record<Part, number> = {
  desk: partMinutes(REGULAR_LESSON, 'desk'),
  call: partMinutes(REGULAR_LESSON, 'call'),
};

/** Position of a block inside its own part: 0-based index and number of blocks in that part. */
export function partPosition(n: number, step: number): { part: Part; index: number; count: number } | null {
  const blocks = blocksFor(n);
  const block = blocks[step];
  if (!block) return null;
  const list = blocks.filter((item) => item.part === block.part);
  return { part: block.part, index: list.indexOf(block), count: list.length };
}

/** Footer label for a block: finishes a part, the session, or moves to the next block. */
export function finishLabel(n: number, step: number): string {
  const blocks = blocksFor(n);
  const block = blocks[step];
  if (!block) return 'Next block';
  if (step === blocks.length - 1) return 'Finish session';
  if (block.part === 'desk' && blocks[step + 1]?.part === 'call') return 'Finish Part 1';
  return 'Next block';
}

/** Real seconds per block of a session, from the per-step timer. */
export function blockSecondsOf(n: number, elapsed: number[]): Partial<Record<BlockId, number>> {
  const out: Partial<Record<BlockId, number>> = {};
  blocksFor(n).forEach((block, i) => {
    const seconds = elapsed[i] || 0;
    if (seconds > 0) out[block.id] = (out[block.id] ?? 0) + seconds;
  });
  return out;
}

/** True when a session part is finished. Old records with only finishedAt count as both parts. */
export function partDone(rec: SessionRecord | undefined, part: Part): boolean {
  if (!rec) return false;
  if (rec.finishedAt) return true;
  return part === 'desk' ? !!rec.part1FinishedAt : !!rec.part2FinishedAt;
}

export function isSessionDone(rec: SessionRecord | undefined): boolean {
  return partDone(rec, 'desk') && partDone(rec, 'call');
}

/** Sorts records by the day they started. The numbers of the library do not follow the order of the course. */
export const byStart = (a: SessionRecord, b: SessionRecord) => Date.parse(a.startedAt) - Date.parse(b.startedAt);

/** The next unfinished part of a session, or null when both are done. */
export function pendingPart(rec: SessionRecord | undefined): Part | null {
  if (!partDone(rec, 'desk')) return 'desk';
  if (!partDone(rec, 'call')) return 'call';
  return null;
}

/** Number of finished parts across all sessions (each session has two). */
export function donePartsCount(s: AppState): number {
  return PLAN.reduce((sum, n) => sum + (partDone(s.records[n], 'desk') ? 1 : 0) + (partDone(s.records[n], 'call') ? 1 : 0), 0);
}

export interface BlockTiming {
  id: BlockId;
  title: string;
  sessions: number;
  plannedMinutes: number; // average planned
  realMinutes: number; // average real
}

/** Planned vs. real minutes per block, averaged over sessions that recorded block times. */
export function blockTimings(s: AppState): BlockTiming[] {
  const totals = new Map<BlockId, { planned: number; real: number; sessions: number }>();
  for (const r of Object.values(s.records)) {
    if (!r.blockSeconds) continue;
    const planned = new Map<BlockId, number>();
    for (const block of blocksFor(r.n)) planned.set(block.id, (planned.get(block.id) ?? 0) + block.minutes);
    for (const [id, minutes] of planned) {
      const real = r.blockSeconds[id];
      if (real === undefined) continue;
      const t = totals.get(id) ?? { planned: 0, real: 0, sessions: 0 };
      t.planned += minutes;
      t.real += real / 60;
      t.sessions += 1;
      totals.set(id, t);
    }
  }
  return [...totals.entries()]
    .map(([id, t]) => ({ id, title: B[id].title, sessions: t.sessions, plannedMinutes: t.planned / t.sessions, realMinutes: t.real / t.sessions }))
    .sort((a, b) => b.realMinutes - b.plannedMinutes - (a.realMinutes - a.plannedMinutes));
}

export const sessionOf = (n: number): SessionContent => SESSIONS[n];

/**
 * False in a repeat: it changes no record, no score and no review card. The first time in an extra lesson or in the
 * library is not a repeat, although its draft is not the draft of the plan (practice).
 */
export const keepsResult = (s: AppState, draft: ActiveSession): boolean =>
  !draft.practice || (!PLAN.includes(draft.n) && !isSessionDone(s.records[draft.n]));

/** The first plan session with a part still to do. FINAL_SESSION + 1 when the course is done. */
export function nextSession(s: AppState): number {
  for (const n of PLAN) if (!isSessionDone(s.records[n])) return n;
  return FINAL_SESSION + 1;
}

/** The session the app is about now (the last one when the course is done). */
export const currentSession = (s: AppState) => Math.min(nextSession(s), FINAL_SESSION);
export const courseDone = (s: AppState) => nextSession(s) > FINAL_SESSION;

/** The first plan session whose Part 1 is not done. */
export const nextDesk = (s: AppState) => PLAN.find((n) => !partDone(s.records[n], 'desk'));
/** The first plan session with Part 1 done and Part 2 still to do. */
export const nextCall = (s: AppState) => PLAN.find((n) => partDone(s.records[n], 'desk') && !partDone(s.records[n], 'call'));

/** Part 1 can run this many sessions ahead of a Part 2 that is still to do. */
export const DESK_AHEAD = 1;

/** True when Part 1 of session n can start now. */
export function canStartDesk(s: AppState, n: number): boolean {
  if (n !== nextDesk(s)) return false;
  const call = nextCall(s);
  return call === undefined || positionOf(n) - positionOf(call) <= DESK_AHEAD;
}

/** The parts you can start now, oldest first: a pending Part 2, then the next Part 1 if allowed. */
export function startOptions(s: AppState): { n: number; part: Part }[] {
  const options: { n: number; part: Part }[] = [];
  const call = nextCall(s);
  if (call !== undefined) options.push({ n: call, part: 'call' });
  const desk = nextDesk(s);
  if (desk !== undefined && canStartDesk(s, desk)) options.push({ n: desk, part: 'desk' });
  return options;
}

export const doneCount = (s: AppState) => PLAN.filter((n) => isSessionDone(s.records[n])).length;

export function doneToday(s: AppState): boolean {
  const t = today();
  const isToday = (iso?: string) => !!iso && today(new Date(iso)) === t;
  return Object.values(s.records).some((r) => isToday(r.finishedAt) || isToday(r.part1FinishedAt) || isToday(r.part2FinishedAt));
}

/** True when a complete session of the plan (both parts) was finished today. */
export function sessionDoneToday(s: AppState): boolean {
  const t = today();
  const isToday = (iso?: string) => !!iso && today(new Date(iso)) === t;
  return Object.values(s.records).some((r) => PLAN.includes(r.n) && isSessionDone(r) && (isToday(r.finishedAt) || isToday(r.part2FinishedAt)));
}

/** A complete lesson: its first time can be the session of the day. A short text is not enough. */
export const isLibraryLesson = (n: number) => isLibrary(n) && !isShortText(n);

/** The last lesson of the library finished today. A repeat does not change the record, so it does not count here. */
export function libraryLessonToday(s: AppState): SessionRecord | undefined {
  const t = today();
  return Object.values(s.records)
    .filter((r) => isLibraryLesson(r.n) && isSessionDone(r) && !!r.finishedAt && today(new Date(r.finishedAt)) === t)
    .sort((a, b) => Date.parse(a.finishedAt!) - Date.parse(b.finishedAt!))
    .at(-1);
}

/** True when the session of the day is done: a session of the plan or a lesson of the library. */
export const dayDone = (s: AppState): boolean => sessionDoneToday(s) || !!libraryLessonToday(s);

const DAY_FULL = ['day 1', 'day 2', 'day 3', 'day 4', 'AI day', 'review day'];

export function sessionLabel(n: number) {
  const { topic, unit } = SESSIONS[n] ?? {};
  // Only the first letter changes: "Basic (A1–A2)" keeps its levels in capitals.
  if (topic && unit) return `${topicOf(topic).name}, ${unitName(topic, unit).replace(/^./, (letter) => letter.toLowerCase())}`;
  return `Week ${weekOf(n)}, ${isExtra(n) ? 'extra lesson' : DAY_FULL[dayIndexOf(n)]}`;
}

export function kindLabel(n: number) {
  const s = SESSIONS[n];
  if (!s) return '';
  if (s.tag === 'diagnostic') return 'Diagnostic';
  if (s.tag === 'final') return 'Final assessment';
  if (s.tag === 'checkpoint') return 'Monthly checkpoint';
  if (s.tag === 'review') return 'Review and mock interview';
  if (s.tag === 'general') return 'General English';
  if (s.tag === 'soft') return 'Soft skills';
  if (s.tag === 'ai') return 'AI English';
  return 'Technical English';
}

export const STRAND_LABEL: Record<Strand, string> = {
  input: 'Input (listening and reading)',
  language: 'Language focus',
  fluency: 'Fluency',
  output: 'Output (speaking and writing)',
  setup: 'Setup and reflection',
};
