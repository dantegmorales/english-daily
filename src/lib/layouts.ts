import { FINAL_SESSION, isGrammarLesson, isSaturday, isShortText, isTopicLesson } from '../content/weeks';

export type Part = 'desk' | 'call';

export type BlockId =
  | 'intro' | 'placement' | 'setup'
  | 'recall' | 'words' | 'read' | 'focus' | 'retell' | 'speak' | 'write'
  | 'mixed' | 'mock' | 'reflect' | 'celebrate' | 'prep' | 'feedback';

const CALL_BLOCKS: readonly BlockId[] = ['retell', 'speak', 'mock', 'feedback', 'celebrate'];
/** Part 1 · Desk is silent keyboard work; Part 2 · Call is voice practice. */
export const partOf = (id: BlockId): Part => (CALL_BLOCKS.includes(id) ? 'call' : 'desk');

/** Increase when the order of blocks changes, and add a migration in migrate.ts. */
export const LAYOUT_VERSION = 2;

// Minutes are a guide, not a limit: a session takes the time it needs (about 50–55 min).
// The first and the final session give Write the same time, so the two texts compare fairly.
export function blockLayout(n: number): [BlockId, number][] {
  // The library is keyboard work only. The voice practice of a lesson is optional: its prompt is in the Library screen.
  if (isTopicLesson(n)) return [['read', 9], ['words', 4], ['focus', 9], ['write', 8]];
  if (isShortText(n)) return [['read', 6], ['write', 9]];
  if (isGrammarLesson(n)) return [['read', 3], ['focus', 11], ['write', 6]];
  if (n === 1) return [
    ['intro', 3], ['placement', 15], ['setup', 5], ['write', 10],
    ['mock', 13], ['feedback', 3],
  ];
  if (n === FINAL_SESSION) return [
    ['recall', 6], ['placement', 15], ['write', 10],
    ['mock', 13], ['feedback', 3], ['celebrate', 4],
  ];
  if (isSaturday(n)) return [
    ['recall', 12], ['mixed', 15], ['reflect', 4],
    ['retell', 6], ['mock', 15], ['feedback', 3],
  ];
  return [
    ['recall', 6], ['read', 9], ['words', 4], ['focus', 8], ['write', 7], ['prep', 2],
    ['retell', 4], ['speak', 12], ['feedback', 3],
  ];
}

/** Block order before the two-part sessions (layout 1), for saved drafts. */
export function legacyLayout(n: number): BlockId[] {
  if (n === 1) return ['intro', 'placement', 'write', 'mock', 'setup'];
  if (n === FINAL_SESSION) return ['recall', 'placement', 'write', 'mock', 'celebrate'];
  if (isSaturday(n)) return ['recall', 'mixed', 'retell', 'mock', 'reflect'];
  return ['read', 'speak', 'recall', 'words', 'focus', 'retell', 'write'];
}
