import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AppState, SessionRecord } from '../src/lib/storage';

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const {
  PARTS, blocksFor, partBlocks, partStart, partMinutes, partPosition, finishLabel,
  blockSecondsOf, partDone, isSessionDone, pendingPart, donePartsCount, blockTimings,
  nextSession, doneCount, doneToday, sessionDoneToday, currentSession, courseDone,
  nextDesk, nextCall, canStartDesk, startOptions, sessionLabel,
  sessionMinutes, LESSON_MINUTES, LESSON_PART_MINUTES,
} = await import('../src/lib/plan');
const {
  TOTAL_SESSIONS, CONTENT_SESSIONS, FINAL_SESSION, PLAN, EXTRA_LESSONS, SESSIONS_PER_WEEK, WEEKS,
  weekSessions, positionOf, nextInPlan, dayIndexOf, isSaturday, isAiDay, isExtra,
} = await import('../src/content');

const localNoon = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
};
const todayStamp = localNoon();
const oldStamp = '2024-01-01T12:00:00.000Z';

const record = (extra: Partial<SessionRecord> & { n: number }): SessionRecord => ({
  startedAt: todayStamp,
  seconds: 0,
  score: {},
  wrong: [],
  ...extra,
});
const state = (records: AppState['records']): AppState => ({ records } as AppState);

test('every session has Part 1 Desk before Part 2 Call with valid blocks', () => {
  for (let n = 1; n <= CONTENT_SESSIONS; n++) {
    const blocks = blocksFor(n);
    const callStart = blocks.findIndex((b) => b.part === 'call');
    assert.ok(callStart > 0, `S${n} has a Desk block before Call`);
    assert.ok(blocks.slice(0, callStart).every((b) => b.part === 'desk'), `S${n} Desk comes first`);
    assert.ok(blocks.slice(callStart).every((b) => b.part === 'call'), `S${n} Call comes last`);
    assert.equal(partStart(n, 'desk'), 0);
    assert.equal(partStart(n, 'call'), callStart);
    assert.equal(partBlocks(n, 'desk').length + partBlocks(n, 'call').length, blocks.length);
    assert.equal(partMinutes(n, 'desk') + partMinutes(n, 'call'), blocks.reduce((sum, b) => sum + b.minutes, 0));
    assert.equal(new Set(blocks.map((b) => b.id)).size, blocks.length, `S${n} has unique blocks`);
    for (const b of blocks) {
      assert.ok(b.minutes > 0, `${b.id} has minutes`);
      assert.ok(b.title && b.help && b.strand, `${b.id} is complete`);
    }
  }
});

test('special and regular sessions keep the two-part structure', () => {
  assert.deepEqual(blocksFor(1).map((b) => b.id), ['intro', 'placement', 'setup', 'write', 'mock', 'feedback']);
  assert.deepEqual(blocksFor(7).map((b) => b.id), ['recall', 'mixed', 'reflect', 'retell', 'mock', 'feedback']);
  assert.deepEqual(blocksFor(FINAL_SESSION).map((b) => b.id), ['recall', 'placement', 'write', 'mock', 'feedback', 'celebrate']);
  assert.equal(blocksFor(1).find((b) => b.id === 'write')?.minutes, blocksFor(FINAL_SESSION).find((b) => b.id === 'write')?.minutes, 'first and final writing get the same time');
  assert.deepEqual(blocksFor(2).map((b) => b.id), ['recall', 'read', 'words', 'focus', 'write', 'prep', 'retell', 'speak', 'feedback']);
  assert.deepEqual(blocksFor(2).filter((b) => b.part === 'desk').map((b) => b.id), ['recall', 'read', 'words', 'focus', 'write', 'prep']);
  assert.deepEqual(blocksFor(2).filter((b) => b.part === 'call').map((b) => b.id), ['retell', 'speak', 'feedback']);
  assert.deepEqual(PARTS, ['desk', 'call']);
});

test('part labels and block positions are part-aware', () => {
  const regular = blocksFor(2);
  assert.deepEqual(partPosition(2, 1), { part: 'desk', index: 1, count: 6 });
  assert.deepEqual(partPosition(2, 6), { part: 'call', index: 0, count: 3 });
  assert.deepEqual(partPosition(2, 8), { part: 'call', index: 2, count: 3 });
  assert.equal(partPosition(2, regular.length), null);

  assert.equal(finishLabel(2, 0), 'Next block');
  assert.equal(finishLabel(2, regular.indexOf(regular.find((b) => b.id === 'prep')!)), 'Finish Part 1');
  assert.equal(finishLabel(2, regular.indexOf(regular.find((b) => b.id === 'feedback')!)), 'Finish session');
  assert.equal(finishLabel(1, 2), 'Next block');
  assert.equal(finishLabel(1, 3), 'Finish Part 1');
  assert.equal(finishLabel(1, 5), 'Finish session');
  assert.equal(finishLabel(7, 2), 'Finish Part 1');
  assert.equal(finishLabel(7, 5), 'Finish session');
  assert.equal(finishLabel(FINAL_SESSION, 5), 'Finish session');
});

