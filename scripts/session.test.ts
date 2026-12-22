import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { AppState, SessionRecord } from '../src/lib/storage';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { createDraft, sessionDraft, finishRecord, secondsBetween } = await import('../src/lib/session');
const { partStart } = await import('../src/lib/plan');
const { addOrderScore, orderAccuracy } = await import('../src/screens/blocks/types');
const { getState, setState } = await import('../src/lib/storage');
const { importCoachFeedback } = await import('../src/lib/feedback');

const now = new Date().toISOString();
const record = (extra: Partial<SessionRecord> & { n: number }): SessionRecord => ({
  startedAt: now,
  seconds: 0,
  score: {},
  wrong: [],
  ...extra,
});
const state = (extra: Partial<AppState>): AppState => ({ records: {}, ...extra } as AppState);

test('a new session draft starts at Part 1 Desk', () => {
  const draft = createDraft(state({}), 2, false);
  assert.equal(draft.n, 2);
  assert.equal(draft.practice, false);
  assert.equal(draft.step, 0);
  assert.deepEqual(draft.elapsed, []);
  assert.equal(draft.rec.n, 2);
  assert.equal(draft.rec.seconds, 0);
  assert.equal(draft.rec.part1FinishedAt, undefined);
});

test('after Part 1, a new draft continues at Part 2 with Part 1 time and notes', () => {
  const saved = record({
    n: 2,
    part1FinishedAt: now,
    briefing: '1. Say hello. 2. Ask about the API.',
    seconds: 1500,
    blockSeconds: { recall: 240, read: 420, words: 180, focus: 360, write: 240, prep: 60 },
    score: { recall: [4, 5], dictation: [100, 100] },
    wrong: ['s2-e1'],
  });
  const draft = createDraft(state({ records: { 2: saved } }), 2, false);
  assert.equal(draft.step, partStart(2, 'call'));
  assert.equal(draft.startedAt, saved.startedAt);
  assert.equal(draft.rec.briefing, saved.briefing);
  assert.equal(draft.rec.part1FinishedAt, now);
  assert.deepEqual(draft.rec.score, saved.score);
  assert.deepEqual(draft.rec.wrong, saved.wrong);
  assert.equal(draft.rec.seconds, 0);
  assert.equal(draft.rec.blockSeconds, undefined);
  assert.deepEqual(draft.elapsed.slice(0, partStart(2, 'call')), [240, 420, 180, 360, 240, 60]);
  assert.deepEqual(draft.elapsed.slice(partStart(2, 'call')), []);
});

test('a practice draft always starts from the beginning and ignores saved records', () => {
  const saved = record({ n: 2, part1FinishedAt: now, briefing: 'notes', blockSeconds: { recall: 240 } });
  const draft = createDraft(state({ records: { 2: saved } }), 2, true);
  assert.equal(draft.practice, true);
  assert.equal(draft.step, 0);
  assert.deepEqual(draft.elapsed, []);
  assert.equal(draft.rec.briefing, undefined);
  assert.equal(draft.rec.part1FinishedAt, undefined);
});

test('sessionDraft finds the active or paused draft for each mode', () => {
  const normal = createDraft(state({}), 2, false);
  const practice = createDraft(state({}), 3, true);
  assert.equal(sessionDraft(state({ active: normal })), normal);
  assert.equal(sessionDraft(state({ active: normal }), true), undefined);
  assert.equal(sessionDraft(state({ pausedSession: practice }), true), practice);
  assert.equal(sessionDraft(state({ pausedSession: practice })), undefined);
  assert.equal(sessionDraft(state({ active: practice }), true), practice);
});

test('word order scores as a percentage, 100 points per sentence, apart from old dictation', () => {
  const empty = record({ n: 2, score: { dictation: [80, 100] } });
  const first = addOrderScore(empty, 1);
  assert.deepEqual(first.score.order, [100, 100]);
  assert.deepEqual(first.score.dictation, [80, 100], 'old dictation scores stay as they were');
  assert.equal(first.wrong, empty.wrong);
  const second = addOrderScore(first, 1);
  assert.deepEqual(second.score.order, [200, 200]);
  const partial = addOrderScore(record({ n: 2, score: { order: [50, 100] } }), 0.5);
  assert.deepEqual(partial.score.order, [100, 200]);
});

