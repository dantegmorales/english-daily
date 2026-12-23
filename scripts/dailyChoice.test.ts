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
Object.defineProperty(globalThis, 'window', { value: { scrollTo() {}, addEventListener() {} } });

const { EXTRA_LESSONS, topicLessons } = await import('../src/content');
const { currentSession, dayDone, doneCount, libraryLessonToday, sessionDoneToday } = await import('../src/lib/plan');
const { lastTopic, nextLesson, openLesson } = await import('../src/lib/library');
const { createDraft, sessionDraft, startSession } = await import('../src/lib/session');
const { getState, setState } = await import('../src/lib/storage');

const now = Date.now();
const at = (ms: number) => new Date(ms).toISOString();
const record = (n: number, time = now): SessionRecord => ({ n, startedAt: at(time), finishedAt: at(time), seconds: 60, score: {}, wrong: [] });
const state = (...records: SessionRecord[]) => ({ records: Object.fromEntries(records.map((r) => [r.n, r])), cards: {} }) as unknown as AppState;
const lessons = topicLessons('javascript');

test('a library lesson finished today is the session of the day, and the plan does not move', () => {
  for (const n of [101, 301]) {
    const s = state(record(n));
    assert.equal(dayDone(s), true, `S${n}`);
    assert.equal(libraryLessonToday(s)?.n, n);
    assert.equal(sessionDoneToday(s), false);
    assert.equal(doneCount(s), 0);
    assert.equal(currentSession(s), 1);
  }
  assert.equal(dayDone(state(record(1))), true, 'a session of the plan');
});

test('a short text, an extra lesson, or a lesson of another day is not the session of the day', () => {
  for (const s of [state(), state(record(201)), state(record(EXTRA_LESSONS[0])), state(record(101, now - 2 * 864e5))]) {
    assert.equal(dayDone(s), false);
  }
});

test('the choice offers the open lesson first, then the next one that is not done', () => {
  assert.equal(nextLesson(state(), 'javascript')?.n, lessons[0].n);
  assert.equal(nextLesson(state(record(lessons[0].n)), 'javascript')?.n, lessons[1].n);
  assert.equal(nextLesson(state(...lessons.map((s) => record(s.n))), 'javascript'), undefined);
  const s = { ...state(), active: createDraft(state(), lessons[2].n, true) };
  assert.equal(nextLesson(s, 'javascript')?.n, lessons[2].n);
  assert.equal(nextLesson(s, 'react')?.n, topicLessons('react')[0].n);
  assert.equal(lastTopic(s), 'javascript');
  assert.equal(openLesson({ ...s, records: state(record(lessons[2].n)).records }), undefined, 'a repeat is not an open lesson');
  assert.equal(lastTopic(state(record(lessons[0].n, now - 1000), record(301))), 'grammar');
});

test('the draft of the plan and the draft of the library stay when the learner changes from one to the other', () => {
  startSession(1);
  setState((s) => ({ ...s, active: { ...s.active!, step: 2, scratch: { '2:answer': 'plan' } } }));
  startSession(101, true);
  setState((s) => ({ ...s, active: { ...s.active!, step: 1, scratch: { '1:answer': 'library' } } }));
  assert.deepEqual(sessionDraft(getState())?.scratch, { '2:answer': 'plan' });
  startSession(1);
  assert.deepEqual([getState().active?.n, getState().active?.step], [1, 2]);
  assert.deepEqual(sessionDraft(getState(), true)?.scratch, { '1:answer': 'library' });
});
