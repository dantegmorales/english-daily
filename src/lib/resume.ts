import { SESSIONS } from '../content';
import { blocksFor } from './plan';
import { readingStepIndex, readingSteps } from './readingSteps';
import type { ActiveSession } from './storage';

export function resumePoint(active: ActiveSession): { label: string; cue: string } {
  const { step, scratch, n } = active;
  const block = blocksFor(n)[step];
  const lesson = SESSIONS[n];
  const index = (key: string) => {
    const value = scratch[`${step}:${key}`];
    return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0;
  };
  // In a block that is still new, the line under its title says what to do there, not to continue.
  const isNew = !Object.keys(scratch).some((key) => key.startsWith(`${step}:`));
  switch (block?.id) {
    case 'read': {
      const steps = readingSteps(lesson);
      const item = steps[readingStepIndex(steps, scratch[`${step}:readingStage`], index('readingPosition'))];
      if (item.kind === 'read' && lesson.marked) return { label: 'Reading · the text', cue: isNew ? block.help : 'Read the text at your own speed.' };
      if (item.kind === 'read') return { label: `Reading · paragraph ${item.part} of ${lesson.reading.length}`, cue: 'Read this paragraph at your own speed.' };
      if (item.kind === 'recall') return { label: 'Reading · recall', cue: 'Remember one idea from the text. Compare it with the example.' };
      if (item.kind === 'main-idea') return { label: 'Reading · main idea', cue: 'Write the main idea again. Compare it with the reading.' };
      const question = lesson.questions.findIndex(({ id }) => id === item.id) + 1;
      return { label: `Reading · question ${question} of ${lesson.questions.length}`, cue: 'Answer, or check your saved answer.' };
    }
    case 'words': return { label: `Vocabulary · word ${Math.min(index('wordPosition') + 1, lesson.vocab.length)} of ${lesson.vocab.length}`, cue: 'Remember what each word from the reading means. Then check.' };
    case 'placement': {
      const questions = lesson.questions.filter((q) => q.kind === 'mc');
      const answers = scratch[`${step}:answers`] as Record<string, unknown> | undefined;
      // After the last question the screen shows the results.
      if (index('idx') >= questions.length && questions.every(({ id }) => answers?.[id] !== undefined)) {
        return { label: `${block.title} · results`, cue: 'Check your result and continue.' };
      }
      return { label: `${block.title} · exercise ${Math.min(index('idx') + 1, questions.length)}`, cue: isNew ? block.help : 'Continue the exercise you left open.' };
    }
    case 'focus':
    case 'mixed': return { label: `${block.title} · exercise ${index('idx') + 1}`, cue: isNew ? block.help : 'Continue the exercise you left open.' };
    case 'write': return { label: 'Writing', cue: isNew ? block.help : 'Keep writing, or check your draft.' };
    case 'prep': return { label: 'Prepare the call', cue: 'Plan what you will say in Part 2. No microphone needed.' };
    case 'feedback': return { label: 'Call feedback', cue: 'Paste the feedback from ChatGPT. It becomes review cards for your next Desk part.' };
    default: return { label: block?.title ?? 'Session summary', cue: block?.help ?? 'Check your progress and save the session.' };
  }
}
