// Answer checking and queue helpers for Recall cards.
import type { Card } from './storage';
import { cleanPhrase } from './chunks';
import { isKnownWord } from './lexicon';
import { levenshtein, matchAnswer, norm, sameText, termAnswers, type Match } from './text';

export interface RecallAttempt {
  pos: number;
  typedText: string;
  match: Match | null;
  revealed: boolean;
  attempt?: 'spoken' | 'skipped';
  repairPick?: number;
  tileOrder?: number[];
  writeVersion?: boolean;
  variant?: unknown;
}

const NOT_PLURAL_S = /^(?:her|our|your|their)$/;
const EDGE_MARKS = /^[.,!?;:"'()]+|[.,!?;:"'()]+$/g;
const INNER_BREAKS = /[,;:]/g;
const WORD_BREAKS = /[-.,!?;:]/g;
const ELLIPSIS = /…|\.\.\./;

const bareWord = (word: string) => word.replace(EDGE_MARKS, '');

/** True when two words differ only by a final -s (endpoint/endpoints, skip/skips). */
function isFinalSSlip(typed: string, answer: string): boolean {
  const a = bareWord(typed);
  const b = bareWord(answer);
  if (a === `${b}s`) return b.length >= 3 && !b.endsWith('s') && !NOT_PLURAL_S.test(b);
  if (b === `${a}s`) return a.length >= 3 && !/(ss|us|is)$/.test(b) && !NOT_PLURAL_S.test(a);
  return false;
}

/** True when two normalized answers have the same words except for a final -s on one word. */
function onlyFinalSSlip(typed: string, answer: string): boolean {
  if (!typed || typed === answer) return false;
  const a = typed.split(' ');
  const b = answer.split(' ');
  if (a.length !== b.length) return false;
  const changed = a.map((word, i) => [word, b[i]] as const).filter(([x, y]) => x !== y);
  return changed.length === 1 && isFinalSSlip(changed[0][0], changed[0][1]);
}

/** True when both texts have the same word count and a differing word is another known English word. */
function hasDifferentKnownWord(typed: string, target: string): boolean {
  const a = typed.split(' ');
  const b = target.split(' ');
  if (a.length !== b.length) return false;
  return a.some((word, i) => {
    const typedWord = bareWord(word);
    const targetWord = bareWord(b[i]);
    return !sameText(typedWord, targetWord) && isKnownWord(typedWord) && !isFinalSSlip(typedWord, targetWord);
  });
}

const phraseAllowed = (text: string) => (text.length > 12 ? Math.max(1, Math.floor(text.length * 0.08)) : text.length > 4 ? 1 : 0);

/** Drops ellipses, end punctuation, and inner commas, colons and semicolons. */
const stripPhraseMarks = (text: string) => cleanPhrase(text).replace(INNER_BREAKS, ' ');
const splitWords = (text: string) => norm(cleanPhrase(text).replace(WORD_BREAKS, ' ')).split(' ').filter(Boolean);

/**
 * Matches a completed sentence against a phrase with one or more blanks (…).
 * Splits the phrase at … and matches each non-empty part in order as whole words,
 * allowing the same small spelling slips as full-phrase matching.
 */
function matchBlankPhrase(input: string, phrase: string, maxEdits: number): Match {
  const rawParts = phrase.split(ELLIPSIS);
  const anchored = splitWords(rawParts[0]).length > 0;
  const parts = rawParts.map(splitWords).filter((part) => part.length > 0);
  const words = splitWords(input);
  if (!parts.length || !words.length) return 'wrong';

  let cursor = 0;
  let totalEdits = 0;

  for (let p = 0; p < parts.length; p++) {
    const part = parts[p];
    const target = part.join(' ');
    const lastStart = p === 0 && anchored ? 0 : words.length - part.length;
    if (cursor > lastStart) return 'wrong';

    // Prefer an exact whole-word match at the earliest position.
    let foundAt = -1;
    let foundEdits = 0;
    for (let i = cursor; i <= lastStart; i++) {
      if (part.every((word, j) => sameText(words[i + j] ?? '', word))) {
        foundAt = i;
        break;
      }
    }

    // If no exact match, allow a small typo or final -s slip inside parts long enough for typos.
    if (foundAt === -1) {
      const budget = Math.min(phraseAllowed(target), maxEdits - totalEdits);
      if (budget <= 0) return 'wrong';
      let bestEdits = budget + 1;
      for (let i = cursor; i <= lastStart; i++) {
        const candidate = words.slice(i, i + part.length).join(' ');
        const edits = levenshtein(candidate, target);
        if (edits < bestEdits && !hasDifferentKnownWord(candidate, target)) {
          bestEdits = edits;
          foundAt = i;
          foundEdits = edits;
        }
      }
    }

    if (foundAt === -1) return 'wrong';
    totalEdits += foundEdits;
    cursor = foundAt + part.length;
  }

  return totalEdits === 0 ? 'exact' : 'close';
}

/** Phrase matching ignores “…”, end punctuation, and inner commas/colons/semicolons; tolerates small typos but rejects wrong real words. */
export function matchPhrase(input: string, phrase: string): Match {
  const cleanInput = stripPhraseMarks(input);
  const cleanTarget = stripPhraseMarks(phrase);
  const a = norm(cleanInput);
  const b = norm(cleanTarget);
  if (!a) return 'wrong';
  if (sameText(a, b)) return 'exact';
  const allowed = phraseAllowed(b);
  const completed = ELLIPSIS.test(phrase) ? matchBlankPhrase(input, phrase, allowed) : 'wrong';
  if (completed === 'exact') return 'exact';
  if (hasDifferentKnownWord(a, b)) return 'wrong';
  if (levenshtein(a, b) <= allowed) return 'close';
  const fallback = matchAnswer(cleanInput, [cleanTarget], { isWord: isKnownWord });
  return fallback === 'wrong' ? completed : fallback;
}

export function checkCard(card: Card, value: string): Match {
  if (card.kind === 'chunk') return matchPhrase(value, card.back);
  const accepted = termAnswers(card.back);
  const match = matchAnswer(value, accepted, { isWord: isKnownWord });
  if (match !== 'wrong') return match;
  const typed = norm(value);
  // "Read only" for "read-only" is a slip too, also when the two parts are real words.
  const letters = (text: string) => text.replace(/[\s-]+/g, '');
  return accepted.some((answer) => onlyFinalSSlip(typed, norm(answer)) || letters(typed) === letters(norm(answer))) ? 'close' : 'wrong';
}

/** True when Recall opens at the start of a session block with no saved attempt yet, so due cards can be refreshed. */
export function shouldRefreshQueue(queue: string[] | null, pos: number, saved?: RecallAttempt, olderPosition = 0): boolean {
  if (queue === null) return true;
  if (pos !== 0 || olderPosition > 0) return false;
  if (!saved) return true;
  return !saved.typedText && saved.match === null && !saved.revealed && !saved.attempt
    && saved.repairPick === undefined && !saved.tileOrder?.length && !saved.variant;
}
