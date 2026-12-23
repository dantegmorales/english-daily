import { PLAN, SESSIONS, topicLessons, topicOf, weekOf } from '../content';
import type { SessionContent } from '../content';
import { currentSession, isSessionDone, sessionDoneToday } from './plan';
import { sessionDraft } from './session';
import { today, type AppState } from './storage';
import { weakPoints, type WeakPoint } from './weakPoints';

export interface Recommendation {
  lesson: SessionContent;
  reason: string; // one simple sentence: always a fact, never an invented mistake
  open: boolean; // the lesson is open as a draft: continue it
}

/** The lessons about grammar and tenses that go with the grammar of each week (WEEKS), the closest one first. */
const WEEK_LESSONS: Record<number, number[]> = {
  1: [305, 154, 156],
  2: [311],
  3: [314, 306, 151, 157],
  4: [319],
  5: [317],
  6: [308, 304],
  7: [322],
  8: [307, 159],
  9: [303, 304],
  10: [321],
  11: [318],
  12: [313, 315, 336, 152, 153],
  13: [320],
};

/** The name of a point inside a sentence: "Present perfect" is "the present perfect". A name with a question goes in quotes. */
function inSentence(name: string): string {
  if (name.includes('?')) return `“${name}”`;
  const text = name.split(': ')[0].replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());
  return /^(present|past|passive|future (continuous|perfect)|zero|first|second|third)\b/.test(text) ? `the ${text}` : text;
}

const mistakesReason = ({ mistakes, name }: WeakPoint) =>
  `You missed ${mistakes} ${mistakes === 1 ? 'answer' : 'answers'} about ${inSentence(name)}.`;

/**
 * One lesson of the library for today, with the reason, or nothing. It depends only on the saved data and the day.
 * The mistakes of the learner come first. With none, it is the next lesson for the week of the plan, or the next one by level.
 */
export function recommendedLesson(state: AppState, points: WeakPoint[] = weakPoints(state), day = today()): Recommendation | undefined {
  const session = currentSession(state);
  // In the first session (the diagnostic) the app does not know the learner yet.
  if (session === PLAN[0] || state.recommendationHidden === day) return undefined;

  const doneThatDay = (n: number) => {
    const record = state.records[n];
    const end = record?.finishedAt ?? record?.part2FinishedAt;
    return !!end && today(new Date(end)) === day;
  };
  const recommend = (lesson: SessionContent, reason: string): Recommendation =>
    ({ lesson, reason, open: sessionDraft(state, true)?.n === lesson.n });

  const point = points.find((p) => p.mistakes > 0 && !p.lessonDone && SESSIONS[p.lesson] && !doneThatDay(p.lesson));
  if (point) return recommend(SESSIONS[point.lesson], mistakesReason(point));

  // After the session of the day, "More for today" already offers more work. Only a mistake is a reason for a second panel.
  if (sessionDoneToday(state)) return undefined;

  const isOpen = (s: SessionContent) => !isSessionDone(state.records[s.n]);
  const week = weekOf(session);
  const ofWeek = WEEK_LESSONS[week]?.map((n) => SESSIONS[n]).find(isOpen);
  if (ofWeek) return recommend(ofWeek, `It goes with the grammar of week ${week} in your plan.`);
  const next = [...topicLessons('grammar'), ...topicLessons('tenses')].find(isOpen);
  return next && recommend(next, `Next in ${topicOf(next.topic!).name}.`);
}
