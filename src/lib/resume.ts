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
  switch (block?.id) {
    case 'read': {
      const steps = readingSteps(lesson);
      const item = steps[readingStepIndex(steps, scratch[`${step}:readingStage`], index('readingPosition'))];
      if (item.kind === 'read') return { label: `Lectura · párrafo ${item.part} de ${lesson.reading.length}`, cue: 'Lee o escucha este párrafo.' };
      if (item.kind === 'recall') return { label: 'Lectura · recuperación', cue: 'Recuerda una idea del texto y compárala con el ejemplo.' };
      if (item.kind === 'main-idea') return { label: 'Lectura · idea principal', cue: 'Reconstruye la idea principal y compárala con la lectura.' };
      const question = lesson.questions.findIndex(({ id }) => id === item.id) + 1;
      return { label: `Lectura · pregunta ${question} de ${lesson.questions.length}`, cue: 'Responde o revisa tu respuesta guardada.' };
    }
    case 'words': return { label: `Vocabulario · palabra ${Math.min(index('wordPosition') + 1, lesson.vocab.length)} de ${lesson.vocab.length}`, cue: 'Recuerda qué significa cada palabra de la lectura y compara.' };
    case 'placement':
    case 'focus':
    case 'mixed': return { label: `${block.title} · ejercicio ${index('idx') + 1}`, cue: 'Retoma el ejercicio que dejaste abierto.' };
    case 'write': return { label: 'Escritura', cue: 'Sigue escribiendo o revisa tu borrador.' };
    default: return { label: block?.title ?? 'Resumen de la sesión', cue: block?.es ?? 'Revisa tu progreso y guarda la sesión.' };
  }
}
