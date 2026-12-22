import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { AppState, Card } from '../src/lib/storage';

// The screens import styles, images and a worker. Node cannot load them, so they are empty here.
registerHooks({
  load(url, context, nextLoad) {
    if (/\.(css|webp|worker)$/.test(url)) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { LESSON_MINUTES } = await import('../src/lib/plan');
const { INTERVALS, deckStats, stageOf } = await import('../src/lib/srs');
const { groupProgress } = await import('../src/lib/chunks');
const { CHUNKS } = await import('../src/content/chunks');
const { FILTERS, boxLabel } = await import('../src/screens/Notebook');
const { DECK_LABEL } = await import('../src/screens/blocks/Special');

/** The source of a file. A text inside a component cannot be imported, so the tests read it. */
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// Every kind of card. A new kind is a type error here until it is added.
const KINDS = Object.keys({ vocab: 0, chunk: 0, fix: 0, custom: 0 } satisfies Record<Card['kind'], 0>) as Card['kind'][];

const day = '2026-01-05';
const card = (kind: Card['kind'], box = 0): Card => ({
  id: kind, kind, front: 'front', back: 'back', session: 2, box, due: day, reps: 0, lapses: 0, created: day,
});
const deck = (...cards: Card[]) => deckStats({ cards: Object.fromEntries(cards.map((c) => [c.id, c])) } as AppState);

test('texts that say how long a session or a block takes use the minutes of the plan', () => {
  const { description } = JSON.parse(read('package.json')) as { description: string };
  assert.match(description, new RegExp(`\\babout ${LESSON_MINUTES} min`));

  const special = read('src/screens/blocks/Special.tsx');
  assert.match(special, /A session takes about \{LESSON_MINUTES\} minutes\./);
  assert.doesNotMatch(special, /about (\d+|one|two|three|four|five|six|seven|eight|nine|ten) minutes/, 'no fixed number of minutes in the welcome and setup texts');
});

test('the Notebook has a filter for every kind of card', () => {
  assert.deepEqual([...FILTERS].sort(), ['all', ...KINDS].sort());
});

test('the Notebook shows a card in the same stage as the deck numbers', () => {
  for (let box = 0; box < INTERVALS.length; box++) {
    const stage = boxLabel(box).toLowerCase() as Lowercase<ReturnType<typeof boxLabel>>;
    assert.equal(deck(card('vocab', box))[stage], 1, `the Notebook says ${stage} for box ${box}, so the deck numbers count it there`);
  }
});

test('the stages of a card: 1 day is learning, 3 and 7 days are familiar, 14 days or more is mastered', () => {
  assert.deepEqual(INTERVALS.map((_, box) => stageOf(box)), ['learning', 'familiar', 'familiar', ...INTERVALS.slice(3).map(() => 'mastered')]);
  assert.deepEqual(INTERVALS.slice(0, 4), [1, 3, 7, 14]);
});

test('Phrases counts a phrase as mastered with the same rule as the deck numbers', () => {
  const phrase = CHUNKS[0];
  for (let box = 0; box < INTERVALS.length; box++) {
    const state = { cards: { [phrase.id]: { ...card('chunk', box), id: phrase.id } } } as AppState;
    assert.equal(groupProgress(state, phrase.group).mastered, stageOf(box) === 'mastered' ? 1 : 0, `box ${box}`);
    assert.equal(deckStats(state).mastered, stageOf(box) === 'mastered' ? 1 : 0, `box ${box}`);
  }
});

test('the deck number counts every kind of card, and both screens give it the same label', () => {
  assert.equal(deck(...KINDS.map((kind) => card(kind))).total, KINDS.length);
  assert.match(DECK_LABEL, /\bcards\b/i, 'the label says cards, not only words and fixes');
  assert.match(read('src/screens/blocks/Special.tsx'), /\[DECK_LABEL,/, 'the last session shows the label');
  assert.match(read('src/screens/Progress.tsx'), /\{DECK_LABEL\}/, 'Progress shows the label');
});

test('the coach page says what Review with Claude needs, with the name of its button', () => {
  assert.ok(read('src/components/ClaudeReview.tsx').includes('Review with Claude'), 'the button is still called Review with Claude');
  assert.match(read('src/screens/Coach.tsx'), /Review with Claude[^<]*local server[^<]*API key/);
});

test('the launcher installs and builds with pnpm, never with npm', () => {
  const launcher = read('start.command');
  assert.match(launcher, /install --frozen-lockfile/);
  assert.match(launcher, /run build/);
  // The only npm command left is the hint that says how to install pnpm.
  assert.doesNotMatch(launcher, /(?<!p)npm (?!install -g pnpm)/);
});
