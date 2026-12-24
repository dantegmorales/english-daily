import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { AppState, JournalEntry, Story, StoryDraft } from '../src/lib/storage';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker') || url.endsWith('.css')) {
      return { format: 'module', source: 'export default "";', shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const storage = new Map<string, string>();
const progressKey = 'english-daily:v1';

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    get length() {
      return storage.size;
    },
    key: (index: number) => [...storage.keys()][index] ?? null,
    getItem: (key: string) => storage.get(key) ?? null,
    removeItem: (key: string) => storage.delete(key),
    setItem: (key: string, value: string) => storage.set(key, String(value)),
  },
});
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { scrollTo() {}, addEventListener() {}, removeEventListener() {} },
});

const { isBackup, recoverBackup } = await import('../src/lib/backup');
const { SCHEMA } = await import('../src/lib/migrate');
const { getState, importBackup, setState } = await import('../src/lib/storage');
const {
  createQuestionLeaveGuard,
  deleteStoryState,
  dropStoryDraft,
  hasStoryDraft,
  NEW_STORY_DRAFT,
  openStoryWithDraft,
  putStoryDraft,
  questionCardKeyAction,
  recordQuestionPractice,
  saveStoryState,
  storyDraftChanged,
  toStoryDraft,
} = await import('../src/screens/Interview');
const { isEmptyJournalEntry, nextJournalDate } = await import('../src/screens/Journal');

let visits = 0;
const openApp = () => import(`../src/lib/storage?storyDraftsVisit=${++visits}`);
const backupFile = (value: unknown) => new File([JSON.stringify(value)], 'backup.json');

const stamp = '2026-12-23T10:00:00.000Z';

const makeStory = (id: string, title: string, overrides: Partial<Story> = {}): Story => ({
  id,
  title,
  situation: 'Production traffic grew fast.',
  task: 'Keep checkout under 300ms.',
  action: 'I profiled the slow endpoint and removed an N+1 query.',
  result: 'Latency dropped by 65%.',
  tags: ['bug'],
  updated: stamp,
  ...overrides,
});

const makeDraft = (overrides: Partial<StoryDraft> = {}): StoryDraft => ({
  title: 'Draft title',
  situation: 'Context',
  task: 'Challenge',
  action: 'I stepped in and fixed the rollout.',
  result: 'Zero downtime.',
  tags: ['deadline'],
  ...overrides,
});

const baseState = (...stories: Story[]): AppState => ({
  ...getState(),
  stories,
  storyDrafts: undefined,
  interview: {},
});