test('practice feedback updates the practice draft but does not add review cards', () => {
  const feedback = 'SCORE: 4/5\nFIXES:\n❌ I am agree → ✅ I agree';
  const draftRec = record({ n: 2 });
  setState(() => state({
    cards: {},
    active: { n: 2, practice: true, step: 6, startedAt: now, elapsed: [], rec: draftRec, scratch: {} },
  }));
  assert.equal(importCoachFeedback(feedback, { n: 2, step: 6, kind: 'speaking' }), true);
  assert.equal(Object.keys(getState().cards).length, 0);
  assert.equal(getState().active?.rec.speakScore, 4);
  assert.equal(getState().active?.rec.coachFeedback?.speaking?.cardCount, 1);

  setState((s) => ({ ...s, active: { ...s.active!, practice: false } }));
  assert.equal(importCoachFeedback(feedback, { n: 2, step: 6, kind: 'speaking' }), true);
  assert.equal(Object.keys(getState().cards).length, 1);
});

test('finishing Part 2 keeps Part 1 time, notes and scores and adds Part 2 block times', () => {
  const saved = record({
    n: 2,
    part1FinishedAt: '2026-01-05T20:00:00.000Z',
    briefing: 'Ask about the API.',
    seconds: 60,
    blockSeconds: { recall: 10, read: 20, words: 30 },
    score: { recall: [3, 4] },
    writing: 'My text',
  });
  const stateWith = (extra: Partial<AppState>): AppState => state({ records: { 2: saved }, ...extra });
  const draft = createDraft(stateWith({}), 2, false);
  draft.elapsed = [10, 20, 30, 0, 0, 0, 40, 50, 60];
  draft.rec.briefing = 'Ask about the API.';
  draft.rec.speakScore = 4;
  const finished = finishRecord(draft, 4, saved, '2026-01-06T20:00:00.000Z');
  assert.equal(finished.part1FinishedAt, '2026-01-05T20:00:00.000Z');
  assert.equal(finished.part2FinishedAt, '2026-01-06T20:00:00.000Z');
  assert.equal(finished.finishedAt, '2026-01-06T20:00:00.000Z');
  assert.equal(finished.seconds, 210);
  assert.deepEqual(finished.blockSeconds, {
    recall: 10, read: 20, words: 30, retell: 40, speak: 50, feedback: 60,
  });
  assert.equal(finished.briefing, 'Ask about the API.');
  assert.equal(finished.speakScore, 4);
  assert.equal(finished.writing, 'My text');
  assert.deepEqual(finished.score, { recall: [3, 4] });
  assert.equal(finished.selfRating, 4);
});

test('feedback imported from Plan while Part 2 is paused updates the record and the draft', () => {
  const saved = record({
    n: 2,
    part1FinishedAt: now,
    seconds: 100,
    writing: 'Draft',
    coachFeedback: { speaking: { text: 'SCORE: 3/5', cardCount: 0 } },
  });
  setState(() => state({
    records: { 2: saved },
    cards: {},
    active: {
      n: 2, practice: false, step: 6, startedAt: now, elapsed: [],
      rec: { ...saved, coachFeedback: { ...saved.coachFeedback, speaking: { text: 'SCORE: 3/5', cardCount: 0 } } },
      scratch: {},
    },
  }));
  const feedback = 'SCORE: 5/5\nFIXES:\n❌ I have 25 years → ✅ I am 25';
  assert.equal(importCoachFeedback(feedback, { n: 2, kind: 'writing' }), true);
  const after = getState();
  assert.equal(after.records[2].writeScore, 5);
  assert.equal(after.records[2].coachFeedback?.writing?.cardCount, 1);
  assert.equal(after.records[2].coachFeedback?.speaking?.text, 'SCORE: 3/5');
  assert.equal(after.active?.rec.writeScore, 5);
  assert.equal(after.active?.rec.coachFeedback?.writing?.cardCount, 1);
  assert.equal(after.active?.rec.coachFeedback?.speaking?.text, 'SCORE: 3/5');
  assert.equal(Object.keys(after.cards).length, 1);
});

test('word order scores the first try by the words in the right order', () => {
  const words = ['The', 'server', 'listens', 'on', 'port', '3000.'];
  assert.equal(orderAccuracy(words, [0, 1, 2, 3, 4, 5]), 1);
  assert.equal(orderAccuracy(words, [1, 0, 2, 3, 4, 5]), 5 / 6);
  assert.equal(orderAccuracy(words, [5, 4, 3, 2, 1, 0]), 1 / 6);
  const repeated = ['the', 'app', 'and', 'the', 'API'];
  assert.equal(orderAccuracy(repeated, [3, 1, 2, 0, 4]), 1, 'the same word in two places is still correct');
});

test('the session clock counts the real time between two ticks, also when Chrome slows a hidden tab', () => {
  assert.equal(secondsBetween(0, 1000), 1);
  assert.equal(secondsBetween(0, 998), 1);
  assert.equal(secondsBetween(0, 400), 0);
  assert.equal(secondsBetween(0, 60_020), 60);
  assert.equal(secondsBetween(0, 8 * 3_600_000), 0, 'the computer was asleep');
  assert.equal(secondsBetween(5000, 1000), 0, 'the clock of the computer went back');
});
