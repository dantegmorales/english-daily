// Breaks: optional 3/5/10-minute mini-routines built only from finished sessions.
// They never touch the session plan (records), only card schedules via review.
import { SESSIONS, isSaturday } from '../content';
import type { MCQuestion, ErrorItem, GapItem, ReadingMaterial, SessionContent, VocabItem } from '../content';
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
  | { kind: 'order'; sentence: string; es?: string; n: number } // n: the session the sentence comes from
  | { kind: 'say'; v: VocabItem };

// You can do a break at work without headphones. While the Breaks screen is open and the quiet
// setting is on (settings.quietDesk, on by default), no chime plays: see enterQuietZone in speech.ts.
// A text is read aloud only when you press a Listen button.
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

const starterItem = (q: MCQuestion): BreakItem => ({ kind: 'mc', q, reading: starterReading });

const readingOf = (s: SessionContent): ReadingMaterial => ({ title: s.title, paragraphs: s.reading, code: s.code });

const orderItem = (n: number): BreakItem => {
  const s = SESSIONS[n];
  if (s.orders) return { kind: 'order', n, sentence: s.orders[0].sentence, es: s.orders[0].es };
  return { kind: 'order', n, sentence: pickWordOrder(s.reading, s.vocab.map((v) => v.term)) };
};

/**
 * Orders items so that two neighbors have the same kind as few times as possible: never, unless
 * one kind has more than half of the items (rounded up). At each position it takes the kind with
 * the most items left that is not the kind just before (ties: the kind whose next item comes first
 * in the input). When only the kind just before is left, it takes that one.
 * Items of the same kind keep their order. The same input always gives the same output.
 */
export function spreadKinds<T extends { kind: string }>(items: T[]): T[] {
  // For each kind, the positions in the input of its items that are not placed yet.
  const byKind = new Map<string, number[]>();
  items.forEach((it, i) => byKind.set(it.kind, [...(byKind.get(it.kind) ?? []), i]));
  const out: T[] = [];
  while (out.length < items.length) {
    const before = out.at(-1)?.kind;
    const left = [...byKind.values()].filter((positions) => positions.length);
    const others = left.filter((positions) => items[positions[0]].kind !== before);
    const [next] = (others.length ? others : left).sort((a, b) => b.length - a.length || a[0] - b[0]);
    out.push(items[next.shift()!]);
  }
  return out;
}

export function buildBreak(st: AppState, minutes: BreakLength, seed: string): BreakPlan {
  const spec = BREAK_SPECS[minutes];
  const done = finishedContentSessions(st);
  const cardIds = dueCards(st, spec.cards).map((c) => c.id);
  if (minutes === 3 && done.length === 0) {
    return { cardIds: [], items: starterQuestions.map(starterItem) };
  }


  // Pool of exercise items grouped by session; wrong answers first, then interleaved round-robin.
  const wrongFirst: BreakItem[] = [];
  const bySession: BreakItem[][] = [];
  for (const n of done) {
    const s = SESSIONS[n];
    const wrong = new Set(st.records[n]?.wrong ?? []);
    const list: BreakItem[] = [];
    const add = (it: BreakItem, id: string) => (wrong.has(id) ? wrongFirst.push(it) : list.push(it));
    const reading = readingOf(s);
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
  // Shuffled, then spread: two neighbors have the same kind only when one kind has more than
  // half of the mixed items, rounded up (4 of 5, for example).
  const items: BreakItem[] = spreadKinds(seededShuffle(mixed, `${seed}-mix`));

  if (spec.order && done.length) items.push(orderItem(seededShuffle(done, `${seed}-dict`)[0]));
  if (spec.say) {
    // A short text uses words of other lessons again: each word is asked once.
    const vocab = [...new Map(done.flatMap((n) => SESSIONS[n].vocab).map((v) => [v.id, v] as const)).values()];
    seededShuffle(vocab, `${seed}-say`)
      .slice(0, spec.say)
      .forEach((v) => items.push({ kind: 'say', v }));
  }
  return { cardIds, items };
}

/** A word-order item is correct when at least 85% of the words were in order on the first try. */
export const ORDER_PASS = 0.85;

/** A short key to save a break item. The item itself is read again from the lessons (itemFromKey). */
export function itemKey(it: BreakItem): string {
  if (it.kind === 'mc') return it.q.id;
  if (it.kind === 'err') return it.e.id;
  if (it.kind === 'gap') return it.g.id;
  if (it.kind === 'say') return it.v.id;
  return `order:${it.n}`;
}

/**
 * The item of a saved key: a starter question, or an item of one of the finished sessions `done`
 * (finishedContentSessions). Undefined when the item is not there any more, for example after a
 * reset or a restored backup.
 */
export function itemFromKey(key: string, done: number[]): BreakItem | undefined {
  const starter = starterQuestions.find((q) => q.id === key);
  if (starter) return starterItem(starter);
  for (const n of done) {
    if (key === `order:${n}`) return orderItem(n);
    const s = SESSIONS[n];
    const q = s.questions.find((x) => x.id === key);
    if (q?.kind === 'mc') return { kind: 'mc', q, reading: readingOf(s) };
    const e = s.errors.find((x) => x.id === key);
    if (e) return { kind: 'err', e };
    const g = s.gaps.find((x) => x.id === key);
    if (g) return { kind: 'gap', g };
    const v = s.vocab.find((x) => x.id === key);
    if (v) return { kind: 'say', v };
  }
  return undefined;
}

/**
 * Adds a break to the log, once. A duplicated tab can end the same break again (the same id): the complete end
 * stays, or the one with more answers.
 */
export function logBreak(logs: BreakLog[], log: BreakLog): BreakLog[] {
  const logged = logs.find((b) => b.id === log.id);
  if (logged && (logged.completed || (!log.completed && logged.total > log.total))) return logs;
  return [...logs.filter((b) => b !== logged), log];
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
