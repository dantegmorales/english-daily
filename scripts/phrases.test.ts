import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { CHUNKS } = await import('../src/content/chunks');
const { missedChunkCards, chunkToCard } = await import('../src/lib/chunks');
const { addDays, today } = await import('../src/lib/storage');

const chunk = CHUNKS[0];

test('"Not yet" on a phrase that is not in the deck adds it, due tomorrow', () => {
  const cards = missedChunkCards({}, chunk, 3);
  assert.deepEqual(cards[chunk.id], chunkToCard(chunk, 3));
  assert.equal(cards[chunk.id].box, 0);
  assert.equal(cards[chunk.id].due, addDays(today(), 1));
});

test('"Not yet" on a phrase already in the deck brings it back tomorrow, from its box', () => {
  const old = { ...chunkToCard(chunk, 2), box: 5, due: '2027-02-21', reps: 6 };
  const other = { ...chunkToCard(CHUNKS[1], 2), box: 4, due: '2027-01-10' };
  const cards = missedChunkCards({ [chunk.id]: old, [other.id]: other }, chunk, 9);
  assert.equal(cards[chunk.id].box, 0);
  assert.equal(cards[chunk.id].due, addDays(today(), 1));
  assert.equal(cards[chunk.id].session, 2, 'the session where it was added stays');
  assert.equal(cards[chunk.id].lapses, 1);
  assert.deepEqual(cards[other.id], other, 'other cards are not changed');
});
