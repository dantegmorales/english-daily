import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import React, { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { BlockProps } from '../src/screens/blocks/types';

// The screens import styles, images and a worker. Node cannot load them, so they are empty here.
registerHooks({
  load(url, context, nextLoad) {
    if (/\.(css|webp|worker)$/.test(url)) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

const storage = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, String(value)),
    removeItem: (key: string) => void storage.delete(key),
  },
});

const { isBackup, recoverBackup } = await import('../src/lib/backup');
const { SCHEMA } = await import('../src/lib/migrate');
const { getState, importBackup, setState } = await import('../src/lib/storage');
const { blocksFor } = await import('../src/lib/plan');
const { SESSIONS } = await import('../src/content');
const { Reflect } = await import('../src/screens/blocks/Blocks');
const { Intro } = await import('../src/screens/blocks/Special');
const { WordOrderView } = await import('../src/screens/blocks/items');

const now = '2026-12-20T10:00:00.000Z';
const draft = (n: number, step: number, scratch: Record<string, unknown>) => ({
  n,
  practice: false,
  step,
  startedAt: now,
  elapsed: [],
  rec: { n, startedAt: now, seconds: 0, score: {}, wrong: [] },
  scratch,
  layout: 2,
});
const backupFile = (value: unknown) => new File([JSON.stringify(value)], 'backup.json');

const blockProps = (n: number, blockId: string): BlockProps => {
  const blocks = blocksFor(n);
  const step = blocks.findIndex((b) => b.id === blockId);
  assert.ok(step >= 0, `session ${n} should have block ${blockId}`);
  return {
    n,
    s: SESSIONS[n],
    block: blocks[step],
    step,
    practice: false,
    rec: { n, startedAt: now, seconds: 0, score: {}, wrong: [] },
    update: () => {},
    done: () => {},
  };
};

test('backup keeps Reflect and Intro drafts and rejects non-string values for those keys', async () => {
  const reflectStep = blocksFor(7).findIndex((b) => b.id === 'reflect');
  const reflectScratch = {
    [`${reflectStep}:reflectGood`]: 'I spoke in the standup.',
    [`${reflectStep}:reflectImprove`]: 'Use shorter sentences.',
    [`${reflectStep}:reflectPlan`]: 'When I close my laptop, I open English Daily.',
  };
  const validReflect = { v: 1, schema: SCHEMA, records: {}, active: draft(7, reflectStep, reflectScratch) };
  assert.equal(isBackup(validReflect), true);
  assert.equal(await importBackup(backupFile(validReflect)), null);
  assert.deepEqual(getState().active?.scratch, reflectScratch);

  const introScratch = {
    '0:introName': 'Carlos',
    '0:introPlan': 'When I finish coffee, I practice for 30 minutes.',
  };
  const validIntro = { v: 1, schema: SCHEMA, records: {}, active: draft(1, 0, introScratch) };
  assert.equal(isBackup(validIntro), true);
  assert.equal(await importBackup(backupFile(validIntro)), null);
  assert.deepEqual(getState().active?.scratch, introScratch);

  // Empty strings are valid drafts too.
  const emptyScratch = {
    [`${reflectStep}:reflectGood`]: '',
    [`${reflectStep}:reflectImprove`]: '',
    [`${reflectStep}:reflectPlan`]: '',
    '0:introName': '',
    '0:introPlan': '',
  };
  assert.equal(isBackup({ v: 1, schema: SCHEMA, records: {}, active: draft(7, reflectStep, emptyScratch) }), true);

  for (const key of ['reflectGood', 'reflectImprove', 'reflectPlan', 'introName', 'introPlan']) {
    for (const bad of [42, null, true, ['text'], { text: 'text' }]) {
      const damaged = { v: 1, schema: SCHEMA, records: {}, active: draft(7, reflectStep, { [`${reflectStep}:${key}`]: bad }) };
      assert.equal(isBackup(damaged), false, `${key}: ${JSON.stringify(bad)}`);
      assert.match((await importBackup(backupFile(damaged))) ?? '', /invalid/, `${key}: ${JSON.stringify(bad)}`);
      const recovered = recoverBackup(damaged);
      assert.equal(recovered?.backup.active, undefined, `recover drops draft with invalid ${key}`);
    }
  }
});

type ElementNode = { type?: unknown; props?: Record<string, unknown> };