test('backup validates storyDrafts, keeps old backups working, and drops invalid drafts on recovery', async () => {
  const validDraft = makeDraft();
  assert.equal(isBackup({ v: 1, records: {} }), true, 'old backup without storyDrafts');
  assert.equal(
    isBackup({ v: 1, records: {}, storyDrafts: { [NEW_STORY_DRAFT]: validDraft, alpha: validDraft } }),
    true,
  );

  for (const bad of [
    { v: 1, records: {}, storyDrafts: 'bad' },
    { v: 1, records: {}, storyDrafts: null },
    { v: 1, records: {}, storyDrafts: [] },
    { v: 1, records: {}, storyDrafts: { alpha: null } },
    { v: 1, records: {}, storyDrafts: { alpha: { ...validDraft, title: 42 } } },
    { v: 1, records: {}, storyDrafts: { alpha: { ...validDraft, tags: ['bug', 1] } } },
    { v: 1, records: {}, storyDrafts: { alpha: { title: 'Only title' } } },
  ]) {
    assert.equal(isBackup(bad), false, JSON.stringify(bad));
    assert.match((await importBackup(backupFile(bad))) ?? '', /invalid/);
  }

  // Whole damaged field is dropped without breaking load.
  const wholeBad = recoverBackup({ v: 1, schema: SCHEMA, records: {}, storyDrafts: 'broken' });
  assert.ok(wholeBad);
  assert.equal(wholeBad.backup.storyDrafts, undefined);
  assert.equal(wholeBad.facts.lost.storyDrafts, 'all');

  // One damaged draft is dropped while valid drafts survive.
  const mixed = recoverBackup({
    v: 1,
    schema: SCHEMA,
    records: {},
    storyDrafts: { ok: validDraft, bad: { title: 123 } },
  });
  assert.ok(mixed);
  assert.deepEqual(mixed.backup.storyDrafts, { ok: validDraft });
  assert.equal(mixed.facts.kept.storyDrafts, 1);
  assert.equal(mixed.facts.lost.storyDrafts, 1);

  // Loading damaged storyDrafts from localStorage recovers cleanly.
  storage.clear();
  storage.set(
    progressKey,
    JSON.stringify({ v: 1, schema: SCHEMA, records: {}, stories: [makeStory('s1', 'Alpha')], storyDrafts: 'nope' }),
  );
  const reloaded = await openApp();
  assert.equal(reloaded.getState().stories.length, 1);
  assert.equal(reloaded.getState().storyDrafts, undefined);

  // Importing a valid backup restores storyDrafts intact.
  assert.equal(
    await importBackup(backupFile({ v: 1, schema: SCHEMA, records: {}, storyDrafts: { [NEW_STORY_DRAFT]: validDraft } })),
    null,
  );
  assert.deepEqual(getState().storyDrafts, { [NEW_STORY_DRAFT]: validDraft });
});

test('story drafts survive tab/story switches, reopen in the editor, and clear on save, cancel, or delete', () => {
  const alpha = makeStory('alpha', 'Alpha');
  const beta = makeStory('beta', 'Beta');
  let state = baseState(alpha, beta);

  // New story draft is stored under "new" and reopens with its text.
  const newDraft = makeDraft({ title: '', action: 'I led the migration.' });
  state = putStoryDraft(state, '', newDraft);
  assert.equal(hasStoryDraft(state.storyDrafts), true);
  const empty: Story = { id: '', title: '', situation: '', task: '', action: '', result: '', tags: [], updated: '' };
  assert.equal(openStoryWithDraft(empty, state.storyDrafts).action, 'I led the migration.');

  // Editing Alpha and then switching to Beta keeps both drafts separate.
  const alphaEdit = toStoryDraft({ ...alpha, action: 'I rewrote the query planner.' });
  const betaEdit = toStoryDraft({ ...beta, result: 'Saved 4 hours every week.' });
  state = putStoryDraft(state, alpha.id, alphaEdit);
  state = putStoryDraft(state, beta.id, betaEdit);
  assert.equal(hasStoryDraft(state.storyDrafts, alpha), true);
  assert.equal(hasStoryDraft(state.storyDrafts, beta), true);
  assert.equal(openStoryWithDraft(alpha, state.storyDrafts).action, 'I rewrote the query planner.');
  assert.equal(openStoryWithDraft(beta, state.storyDrafts).result, 'Saved 4 hours every week.');

  // Reverting edits back to the saved story drops that draft automatically.
  state = putStoryDraft(state, beta.id, toStoryDraft(beta));
  assert.equal(hasStoryDraft(state.storyDrafts, beta), false);
  assert.equal(state.storyDrafts?.[beta.id], undefined);
  assert.equal(storyDraftChanged(toStoryDraft(beta), beta), false);
  assert.equal(storyDraftChanged(makeDraft({ title: '  ', situation: '', task: '', action: '', result: '', tags: [] })), false);
  assert.equal(storyDraftChanged(makeDraft({ title: '', situation: '', task: '', action: '', result: '', tags: ['bug'] })), true);

  // Saving Alpha updates the story and deletes only Alpha's draft.
  state = saveStoryState(state, { ...alpha, action: 'I rewrote the query planner.' }, stamp);
  assert.equal(state.stories.find((s) => s.id === alpha.id)?.action, 'I rewrote the query planner.');
  assert.equal(state.storyDrafts?.[alpha.id], undefined);
  assert.equal(hasStoryDraft(state.storyDrafts), true, 'new story draft stays');

  // Saving the new story creates a story and deletes the "new" draft.
  state = saveStoryState(state, { ...empty, title: 'Migration', action: 'I led the migration.' }, stamp);
  assert.equal(state.stories.length, 3);
  assert.equal(state.storyDrafts, undefined);

  // Deleting a story deletes its draft too, leaving other drafts alone.
  state = putStoryDraft(state, alpha.id, alphaEdit);
  state = putStoryDraft(state, beta.id, betaEdit);
  state = deleteStoryState(state, alpha.id);
  assert.equal(state.stories.some((s) => s.id === alpha.id), false);
  assert.equal(state.storyDrafts?.[alpha.id], undefined);
  assert.equal(hasStoryDraft(state.storyDrafts, beta), true);

  // Another tab deleted the story: typing that comes after that leaves no lost draft.
  assert.equal(putStoryDraft(state, alpha.id, alphaEdit).storyDrafts?.[alpha.id], undefined);

  // Cancelling Beta drops Beta's draft and removes the empty storyDrafts map.
  state = dropStoryDraft(state, beta.id);
  assert.equal(state.storyDrafts, undefined);
});