test('real seconds per block map elapsed steps to block ids', () => {
  const blocks = blocksFor(2);
  const elapsed = blocks.map((_, i) => (i + 1) * 10);
  const seconds = blockSecondsOf(2, elapsed);
  assert.deepEqual(seconds, { recall: 10, read: 20, words: 30, focus: 40, write: 50, prep: 60, retell: 70, speak: 80, feedback: 90 });
  assert.deepEqual(blockSecondsOf(2, [0, 15]), { read: 15 });
});

test('Part 1 and Part 2 completion are tracked separately, with legacy finishedAt as both', () => {
  assert.equal(partDone(undefined, 'desk'), false);
  assert.equal(partDone(undefined, 'call'), false);
  assert.equal(pendingPart(undefined), 'desk');

  const legacy = record({ n: 2, finishedAt: oldStamp });
  assert.equal(partDone(legacy, 'desk'), true);
  assert.equal(partDone(legacy, 'call'), true);
  assert.equal(isSessionDone(legacy), true);
  assert.equal(pendingPart(legacy), null);

  const part1 = record({ n: 2, part1FinishedAt: todayStamp });
  assert.equal(partDone(part1, 'desk'), true);
  assert.equal(partDone(part1, 'call'), false);
  assert.equal(isSessionDone(part1), false);
  assert.equal(pendingPart(part1), 'call');

  const part2Only = record({ n: 2, part2FinishedAt: todayStamp });
  assert.equal(partDone(part2Only, 'desk'), false);
  assert.equal(partDone(part2Only, 'call'), true);
  assert.equal(pendingPart(part2Only), 'desk');

  const both = record({ n: 2, part1FinishedAt: oldStamp, part2FinishedAt: todayStamp, finishedAt: todayStamp });
  assert.equal(isSessionDone(both), true);
  assert.equal(pendingPart(both), null);
});

test('nextSession and done counts only advance after both parts', () => {
  const r1 = (records: AppState['records']) => state(records) as AppState;
  assert.equal(nextSession(r1({})), 1);
  assert.equal(nextSession(r1({ 1: record({ n: 1, part1FinishedAt: todayStamp }) })), 1);
  assert.equal(nextSession(r1({ 1: record({ n: 1, finishedAt: todayStamp }) })), 2);
  assert.equal(nextSession(r1({ 1: record({ n: 1, part1FinishedAt: oldStamp, part2FinishedAt: todayStamp, finishedAt: todayStamp }) })), 2);
  assert.equal(doneCount(r1({ 1: record({ n: 1, part1FinishedAt: todayStamp }) })), 0);
  assert.equal(doneCount(r1({ 1: record({ n: 1, finishedAt: todayStamp }) })), 1);
  assert.equal(doneCount(r1({ 1: record({ n: 1, finishedAt: todayStamp }), 2: record({ n: 2, part1FinishedAt: todayStamp }) })), 1);
  assert.equal(donePartsCount(r1({ 1: record({ n: 1, finishedAt: todayStamp }), 2: record({ n: 2, part1FinishedAt: todayStamp }) })), 3);
});

test('today helpers distinguish any part from a complete session', () => {
  const partial = state({ 2: record({ n: 2, part1FinishedAt: todayStamp }) });
  assert.equal(doneToday(partial), true);
  assert.equal(sessionDoneToday(partial), false);
  assert.equal(doneToday(state({ 2: record({ n: 2, part1FinishedAt: oldStamp }) })), false);

  const complete = state({ 2: record({ n: 2, part1FinishedAt: oldStamp, part2FinishedAt: todayStamp, finishedAt: todayStamp }) });
  assert.equal(doneToday(complete), true);
  assert.equal(sessionDoneToday(complete), true);

  const legacyToday = state({ 2: record({ n: 2, finishedAt: todayStamp }) });
  assert.equal(sessionDoneToday(legacyToday), true);
  assert.equal(sessionDoneToday(state({ 2: record({ n: 2, part1FinishedAt: oldStamp }) })), false);
});