function withHooks<T>(fn: () => T): T {
  const shared = (React as unknown as { __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE: { H: unknown } }).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const prev = shared.H;
  shared.H = {
    useMemo: <V,>(create: () => V) => create(),
    useState: <V,>(init: V | (() => V)) => [typeof init === 'function' ? (init as () => V)() : init, () => {}],
    useSyncExternalStore: <V,>(_sub: unknown, getSnapshot: () => V) => getSnapshot(),
    useRef: <V,>(value: V) => ({ current: value }),
    useEffect: () => {},
  };
  try {
    return fn();
  } finally {
    shared.H = prev;
  }
}

function findAll(node: ReactNode, match: (el: ElementNode) => boolean, out: ElementNode[] = []): ElementNode[] {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, match, out);
    return out;
  }
  const el = node as ElementNode;
  if (match(el)) out.push(el);
  return findAll(el.props?.children as ReactNode, match, out);
}

const fieldValue = (tree: ReactNode, labelText: string) => {
  const label = findAll(tree, (el) => el.type === 'label' && findAll(el.props?.children as ReactNode, (c) => c.type === 'span' && c.props?.children === labelText).length > 0)[0];
  assert.ok(label, `missing field "${labelText}"`);
  const control = findAll(label.props?.children as ReactNode, (el) => el.type === 'textarea' || el.type === 'input')[0];
  assert.ok(control, `missing control for "${labelText}"`);
  return control;
};

test('Reflect keeps draft text in scratch and defaults to the saved reflection', () => {
  const props = blockProps(7, 'reflect');
  setState((s) => ({
    ...s,
    settings: { ...s.settings, intention: 'Saved global plan' },
    reflections: { 1: { week: 1, good: 'Saved good', improve: 'Saved improve', intention: 'Saved week plan', date: now } },
    active: draft(7, props.step, {
      [`${props.step}:reflectGood`]: 'Draft good text',
      [`${props.step}:reflectImprove`]: 'Draft improve text',
      [`${props.step}:reflectPlan`]: 'Draft plan text',
    }),
  }));
  const tree = withHooks(() => Reflect(props));
  assert.equal(fieldValue(tree, 'What went well this week?').props?.value, 'Draft good text');
  assert.equal(fieldValue(tree, 'What is one thing you will do differently next week?').props?.value, 'Draft improve text');
  assert.equal(fieldValue(tree, 'Your when–then plan for next week').props?.value, 'Draft plan text');

  // Typing writes to the active session draft.
  const onGood = fieldValue(tree, 'What went well this week?').props?.onChange as (e: { target: { value: string } }) => void;
  const onImprove = fieldValue(tree, 'What is one thing you will do differently next week?').props?.onChange as (e: { target: { value: string } }) => void;
  const onPlan = fieldValue(tree, 'Your when–then plan for next week').props?.onChange as (e: { target: { value: string } }) => void;
  onGood({ target: { value: 'Updated good' } });
  onImprove({ target: { value: 'Updated improve' } });
  onPlan({ target: { value: 'Updated plan' } });
  assert.deepEqual(getState().active?.scratch, {
    [`${props.step}:reflectGood`]: 'Updated good',
    [`${props.step}:reflectImprove`]: 'Updated improve',
    [`${props.step}:reflectPlan`]: 'Updated plan',
  });

  // Empty draft text stays empty instead of falling back to the saved reflection.
  setState((s) => ({
    ...s,
    active: draft(7, props.step, {
      [`${props.step}:reflectGood`]: '',
      [`${props.step}:reflectImprove`]: '',
      [`${props.step}:reflectPlan`]: '',
    }),
  }));
  const cleared = withHooks(() => Reflect(props));
  assert.equal(fieldValue(cleared, 'What went well this week?').props?.value, '');
  assert.equal(fieldValue(cleared, 'What is one thing you will do differently next week?').props?.value, '');
  assert.equal(fieldValue(cleared, 'Your when–then plan for next week').props?.value, '');

  // Without a draft, the first value is still the saved reflection.
  setState((s) => ({ ...s, active: draft(7, props.step, {}) }));
  const fallback = withHooks(() => Reflect(props));
  assert.equal(fieldValue(fallback, 'What went well this week?').props?.value, 'Saved good');
  assert.equal(fieldValue(fallback, 'What is one thing you will do differently next week?').props?.value, 'Saved improve');
  assert.equal(fieldValue(fallback, 'Your when–then plan for next week').props?.value, 'Saved week plan');
});