test('QuestionCard leaves and saves at most once, ignores repeated Enter, and saves finished answers on unmount', () => {
  // Double next() saves once and advances once.
  let saves = 0;
  let advances = 0;
  const g1 = createQuestionLeaveGuard(() => { saves++; }, () => { advances++; });
  assert.equal(g1.next('done'), true);
  assert.equal(g1.next('done'), false);
  assert.equal(g1.saveOnLeave('done'), false, 'unmount after Next question does not save again');
  assert.deepEqual([saves, advances], [1, 1]);

  // Double Skip in ready phase never saves and advances only once.
  saves = 0;
  advances = 0;
  const g2 = createQuestionLeaveGuard(() => { saves++; }, () => { advances++; });
  assert.equal(g2.next('ready'), true);
  assert.equal(g2.next('ready'), false);
  assert.deepEqual([saves, advances], [0, 1]);

  // Leaving in phase done without clicking Next question saves once, not twice.
  saves = 0;
  advances = 0;
  const g3 = createQuestionLeaveGuard(() => { saves++; }, () => { advances++; });
  // Mount/re-render cleanup in ready or running does not save or lock the card.
  assert.equal(g3.saveOnLeave('ready'), false);
  assert.equal(g3.saveOnLeave('running'), false);
  assert.equal(g3.hasLeft(), false);
  // Leaving in done saves once.
  assert.equal(g3.saveOnLeave('done'), true);
  assert.equal(g3.saveOnLeave('done'), false);
  assert.deepEqual([saves, advances], [1, 0]);
  // When the browser brings that page back, Next question still works and does not save the answer again.
  assert.equal(g3.next('done'), true);
  assert.deepEqual([saves, advances], [1, 1]);

  // Auto-repeat and exiting cards are ignored by the keyboard handler.
  const baseKey = { key: 'Enter', repeat: false, present: true, left: false, typing: false, onControl: false };
  assert.equal(questionCardKeyAction({ ...baseKey, phase: 'ready' }), 'start');
  assert.equal(questionCardKeyAction({ ...baseKey, phase: 'running' }), 'finish');
  assert.equal(questionCardKeyAction({ ...baseKey, phase: 'done' }), 'next');
  assert.equal(questionCardKeyAction({ ...baseKey, repeat: true, phase: 'ready' }), null);
  assert.equal(questionCardKeyAction({ ...baseKey, repeat: true, phase: 'running' }), null);
  assert.equal(questionCardKeyAction({ ...baseKey, repeat: true, phase: 'done' }), null);
  assert.equal(questionCardKeyAction({ ...baseKey, left: true, phase: 'done' }), null);
  assert.equal(questionCardKeyAction({ ...baseKey, present: false, phase: 'done' }), null);
  assert.equal(questionCardKeyAction({ ...baseKey, typing: true, phase: 'done' }), null);
  assert.equal(questionCardKeyAction({ ...baseKey, onControl: true, phase: 'done' }), null);

  // Recording practice increments count once and preserves previous score/notes if omitted.
  setState((s) => ({ ...s, interview: {} }));
  const afterFirst = recordQuestionPractice(getState(), 'q1', { score: 4, notes: '  Add numbers  ' }, stamp);
  assert.equal(afterFirst.interview.q1.count, 1);
  assert.equal(afterFirst.interview.q1.score, 4);
  assert.equal(afterFirst.interview.q1.notes, 'Add numbers');
  const afterSecond = recordQuestionPractice(afterFirst, 'q1', { notes: '   ' }, stamp);
  assert.equal(afterSecond.interview.q1.count, 2);
  assert.equal(afterSecond.interview.q1.score, 4);
  assert.equal(afterSecond.interview.q1.notes, 'Add numbers');
});

