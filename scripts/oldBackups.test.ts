import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

const storage = new Map<string, string>();
const progressKey = 'english-daily:v1';

Object.defineProperty(globalThis, 'localStorage', {
  value: {
    get length() {
      return storage.size;
    },
    key: (index: number) => [...storage.keys()][index] ?? null,
    getItem: (key: string) => storage.get(key) ?? null,
    removeItem: (key: string) => storage.delete(key),
    setItem: (key: string, value: string) => storage.set(key, value),
  },
});

const { SESSIONS } = await import('../src/content');
const { isBackup } = await import('../src/lib/backup');
const { migrate, SCHEMA } = await import('../src/lib/migrate');
const { createDraft, discardDraft } = await import('../src/lib/session');
const { exportBackup, getState, importBackup, previousBackup, resetAll, setState, syncFromOtherTab } = await import('../src/lib/storage');

const stamp = '2026-12-01T10:00:00.000Z';
const day = '2026-12-01';
const backupFile = (value: unknown) => new File([JSON.stringify(value)], 'backup.json', { type: 'application/json' });

const oldRecord = (n: number, extra: Record<string, unknown> = {}) => ({
  n, startedAt: stamp, finishedAt: stamp, seconds: 600, score: {}, wrong: [], ...extra,
});
const oldCard = (id: string, session: number, box = 2) => ({
  id, kind: 'vocab' as const, front: 'meaning', back: 'word', session, box, due: day, reps: 1, lapses: 0, created: day,
});

/** Runs exportBackup() and returns the downloaded file text without needing a real browser DOM. */
async function captureExport(): Promise<{ filename: string; text: string }> {
  const blobs = new Map<string, Blob>();
  let href = '';
  let filename = '';
  const prevDocument = (globalThis as { document?: unknown }).document;
  const prevCreate = URL.createObjectURL;
  const prevRevoke = URL.revokeObjectURL;

  URL.createObjectURL = (blob: Blob | MediaSource) => {
    const url = `blob:test-${blobs.size}`;
    if (blob instanceof Blob) blobs.set(url, blob);
    return url;
  };
  URL.revokeObjectURL = () => {};
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement: () => ({
        set href(value: string) {
          href = value;
        },
        get href() {
          return href;
        },
        set download(value: string) {
          filename = value;
        },
        click() {},
        remove() {},
      }),
      body: { appendChild() {} },
    },
  });

  try {
    exportBackup();
  } finally {
    if (prevDocument === undefined) Reflect.deleteProperty(globalThis, 'document');
    else Object.defineProperty(globalThis, 'document', { configurable: true, value: prevDocument });
    URL.createObjectURL = prevCreate;
    URL.revokeObjectURL = prevRevoke;
  }

  const blob = blobs.get(href);
  assert.ok(blob, 'exportBackup should create a downloadable file');
  return { filename, text: await blob.text() };
}

