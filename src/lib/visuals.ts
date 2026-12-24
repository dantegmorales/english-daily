// What a drawing of the grammar says, for a person who cannot see it, and which words change places.
import type { OrderWord, TimeMark } from '../content/types';

const NOW = 50;
const place = (at: number) => (at === NOW ? 'now' : at < NOW ? 'in the past' : 'in the future');

/** Where a mark is on the line of time, in words. */
export function markInWords({ at, from, to, repeat, open, unreal }: TimeMark): string {
  const real = unreal ? 'Imagined, not real: ' : '';
  if (at !== undefined || from === undefined || to === undefined) return `${real}one event ${place(at ?? NOW)}`;
  const what = repeat ? 'again and again' : 'an action that lasts';
  const when = place(from) === place(to) ? place(from) : `from ${place(from).replace('in ', '')} to ${place(to).replace('in ', '')}`;
  return `${real}${what}, ${when}${open ? ', and it goes on' : ''}`;
}

/** The dots of a habit. */
export function dotsOf(from: number, to: number): number[] {
  const count = Math.max(3, Math.min(7, Math.round((to - from) / 9) + 1));
  return Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));
}

/** The words that pass another word on the way from one row to the next one. */
export function movedKeys(before: OrderWord[], after: OrderWord[]): Set<string> {
  const places = before.flatMap((word, i) => {
    const j = word.key ? after.findIndex((other) => other.key === word.key) : -1;
    return j < 0 ? [] : [{ key: word.key!, i, j }];
  });
  return new Set(places.filter((a) => places.some((b) => (a.i - b.i) * (a.j - b.j) < 0)).map((p) => p.key));
}
