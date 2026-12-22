// Text helpers: answer normalization, fuzzy matching, diffs, highlighting.

const CONTRACTIONS: [RegExp, string][] = [
  [/\bwon't\b/g, 'will not'],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bshan't\b/g, 'shall not'],
  [/n't\b/g, ' not'],
  [/'m\b/g, ' am'],
  [/'re\b/g, ' are'],
  [/'s\b/g, ' is'],
  [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'],
  [/'d\b/g, ' would'],
];

export function norm(s: string): string {
  let t = s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"');
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  return t.replace(/\s+/g, ' ').replace(/^[\s.,!?;:"]+|[\s.,!?;:"]+$/g, '').trim();
}

/**
 * What a typed answer can mean. norm() reads "'s" as "is" and "'d" as "would", but they are also the short forms
 * of "has" and "had": 's finished = has finished, 'd left = had left.
 */
function readings(input: string): string[] {
  const other = norm(input.replace(/['’‘`´]s\b/gi, ' has').replace(/['’‘`´]d\b/gi, ' had'));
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
function otherWord(typed: string, answer: string, { hint = '', isWord }: MatchOptions): 'form' | 'word' | undefined {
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

/** One edit away from an accepted answer that is long enough to allow a typo. */
const isNear = (typed: string, answer: string) => answer.length > 4 && levenshtein(typed, answer) <= 1;

/**
 * Compares a typed answer with accepted answers. "close" = one typo in a longer word.
 * With opts, a near miss that is another form of the word (a final -s or -d more or less),
 * or that is made only of real words (words of the hint, or words that isWord knows),
 * is not a typo: it does not count as "close".
 */
export function matchAnswer(input: string, accepted: string[], opts?: MatchOptions): Match {
  if (!norm(input)) return 'wrong';
  const typed = readings(input);
  let best: Match = 'wrong';
  for (const acc of accepted) {
    const b = norm(acc);
    if (typed.includes(b)) return 'exact';
    if (typed.some((a) => isNear(a, b) && !(opts && otherWord(a, b, opts)))) best = 'close';
  }
  return best;
}

/** True when a wrong answer is another form of an accepted answer: explain for explains, write for wrote. */
export function isFormSlip(input: string, accepted: string[], opts: MatchOptions): boolean {
  if (matchAnswer(input, accepted, opts) !== 'wrong') return false;
  return readings(input).some((a) => accepted.map(norm).some((b) => isNear(a, b) && otherWord(a, b, opts) === 'form'));
}

/** The accepted answer that a "close" answer almost spells, to show the right one of several. */
export function closeAnswer(input: string, accepted: string[], opts?: MatchOptions): string | undefined {
  return accepted.find((acc) => readings(input).some((a) => isNear(a, norm(acc)) && !(opts && otherWord(a, norm(acc), opts))));
}

/**
 * The ways to type a term of the deck. "to keep (someone) posted" is also "keep someone posted" and "keep posted",
 * and "large language model (LLM)" is also "LLM".
 */
export function termAnswers(term: string): string[] {
  const short = /^(?!to )[^()]+\(([^()]+)\)$/.exec(term)?.[1];
  const forms = [term, term.replace(/[()]/g, ''), term.replace(/\s*\([^()]*\)/g, ''), ...(short ? [short] : [])];
  return [...new Set(forms.flatMap((form) => [form, form.replace(/^to /, '')]))];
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

/** Word-level alignment for dictation (LCS). */
export function diffWords(target: string, typed: string) {
  const clean = (s: string) => norm(s).replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
  const t = target.split(/\s+/).filter(Boolean);
  const tn = t.map((w) => clean(w).join(''));
  const yn = clean(typed);
  const dp: number[][] = Array.from({ length: tn.length + 1 }, () => Array(yn.length + 1).fill(0));
  for (let i = tn.length - 1; i >= 0; i--)
    for (let j = yn.length - 1; j >= 0; j--)
      dp[i][j] = tn[i] === yn[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ok = new Array(t.length).fill(false);
  let i = 0;
  let j = 0;
  while (i < tn.length && j < yn.length) {
    if (tn[i] === yn[j]) {
      ok[i] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const hits = ok.filter(Boolean).length;
  return { words: t.map((w, k) => ({ w, ok: ok[k] })), accuracy: t.length ? hits / t.length : 0 };
}

/** A sentence can go on after these: "after 4 p.m. if you can", "“Is it ready?” is a good question". */
const CAN_GO_ON = /(?:\b(?:[ap]\.m|e\.g|i\.e|etc|vs)\.|[.!?]+["”')\]]+)$/;

export function splitSentences(text: string): string[] {
  const parts = text.trim().match(/.+?(?:[.!?]+["”')\]]*(?=\s|$)|$)/gs)?.map((s) => s.trim()).filter(Boolean) ?? [];
  const sentences: string[] = [];
  for (const part of parts) {
    const last = sentences.at(-1);
    if (last && /^[a-z]/.test(part) && CAN_GO_ON.test(last)) sentences[sentences.length - 1] = `${last} ${part}`;
    else sentences.push(part);
  }
  return sentences;
}

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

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

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const alternateVerbForms: Record<string, string> = { catch: 'caught', face: 'facing', lead: 'led', run: 'ran' };

/** Builds a forgiving regex for a vocab term so inflected forms match (rotate → rotated). */
export function termPattern(term: string): string {
  const verb = /^to /i.test(term);
  const words = term.replace(/^to /i, '').replace(/…|\.\.\./g, '').match(/\([^)]*\)|\S+/g) ?? [];
  if (words.at(-1)?.startsWith('(')) words.pop();
  return words.map((word, i) => {
    if (word.startsWith('(')) return "(?:[\\w’'-]+\\s+){0,3}";
    const inflected = (verb && i === 0) || i === words.length - 1;
    const stem = inflected && word.length > 4 && word.endsWith('e') ? word.slice(0, -1) : word;
    // A final -y can change: priority → priorities, to apply → applied. "Application" is another word.
    const changesY = inflected && /[^aeiou]y$/i.test(word);
    const regular = changesY
      ? `${escapeRe(word.slice(0, -1))}(?:y[\\w'-]*|ie[sd]\\b)`
      : escapeRe(stem) + (inflected ? "[\\w'-]*" : '');
    const alternate = verb && i === 0 ? alternateVerbForms[word.toLowerCase()] : undefined;
    const pattern = alternate ? `(?:${regular}|${alternate})` : regular;
    return i === words.length - 1 ? pattern : pattern + '\\s+';
  }).join('');
}

/** True when a text uses a vocabulary term, in any form that termPattern() knows. */
export const usesTerm = (term: string, text: string) => new RegExp(`\\b${termPattern(term)}`, 'i').test(text);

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
