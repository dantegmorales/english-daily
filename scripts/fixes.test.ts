import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { tickBreak } = await import('../src/lib/breakDraft');
const { roundCards, vocabToCard } = await import('../src/lib/srs');
const { today } = await import('../src/lib/storage');
const { HIDDEN_LIMIT } = await import('../src/lib/session');

/** Runs ticks at these times (in ms) and gives the seconds that the break counted. */
const run = (times: number[], hidden: boolean) => {
  let clock = { last: 0, away: 0 };
  let secs = 0;
  for (const now of times) {
    const tick = tickBreak(clock, now, hidden);
    clock = tick.clock;
    secs += tick.add;
  }
  return secs;
};

test('the clock of a break follows the real time when the browser delays the ticks', () => {
  assert.equal(run([1000, 2000, 3000], false), 3);
  assert.equal(run([60_000, 120_000, 180_000], true), 180, 'one tick a minute in a hidden tab');
  assert.equal(run(Array.from({ length: 100 }, (_, i) => (i + 1) * 1010), false), 101, 'small delays do not add up');
  assert.equal(run([300, 700, 1000], false), 1, 'an early tick is not lost and is not counted twice');
});

test('the clock of a break does not count sleep, a clock that goes back, or more than an hour in a hidden tab', () => {
  assert.equal(run([1000, 8 * 3_600_000, 8 * 3_600_000 + 1000], false), 2);
  assert.equal(run([10_000, 5000, 6000], false), 11);
  assert.equal(run(Array.from({ length: 90 }, (_, i) => (i + 1) * 60_000), true), HIDDEN_LIMIT);
});

test('a review round goes on without the deleted cards, and reviewed cards still count', () => {
  const deck = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { ...vocabToCard({ id, term: id, es: id, def: id, example: id }, 1), due: today() }]));
  const queue = ['a', 'b', 'c'];
  assert.deepEqual(roundCards(queue, 1, deck('a', 'b', 'c')), queue);
  assert.deepEqual(roundCards(queue, 1, deck('a', 'c')), ['a', 'c'], 'the current card');
  assert.deepEqual(roundCards(queue, 1, deck('b', 'c')), queue, 'a reviewed card');
  assert.deepEqual(roundCards(queue, 1, deck('a', 'b')), ['a', 'b'], 'the last card');
  assert.deepEqual(roundCards(queue, 2, deck('a', 'b')), ['a', 'b'], 'the last card, when it is the current one');
  assert.deepEqual(roundCards(queue, 0, {}), []);
});
