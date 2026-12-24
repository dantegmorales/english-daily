// Leitner-style spaced repetition with expanding intervals.
// Kim & Webb (2022): longer spacing beats shorter spacing on delayed tests.
import type { Card, AppState } from './storage';
import { addDays, today } from './storage';
import type { VocabItem } from '../content/types';

// Days until the next review, by box. A new card (box 0) comes back the next day;
// each "good" moves it one box up, so a word is not reviewed two days in a row.
export const INTERVALS = [1, 3, 7, 14, 30, 60];
const LAST_BOX = INTERVALS.length - 1;

export type Grade = 'again' | 'good' | 'easy';

export function schedule(card: Card, grade: Grade): Card {
  const now = today();
  if (grade === 'again') {
    return { ...card, box: 0, due: addDays(now, INTERVALS[0]), reps: card.reps + 1, lapses: card.lapses + 1 };
  }
  const box = Math.min(LAST_BOX, card.box + (grade === 'easy' ? 2 : 1));
  return { ...card, box, due: addDays(now, INTERVALS[box]), reps: card.reps + 1 };
}

export function dueCards(s: AppState, limit: number): Card[] {
  const now = today();
  return Object.values(s.cards)
    .filter((c) => c.due <= now)
    .sort((a, b) => {
      if (a.due !== b.due) return a.due < b.due ? -1 : 1;
      const aMisses = a.kind === 'fix' ? a.lapses : 0;
      const bMisses = b.kind === 'fix' ? b.lapses : 0;
      return bMisses - aMisses || a.box - b.box;
    })
    .slice(0, limit);
}

/**
 * The cards of a review round, without the ones that were deleted or reviewed before their turn.
 * The first `pos` cards are reviewed. They stay in the list, also when they were deleted or rescheduled later, so that the counts are right.
 */
export function roundCards(queue: string[], pos: number, cards: AppState['cards'], day = today()): string[] {
  return queue.filter((id, i) => i < pos || (Object.hasOwn(cards, id) && cards[id].due <= day));
}

export function vocabToCard(v: VocabItem, session: number): Card {
  return {
    id: v.id,
    kind: 'vocab',
    front: v.def,
    back: v.term,
    es: v.es,
    example: v.example,
    session,
    box: 0,
    due: addDays(today(), 1),
    reps: 0,
    lapses: 0,
    created: today(),
  };
}

/** Short 32-bit hash so long fix cards that share their first 60 characters keep distinct ids. */
function shortHash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/**
 * True when a card is already in the deck, including old long fix cards saved
 * under the truncated id without a hash.
 */
export function hasCard(cards: AppState['cards'], card: Card): boolean {
  if (Object.hasOwn(cards, card.id)) return true;
  if (card.kind !== 'fix') return false;
  const key = card.back.toLowerCase();
  if (key.length <= 60) return false;
  const legacyId = `fix:${key.slice(0, 60)}`;
  const legacy = Object.hasOwn(cards, legacyId) ? cards[legacyId] : undefined;
  return !!legacy && legacy.kind === 'fix' && legacy.back === card.back;
}

export function fixToCard(wrong: string, right: string, session: number): Card {
  const key = right.toLowerCase();
  const id = key.length <= 60 ? `fix:${key}` : `fix:${key.slice(0, 60)}:${shortHash(key)}`;
  return {
    id,
    kind: 'fix',
    front: wrong,
    back: right,
    session,
    box: 0,
    due: addDays(today(), 1),
    reps: 0,
    lapses: 0,
    created: today(),
  };
}

/** Parses "❌ wrong → ✅ right" lines pasted from ChatGPT into fix cards. */
export function parseFixes(text: string, session: number): Card[] {
  // Single quotes around the text; an apostrophe between letters can be inside ("don't").
  const singleQuoted = /^'((?:[^']|\b'\b)*)'$/;
  const clean = (s: string) =>
    s
      .replace(/\*\*/g, '')
      // Before a mark, all of this is list format. In the sentence, only a list mark or a list number goes: "3 tests" stays.
      .replace(/^[\s\-–•*\d.)\uFE0F\u20E3]+(?=[❌✅✔✓✗✘])/u, '')
      .replace(/[❌✅✔️✓✗✘]/gu, '')
      .replace(/^\s*(?:[-–•*]\s*|\d+[.)](?:\s+|(?=[^\da-z])))*/, '')
      .trim()
      // Quotes around the whole text go. A quote inside the sentence stays.
      .replace(/^["“”]?([^"“”]*)["“”]?$/, '$1')
      .replace(singleQuoted, '$1')
      .trim();
  return text
    .split('\n')
    .map((l) => l.trim().replace(singleQuoted, '$1'))
    .filter((l) => /→|->/.test(l))
    .map((l) => {
      const [w, r] = l.split(/→|->/);
      return { wrong: clean(w || ''), right: clean(r || '') };
    })
    .filter((f) => f.wrong && f.right && f.wrong !== f.right)
    .map((f) => fixToCard(f.wrong, f.right, session));
}

export type Stage = 'learning' | 'familiar' | 'mastered';

/** The stage of a card by its box: the next review is in 1 day, in 3–7 days, or in 14 days or more. */
export const stageOf = (box: number): Stage => (box <= 0 ? 'learning' : box <= 2 ? 'familiar' : 'mastered');

export function deckStats(s: AppState) {
  const cards = Object.values(s.cards);
  const inStage = (stage: Stage) => cards.filter((c) => stageOf(c.box) === stage).length;
  return {
    total: cards.length,
    learning: inStage('learning'),
    familiar: inStage('familiar'),
    mastered: inStage('mastered'),
    due: cards.filter((c) => c.due <= today()).length,
  };
}
