import { keepsResult } from './plan';
import { hasCard, parseFixes } from './srs';
import { getState, setState, type CoachFeedbackKind } from './storage';

const coachScoreKey = { speaking: 'speakScore', writing: 'writeScore' } as const;

const scoreHeader = /^(?:(?:your\s+)?(?:overall|speaking|writing|final)\s+|your\s+)?(?:score|puntuaci[oó]n|calificaci[oó]n)\b(?:\s+(?:overall|general|final))?(?:\s*\((?:speaking|writing|overall|[01]\s*[–-]\s*5)\))?\s*[:–—-]?\s*/i;
const scoreValue = /^(\d+(?:[.,]\d+)?)\s*(?:\/\s*5(?!\d|[.,]\d)|\(?(?:out of|de) 5\b|\((?![^)]*(?:\/|\b10\b|\bout of\b))[^)]*\)|$)/i;
const fixesHeader = /^(?:fixes|corrections|correcciones|mejoras)\b\s*:?\s*/i;
const nextHeader = /^(?:phrases|phrase of the day|tip|priorities|level|better answer|corrected (?:version|text)|frases|consejo|nivel|part(?:e)? [ab]\d*)\b/i;
const arrow = /→|->/;
const marks = /❌|✅|✔|✓/u;
const markedPair = /^❌(?!\s*=).*[^\s(:]\s*(?:✅|✔|✓)/u;

/** The text of a line without the emoji and the "Part B" label that can come before SCORE. */
const scoreText = (line: string) =>
  line.replace(/^(?:[\p{Extended_Pictographic}\uFE0F\u200D\s]|parte?\s+b\b(?:\s*\([^)]*\))?\s*[:–—-]?)+/iu, '');

/** A score line ends FIXES, but a correction can start with the same words: "Your score are good → Your score is good". */
function isScoreLine(line: string): boolean {
  const clean = scoreText(line);
  const heading = scoreHeader.exec(clean);
  return !!heading && !marks.test(line) && (!arrow.test(line) || /^\d/.test(clean.slice(heading[0].length)));
}

/** The first row of a table with more rows under its line of dashes: "| ❌ You said | ✅ Better |" is not a correction. */
const isTableHead = (line: string, i: number, lines: string[]) =>
  line.startsWith('|') && /^\|[\s|:-]*-[\s|:-]*$/.test(lines[i + 1] ?? '') && !!lines[i + 2]?.startsWith('|');

/** Writes a correction with the arrow of the asked format. Without any arrow, ❌ and ✅ are a pair only inside FIXES. */
function withArrow(line: string, inFixes: boolean): string {
  if (line.startsWith('|')) {
    const cells = line.split('|').map((cell) => cell.trim());
    const wrong = cells.find((cell) => cell.startsWith('❌'));
    const right = cells.find((cell) => /^(?:✅|✔|✓)/u.test(cell));
    if (wrong && right) return inFixes ? `${wrong} → ${right}` : line;
    if (wrong && marks.test(wrong.slice(1))) return withArrow(wrong, inFixes);
  }
  let pair = line.replace(/(?:⇒|=>|➡️?|⟶)(?=\s*(?:✅|✔|✓))/u, '→');
  if (!arrow.test(pair)) pair = pair.replace(/⇒|=>|➡️?|⟶/u, '→');
  // The arrow can end the line of ❌, with ✅ on the next line.
  if (arrow.test(pair)) return pair.replace(/^(❌.*?)\s*(?:→|->)$/u, '$1');
  return inFixes && markedPair.test(pair) ? pair.replace(/\s*[–—|-]?\s*(?=✅|✔|✓)/u, ' → ') : pair;
}

