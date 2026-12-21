// Breaks: optional 3/5/10-minute mini-routines built only from finished sessions.
// They never touch the session plan (records), only card schedules via review.
import { SESSIONS, isSaturday } from '../content';
import type { MCQuestion, ErrorItem, GapItem, ReadingMaterial, VocabItem } from '../content';
import type { AppState, BreakLog } from './storage';
import { today } from './storage';
import { dueCards } from './srs';
import { pickWordOrder, seededShuffle } from './text';
import { partDone } from './plan';

export type BreakLength = 3 | 5 | 10;

export type BreakItem =
  | { kind: 'mc'; q: MCQuestion; reading: ReadingMaterial }
  | { kind: 'err'; e: ErrorItem }
  | { kind: 'gap'; g: GapItem }
  | { kind: 'order'; sentence: string }
  | { kind: 'say'; v: VocabItem };

// Breaks are silent: you can do them at work without headphones.
export const BREAK_SPECS: Record<BreakLength, { cards: number; mixed: number; order: boolean; say: number; title: string; desc: string; help: string }> = {
  3: { cards: 6, mixed: 3, order: false, say: 0, title: '3 minutes', desc: 'Due cards and 3 mixed questions.', help: 'For a short pause between tasks.' },
  5: { cards: 8, mixed: 5, order: true, say: 0, title: '5 minutes', desc: 'Due cards, 5 mixed questions and one sentence to put in order.', help: 'A normal break after a block of work.' },
  10: { cards: 12, mixed: 8, order: true, say: 3, title: '10 minutes', desc: 'Due cards, 8 mixed questions, one sentence to put in order and 3 words to use in a sentence.', help: 'For a long break or free time.' },
};

/** Weekday content sessions whose Part 1 Desk is finished (diagnostic and Saturdays excluded). */
export function finishedContentSessions(st: AppState): number[] {
  return Object.values(st.records)
    .filter((r) => partDone(r, 'desk') && r.n > 1 && !isSaturday(r.n) && SESSIONS[r.n]?.reading.length)
    .map((r) => r.n)
    .sort((a, b) => a - b);
}

export interface BreakPlan {
  cardIds: string[];
  items: BreakItem[];
}

const starterReading = {
  title: 'A small change',
  paragraphs: ['Our team builds a task app. Every day, the API returns a list of open tasks. This week, we are adding a new filter. It will help users find urgent tasks.'],
};

const starterQuestions: MCQuestion[] = [
  { id: 'starter-routine', kind: 'mc', prompt: 'What does the API do every day?', options: ['Returns open tasks', 'Adds a new filter', 'Deletes urgent tasks'], answer: 0 },
  { id: 'starter-change', kind: 'mc', prompt: 'What is the team doing this week?', options: ['Fixing sign-in', 'Adding a filter', 'Closing the app'], answer: 1 },
  { id: 'starter-purpose', kind: 'mc', prompt: 'Choose the sentence that describes a routine.', options: ['We are adding a filter this week.', 'We will release the filter tomorrow.', 'The API returns open tasks every day.'], answer: 2 },
];

export function buildBreak(st: AppState, minutes: BreakLength, seed: string): BreakPlan {
  const spec = BREAK_SPECS[minutes];
  const done = finishedContentSessions(st);
  const cardIds = dueCards(st, spec.cards).map((c) => c.id);
  if (minutes === 3 && done.length === 0) {
    return { cardIds: [], items: starterQuestions.map((q) => ({ kind: 'mc', q, reading: starterReading })) };
  }


  // Pool of exercise items grouped by session; wrong answers first, then interleaved round-robin.
  const wrongFirst: BreakItem[] = [];
  const bySession: BreakItem[][] = [];
  for (const n of done) {
    const s = SESSIONS[n];
    const wrong = new Set(st.records[n]?.wrong ?? []);
    const list: BreakItem[] = [];
    const add = (it: BreakItem, id: string) => (wrong.has(id) ? wrongFirst.push(it) : list.push(it));
    const reading = { title: s.title, paragraphs: s.reading };
    s.questions.forEach((q) => q.kind === 'mc' && add({ kind: 'mc', q, reading }, q.id));
    s.errors.forEach((e) => add({ kind: 'err', e }, e.id));
    s.gaps.forEach((g) => add({ kind: 'gap', g }, g.id));
    bySession.push(seededShuffle(list, `${seed}-${n}`));
  }
  const sessions = seededShuffle(bySession, `${seed}-order`);
  const interleaved: BreakItem[] = [];
  for (let round = 0; interleaved.length < 60 && sessions.some((l) => l.length > round); round++)
    for (const l of sessions) if (l[round]) interleaved.push(l[round]);
  const mixed = [...seededShuffle(wrongFirst, `${seed}-wrong`), ...interleaved].slice(0, spec.mixed);
  // Avoid two items of the same kind back to back when possible.
  const items: BreakItem[] = seededShuffle(mixed, `${seed}-mix`);

  if (spec.order && done.length) {
    const n = seededShuffle(done, `${seed}-dict`)[0];
    const s = SESSIONS[n];
    items.push({ kind: 'order', sentence: pickWordOrder(s.reading, s.vocab.map((v) => v.term)) });
  }
  if (spec.say) {
    const vocab = done.flatMap((n) => SESSIONS[n].vocab);
    seededShuffle(vocab, `${seed}-say`)
      .slice(0, spec.say)
      .forEach((v) => items.push({ kind: 'say', v }));
  }
  return { cardIds, items };
}

export function breakStats(st: AppState) {
  const t = today();
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const logs = st.breaks ?? [];
  const todays = logs.filter((b) => today(new Date(b.date)) === t);
  return {
    todayMinutes: Math.round(todays.reduce((a, b) => a + b.seconds, 0) / 60),
    weekCount: logs.filter((b) => new Date(b.date) >= monday).length,
    totalMinutes: Math.round(logs.reduce((a, b) => a + b.seconds, 0) / 60),
    recent: [...logs].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5) as BreakLog[],
  };
}