test('Intro keeps draft name and plan in scratch and defaults to the saved settings', () => {
  const props = blockProps(1, 'intro');
  setState((s) => ({
    ...s,
    settings: { ...s.settings, name: 'Saved Name', intention: 'Saved Plan' },
    active: draft(1, props.step, {
      [`${props.step}:introName`]: 'Draft Name',
      [`${props.step}:introPlan`]: 'Draft Plan',
    }),
  }));
  const tree = withHooks(() => Intro(props));
  const nameField = fieldValue(tree, 'Your name');
  const planField = fieldValue(tree, 'Your when–then plan (connect it to something you already do every day)');
  assert.equal(nameField.props?.value, 'Draft Name');
  assert.equal(planField.props?.value, 'Draft Plan');

  // Typing writes to the active session draft.
  (nameField.props?.onChange as (e: { target: { value: string } }) => void)({ target: { value: 'Elena' } });
  (planField.props?.onChange as (e: { target: { value: string } }) => void)({ target: { value: 'After lunch' } });
  assert.deepEqual(getState().active?.scratch, {
    [`${props.step}:introName`]: 'Elena',
    [`${props.step}:introPlan`]: 'After lunch',
  });

  // Without a draft, the first value is still the saved settings.
  setState((s) => ({ ...s, active: draft(1, props.step, {}) }));
  const fallback = withHooks(() => Intro(props));
  assert.equal(fieldValue(fallback, 'Your name').props?.value, 'Saved Name');
  assert.equal(fieldValue(fallback, 'Your when–then plan (connect it to something you already do every day)').props?.value, 'Saved Plan');
});

test('WordOrderView shows "Show the answer" only after a wrong try and uses accurate feedback text', () => {
  const sentence = 'The server listens on port 3000.';
  const baseSaved = { order: [] as number[], setOrder: () => {}, firstTry: null as number | null, setFirstTry: () => {} };

  const beforeWrong = renderToStaticMarkup(createElement(WordOrderView, {
    sentence,
    onCheck: () => {},
    saved: baseSaved,
  }));
  assert.doesNotMatch(beforeWrong, /Show the answer/);

  const afterWrong = renderToStaticMarkup(createElement(WordOrderView, {
    sentence,
    onCheck: () => {},
    saved: { ...baseSaved, firstTry: 0.5 },
  }));
  assert.match(afterWrong, /<button[^>]*type="button"[^>]*class="btn ghost"[^>]*>Show the answer<\/button>/);

  const solvedAfterWrong = renderToStaticMarkup(createElement(WordOrderView, {
    sentence,
    result: { value: sentence, accuracy: 0.5 },
    onCheck: () => {},
    saved: { ...baseSaved, firstTry: 0.5 },
  }));
  assert.match(solvedAfterWrong, /This is the right order\. First try: 50% of the words in order\./);
  assert.doesNotMatch(solvedAfterWrong, /Correct order now\./);

  const solvedFirstTry = renderToStaticMarkup(createElement(WordOrderView, {
    sentence,
    result: { value: sentence, accuracy: 1 },
    onCheck: () => {},
    saved: baseSaved,
  }));
  assert.match(solvedFirstTry, /Correct order\./);
  assert.doesNotMatch(solvedFirstTry, /Show the answer/);
});

test('WordOrderView "Show the answer" calls onCheck with the full sentence and the first-try score', () => {
  const sentence = 'The server listens on port 3000.';
  const calls: [string, number][] = [];
  const tree = withHooks(() => WordOrderView({
    sentence,
    onCheck: (value, accuracy) => calls.push([value, accuracy]),
    saved: { order: [1, 0, 2, 3, 4, 5], setOrder: () => {}, firstTry: 2 / 3, setFirstTry: () => {} },
  }));
  const btn = findAll(tree, (el) => el.type === 'button' && el.props?.children === 'Show the answer')[0];
  assert.ok(btn && typeof btn.props?.onClick === 'function', 'Show the answer button should exist with an onClick handler');
  (btn.props.onClick as () => void)();
  assert.deepEqual(calls, [[sentence, 2 / 3]]);
});
