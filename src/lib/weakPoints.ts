import { SESSIONS, WEEKS, grammarOf } from '../content';
import { isSessionDone } from './plan';
import type { AppState, SessionRecord } from './storage';

/** A point of grammar where the learner makes mistakes, and the lesson that explains it. */
export interface WeakPoint {
  id: string; // stable: "S314" or "w3"
  name: string; // in English, as the lesson says it
  mistakes: number; // how many answers were wrong in this point
  answers: number; // how many answers the app knows in this point (0 when it does not know)
  last?: string; // ISO time of the last mistake, when the app knows it
  lesson: number; // the library lesson that explains it (SESSIONS)
  lessonDone: boolean; // the learner finished that lesson after the last mistake
}

/** The library lesson that explains the grammar of each week best. The week and the lesson are one point. */
export const WEEK_LESSON: Record<number, number> = {
  1: 305, 2: 311, 3: 314, 4: 319, 5: 317, 6: 308, 7: 322, 8: 159, 9: 303, 10: 321, 11: 318, 12: 313, 13: 320,
};

/** Two library lessons about the same grammar are one point too. */
const SAME_LESSON: Record<number, number> = {
  151: 306, 152: 313, 153: 315, 156: 305, 157: 314, 158: 314, 160: 316, 307: 159,
};

/**
 * Some exercises of a week are not about its grammar: "He get" in the week of the modal verbs. Each line has the
 * lesson that explains them. 0: words, prepositions and basic linkers, which no lesson of grammar explains.
 */
const list = (ids: string) => ids.split(' ');
export const OTHER_GRAMMAR: Record<number, string[]> = {
  0: list('3-e3 4-e3 4-g3 9-e3 11-e4 19-e3 30-e3 30-g3 31-e4 31-g1 31-g2 31-g3 31-g4 32-e3 32-g4 33-e3 34-g2 34-g4 39-g3 50-e4 53-e3 54-g3 '
    + '59-g3 60-g3 60-g4 61-g3 62-g1 67-e4 71-g4 72-g3 73-e3 73-g3 75-e4 75-g3 78-e2 78-e3 78-e4 78-g2 78-g3 78-g4 79-e4 79-g4 80-e1 80-e2 '
    + '80-e3 80-g1 80-g2 80-g3 80-g4 81-e2 81-e3 81-e4 81-g3 81-g4 82-e4 82-g2 82-g3 82-g4 83-e3 83-g3 83-g4 86-e4 86-g4 87-g4 88-e2 88-g1 '
    + '88-g2 88-g4 89-e4 89-g1 136-e2 136-e4 136-g3 136-g4 143-e4 146-e3 146-e4 146-g3 146-g4'),
  301: list('2-e4 6-e4'),
  302: list('12-e4'),
  304: list('37-e3 38-e4 57-e1 57-e2 57-e4 57-g2 57-g4 58-e1 58-e3 58-e4 58-g3 58-g4 59-e1 59-e2 59-g4 60-e1 60-e3 60-e4 61-e1 61-e4 62-e1 '
    + '62-e2 62-g2 74-e3 86-e3 106-g2 126-g4 173-g4'),
  305: list('8-e4 9-e2 10-e2 10-g2 10-g4 11-e1 11-e3 11-g4 12-e2 12-g3 15-e4 22-e4 26-e4 29-e2 30-e4 31-e3 33-e4 34-e4 45-e3 45-g4 47-e4 50-g4 '
    + '52-e4 52-g2 54-e2 88-e4 134-e3'),
  306: list('15-e3 16-e3 16-e4 17-e3 17-e4 19-e2 79-g1 82-e1 181-e4 181-g4'),
  308: list('47-e3 47-g4 52-e3 54-e3 54-g4'),
  311: list('24-e4 89-e2'),
  314: list('89-e1 89-e3 89-g2'),
  315: list('79-e2 79-g3 81-g1 82-e3 83-e2 83-g2 136-e1 136-g2 146-e1 146-g1'),
  319: list('79-e3'),
  321: list('18-e3 33-g3 40-e4 51-e2 51-e4 51-g3 75-e3 76-e3 80-e4 82-e2 86-g3 88-e1 88-g3 115-e4 183-e3'),
  322: list('89-g3 89-g4'),
  362: list('73-e2 73-e4 73-g1 73-g4 76-g3 115-g3 183-e4'),
};
const lessonOfExercise = new Map<string, number>(Object.entries(OTHER_GRAMMAR).flatMap(([lesson, ids]) => ids.map((id) => [`s${id}`, Number(lesson)] as const)));

/** The situations of the weekly review that ask for a form of grammar. The others ask what to say. */
export const SITUATIONS: Record<string, number> = {
  'mixed-routine': 305, 'mixed-in-progress': 305, 'mixed-recommend-tests': 311, 'mixed-require-vpn': 311,
  'mixed-fix-yesterday': 314, 'mixed-fix-status': 314, 'mixed-delay-resolved': 314,
  'mixed-usual-failure': 317, 'mixed-possible-failure': 317, 'mixed-offer-to-help': 159, 'mixed-scheduled-demo': 159,
  'mixed-ask-about-plan': 318, 'mixed-ask-about-change': 362,
};