export function parseCoachFeedback(text: string, n: number, kind: CoachFeedbackKind) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:>\s*|#{1,6}\s+|[-*•]\s+|\d+[.)]\s+)*/, '').replace(/\*\*|__|`/g, '').trim())
    .filter(Boolean);
  const findScore = (list: string[]) => list.flatMap((line, i) => {
    const clean = scoreText(line);
    const heading = scoreHeader.exec(clean);
    if (!heading) return [];
    const tail = clean.slice(heading[0].length);
    const match = scoreValue.exec(tail || list[i + 1] || '');
    return match ? [Number(match[1].replace(',', '.'))] : [];
  }).find((value) => value >= 1 && value <= 5);

  const writingSection = kind === 'writing' ? lines.findIndex((line) => /^part(?:e)?\s+b\b/i.test(line)) : -1;
  const partASection = kind === 'writing' ? lines.findIndex((line) => /^part(?:e)?\s+a\b/i.test(line)) : -1;
  const score = writingSection >= 0
    ? findScore(lines.slice(writingSection)) ?? (partASection >= 0 ? findScore(lines.slice(0, partASection)) : undefined)
    : findScore(lines);

  const fixes: string[] = [];
  let inFixes = lines.every((line) => markedPair.test(line));
  let wrong = '';
  const correctionsOnly = lines.every((line) => /→|->|⇒/.test(line) || fixesHeader.test(line));
  for (const line of lines.filter((l, i) => !isTableHead(l, i, lines))) {
    const header = fixesHeader.exec(line);
    if (header) inFixes = true;
    else if (nextHeader.test(line) || isScoreLine(line)) {
      inFixes = false;
      wrong = '';
    }
    const pair = withArrow(header ? line.slice(header[0].length) : line, inFixes);
    if (wrong && /^(?:→|->)?\s*(?:✅|✔|✓)/u.test(pair)) {
      fixes.push(`${wrong} → ${pair.replace(/^(?:→|->)/, '')}`);
      wrong = '';
    } else if (arrow.test(pair) && ((pair.includes('❌') && /✅|✔|✓/.test(pair)) || inFixes || correctionsOnly)) {
      fixes.push(pair);
      wrong = '';
    } else if (/^❌/.test(pair)) {
      wrong = pair;
    }
  }
  const cards = parseFixes(fixes.join('\n'), n);
  return { score, cards: [...new Map(cards.map((card) => [card.id, card])).values()] };
}

export interface FeedbackTarget {
  n: number;
  kind: CoachFeedbackKind;
  step?: number;
}

export function importCoachFeedback(text: string, { n, kind, step }: FeedbackTarget): boolean {
  const { score, cards } = parseCoachFeedback(text, n, kind);
  if (score === undefined && !cards.length) return false;

  const state = getState();
  const active = state.active;
  const record = step === undefined ? state.records[n] : active?.n === n && active.step === step ? active.rec : undefined;
  if (!record) return false;

  // Repeats do not add cards to the deck.
  const repeat = step !== undefined && !!active && !keepsResult(state, active);
  const review = repeat ? state.cards : { ...state.cards };
  if (!repeat) for (const card of cards) if (!hasCard(review, card)) review[card.id] = card;
  const patch = (base: typeof record) => ({
    ...(score === undefined ? {} : { [coachScoreKey[kind]]: score }),
    coachFeedback: { ...base.coachFeedback, [kind]: { text: text.trim(), cardCount: cards.length } },
  });
  const updated = { ...record, ...patch(record) };
  setState((s) => {
    if (step !== undefined) return { ...s, cards: review, active: { ...active!, rec: updated } };
    // Plan can import while Part 2 is paused; update the draft too so it does not overwrite this.
    const sync = <T extends NonNullable<typeof s.active>>(draft: T | undefined): T | undefined =>
      draft && draft.n === n && !draft.practice
        ? { ...draft, rec: { ...draft.rec, ...patch(draft.rec) } }
        : draft;
    return { ...s, cards: review, records: { ...s.records, [n]: updated }, active: sync(s.active), pausedSession: sync(s.pausedSession) };
  });
  return true;
}