test('old 6-per-week backups are renumbered everywhere before the other migration steps', async () => {
  const old = {
    v: 1 as const,
    created: stamp,
    settings: { name: 'Ana', showSpanish: true },
    records: {
      1: oldRecord(1, { wrong: ['s1-q2'] }),
      5: oldRecord(5),
      6: oldRecord(6, { wrong: ['s6-q1', 's6-e2'] }),
      7: oldRecord(7, { wrong: ['s7-g1'], open: { 's7-q3': 'Run npm init.' } }),
      8: oldRecord(8, { wrong: ['s8-e1'], open: { 's8-q3': 'Keep secrets in .env.' } }),
      12: oldRecord(12),
      78: oldRecord(78, { wrong: ['s78-q4'] }),
    },
    cards: {
      'v:readme': oldCard('v:readme', 2, 2),
      'v:package': oldCard('v:package', 7, 3),
      's6-e1': oldCard('s6-e1', 6, 4),
      's78-g2': oldCard('s78-g2', 78, 1),
    },
    parked: [
      { id: 'p1', text: 'Check review notes', when: 'Tomorrow', created: stamp, done: false, session: 6 },
      { id: 'p2', text: 'Check env vars', when: 'Later', created: stamp, done: false, session: 8 },
      { id: 'p3', text: 'No session', when: 'Later', created: stamp, done: false },
    ],
    // Old S6 is the week 1 review (Saturday): old layout is recall, mixed, retell, mock, reflect.
    active: {
      n: 6, practice: false, step: 2, startedAt: stamp, elapsed: [10, 20, 30],
      rec: oldRecord(6, { finishedAt: undefined, wrong: ['s6-e1'] }),
      scratch: { '0:queue': ['s6-e1', 'v:readme'], '2:retellCues': 'My notes' },
    },
    // Old S7 is a weekday lesson: its order then was recall, words, read, focus, retell, speak, write.
    pausedSession: {
      n: 7, practice: true, step: 2, startedAt: stamp, elapsed: [50, 15, 40],
      rec: oldRecord(7, { finishedAt: undefined, wrong: ['s7-q1'], open: { 's7-q3': 'My answer' } }),
      scratch: {
        '1:wordPosition': 3,
        '2:readingStage': 's7-q3',
        '2:mc': { 's7-q1': 1 },
        '2:open': { 's7-q3': 'My answer' },
        '2:shown': { 's7-q3': true },
      },
    },
  };

  assert.equal(isBackup(old), true);
  assert.equal(await importBackup(backupFile(old)), null);
  const state = getState();

  assert.equal(state.schema, SCHEMA);
  assert.equal(Object.keys(state.records).length, Object.keys(old.records).length, 'no record is lost');
  assert.equal(Object.keys(state.cards).length, Object.keys(old.cards).length, 'no card is lost');

  // S1 and S5 stay; S6 -> S7, S7 -> S8, S8 -> S9, S12 -> S14, S78 -> S91.
  assert.deepEqual(Object.keys(state.records).map(Number).sort((a, b) => a - b), [1, 5, 7, 8, 9, 14, 91]);
  assert.equal(state.records[6], undefined, 'AI session S6 is not marked as done');
  assert.equal(state.records[7].n, 7);
  assert.deepEqual(state.records[7].wrong, ['s7-q1', 's7-e2']);
  assert.equal(state.records[8].n, 8);
  assert.deepEqual(state.records[8].wrong, ['s8-g1']);
  assert.deepEqual(state.records[8].open, { 's8-q3': 'Run npm init.' });
  assert.equal(state.records[9].n, 9);
  assert.deepEqual(state.records[9].wrong, ['s9-e1']);
  assert.deepEqual(state.records[9].open, { 's9-q3': 'Keep secrets in .env.' });
  assert.equal(state.records[14].n, 14);
  assert.equal(state.records[91].n, 91);
  assert.deepEqual(state.records[91].wrong, ['s91-q4']);

  // Cards: session, key, id, and version-2 box shift.
  assert.equal(state.cards['v:readme'].session, 2);
  assert.equal(state.cards['v:readme'].box, 1);
  assert.equal(state.cards['v:package'].session, 8);
  assert.equal(state.cards['v:package'].box, 2);
  assert.equal(state.cards['s6-e1'], undefined);
  assert.equal(state.cards['s7-e1'].id, 's7-e1');
  assert.equal(state.cards['s7-e1'].session, 7);
  assert.equal(state.cards['s7-e1'].box, 3);
  assert.equal(state.cards['s91-g2'].id, 's91-g2');
  assert.equal(state.cards['s91-g2'].session, 91);
  assert.equal(state.cards['s91-g2'].box, 0);

  // Parked ideas.
  assert.deepEqual(state.parked.map((p) => p.session), [7, 9, undefined]);

  // Active draft (old S6 -> new S7, Saturday review layout: recall, mixed, reflect, retell, mock, feedback).
  assert.equal(state.active?.n, 7);
  assert.equal(state.active?.rec.n, 7);
  assert.deepEqual(state.active?.rec.wrong, ['s7-e1']);
  assert.equal(state.active?.layout, 2);
  assert.equal(state.active?.step, 2, 'reflect is the first block not done in the new Saturday order');
  assert.deepEqual(state.active?.scratch, { '0:queue': ['s7-e1', 'v:readme'], '3:retellCues': 'My notes' });

  // Paused draft (old S7 -> new S8): the reading stays open. It comes before the words now.
  assert.equal(state.pausedSession?.step, 1);
  assert.deepEqual(state.pausedSession?.elapsed.slice(0, 3), [50, 40, 15]);
  assert.equal(state.pausedSession?.n, 8);
  assert.equal(state.pausedSession?.rec.n, 8);
  assert.deepEqual(state.pausedSession?.rec.wrong, ['s8-q1']);
  assert.deepEqual(state.pausedSession?.rec.open, { 's8-q3': 'My answer' });
  assert.deepEqual(state.pausedSession?.scratch, {
    '2:wordPosition': 3,
    '1:readingStage': 's8-q3',
    '1:mc': { 's8-q1': 1 },
    '1:open': { 's8-q3': 'My answer' },
    '1:shown': { 's8-q3': true },
  });

  // Migrating a second time does nothing.
  assert.equal(migrate(state), state);
  assert.equal(await importBackup(backupFile(state)), null);
  assert.deepEqual(Object.keys(getState().records).map(Number).sort((a, b) => a - b), [1, 5, 7, 8, 9, 14, 91]);
});

