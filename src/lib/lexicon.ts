// The English words of the course. A gap uses them to tell a spelling slip from another real word.
import { SESSIONS } from '../content';
import type { GapItem, SessionContent } from '../content';
import { matchAnswer, type Match, type MatchOptions } from './text';

/**
 * Lowercase words: letters with optional inner apostrophes ("readme", "doesn't").
 * A piece of something else is not a word: "ES5" and "1st" give no word, "Lucía" is one word,
 * and one letter alone is a word only for "a" and "I" (the others come from "p.m.", "N+1" or "-s").
 */
const wordsOf = (text: string) => (text.toLowerCase().replace(/’/g, "'").match(/[\p{L}\d]+(?:'[\p{L}\d]+)*/gu) ?? [])
  .filter((token) => !/\d/.test(token) && (token.length > 1 || token === 'a' || token === 'i'));

/** Every English text of a session. The Spanish translations, the wrong version of error items and the wrong forms of a test ("writed") stay out. */
function englishTexts(s: SessionContent): string[] {
  return [
    s.title, ...s.reading, s.readCheck?.prompt, s.readCheck?.answer,
    s.reference?.title, ...(s.reference?.paragraphs ?? []),
    ...s.questions.flatMap((q) => (q.kind === 'open' ? [q.prompt, q.model] : [q.prompt, ...(q.prompt.includes('___') ? [q.options[q.answer]] : q.options)])),
    ...s.vocab.flatMap((v) => [v.term, v.def, v.example]),
    ...s.errors.flatMap((e) => [e.before, e.right, e.after, e.why]),
    ...s.gaps.flatMap((g) => [g.before, g.after, ...g.answers, g.hint]),
    s.speak?.aiRole, s.speak?.userRole, s.speak?.situation, s.speak?.goal,
    s.write?.prompt, s.write?.model, s.talk,
    s.mock?.kind, s.mock?.interviewer, ...(s.mock?.questions ?? []),
  ].filter((text): text is string => !!text);
}

// Words that no text of the course has. The first ones are one letter from an accepted answer: begin for began, spoken for spoke.
// The next ones are the verb of an answer in -ed: with "land", the app sees that "lande" is a typo of "landed" and not a form.
// The last ones are forms of irregular verbs: "you sung" for "you sang" is a wrong form, not a typo.
// Invented forms like "worser" or "eated" are here too: they are grammar mistakes, not typos, so they must count as wrong.
const MORE_FORMS = [
  'begin', 'begun', 'spoken', 'learnt', 'known', 'rise', 'rises',
  'arrange', 'assess', 'assure', 'attach', 'carry', 'categorize', 'comprise', 'decline', 'detect', 'develop', 'discard', 'discontinue', 'discover',
  'display', 'divide', 'earn', 'examine', 'exclude', 'incorporate', 'inform', 'land', 'mend', 'pick', 'rebook', 'refuse', 'remind', 'respond',
  'restrict', 'retire', 'supply', 'tie',
  'arise', 'arose', 'arisen', 'awoke', 'awoken', 'bear', 'bore', 'borne', 'beaten', 'bend', 'bent', 'bet', 'bite', 'bitten', 'bleed', 'bled',
  'blow', 'blew', 'blown', 'breed', 'bred', 'brought', 'burnt', 'cling', 'clung', 'crept', 'dealt', 'dug', 'drew', 'drawn', 'dreamed', 'dreamt',
  'fallen', 'feed', 'fed', 'fight', 'fought', 'flee', 'fled', 'fly', 'flew', 'forbid', 'forbade', 'forgive', 'forgave', 'forgiven', 'froze',
  'grind', 'ground', 'hid', 'kneel', 'knelt', 'lay', 'laid', 'lent', 'lie', 'lain', 'lit', 'rung', 'rose', 'seek', 'sought', 'shake', 'shaken',
  'shone', 'shoot', 'shrank', 'shrunk', 'sung', 'sank', 'sunk', 'slid', 'spin', 'spun', 'sprang', 'sprung', 'sting', 'stung', 'struck',
  'swear', 'swore', 'sworn', 'sweep', 'swept', 'swam', 'swum', 'swing', 'swung', 'tear', 'tore', 'torn', 'woken', 'worn', 'wept', 'wound',
  'withdraw', 'withdrew', 'withdrawn',
  'worser', 'eated', 'taked', 'drived', 'gived', 'maked', 'heared', 'broked', 'chosed', 'spoked', 'rised',
];

let words: Set<string> | undefined;

/** True when the word is in the English text of the course, or in MORE_FORMS. The word set is built once, on the first call. */
export function isKnownWord(word: string): boolean {
  words ??= new Set([...wordsOf(Object.values(SESSIONS).flatMap(englishTexts).join('\n')), ...MORE_FORMS]);
  return words.has(word.toLowerCase());
}

/** What a gap knows about real words: its own hint and the words of the course. */
export const gapWords = (g: Pick<GapItem, 'hint'> & Partial<Pick<GapItem, 'before' | 'after'>>): MatchOptions => ({ hint: g.hint, isWord: isKnownWord, before: g.before, after: g.after });

/** Checks a typed answer for a gap. Another form of the word, or another real word, is not a typo. */
export const matchGap = (g: GapItem, value: string): Match => matchAnswer(value, g.answers, gapWords(g));
