import type { SessionContent } from '../content';

export function readingSteps(s: SessionContent) {
  const questions = s.questions.map((q) => ({ kind: q.kind, id: q.id, q }));
  // The text of a grammar lesson is short: it is on one page, with the words of the grammar in color, and the questions follow.
  if (s.marked) return [{ kind: 'read' as const, id: 'text', paragraphs: s.marked, part: 1 }, ...questions];
  const after = s.readCheck?.after ?? Math.min(2, Math.max(1, s.reading.length - 1));
  const parts = s.reading.map((text, i) => ({ kind: 'read' as const, id: `paragraph-${i}`, paragraphs: [text], part: i + 1 }));
  const recall = {
    kind: 'recall' as const, id: 'check',
    prompt: s.readCheck?.prompt ?? 'What was one idea from the last paragraph?',
    answer: s.readCheck?.answer ?? s.reading[after - 1],
    caption: s.readCheck ? 'Check your answer' : 'Last paragraph',
  };
  const mainIdea = { kind: 'main-idea' as const, id: 'main-idea' };
  return [...parts.slice(0, after), recall, ...parts.slice(after), mainIdea, ...questions];
}

export function readingStepIndex(steps: ReturnType<typeof readingSteps>, id: unknown, legacyIndex: unknown) {
  const savedStep = steps.findIndex((step) => step.id === id);
  if (savedStep >= 0) return savedStep;

  // Older sessions stored an index in the sequence without the final reconstruction. Grammar lessons do not have that step.
  const index = typeof legacyIndex === 'number' && Number.isInteger(legacyIndex) && legacyIndex >= 0 ? legacyIndex : 0;
  const mainIdea = steps.findIndex((step) => step.kind === 'main-idea');
  return Math.min(mainIdea < 0 || index < mainIdea ? index : index + 1, steps.length - 1);
}