test('all 78 old session numbers map uniquely without losing any record or card', () => {
  const records = Object.fromEntries(Array.from({ length: 78 }, (_, i) => [i + 1, oldRecord(i + 1)]));
  const cards = Object.fromEntries(Array.from({ length: 78 }, (_, i) => [`s${i + 1}-e1`, oldCard(`s${i + 1}-e1`, i + 1)]));
  const old: unknown = { v: 1, created: stamp, settings: { showSpanish: false }, records, cards };
  assert.ok(isBackup(old));

  const migrated = migrate(old);
  assert.equal(Object.keys(migrated.records).length, 78);
  assert.equal(Object.keys(migrated.cards ?? {}).length, 78);
  assert.equal(migrated.records[6], undefined, 'week 1 AI day is empty');
  assert.equal(migrated.records[7]?.n, 7);
  assert.equal(migrated.records[90], undefined, 'week 13 AI day is empty');
  assert.equal(migrated.records[91]?.n, 91);
  assert.equal(migrated.cards?.['s91-e1']?.session, 91);
  assert.equal(isBackup(migrated), true);
});

test('an old S78 final-session draft renumbers to S91 and restarts the new final test', () => {
  const old: unknown = {
    v: 1,
    created: stamp,
    settings: { showSpanish: true },
    records: {},
    active: {
      n: 78, practice: false, step: 2, startedAt: stamp, elapsed: [10, 20, 30],
      rec: { n: 78, startedAt: stamp, seconds: 0, score: { placement: [12, 24] as [number, number] }, wrong: [] },
      scratch: { '0:queue': ['s6-e1'], '1:idx': 24, '1:answers': { 's1-q1': 0 }, '2:text': 'My essay' },
    },
  };
  assert.ok(isBackup(old));
  const migrated = migrate(old);
  assert.equal(migrated.active?.n, 91);
  assert.equal(migrated.active?.rec.n, 91);
  assert.equal(migrated.active?.step, 1, 'back to the final test');
  assert.deepEqual(migrated.active?.rec.score, {});
  assert.deepEqual(migrated.active?.scratch, { '0:queue': ['s7-e1'], '2:text': 'My essay' });
});

test('renumbering is skipped unless schema is absent, showSpanish is set, showTranslations is absent, and all numbers are <= 78', () => {
  const base = {
    v: 1 as const,
    created: stamp,
    records: { 6: oldRecord(6), 7: oldRecord(7) },
    cards: { 's6-e1': oldCard('s6-e1', 6, 2) },
  };
  // Positive baseline: with all conditions met, S6 moves to S7 and S7 moves to S8.
  const validOld: unknown = { ...base, settings: { showSpanish: true } };
  assert.ok(isBackup(validOld));
  const positive = migrate(validOld);
  assert.equal(positive.records[6], undefined);
  assert.equal(positive.records[7]?.n, 7);
  assert.equal(positive.records[8]?.n, 8);
  assert.equal(positive.cards?.['s7-e1']?.session, 7);

  const cases = [
    // Has schema already
    { ...base, schema: 2, settings: { showSpanish: true } },
    // Missing showSpanish
    { ...base, settings: { name: 'Ana' } },
    // Has showTranslations
    { ...base, settings: { showSpanish: true, showTranslations: false } },
    // Has a record number > 78
    { ...base, settings: { showSpanish: true }, records: { ...base.records, 79: oldRecord(79) } },
    // Has a card session > 78
    { ...base, settings: { showSpanish: true }, cards: { ...base.cards, 'v:ai': oldCard('v:ai', 79, 2) } },
    // Has a parked session > 78
    { ...base, settings: { showSpanish: true }, parked: [{ id: 'p1', text: 'Note', when: 'Later', created: stamp, done: false, session: 80 }] },
    // Has an active draft with a scratch id > 78
    {
      ...base,
      settings: { showSpanish: true },
      active: {
        n: 6, practice: false, step: 0, startedAt: stamp, elapsed: [5],
        rec: oldRecord(6, { finishedAt: undefined }),
        scratch: { '0:mc': { 's79-q1': 0 } },
      },
    },
  ];
  for (const data of cases) {
    assert.equal(isBackup(data), true);
    const migrated = migrate(data);
    assert.equal(migrated.records[6]?.n, 6, 'S6 stays S6');
    assert.equal(migrated.records[7]?.n, 7, 'S7 stays S7');
    assert.equal(migrated.cards?.['s6-e1']?.session, 6, 'card stays on S6');
  }
});

