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

export function fixToCard(wrong: string, right: string, session: number): Card {
  return {
    id: `fix:${right.toLowerCase().slice(0, 60)}`,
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
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /→|->/.test(l))
    .map((l) => {
      const [w, r] = l.split(/→|->/);
      const clean = (s: string) =>
        s.replace(/[❌✅✔️✓✗✘]/gu, '').replace(/^[\s\-–•*\d.)]+/, '').replace(/^["“”']|["“”']$/g, '').trim();
      return { wrong: clean(w || ''), right: clean(r || '') };
    })
    .filter((f) => f.wrong && f.right && f.wrong.toLowerCase() !== f.right.toLowerCase())
    .map((f) => fixToCard(f.wrong, f.right, session));
}

export function deckStats(s: AppState) {
  const cards = Object.values(s.cards);
  return {
    total: cards.length,
    // Next review in 1 day / 3–7 days / 14 days or more.
    learning: cards.filter((c) => c.box === 0).length,
    familiar: cards.filter((c) => c.box >= 1 && c.box <= 2).length,
    mastered: cards.filter((c) => c.box >= 3).length,
    due: cards.filter((c) => c.due <= today()).length,
  };
}
