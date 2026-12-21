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

/** Compares a typed answer with accepted answers. "close" = one typo in a longer word. */
export function matchAnswer(input: string, accepted: string[]): Match {
  const a = norm(input);
  if (!a) return 'wrong';
  let best: Match = 'wrong';
  for (const acc of accepted) {
    const b = norm(acc);
    if (a === b) return 'exact';
    if (b.length > 4 && levenshtein(a, b) <= 1) best = 'close';
  }
  return best;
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

export function splitSentences(text: string): string[] {
  return text.trim().match(/.+?(?:[.!?]+["”')\]]*(?=\s|$)|$)/gs)?.map((s) => s.trim()).filter(Boolean) ?? [];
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
    const regular = escapeRe(stem) + (inflected ? "[\\w'-]*" : '');
    const alternate = verb && i === 0 ? alternateVerbForms[word.toLowerCase()] : undefined;
    const pattern = alternate ? `(?:${regular}|${alternate})` : regular;
    return i === words.length - 1 ? pattern : pattern + '\\s+';
  }).join('');
}

/** Picks a sentence to put in order: 6–12 words (12 tiles fit on a phone), preferably with a target term. */
export function pickWordOrder(paragraphs: string[], terms: string[]): string {
  const sentences = paragraphs.flatMap(splitSentences).filter((s) => {
    const n = wordCount(s);
    return n >= 6 && n <= 12 && !/[:;(]|"/.test(s);
  });
  const res = terms.map((t) => new RegExp(`\\b${termPattern(t)}`, 'i'));
  const shortest = paragraphs.flatMap(splitSentences).filter((s) => wordCount(s) >= 6).sort((a, b) => wordCount(a) - wordCount(b))[0];
  return sentences.find((s) => res.some((r) => r.test(s))) ?? sentences[0] ?? shortest ?? pickDictation(paragraphs, terms);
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
