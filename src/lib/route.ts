import { useSyncExternalStore } from 'react';
import type { TopicId } from '../content/types';

export type Route = 'today' | 'plan' | 'library' | 'progress' | 'notebook' | 'coach' | 'method' | 'settings' | 'breaks' | 'interview' | 'journal' | 'phrases' | 'pronounce' | 'session';

let route: Route = 'today';
const subs = new Set<() => void>();

export function go(r: Route) {
  route = r;
  subs.forEach((f) => f());
  window.scrollTo({ top: 0 });
}

export function useRoute(): Route {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => route,
  );
}

let topic: TopicId | undefined;

/** Opens the library, at one topic if you give it. */
export function openLibrary(at?: TopicId) {
  topic = at ?? topic;
  go('library');
}

/** The topic that was open the last time. */
export const libraryTopic = () => topic;

let quickBreakRequested = false;

export function openQuickBreak() {
  quickBreakRequested = true;
  go('breaks');
}

export function takeQuickBreakRequest() {
  const requested = quickBreakRequested;
  quickBreakRequested = false;
  return requested;
}