/**
 * The lesson for the grammar of an exercise, or 0 when it is not about grammar. Only "find the mistake" (s8-e1) and
 * "fill the gap" (s8-g1) practice the grammar of their session. The questions (s8-q1) are about the text.
 */
export function lessonFor(id: string): number {
  if (Object.hasOwn(SITUATIONS, id)) return SITUATIONS[id];
  const session = SESSIONS[Number(/^s(\d+)-[eg]\d+$/.exec(id)?.[1])];
  if (!session || ![...session.errors, ...session.gaps].some((item) => item.id === id)) return 0;
  const moved = lessonOfExercise.get(id);
  if (moved !== undefined) return moved;
  if (session.grammar) return SAME_LESSON[session.n] ?? session.n;
  if (session.grammarLesson) return SAME_LESSON[session.grammarLesson] ?? session.grammarLesson;
  return WEEK_LESSON[WEEKS.indexOf(grammarOf(session) as (typeof WEEKS)[number]) + 1] ?? 0;
}

/**
 * The exercises that a record knows. Language focus goes in order, so its scores say which ones have an answer.
 * The weekly review saves only the ones that were wrong: its right answers are not known.
 */
function answered(record: SessionRecord): Map<string, boolean> {
  const session = SESSIONS[record.n];
  const seen = [
    ...(session?.errors ?? []).slice(0, record.score?.errors?.[1] ?? 0),
    ...(session?.gaps ?? []).slice(0, record.score?.gaps?.[1] ?? 0),
  ];
  return new Map([...seen.map(({ id }) => [id, true] as const), ...(record.wrong ?? []).map((id) => [id, false] as const)]);
}

const time = (iso: string | undefined) => (iso ? Date.parse(iso) || 0 : 0);
const DAY = 24 * 60 * 60 * 1000;

/** The lesson is finished, and at least 80% of its exercises were right. */
function doneWell(record: SessionRecord): boolean {
  const results = [...answered(record)].filter(([id]) => lessonFor(id)).map(([, right]) => right);
  return results.length > 0 && results.filter(Boolean).length / results.length >= 0.8;
}

/** The points with mistakes, the one that needs the most work first. */
export function weakPoints(state: AppState): WeakPoint[] {
  const points = new Map<number, WeakPoint>();
  const add = (lesson: number, right: boolean, when: string | undefined) => {
    const grammar = SESSIONS[lesson]?.grammar;
    if (!grammar) return;
    const point = points.get(lesson)
      ?? { id: `S${lesson}`, name: grammar.grammar, mistakes: 0, answers: 0, lesson, lessonDone: false };
    point.answers += 1;
    if (!right) {
      point.mistakes += 1;
      if (time(when) > time(point.last)) point.last = when;
    }
    points.set(lesson, point);
  };

  for (const record of Object.values(state.records ?? {})) {
    const when = record.part1FinishedAt ?? record.finishedAt ?? record.startedAt;
    for (const [id, right] of answered(record)) add(lessonFor(id), right, when);
  }
  // The question about the grammar of a week, some days after a mistake: "grammar:3", or "grammar:duration" (since or for).
  for (const [id, attempt] of Object.entries(state.goalAttempts ?? {})) {
    const [, key] = /^grammar:(\d+|duration)$/.exec(id) ?? [];
    if (!key) continue;
    // The question of week 12 is about the past perfect.
    const lesson = key === 'duration' ? 314 : key === '12' ? 315 : WEEK_LESSON[Number(key)];
    // The attempt saves only the day, so use its start: a lesson done that day counts as after it.
    const start = Date.parse(`${attempt.day}T00:00:00`);
    add(lesson, attempt.correct, start ? new Date(start).toISOString() : undefined);
  }

  // The rule: mistakes × their share of the answers, and half of that for each 30 days since the last mistake. Four
  // more answers in the share keep 1 mistake in 1 answer below 2 in 8. A point goes after all the others when its
  // lesson went well (80% right) and there are no mistakes after it.
  const now = Date.now();
  const ranked = [...points.values()].filter((point) => point.mistakes > 0).map((point) => {
    const lesson = state.records[point.lesson];
    const lessonDone = isSessionDone(lesson) && time(lesson.finishedAt ?? lesson.part2FinishedAt) >= time(point.last);
    const days = Math.max(0, now - time(point.last)) / DAY;
    return {
      point: { ...point, lessonDone },
      learned: lessonDone && doneWell(lesson),
      work: point.mistakes * (point.mistakes / (point.answers + 4)) * 0.5 ** (days / 30),
    };
  });
  return ranked
    .sort((a, b) => Number(a.learned) - Number(b.learned) || b.work - a.work || b.point.mistakes - a.point.mistakes || a.point.lesson - b.point.lesson)
    .map(({ point }) => point);
}
