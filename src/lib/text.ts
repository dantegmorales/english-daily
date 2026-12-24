// Text helpers: answer normalization, fuzzy matching, diffs, highlighting.

const CONTRACTIONS: [RegExp, string][] = [
  [/\bwon't\b/g, 'will not'],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bshan't\b/g, 'shall not'],
  [/n't\b/g, ' not'],
  [/'m\b/g, ' am'],
  [/'re\b/g, ' are'],
  [/'s(?= been\b)/g, ' has'], // it's been = it has been
  [/'s\b/g, ' is'],
  [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'],
  [/'d\b/g, ' would'],
];

export function norm(s: string): string {
  let t = s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"');
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  return t.replace(/\s+/g, ' ').replace(/^[\s.,!?;:"…]+|[\s.,!?;:"…]+$/g, '').trim();
}

/** A word that can follow "has" or "had": finished, been, already. */
const AFTER_HAVE = /^\s*(?:\w+ed|been|done|gone|seen|written|taken|made|found|sent|told|got|gotten|read|put|run|built|left|met|lost|kept|begun|broken|chosen|come|become|given|known|shown|spoken|thought|bought|brought|taught|felt|forgotten|understood|won|held|paid|spent|heard|sold|led|grown|risen|fallen|set|cut|already|just|never|ever|always|also|not|still)\b/i;

/**
 * What a typed answer can mean. norm() reads "'s" as "is" and "'d" as "would", but they are also the short forms
 * of "has" and "had": 's finished = has finished, 'd left = had left. This is true before another verb: in the answer,
 * or in the sentence after the gap. "Every function 's its own scope" is not "has".
 */
function readings(input: string, after = ''): string[] {
  const other = norm(input.replace(/['’‘`´]([sd])\b(?=(.*)$)/gis, (all, letter: string, rest: string) =>
    (/\S/.test(rest) || AFTER_HAVE.test(after) ? (letter.toLowerCase() === 's' ? ' has' : ' had') : all)));
  return [...new Set([norm(input), other])];
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

export type Match = 'exact' | 'close' | 'wrong';

/** What a gap knows about real words: its hint ("explain", "store (passive)", "unless / if") and a word list. */
export interface MatchOptions {
  hint?: string;
  isWord?: (word: string) => boolean;
  before?: string; // the sentence before the gap
  after?: string; // the sentence after the gap
}

/** A word is letters with optional inner apostrophes. */
const wordsIn = (text: string): string[] => text.match(/[a-z]+(?:'[a-z]+)*/g) ?? [];

/** The words of a gap hint. Notes in parentheses are not words: "train (passive, past)" → train. */
const hintWords = (hint: string) => wordsIn(norm(hint.replace(/\([^)]*\)/g, ' ')));

/** The one word that differs between two texts with the same number of words. */
function changedWord(typed: string, answer: string): [string, string] | undefined {
  const a = typed.split(' ');
  const b = answer.split(' ');
  if (a.length !== b.length) return undefined;
  const changed = a.map((word, i) => [word, b[i]] as [string, string]).filter(([x, y]) => x !== y);
  return changed.length === 1 ? changed[0] : undefined;
}

/**
 * True when two words differ only in a final -s or -d: tests/test, removed/remove, creates/created.
 * That is another form of the word, also when the word list does not know it (informations, display).
 * A final letter that belongs to the word stays a typo: proces/process, statu/status, spee/speed.
 */
function sameWordOtherEnding(typed: string, answer: string): boolean {
  if (typed === `${answer}s`) return !answer.endsWith('s');
  if (answer === `${typed}s`) return !/(ss|us|is)$|^(as|has|was)$/.test(answer);
  if (typed === `${answer}d`) return answer.endsWith('e');
  if (answer === `${typed}d`) return typed.endsWith('e') && !typed.endsWith('ee');
  const stem = typed.slice(0, -1);
  return typed.length === answer.length && stem === answer.slice(0, -1) && stem.endsWith('e')
    && /[sd]$/.test(typed) && /[sd]$/.test(answer);
}

/**
 * True when -ed or -es only lost its last letter: deploye/deployed, shippe/shipped, carrie/carried, fetche/fetches.
 * The word is "deploy", so "deploye" is no form of it: this is a typo.
 */
function cutEnding(typed: string, answer: string, isReal: (word: string) => boolean): boolean {
  if (answer.slice(0, -1) !== typed || !typed.endsWith('e')) return false;
  const base = typed.slice(0, -1);
  const short = base.slice(0, -1);
  return isReal(base) || (/(.)\1$/.test(base) && isReal(short)) || (base.endsWith('i') && isReal(`${short}y`));
}

/** Why a near miss is not a typo: it is another form of the word, or another real word. */
function otherWord(typedText: string, answerText: string, { hint = '', isWord }: MatchOptions): 'form' | 'word' | undefined {
  // A hyphen is read as a space: "pre-traineds" is another form of "pre-trained".
  const [typed, answer] = [typedText, answerText].map((text) => text.replace(/-/g, ' '));
  // The same letters with one space more or less (how ever) are a typing slip.
  if (typed.replace(/ /g, '') === answer.replace(/ /g, '')) return undefined;
  const words = wordsIn(typed);
  // A stray comma or number is a typing slip too.
  if (words.join(' ') !== typed) return undefined;
  const [typedWord, answerWord] = changedWord(typed, answer) ?? [typed, answer];
  const hinted = hintWords(hint);
  const isReal = (word: string) => hinted.includes(word) || !!isWord?.(word);
  if (!isReal(typedWord) && cutEnding(typedWord, answerWord, isReal)) return undefined;
  if (sameWordOtherEnding(typedWord, answerWord)) return 'form';
  if (!words.every(isReal)) return undefined;
  // The hint of a gap is the base form (write for wrote), so a hint word is another form too.
  return hinted.includes(typedWord) ? 'form' : 'word';
}

const plain = (text = '') => text.toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ');
const NEGATIVE_FIRST = /\b(do|does|did|have|has|had|will|would|can|could|should|must|is|are|was|were) not (?:i|you|he|she|it|we|they)\b/g;

/**
 * "Did not you call?" and "Why do not we go?" have the wrong order: people say "Didn't you call?", and the full form
 * is "Did you not call?". norm() reads "didn't" and "did not" as the same words, so this check comes before it.
 * After "be" the same words can be right ("The problem is not it"), so there the question must start with them.
 */
export function wrongNegativeOrder(input: string, opts?: MatchOptions): boolean {
  const typed = plain(input).trim();
  const before = plain(opts?.before).trimEnd();
  const start = before ? before.length + 1 : 0;
  const whole = `${before ? `${before} ` : ''}${typed} ${plain(opts?.after).trimStart()}`;
  for (const found of whole.matchAll(NEGATIVE_FIRST)) {
    const not = found.index + found[1].length + 1;
    if (not < start || not >= start + typed.length) continue; // the learner did not type this "not"
    const lead = whole.slice(0, found.index).trimEnd();
    if (/^(?:is|are|was|were)$/.test(found[1]) && lead && !/(?:[,.?!;:]|\b(?:why|what|where|when|who|how|which|whose))$/.test(lead)) continue;
    return true;
  }
  return false;
}

/** "dont" for "don't" and "im" for "I'm": only the apostrophe is missing. Short forms that are also other words (its, were, well, ill, id) stay as they are. */
const withApostrophe = (input: string) => plain(input)
  .replace(/\b(do|does|did|is|are|was|were|have|has|had|wo|would|ca|could|should|must)nt\b/g, "$1n't")
  .replace(/\bim\b/g, "i'm")
  .replace(/\b(i|you|we|they)ve\b/g, "$1've")
  .replace(/\b(you|they)(re|ll)\b/g, "$1'$2")
  .replace(/\b(that|what|there|here|who)s\b/g, "$1's");

/** True when the answer is right, but for an apostrophe that is missing. */
const lacksApostrophe = (input: string, answer: string, opts?: MatchOptions) => {
  const fixed = withApostrophe(input);
  return fixed !== plain(input) && readings(fixed, opts?.after).includes(norm(answer));
};

const END_MARKS = /[\s.,!?;:"”’)…]+$/;
const SHORT_FORM = /'(?:s|re|m|ve|ll|d)$/;

/**
 * A short form of be, have, will or would cannot end a clause: people say "Yes, there is" and "I know who he is",
 * never "Yes, there's" or "I know who he's". norm() reads the two as the same words, so this check comes before it.
 * An answer of the key that ends this way is another thing, like "Ana's" or "let's", and it stays right.
 */
export function shortFormAtEnd(input: string, accepted: string[], opts?: MatchOptions): boolean {
  if (opts?.after === undefined || !/^\s*(?:[.,!?;:"”’)…]|$)/.test(opts.after)) return false;
  const end = (text: string) => text.trim().replace(END_MARKS, '');
  const typed = [end(plain(input)), end(withApostrophe(input))];
  return typed.some((t) => SHORT_FORM.test(t)) && !accepted.some((answer) => typed.includes(end(plain(answer))));
}

/** One edit away from an accepted answer that is long enough to allow a typo. */
const isNear = (typed: string, answer: string) => answer.length > 4 && levenshtein(typed, answer) <= 1;

/** These have no British -ise form: size, prize, seize. "Emphasize" has one. */
const NO_ISE = /^(?:(?:re|over|under|down|up|cap)?siz|priz|seiz)(?:e[sd]?|ers?|ing)$/;
const DOUBLE_L = /^(?:re|un)?(?:travel|cancel|model|label|signal|level|channel|fuel|total|tunnel)(?:ed|ing|ers?)$/;
const VERB_BEFORE_LICENSE = /^(?:to|do|does|did|will|would|can|could|may|might|must|shall|should|not|i|you|we|they|he|she|it)$/;
const US_TO_UK: Record<string, string> = {
  color: 'colour', colors: 'colours', colored: 'coloured', coloring: 'colouring',
  behavior: 'behaviour', behaviors: 'behaviours',
  favor: 'favour', favors: 'favours', favored: 'favoured', favoring: 'favouring',
  favorite: 'favourite', favorites: 'favourites',
  honor: 'honour', honors: 'honours', honored: 'honoured', honoring: 'honouring',
  neighbor: 'neighbour', neighbors: 'neighbours', neighborhood: 'neighbourhood', neighborhoods: 'neighbourhoods',
  labor: 'labour', labors: 'labours', labored: 'laboured', laboring: 'labouring',
  center: 'centre', centers: 'centres', centered: 'centred',
  catalog: 'catalogue', catalogs: 'catalogues', cataloged: 'catalogued', cataloging: 'cataloguing',
  gray: 'grey', grays: 'greys', grayed: 'greyed', graying: 'greying',
};

/** The British spelling of an American word, when the two differ. Never runs the other way, so "exercize" stays wrong. */
function britishForm(word: string, prev = ''): string | undefined {
  if (Object.hasOwn(US_TO_UK, word)) return US_TO_UK[word];
  if ((word === 'license' || word === 'licenses') && !VERB_BEFORE_LICENSE.test(prev)) {
    return word === 'license' ? 'licence' : 'licences';
  }
  if (DOUBLE_L.test(word)) return word.replace(/l(ed|ing|ers?)$/, 'll$1');
  if (/^[a-z]+(?:iz|yz)(?:e[sd]?|ers?|ing|ations?)$/.test(word) && !NO_ISE.test(word)) {
    return word.replace(/([iy])z(e[sd]?|ers?|ing|ations?)$/, '$1s$2');
  }
  return undefined;
}

/** True when typed matches an American accepted answer using British spelling for one or more words. */
function matchesBritish(typed: string, answer: string): boolean {
  const a = typed.split(/([^a-z]+)/);
  const b = answer.split(/([^a-z]+)/);
  if (a.length !== b.length) return false;
  let prev = '';
  for (let i = 0; i < b.length; i++) {
    const x = a[i];
    const y = b[i];
    if (x !== y && (!/^[a-z]+$/.test(y) || britishForm(y, prev) !== x)) return false;
    if (/^[a-z]+$/.test(y)) prev = y;
  }
  return true;
}

/** True when a typed text (after norm) is the answer, in American or in British spelling. */
export const sameText = (typed: string, answer: string) => typed === answer || matchesBritish(typed, answer);

/**
 * Compares a typed answer with accepted answers. "close" = one typo in a longer word.
 * With opts, a near miss that is another form of the word (a final -s or -d more or less),
 * or that is made only of real words (words of the hint, or words that isWord knows),
 * is not a typo: it does not count as "close".
 */
export function matchAnswer(input: string, accepted: string[], opts?: MatchOptions): Match {
  if (!norm(input)) return 'wrong';
  if (wrongNegativeOrder(input, opts) && !accepted.some((answer) => plain(answer).trim() === plain(input).trim())) return 'wrong';
  if (shortFormAtEnd(input, accepted, opts)) return 'wrong';
  const typed = readings(input, opts?.after);
  let best: Match = 'wrong';
  for (const acc of accepted) {
    const b = norm(acc);
    if (typed.some((a) => sameText(a, b))) return 'exact';
    if (typed.some((a) => isNear(a, b) && !(opts && otherWord(a, b, opts))) || lacksApostrophe(input, acc, opts)) best = 'close';
  }
  return best;
}

/** True when a wrong answer is another form of an accepted answer: explain for explains, write for wrote. */
export function isFormSlip(input: string, accepted: string[], opts: MatchOptions): boolean {
  if (matchAnswer(input, accepted, opts) !== 'wrong' || wrongNegativeOrder(input, opts) || shortFormAtEnd(input, accepted, opts)) return false;
  return readings(input, opts.after).some((a) => accepted.map(norm).some((b) => isNear(a, b) && otherWord(a, b, opts) === 'form'));
}

/**
 * The answers that the feedback of a wrong gap shows. A gap can accept many answers, and a long list is hard to read:
 * the first three are the most usual ones. The answer that the learner almost wrote comes first.
 */
export function shownAnswers(input: string, accepted: string[], opts: MatchOptions): string {
  const almost = accepted.find((answer) => isFormSlip(input, [answer], opts));
  const list = almost ? [almost, ...accepted.filter((answer) => answer !== almost)] : accepted;
  return list.length <= 3 ? list.join(' / ') : `${list.slice(0, 3).join(' / ')}. Other answers are right too.`;
}

/** The accepted answer that a "close" answer almost spells, to show the right one of several. */
export function closeAnswer(input: string, accepted: string[], opts?: MatchOptions): string | undefined {
  return accepted.find((acc) => lacksApostrophe(input, acc, opts))
    ?? accepted.find((acc) => readings(input, opts?.after).some((a) => isNear(a, norm(acc)) && !(opts && otherWord(a, norm(acc), opts))));
}

const OBJECTS = ['me', 'you', 'him', 'her', 'it', 'us', 'them'];
const OWNERS = ['my', 'your', 'his', 'her', 'its', 'our', 'their'];

/**
 * The ways to type a term of the deck. "to keep (someone) posted" is also "keep someone posted", "keep me posted" and
 * "keep posted", and "large language model (LLM)" is also "LLM".
 */
export function termAnswers(term: string): string[] {
  const short = shortName(term);
  // A person or a thing of the term can be a pronoun in the answer: walk (someone) through → walk me through.
  const slot = /\((someone|something|someone's|her)\)/.exec(term);
  const filled = slot ? (/^some\w+$/.test(slot[1]) ? OBJECTS : OWNERS).map((word) => term.replace(slot[0], word)) : [];
  const forms = [term, term.replace(/[()]/g, ''), term.replace(/\s*\([^()]*\)/g, ''), ...(short ? [short] : []), ...filled];
  return [...new Set(forms.flatMap((form) => {
    const bare = form.replace(/^to /, '');
    // Also accept spaces in place of hyphens, which is what speech recognition returns (one-on-one → one on one).
    // Only between two letters or numbers: in a card of the learner, "-1" is not "1".
    return [form, bare, form.replace(/\b-\b/g, ' '), bare.replace(/\b-\b/g, ' ')];
  }))];
}

/** True when a gap hint already shows one of the answers, so the app keeps it hidden. */
export function hintGivesAnswer(hint: string, answers: string[]): boolean {
  const words = (text: string) => norm(text).replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  const h = ` ${words(hint)} `;
  return answers.some((answer) => {
    const a = words(answer);
    return !!a && h.includes(` ${a} `);
  });
}

/** A short form before a word like "finished" can be two words: "she's finished" is "she is" or "she has". */
const TWO_READINGS: Record<string, string[]> = { ishas: ['is', 'has'], wouldhad: ['would', 'had'] };
const samePiece = (a: string, b: string) => a === b || !!TWO_READINGS[a]?.includes(b) || !!TWO_READINGS[b]?.includes(a);

/**
 * The pieces of each word of a text. A short form is read with the words after it, in the same way in the target and
 * in the typed text: "it's been" is "it has been", "she's finished" can be "is" or "has", "the user's data" stays "is".
 */
function wordPieces(text: string): string[][] {
  const words = text.split(/\s+/).filter(Boolean);
  return words.map((word, k) => {
    const rest = words.slice(k + 1).join(' ');
    const full = word.replace(/['’‘`´]([sd])(?=[^a-z0-9]*$)/i, (_all, letter: string) => {
      const verbNext = AFTER_HAVE.test(rest);
      if (letter.toLowerCase() === 's') return /^been\b/i.test(rest) ? ' has' : verbNext ? ' ishas' : ' is';
      return verbNext || /^better\b/i.test(rest) ? ' wouldhad' : ' would';
    });
    return norm(full).replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
  });
}

/**
 * Word-level alignment for dictation (LCS). A word of the target can be more than one piece: "didn't" is "did" and
 * "not", "re-render" is "re" and "render". The two texts are compared piece by piece, and a word counts when all its
 * pieces were found, so "didn't" is right for "didn't" and for "did not".
 */
export function diffWords(target: string, typed: string) {
  const t = target.split(/\s+/).filter(Boolean);
  const pieces = wordPieces(target);
  const tn = pieces.flat();
  const owner = pieces.flatMap((list, word) => list.map(() => word));
  const yn = wordPieces(typed).flat();
  const dp: number[][] = Array.from({ length: tn.length + 1 }, () => Array(yn.length + 1).fill(0));
  for (let i = tn.length - 1; i >= 0; i--)
    for (let j = yn.length - 1; j >= 0; j--)
      dp[i][j] = samePiece(tn[i], yn[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const found: number[] = new Array(t.length).fill(0);
  let i = 0;
  let j = 0;
  while (i < tn.length && j < yn.length) {
    if (samePiece(tn[i], yn[j])) {
      found[owner[i]]++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  // A mark that stands alone (a dash) has no pieces: it is never wrong, and it does not count in the score.
  const ok = pieces.map((list, word) => found[word] === list.length);
  const real = pieces.filter((list) => list.length > 0).length;
  const hits = pieces.filter((list, word) => list.length > 0 && ok[word]).length;
  return { words: t.map((w, k) => ({ w, ok: ok[k] })), accuracy: real ? hits / real : 0 };
}

/** A sentence can go on after these: "after 4 p.m. if you can", "“Is it ready?” is a good question". */
const CAN_GO_ON = /(?:\b(?:[ap]\.m|e\.g|i\.e|etc|vs)\.|[.!?]+["”')\]]+)$/;
/** A title goes with the name that follows: "Dear Ms. Novak". */
const TITLE = /\b(?:Mr|Mrs|Ms|Dr|Prof)\.$/;

export function splitSentences(text: string): string[] {
  const parts = text.trim().match(/.+?(?:[.!?]+["”')\]]*(?=\s|$)|$)/gs)?.map((s) => s.trim()).filter(Boolean) ?? [];
  const sentences: string[] = [];
  for (const part of parts) {
    const last = sentences.at(-1);
    if (last && ((/^[a-z]/.test(part) && CAN_GO_ON.test(last)) || TITLE.test(last))) sentences[sentences.length - 1] = `${last} ${part}`;
    else sentences.push(part);
  }
  return sentences;
}

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

/**
 * The pieces of a sentence with a mistake, in the order of the page: words and the spaces between them.
 * A mark that touches the wrong words, like the period after them or the quote before them, looks like a part of the
 * same word, so a tap on it is right too. Every piece keeps its own place: a saved answer points to a place.
 */
export function errorTokens(e: { before: string; wrong: string; after: string }): { t: string; err: boolean }[] {
  const cut = (text: string) => text.split(/(\s+)/).filter((piece) => piece !== '');
  const mark = (piece: string) => !/[\p{L}\p{N}\s]/u.test(piece);
  const before = cut(e.before);
  const after = cut(e.after);
  return [
    ...before.map((t, i) => ({ t, err: i === before.length - 1 && mark(t) && !/^\s/.test(e.wrong) })),
    ...cut(e.wrong).map((t) => ({ t, err: true })),
    ...after.map((t, i) => ({ t, err: i === 0 && mark(t) && !/\s$/.test(e.wrong) })),
  ];
}

/** Deterministic shuffle so options keep their order after a reload. */
export function seededShuffle<T>(arr: T[], seedStr: string): T[] {
  let seed = 0;
  for (const ch of seedStr) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(rand() * (i + 1));
    [out[i], out[k]] = [out[k], out[i]];
  }
  return out;
}

/** A number of 32 bits from a text. Two texts that differ in one character give numbers with nothing in common. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * With this number, the right option of the two tests of 24 questions (S1 and S91) shows in every place about as
 * often, and never more than two times in a row. "pnpm validate" checks it. Any other number works too: a saved
 * answer does not depend on it.
 */
const ORDER_SEED = 206;

/**
 * The order of the options of a question on the page: the places of the options of the file, shuffled. It is the same
 * after a reload, like seededShuffle. But seededShuffle gives one order to ids that differ only at the end
 * (s1-q20, s1-q21), so in a test of 24 questions the right option was in the same place too often.
 * Here each id gets an order of its own. A saved answer is the place of the option in the file, so it stays right.
 */
export function optionOrder(count: number, id: string): number[] {
  let seed = hash(id) ^ ORDER_SEED;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const k = Math.floor(rand() * (i + 1));
    [order[i], order[k]] = [order[k], order[i]];
  }
  return order;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The forms of a verb that do not start with its base: "stood out" uses "to stand out". "Facing" is here because "face" is short. */
const alternateVerbForms: Record<string, string> = {
  be: 'am|is|are|was|were', bear: 'bore|borne', begin: 'began|begun', bend: 'bent', bind: 'bound', bite: 'bit|bitten', blow: 'blew', break: 'broke|broken', bring: 'brought',
  build: 'built', buy: 'bought', catch: 'caught', choose: 'chose|chosen', come: 'came', deal: 'dealt', dig: 'dug', do: 'did', draw: 'drew', drink: 'drank|drunk', drive: 'drove',
  eat: 'ate', face: 'facing', fall: 'fell', feed: 'fed', feel: 'felt', fight: 'fought', find: 'found', fly: 'flew|flown', forget: 'forgot|forgotten', freeze: 'froze|frozen',
  get: 'got|gotten', give: 'gave', go: 'went', grow: 'grew', hang: 'hung', have: 'had|has', hear: 'heard', hide: 'hid|hidden', hold: 'held', keep: 'kept', know: 'knew', lay: 'laid',
  lead: 'led', leave: 'left', lend: 'lent', lose: 'lost', make: 'made', mean: 'meant', meet: 'met', pay: 'paid', rebuild: 'rebuilt', rewrite: 'rewrote|rewritten', ride: 'rode|ridden',
  ring: 'rang|rung', rise: 'rose|risen', run: 'ran', say: 'said', see: 'saw', seek: 'sought', sell: 'sold', send: 'sent', shake: 'shook', shrink: 'shrank|shrunk', sing: 'sang|sung',
  sink: 'sank|sunk', sit: 'sat', sleep: 'slept', speak: 'spoke|spoken', spend: 'spent', stand: 'stood', steal: 'stole|stolen', stick: 'stuck', strike: 'struck', swim: 'swam|swum',
  take: 'took', teach: 'taught', tear: 'tore|torn', tell: 'told', think: 'thought', throw: 'threw', understand: 'understood', undo: 'undid|undone', wake: 'woke|woken',
  wear: 'wore|worn', win: 'won', write: 'wrote|written',
};
/** After these words, the object of a phrasal verb can stand before them: throw it away, call you back, take it seriously. */
const PARTICLE = /^(?:away|back|out|up|down|off|over|on|in|through|apart|aside|seriously)$/i;
const OBJECT = "(?:[\\w’'-]+\\s+){0,3}";

/** Builds a forgiving regex for a vocab term so inflected forms match (rotate → rotated). */
export function termPattern(term: string): string {
  // React "props" is often used in the singular ("a prop"), while its card id stays v:props.
  if (/^props$/i.test(term)) return 'props?\\b';
  const verb = /^to /i.test(term);
  const words = term.replace(/^to /i, '').replace(/…|\.\.\./g, '').match(/\([^)]*\)|\S+/g) ?? [];
  if (words.at(-1)?.startsWith('(')) words.pop();
  return words.map((word, i) => {
    if (word.startsWith('(')) return OBJECT;
    // "To do your homework" is also "I did my homework".
    if (i > 0 && /^(?:your|one['’]s)$/i.test(word)) return "(?:your|my|his|her|its|our|their|one['’]s)\\s+";
    const inflected = (verb && i === 0) || i === words.length - 1;
    const stem = inflected && word.length > 4 && word.endsWith('e') ? word.slice(0, -1) : word;
    // A final -y can change: priority → priorities, to apply → applied. "Application" is another word.
    const changesY = inflected && /[^aeiou]y$/i.test(word);
    // "On-call" is also "on call".
    // The keyboard of a phone types ’ and not ': a term with an apostrophe is found with both.
    const letters = (text: string) => escapeRe(text).replace(/-/g, '[-\\s]?').replace(/['’]/g, "['’]");
    const regular = changesY
      ? `${letters(word.slice(0, -1))}(?:y[\\w'’-]*|ie[sd]\\b)`
      : letters(stem) + (inflected ? "[\\w'’-]*" : '');
    const alternate = verb && i === 0 ? alternateVerbForms[word.toLowerCase()] : undefined;
    const pattern = alternate ? `(?:${regular}|(?:${alternate})\\b)` : regular;
    if (i === words.length - 1) return pattern;
    return `${pattern}\\s+${verb && i === 0 && PARTICLE.test(words[1]) ? OBJECT : ''}`;
  }).join('');
}

/** The short name at the end of a term: "large language model (LLM)" → LLM. A verb has an object there, not a name. */
const shortName = (term: string) => /^(?!to )[^()]+\(([^()]+)\)$/.exec(term)?.[1];

/** True when a text uses a vocabulary term, in any form that termPattern() knows, or with its short name. */
export function usesTerm(term: string, text: string): boolean {
  if (new RegExp(`\\b${termPattern(term)}`, 'i').test(text)) return true;
  const short = shortName(term);
  return !!short && new RegExp(`(?<![\\w-])${escapeRe(short)}(?:s|['’]s)?(?![\\w-])`, 'i').test(text);
}

/** A text cut into plain parts and the first use of each vocabulary term. The longest terms go first: "partial index" before "index". */
export function highlightTerms<T extends { term: string }>(text: string, vocab: readonly T[]): (string | { hit: string; word: T })[] {
  let parts: (string | { hit: string; word: T })[] = [text];
  for (const word of [...vocab].sort((a, b) => b.term.length - a.term.length)) {
    const pattern = new RegExp(`\\b(${termPattern(word.term)})`, 'i');
    let found = false;
    parts = parts.flatMap((part) => {
      if (found || typeof part !== 'string') return [part];
      const match = pattern.exec(part);
      if (!match) return [part];
      found = true;
      return [part.slice(0, match.index), { hit: match[0], word }, part.slice(match.index + match[0].length)];
    });
  }
  return parts;
}

/**
 * "TypeORM and Prisma are popular" and "Prisma and TypeORM are popular" are both right. Near the end of the sentence
 * this is not a problem, because the last tile has the period.
 */
const TWO_ORDERS = /\b(?:and|or)\b(?!(?:\s+\S+){1,3}$)/i;

/** Picks a sentence to put in order: 6–12 words (12 tiles fit on a phone), with one right order and a target term if possible. */
export function pickWordOrder(paragraphs: string[], terms: string[]): string {
  const sentences = paragraphs.flatMap(splitSentences).filter((s) => {
    const n = wordCount(s);
    return n >= 6 && n <= 12 && !/[:;(]|"/.test(s);
  });
  const res = terms.map((t) => new RegExp(`\\b${termPattern(t)}`, 'i'));
  const withTerm = (list: string[]) => list.find((s) => res.some((r) => r.test(s)));
  const oneOrder = sentences.filter((s) => !TWO_ORDERS.test(s));
  const shortest = paragraphs.flatMap(splitSentences).filter((s) => wordCount(s) >= 6).sort((a, b) => wordCount(a) - wordCount(b))[0];
  return withTerm(oneOrder) ?? oneOrder[0] ?? withTerm(sentences) ?? sentences[0] ?? shortest ?? pickDictation(paragraphs, terms);
}

/** Picks a dictation sentence: 7–18 words, preferably containing a target term. */
export function pickDictation(paragraphs: string[], terms: string[]): string {
  const sentences = paragraphs.flatMap(splitSentences).filter((s) => {
    const n = wordCount(s);
    return n >= 7 && n <= 18 && !/[:;(]|"/.test(s);
  });
  const res = terms.map((t) => new RegExp(`\\b${termPattern(t)}`, 'i'));
  return sentences.find((s) => res.some((r) => r.test(s))) ?? sentences[0] ?? splitSentences(paragraphs[0])[0];
}