test('discardDraft removes a draft even after another tab sync creates new state objects', () => {
  resetAll();
  const practice = createDraft(getState(), 301, true);
  setState((s) => ({ ...s, active: practice }));
  const before = getState().active!;

  // Another tab saves a clock tick on the same draft, replacing objects on sync.
  const synced = { ...getState(), saves: 99, active: { ...before, elapsed: [15] } };
  syncFromOtherTab({ key: progressKey, newValue: JSON.stringify(synced) });
  assert.notEqual(getState().active, before, 'sync created a new draft object');

  discardDraft(before);
  assert.equal(getState().active, undefined, 'draft is discarded by content, not identity');

  // If the draft moved to pausedSession in another tab, discardDraft removes only that one.
  const course = createDraft(getState(), 2, false);
  setState((s) => ({ ...s, active: course, pausedSession: practice }));
  const pausedBefore = getState().pausedSession!;
  const syncedPaused = { ...getState(), saves: 100, active: { ...course, elapsed: [5] }, pausedSession: { ...pausedBefore } };
  syncFromOtherTab({ key: progressKey, newValue: JSON.stringify(syncedPaused) });
  discardDraft(pausedBefore);
  assert.equal(getState().pausedSession, undefined);
  assert.equal(getState().active?.n, 2, 'the other mode stays');

  // A different draft started later is not discarded by an older reference.
  const newer = { ...practice, startedAt: '2026-12-02T10:00:00.000Z' };
  setState((s) => ({ ...s, active: newer }));
  discardDraft(before);
  assert.equal(getState().active?.startedAt, newer.startedAt);
});

test('restoring the same backup twice keeps the previous progress copy intact', async () => {
  resetAll();
  setState((s) => ({
    ...s,
    settings: { ...s.settings, name: 'Real progress' },
    records: { 1: oldRecord(1), 2: oldRecord(2) },
  }));

  const wrong = {
    v: 1,
    schema: SCHEMA,
    created: stamp,
    settings: { name: 'Wrong file' },
    records: { 3: oldRecord(3) },
  };
  assert.equal(await importBackup(backupFile(wrong)), null);
  assert.equal(getState().settings.name, 'Wrong file');
  const savedBefore = previousBackup();
  assert.ok(savedBefore);
  assert.equal(JSON.parse(savedBefore).settings.name, 'Real progress');

  // Restoring the same file again (even with different saves or lastBackup) leaves before-restore alone.
  assert.equal(await importBackup(backupFile({ ...wrong, saves: 42, lastBackup: '2026-12-10T10:00:00.000Z' })), null);
  assert.equal(previousBackup(), savedBefore, 'the real progress copy is still there');

  // Also when the file omits created and is restored twice at different times.
  const noCreated = { v: 1, schema: SCHEMA, settings: { name: 'Minimal wrong' }, records: { 5: oldRecord(5) } };
  assert.equal(await importBackup(backupFile(noCreated)), null);
  const copyBeforeMinimal = previousBackup();
  assert.equal(JSON.parse(copyBeforeMinimal!).settings.name, 'Wrong file');
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(await importBackup(backupFile(noCreated)), null);
  assert.equal(previousBackup(), copyBeforeMinimal, 'same file without created still keeps the copy');
});

test('exportBackup includes its own lastBackup date inside the file and matches app state', async () => {
  resetAll();
  setState((s) => ({
    ...s,
    settings: { ...s.settings, name: 'Backup learner' },
    records: { 1: oldRecord(1) },
    lastBackup: undefined,
  }));
  assert.equal(getState().lastBackup, undefined);

  const { text } = await captureExport();
  const stateDate = getState().lastBackup;
  assert.ok(stateDate && Number.isFinite(Date.parse(stateDate)), 'state has the backup date');

  const downloaded = JSON.parse(text);
  assert.equal(downloaded.lastBackup, stateDate, 'downloaded file has the exact same lastBackup date');
  assert.equal(isBackup(downloaded), true);

  // Restoring that file in a fresh app preserves lastBackup.
  resetAll();
  assert.equal(getState().lastBackup, undefined);
  assert.equal(await importBackup(new File([text], 'backup.json', { type: 'application/json' })), null);
  assert.equal(getState().lastBackup, stateDate);
});

test('the word cards say which numbers a file has: in the first files with seven sessions a week, nothing moves', () => {
  const file = (id: string) => ({
    v: 1, created: stamp, settings: { showSpanish: true },
    records: { 5: oldRecord(5), 8: oldRecord(8) },
    cards: { [id]: oldCard(id, 8) },
  });
  const move = (id: string) => migrate(file(id) as unknown as Parameters<typeof migrate>[0]);
  const word = SESSIONS[8].vocab[0].id; // S8 has this word now, so the file already has the new numbers.
  assert.deepEqual(Object.keys(move(word).records), ['5', '8']);
  assert.equal(move(word).cards?.[word].session, 8);
  const later = SESSIONS[9].vocab[0].id; // The word of S9 in a card of session 8: this is an old number.
  assert.deepEqual(Object.keys(move(later).records), ['5', '9']);
  assert.equal(move(later).cards?.[later].session, 9);
});