test('Journal moves to the new day after midnight only when showing an empty old today with nothing typed', () => {
  const emptyEntry: JournalEntry = { date: '2026-12-23', mood: 0, text: '   ', updated: stamp };
  assert.equal(isEmptyJournalEntry(undefined), true);
  assert.equal(isEmptyJournalEntry(emptyEntry), true);
  assert.equal(isEmptyJournalEntry({ ...emptyEntry, text: 'Good day.' }), false);
  assert.equal(isEmptyJournalEntry({ ...emptyEntry, mood: 4 }), false);
  assert.equal(isEmptyJournalEntry({ ...emptyEntry, energy: 3 }), false);
  assert.equal(isEmptyJournalEntry({ ...emptyEntry, tags: ['work'] }), false);
  assert.equal(isEmptyJournalEntry({ ...emptyEntry, corrected: 'A good day.' }), false);

  // Midnight crossed while showing empty old today -> moves to new day.
  assert.equal(
    nextJournalDate({ date: '2026-12-23', prevToday: '2026-12-23', now: '2026-12-24', entry: undefined, typing: false }),
    '2026-12-24',
  );
  assert.equal(
    nextJournalDate({ date: '2026-12-23', prevToday: '2026-12-23', now: '2026-12-24', entry: emptyEntry, typing: false }),
    '2026-12-24',
  );

  // Same day -> stays put.
  assert.equal(
    nextJournalDate({ date: '2026-12-23', prevToday: '2026-12-23', now: '2026-12-23', entry: undefined, typing: false }),
    '2026-12-23',
  );

  // Text saved or currently being typed -> leaves everything as it is.
  assert.equal(
    nextJournalDate({
      date: '2026-12-23',
      prevToday: '2026-12-23',
      now: '2026-12-24',
      entry: { ...emptyEntry, text: 'Finished the feature.' },
      typing: false,
    }),
    '2026-12-23',
  );
  assert.equal(
    nextJournalDate({ date: '2026-12-23', prevToday: '2026-12-23', now: '2026-12-24', entry: undefined, typing: true }),
    '2026-12-23',
  );

  // Mood-only entry -> not empty, stays on yesterday.
  assert.equal(
    nextJournalDate({
      date: '2026-12-23',
      prevToday: '2026-12-23',
      now: '2026-12-24',
      entry: { ...emptyEntry, mood: 4 },
      typing: false,
    }),
    '2026-12-23',
  );

  // Learner was viewing a past day (even if empty) -> stays on that past day.
  assert.equal(
    nextJournalDate({ date: '2026-12-20', prevToday: '2026-12-23', now: '2026-12-24', entry: undefined, typing: false }),
    '2026-12-20',
  );
});
