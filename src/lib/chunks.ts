// Helpers for the Phrases feature (formulaic sequences / "chunks").
import { CHUNKS, type Chunk, type ChunkGroup } from '../content/chunks';
import { getState, addDays, today, type AppState, type Card } from './storage';
import { schedule, stageOf } from './srs';

/** Days since a fixed epoch, so the pick changes every calendar day. */
function dayIndex(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 864e5);
}

/**
 * Deterministic phrase of the day. Rotates through CHUNKS by day; prefers
 * chunks that are not in the deck yet (falls back to any chunk).
 */
export function phraseOfTheDay(date: string = today(), s: AppState = getState()): Chunk | undefined {
  if (!CHUNKS.length) return undefined;
  const fresh = CHUNKS.filter((c) => !s.cards[c.id]);
  const pool = fresh.length ? fresh : CHUNKS;
  // Stable across the day even after adding it to the deck: base the pick on
  // the full list, then step forward to the first chunk not in the deck.
  const start = ((dayIndex(date) % CHUNKS.length) + CHUNKS.length) % CHUNKS.length;
  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[(start + i) % CHUNKS.length];
    if (pool.includes(c) || s.cards[c.id]?.created === date) return c;
  }
  return pool[0];
}

/** Cleans a phrase for answer matching: drops ellipses and end punctuation. */
export function cleanPhrase(p: string): string {
  return p
    .replace(/…|\.\.\./g, ' ')
    .replace(/[?!.,;:]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The words of a phrase, for the word tiles. */
export function phraseWords(text: string) {
  return cleanPhrase(text).replace(/\s+([,;:.!?])/g, '$1').match(/\S+/g) ?? [];
}

/** The words of a complete sentence. The last one keeps its period, so the learner knows where it goes. */
export function sentenceWords(sentence: string) {
  const words = phraseWords(sentence);
  const end = /[.!?]+["”')\]]*$/.exec(sentence.trim())?.[0] ?? '';
  return words.map((word, i) => (i === words.length - 1 ? word + end : word));
}

export function canBuildPhrase(words: string[]) {
  return words.length <= 12 && new Set(words).size > 1;
}

export function chunkToCard(c: Chunk, session: number): Card {
  return {
    id: c.id,
    kind: 'chunk',
    front: c.use,
    back: c.phrase,
    es: c.es,
    example: c.example,
    session,
    box: 0,
    due: addDays(today(), 1),
    reps: 0,
    lapses: 0,
    created: today(),
  };
}

/**
 * "Not yet" on a phrase. A phrase that is already in the deck is scheduled as missed, so it comes back tomorrow.
 * A phrase that is not in the deck yet is added to it.
 */
export function missedChunkCards(cards: AppState['cards'], c: Chunk, session: number): AppState['cards'] {
  const card = cards[c.id];
  return { ...cards, [c.id]: card ? schedule(card, 'again') : chunkToCard(c, session) };
}

export function groupChunks(g: ChunkGroup): Chunk[] {
  return CHUNKS.filter((c) => c.group === g);
}

export function groupProgress(s: AppState, g: ChunkGroup) {
  const list = groupChunks(g);
  const inDeck = list.filter((c) => s.cards[c.id]).length;
  const mastered = list.filter((c) => s.cards[c.id] && stageOf(s.cards[c.id].box) === 'mastered').length;
  return { total: list.length, inDeck, mastered };
}
