import { TOPICS, isShortText, isTopicLesson, topicLessons, topicTexts } from '../content';
import type { SessionContent, TopicId } from '../content';
import { isSessionDone } from './plan';
import type { AppState } from './storage';

const open = (state: AppState, list: SessionContent[]) => list.find((s) => !isSessionDone(state.records[s.n]));

/** What to do next in a topic after session n: another one of the same kind, or else of the other kind. */
export function nextInTopic(state: AppState, topic: TopicId, n: number): SessionContent | undefined {
  const others = (list: SessionContent[]) => list.filter((s) => s.n !== n);
  const [texts, lessons] = [others(topicTexts(topic)), others(topicLessons(topic))];
  return isShortText(n) ? open(state, texts) ?? open(state, lessons) : open(state, lessons) ?? open(state, texts);
}

/** How many library sessions of a topic are done. */
export const doneInTopic = (state: AppState, topic: TopicId) =>
  [...topicLessons(topic), ...topicTexts(topic)].filter((s) => isSessionDone(state.records[s.n])).length;

/**
 * Short texts for a day when the session of the plan is done: the next one of some topics. Each finished text moves
 * the list on by one topic, so the learner sees all of them.
 */
export function moreForToday(state: AppState, count = 3): SessionContent[] {
  const done = Object.values(state.records).filter((r) => isShortText(r.n) && isSessionDone(r)).length;
  const first = done % TOPICS.length;
  return [...TOPICS.slice(first), ...TOPICS.slice(0, first)].flatMap(({ id }) => open(state, topicTexts(id)) ?? []).slice(0, count);
}

/** Finished lessons and texts out of the plan, for the statistics. */
export const libraryCounts = (state: AppState) => {
  const done = Object.values(state.records).filter((r) => isSessionDone(r));
  return { lessons: done.filter((r) => isTopicLesson(r.n)).length, texts: done.filter((r) => isShortText(r.n)).length };
};