test('block timings include partial saved parts and compare plan with real minutes', () => {
  const partial = record({ n: 2, part1FinishedAt: todayStamp, blockSeconds: { recall: 120, read: 600 } });
  const timings = blockTimings(state({ 2: partial }));
  const recall = timings.find((t) => t.id === 'recall');
  const read = timings.find((t) => t.id === 'read');
  assert.ok(recall && read);
  assert.equal(recall.realMinutes, 2);
  assert.equal(recall.sessions, 1);
  assert.equal(read.realMinutes, 10);
  assert.equal(timings.some((t) => t.id === 'speak'), false);
});

test('the plan has 6 sessions a week for 13 weeks and keeps one extra lesson per week', () => {
  assert.equal(SESSIONS_PER_WEEK, 6);
  assert.equal(TOTAL_SESSIONS, 78);
  assert.equal(CONTENT_SESSIONS, 91);
  assert.equal(PLAN.length + EXTRA_LESSONS.length, CONTENT_SESSIONS);
  for (const w of WEEKS) {
    const plan = weekSessions(w.n);
    assert.equal(plan.length, 6, `week ${w.n}`);
    assert.ok(isSaturday(plan[5]), `week ${w.n} ends with the review`);
    assert.ok(isAiDay(plan[4]), `week ${w.n} has the AI lesson on day 5`);
    assert.deepEqual(plan.map(dayIndexOf), [0, 1, 2, 3, 4, 5]);
  }
  assert.equal(PLAN[0], 1);
  assert.equal(PLAN.at(-1), FINAL_SESSION);
  assert.equal(positionOf(1), 1);
  assert.equal(positionOf(5), 4, 'S4 is an extra lesson, so S5 is session 4');
  assert.equal(positionOf(4), 0);
  assert.equal(positionOf(FINAL_SESSION), 78);
  assert.equal(nextInPlan(3), 5);
  assert.equal(nextInPlan(FINAL_SESSION), undefined);
  assert.ok(isExtra(4) && !isExtra(5));
  assert.equal(sessionLabel(5), 'Week 1, day 4');
  assert.equal(sessionLabel(4), 'Week 1, extra lesson');
  assert.equal(sessionLabel(7), 'Week 1, review day');
});

test('the course moves through plan sessions only and ends after the final session', () => {
  const done = (ns: number[]) => state(Object.fromEntries(ns.map((n) => [n, record({ n, finishedAt: oldStamp })])));
  assert.equal(nextSession(done([1, 2, 3])), 5, 'the extra lesson S4 is skipped');
  assert.equal(doneCount(done([1, 2, 3, 4])), 3, 'extra lessons do not count');
  const all = done([...PLAN]);
  assert.equal(courseDone(all), true);
  assert.equal(currentSession(all), FINAL_SESSION);
  assert.equal(doneCount(all), 78);
});

test('Part 1 of the next session can start while one Part 2 is still to do', () => {
  const deskDone = (n: number) => record({ n, part1FinishedAt: oldStamp });
  const full = (n: number) => record({ n, finishedAt: oldStamp });

  const fresh = state({ 1: full(1) });
  assert.deepEqual(startOptions(fresh), [{ n: 2, part: 'desk' }]);

  const oneCall = state({ 1: full(1), 2: deskDone(2) });
  assert.equal(nextCall(oneCall), 2);
  assert.equal(nextDesk(oneCall), 3);
  assert.equal(canStartDesk(oneCall, 3), true);
  assert.deepEqual(startOptions(oneCall), [{ n: 2, part: 'call' }, { n: 3, part: 'desk' }]);
  assert.equal(nextSession(oneCall), 2);

  const twoCalls = state({ 1: full(1), 2: deskDone(2), 3: deskDone(3) });
  assert.equal(nextDesk(twoCalls), 5, 'S4 is an extra lesson');
  assert.equal(canStartDesk(twoCalls, 5), false, 'only one session ahead');
  assert.deepEqual(startOptions(twoCalls), [{ n: 2, part: 'call' }]);
  assert.equal(canStartDesk(oneCall, 5), false, 'only the next Part 1 can start');
});

test('the minutes of a regular lesson are the minutes most sessions take', () => {
  const count = new Map<number, number>();
  for (const n of PLAN) count.set(sessionMinutes(n), (count.get(sessionMinutes(n)) ?? 0) + 1);
  const [mostCommon] = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
  assert.equal(LESSON_MINUTES, mostCommon);
  assert.equal(LESSON_PART_MINUTES.desk + LESSON_PART_MINUTES.call, LESSON_MINUTES);
  assert.equal(LESSON_MINUTES, 55, 'README, package.json and the prompts say about 55 minutes');
});
