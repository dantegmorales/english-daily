// Pages and videos in English about each topic. Every link opens outside the app, in a new tab.
import type { TopicId } from './types';

export type LinkKind = 'blog' | 'video' | 'reel' | 'tiktok';

export interface TopicLink {
  topic: TopicId;
  unit: string; // a unit of the topic (see library.ts)
  kind: LinkKind;
  title: string;
  by: string; // the author, the channel or the site
  url: string;
  minutes?: number; // to read it or to watch it
  note: string; // what you can learn from it, in basic English
}

export const LINKS: readonly TopicLink[] = [];

export const linksOf = (topic: TopicId) => LINKS.filter((link) => link.topic === topic);
