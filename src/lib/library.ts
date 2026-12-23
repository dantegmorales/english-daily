import { SESSIONS, TOPICS, isShortText, topicLessons, topicTexts } from '../content';
import type { SessionContent, TopicId } from '../content';
import { isLibraryLesson, isSessionDone } from './plan';
import { sessionDraft } from './session';
import type { AppState } from './storage';

const open = (state: AppState, list: SessionContent[]) => list.find((s) => !isSessionDone(state.records[s.n]));

/** What to do next in a topic after session n: another one of the same kind, or else of the other kind. */
export function nextInTopic(state: AppState, topic: TopicId, n: number): SessionContent | undefined {
  const others = (list: SessionContent[]) => list.filter((s) => s.n !== n);
  const [texts, lessons] = [others(topicTexts(topic)), others(topicLessons(topic))];
  return isShortText(n) ? open(state, texts) ?? open(state, lessons) : open(state, lessons) ?? open(state, texts);
}

/** The lesson of the library that is open and not finished before, if there is one. */
export function openLesson(state: AppState): SessionContent | undefined {
  const n = sessionDraft(state, true)?.n;
  return n !== undefined && isLibraryLesson(n) && !isSessionDone(state.records[n]) ? SESSIONS[n] : undefined;
}

/** The lesson to do now in a topic: the open one, or the first one that is not done. */
export function nextLesson(state: AppState, topic: TopicId): SessionContent | undefined {
  const current = openLesson(state);
  return current?.topic === topic ? current : open(state, topicLessons(topic));
}

/** The topic of the open lesson, or of the last lesson that the learner finished. */
export function lastTopic(state: AppState): TopicId | undefined {
  const last = Object.values(state.records)
    .filter((r) => isLibraryLesson(r.n) && r.finishedAt)
    .sort((a, b) => Date.parse(a.finishedAt!) - Date.parse(b.finishedAt!))
    .at(-1);
  return openLesson(state)?.topic ?? (last && SESSIONS[last.n]?.topic);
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
