import { parseFixes } from './srs';
import { getState, setState, type CoachFeedbackKind } from './storage';

const coachScoreKey = { speaking: 'speakScore', writing: 'writeScore' } as const;

const scoreHeader = /^(?:(?:overall|speaking|writing)\s+)?(?:score|puntuaci[oó]n|calificaci[oó]n)\b(?:\s+(?:overall|general|final))?(?:\s*\((?:speaking|writing|overall|[01]\s*[–-]\s*5)\))?\s*[:–—-]?\s*/i;
const scoreValue = /^(\d+(?:[.,]\d+)?)\s*(?:\/\s*5(?![\d.])|out of 5\b|de 5\b|$)/i;
const fixesHeader = /^(?:fixes|corrections|correcciones|mejoras)\b\s*:?\s*/i;
const nextHeader = /^(?:phrases|phrase of the day|tip|priorities|level|better answer|corrected (?:version|text)|frases|consejo|nivel|part(?:e)? [ab]\d*)\b/i;
const arrow = /→|->|⇒/;

export function parseCoachFeedback(text: string, n: number, kind: CoachFeedbackKind) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:>\s*|#{1,6}\s+|[-*•]\s+|\d+[.)]\s+)*/, '').replace(/\*\*|__|`/g, '').trim())
    .filter(Boolean);
  const writingSection = kind === 'writing' ? lines.findIndex((line) => /^part(?:e)?\s+b\b/i.test(line)) : -1;
  const scores = writingSection >= 0 ? lines.slice(writingSection) : lines;
  const score = scores.flatMap((line, i) => {
    const heading = scoreHeader.exec(line);
    if (!heading) return [];
    const tail = line.slice(heading[0].length);
    const match = scoreValue.exec(tail || scores[i + 1] || '');
    return match ? [Number(match[1].replace(',', '.'))] : [];
  }).find((value) => value >= 1 && value <= 5);

  const fixes: string[] = [];
  let inFixes = false;
  let wrong = '';
  const correctionsOnly = lines.every((line) => arrow.test(line) || fixesHeader.test(line));
  for (const line of lines) {
    const header = fixesHeader.exec(line);
    if (header) inFixes = true;
    else if (nextHeader.test(line) || scoreHeader.test(line)) {
      inFixes = false;
      wrong = '';
    }
    const pair = header ? line.slice(header[0].length) : line;
    if (arrow.test(pair) && ((pair.includes('❌') && /✅|✔|✓/.test(pair)) || inFixes || correctionsOnly)) {
      fixes.push(pair.replace('⇒', '→'));
      wrong = '';
    } else if (/^❌/.test(pair)) {
      wrong = pair;
    } else if (wrong && /^(?:✅|✔|✓)/.test(pair)) {
      fixes.push(`${wrong} → ${pair}`);
      wrong = '';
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

  const review = { ...state.cards };
  for (const card of cards) review[card.id] ??= card;
  const updated = {
    ...record,
    ...(score === undefined ? {} : { [coachScoreKey[kind]]: score }),
    coachFeedback: { ...record.coachFeedback, [kind]: { text: text.trim(), cardCount: cards.length } },
  };
  setState((s) => step === undefined
    ? { ...s, cards: review, records: { ...s.records, [n]: updated } }
    : { ...s, cards: review, active: { ...active!, rec: updated } });
  return true;
}
