import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { INTERVALS, schedule, vocabToCard } = await import('../src/lib/srs');
const { addDays, today } = await import('../src/lib/storage');
const { PLAN, isSaturday } = await import('../src/content');

const card = () => vocabToCard({ id: 'v:test', term: 'test', es: 'prueba', def: 'a check', example: 'A test.' }, 2);

test('a new card comes back tomorrow, then with growing gaps, never two days in a row', () => {
  let c = card();
  assert.equal(c.due, addDays(today(), 1));
  const gaps: number[] = [];
  for (let i = 0; i < INTERVALS.length + 1; i++) {
    c = schedule(c, 'good');
    const [y, m, d] = c.due.split('-').map(Number);
    gaps.push(Math.round((new Date(y, m - 1, d).getTime() - new Date(today() + 'T00:00:00').getTime()) / 864e5));
  }
  assert.deepEqual(gaps, [3, 7, 14, 30, 60, 60, 60]);
  assert.ok(gaps.every((g) => g > 1));
});

test('"again" sends the card back to the first box and "easy" skips one', () => {
  const again = schedule({ ...card(), box: 4 }, 'again');
  assert.equal(again.box, 0);
  assert.equal(again.due, addDays(today(), 1));
  assert.equal(again.lapses, 1);
  assert.equal(schedule(card(), 'easy').box, 2);
  assert.equal(schedule({ ...card(), box: 6 }, 'good').box, INTERVALS.length - 1, 'older backups with box 6 are clamped');
});

test('the Recall limit absorbs the vocabulary load of the whole course', () => {
  // Same assumptions as the session plan: 6 new words per lesson, Monday to Saturday,
  // every review graded "good", limit 30 on weekdays and 60 on review days.
  const cards: { box: number; due: number }[] = [];
  let day = 0;
  let maxBacklog = 0;
  let backlog = 0;
  for (let i = 0; i < PLAN.length; day++) {
    if (day % 7 === 6) continue;
    const session = PLAN[i];
    const review = isSaturday(session);
    const due = cards.filter((c) => c.due <= day).sort((a, b) => a.due - b.due);
    const reviewed = due.slice(0, review ? 60 : 30);
    for (const c of reviewed) {
      c.box = Math.min(INTERVALS.length - 1, c.box + 1);
      c.due = day + INTERVALS[c.box];
    }
    backlog = due.length - reviewed.length;
    maxBacklog = Math.max(maxBacklog, backlog);
    if (session !== 1 && !review) for (let k = 0; k < 6; k++) cards.push({ box: 0, due: day + 1 });
    i++;
  }
  // A few cards can wait a day after a weekend, but the backlog must never pile up.
  assert.ok(maxBacklog <= 20, `backlog reached ${maxBacklog} cards`);
  assert.equal(backlog, 0, 'the course ends with no cards left behind');
});
