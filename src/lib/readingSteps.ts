import type { SessionContent } from '../content';

export function readingSteps(s: SessionContent) {
  const after = s.readCheck?.after ?? Math.min(2, Math.max(1, s.reading.length - 1));
  const parts = s.reading.map((text, i) => ({ kind: 'read' as const, id: `paragraph-${i}`, text, part: i + 1 }));
  const recall = {
    kind: 'recall' as const, id: 'check',
    prompt: s.readCheck?.prompt ?? 'What was one idea from the last paragraph?',
    answer: s.readCheck?.answer ?? s.reading[after - 1],
    caption: s.readCheck ? 'Check your answer' : 'Last paragraph',
  };
  const questions = s.questions.map((q) => ({ kind: q.kind, id: q.id, q }));
  return [...parts.slice(0, after), recall, ...parts.slice(after), ...questions];
}
