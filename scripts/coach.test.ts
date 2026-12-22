import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import { Logger } from '@nestjs/common';
import { parseRetellAnalysis, parseReviewResult, parseWritingAnalysis, recallVariantWithClaude, reviewWithClaude } from '../server/coach';

const draft = 'I am working in a new project. Then I finish it. It was good.';
const preposition = { original: 'in a new project', hint: 'Check the preposition.', correction: 'on a new project' };
const tense = { original: 'Then I finish it.', hint: 'Use the past tense.', correction: 'Then I finished it.' };
const wordChoice = { original: 'It was good.', hint: 'Use a verb for results.', correction: 'It went well.' };
const notInDraft = { original: 'on the new project', hint: 'Check the article.', correction: 'on a new project' };
const incomplete = { name: 'BadGatewayException', message: 'Claude returned an incomplete review. Try again.' };
const notChecked = { name: 'BadGatewayException', message: 'Claude returned a correction that could not be checked. Try again.' };

// The coach warns when it drops corrections. Catch the warnings to read them and to keep the test output clean.
const coachWarnings = (t: TestContext) => t.mock.method(Logger.prototype, 'warn', () => {});

// Answers like the Claude API, so a review path runs without the network. Use it once per test.
function claudeReplies(t: TestContext, reply: unknown) {
  const key = process.env.ANTHROPIC_API_KEY;
  process.env.ANTHROPIC_API_KEY = 'test-key';
  t.after(() => {
    if (key === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = key;
  });
  return t.mock.method(globalThis, 'fetch', async (_url: unknown, _init?: RequestInit) => Response.json({
    stop_reason: 'end_turn',
    content: [{ type: 'text', text: JSON.stringify(reply) }],
  }));
}

test('writing analysis keeps tips and drops phrasings that are not in the draft', () => {
  const analysis = parseWritingAnalysis({
    works: 'You describe your project clearly.',
    task: 'You mention the project but not the stack.',
    structure: ['Start with what the project does.', 'Use "after that" instead of "then".', 'End with a result.', 'Extra tip'],
    natural: [
      { original: 'It was good.', better: 'It went well.', why: 'More natural for results.' },
      { original: 'not in the draft', better: 'x', why: 'y' },
      { original: 'in a new project', better: 'on a new project', why: 'Duplicate of a correction.' },
    ],
    upgrade: 'I am working on a new project. After that, I will finish it.',
  }, draft, [{ original: 'in a new project', hint: 'h', correction: 'on a new project' }]);

  assert.equal(analysis.structure.length, 3);
  assert.deepEqual(analysis.natural.map((item) => item.original), ['It was good.']);
  assert.equal(analysis.task, 'You mention the project but not the stack.');
  assert.ok(analysis.upgrade.startsWith('I am working on'));
});

test('writing analysis ignores an upgrade identical to the draft and missing fields', () => {
  const analysis = parseWritingAnalysis({ upgrade: draft, structure: 'not a list' }, draft, []);
  assert.equal(analysis.upgrade, '');
  assert.deepEqual(analysis.structure, []);
  assert.deepEqual(analysis.natural, []);
  assert.equal(analysis.works, '');
});

test('retell analysis trims lists and keeps text fields', () => {
  const analysis = parseRetellAnalysis({
    covered: ['README answers three questions', 'install steps', '', 'usage', 'env vars', 'extra'],
    missing: ['troubleshooting section'],
    fluency: 'Round 3 kept the main idea.',
    model: 'A README tells you what a project does.',
  });
  assert.deepEqual(analysis.covered, ['README answers three questions', 'install steps', 'usage', 'env vars']);
  assert.deepEqual(analysis.missing, ['troubleshooting section']);
  assert.equal(parseRetellAnalysis({}).model, '');
});

test('a review keeps the corrections it can check, in order, and drops the others', (t) => {
  const warnings = coachWarnings(t);
  const review = parseReviewResult({
    // Dropped: wrong shape, empty fields, a quote that is not in the draft, no change and a repeated quote.
    corrections: [
      'not an object',
      { ...tense, hint: ' Use the past tense. ', correction: ' Then I finished it. ' },
      { original: 'It was good.', hint: 'This one has no correction.' },
      { ...wordChoice, original: ' ' },
      { ...wordChoice, hint: ' ' },
      { ...wordChoice, correction: '' },
      notInDraft,
      { ...wordChoice, correction: ' It was good. ' },
      { ...tense, correction: 'Then I ended it.' },
      preposition,
    ],
  }, draft, 2);

  // The order is the order of the answer, not the order of the draft.
  assert.deepEqual(review, { corrections: [tense, preposition] });
  // One warning with the numbers only: no text from the learner or from Claude.
  assert.deepEqual(warnings.mock.calls.map((call) => call.arguments), [['Dropped 8 of 10 corrections from Claude']]);
});

test('a quote is repeated only when an earlier correction with the same quote was kept', (t) => {
  coachWarnings(t);
  const review = parseReviewResult({ corrections: [{ ...wordChoice, hint: '' }, wordChoice, { ...wordChoice, correction: 'It was great.' }] }, draft, 2);
  assert.deepEqual(review, { corrections: [wordChoice] });
});

test('a review with too many corrections keeps the first ones up to the limit', (t) => {
  const warnings = coachWarnings(t);
  const corrections = [preposition, tense, wordChoice];

  assert.deepEqual(parseReviewResult({ corrections }, draft, 2), { corrections: [preposition, tense] });
  assert.deepEqual(parseReviewResult({ corrections }, draft, 1), { corrections: [preposition] });
  // A dropped correction does not use a place in the limit.
  assert.deepEqual(parseReviewResult({ corrections: [notInDraft, ...corrections] }, draft, 2), { corrections: [preposition, tense] });
  assert.deepEqual(warnings.mock.calls.map((call) => call.arguments[0]), [
    'Dropped 1 of 3 corrections from Claude',
    'Dropped 2 of 3 corrections from Claude',
    'Dropped 2 of 4 corrections from Claude',
  ]);
});

test('when Claude sent corrections and none can be checked, the review fails or says so', (t) => {
  const warnings = coachWarnings(t);
  // An empty list alone would tell the learner that Claude found no mistakes.
  assert.throws(() => parseReviewResult({ corrections: [notInDraft, null] }, draft, 2), notChecked);
  assert.deepEqual(parseReviewResult({ corrections: [notInDraft, null] }, draft, 2, true), { corrections: [], unchecked: true });
  assert.equal(warnings.mock.callCount(), 2);
  // With one good correction, or with no corrections at all, there is nothing to say.
  assert.deepEqual(parseReviewResult({ corrections: [notInDraft, tense] }, draft, 2, true), { corrections: [tense] });
  assert.deepEqual(parseReviewResult({ corrections: [] }, draft, 2, true), { corrections: [] });
});

test('a review with an empty list is valid, and nothing is logged when nothing is dropped', (t) => {
  const warnings = coachWarnings(t);
  assert.deepEqual(parseReviewResult({ corrections: [] }, draft, 1), { corrections: [] });
  assert.deepEqual(parseReviewResult({ corrections: [preposition, tense] }, draft, 2), { corrections: [preposition, tense] });
  assert.equal(warnings.mock.callCount(), 0);
});

test('a review fails when the answer is not an object or has no list of corrections', () => {
  for (const value of [null, undefined, 'text', 42, [], {}, { corrections: 'none' }, { corrections: { 0: preposition } }]) {
    assert.throws(() => parseReviewResult(value, draft, 2), incomplete, JSON.stringify(value));
  }
});

test('the writing and journal paths keep a partly valid list and the analysis', async (t) => {
  coachWarnings(t);
  claudeReplies(t, {
    works: 'You describe your project clearly.',
    task: '',
    structure: ['End with a result.'],
    natural: [
      { original: 'in a new project', better: 'on a new project', why: 'The same fragment as a correction that was kept.' },
      { original: 'It was good.', better: 'It went well.', why: 'The same fragment as a correction that was dropped.' },
    ],
    upgrade: 'I am working on a new project. Then I finished it. It went well.',
    corrections: [{ ...wordChoice, correction: 'It was good.' }, preposition],
  });

  for (const request of [{ kind: 'writing', text: draft, prompt: 'Describe your project.' }, { kind: 'journal', text: draft }] as const) {
    const review = await reviewWithClaude(request);
    assert.deepEqual(review.corrections, [preposition]);
    // Only a correction that was kept hides the phrasing with the same fragment.
    assert.deepEqual(review.analysis?.natural.map((item) => item.original), ['It was good.']);
    assert.deepEqual(review.analysis?.structure, ['End with a result.']);
    assert.ok(review.analysis?.upgrade.startsWith('I am working on'));
  }
});

test('the retell path keeps the first correction it can check and the retell feedback', async (t) => {
  coachWarnings(t);
  const retell = { covered: ['a new project'], missing: ['the result'], fluency: 'Round 2 was shorter and clear.', model: 'I am working on a new project.' };
  claudeReplies(t, { ...retell, corrections: [notInDraft, tense, wordChoice] });

  assert.deepEqual(await reviewWithClaude({ kind: 'retell', text: draft, prompt: 'A new project' }), { corrections: [tense], retell });
});

test('the retell path keeps the retell feedback when its only correction cannot be checked', async (t) => {
  const warnings = coachWarnings(t);
  const retell = { covered: ['a new project'], missing: ['the result'], fluency: 'Round 2 was shorter and clear.', model: 'I am working on a new project.' };
  claudeReplies(t, { ...retell, corrections: [notInDraft] });

  assert.deepEqual(await reviewWithClaude({ kind: 'retell', text: draft, prompt: 'A new project' }), { corrections: [], unchecked: true, retell });
  assert.equal(warnings.mock.callCount(), 1);
});

test('the writing and journal paths keep the analysis when no correction can be checked', async (t) => {
  const warnings = coachWarnings(t);
  const analysis = { works: 'You describe your project clearly.', task: '', structure: ['End with a result.'], natural: [], upgrade: 'I am working on a new project.' };
  claudeReplies(t, { ...analysis, corrections: [notInDraft] });

  // The screen says "Claude didn't flag any errors" for an empty list, and here Claude did flag one: "unchecked" tells it.
  for (const request of [{ kind: 'writing', text: draft, prompt: 'Describe your project.' }, { kind: 'journal', text: draft }] as const) {
    assert.deepEqual(await reviewWithClaude(request), { corrections: [], unchecked: true, analysis });
  }
  assert.equal(warnings.mock.callCount(), 2);
});

test('the speaking path fails when its only correction cannot be checked', async (t) => {
  coachWarnings(t);
  claudeReplies(t, { corrections: [notInDraft] });

  await assert.rejects(reviewWithClaude({ kind: 'speaking', text: draft, prompt: 'Talk about your project.' }), notChecked);
});

test('the instructions for Claude do not say a fixed level for the learner', async (t) => {
  const claude = claudeReplies(t, { corrections: [], prompt: 'Say that you finished the report yesterday.', answer: 'I finished the report yesterday.' });
  await reviewWithClaude({ kind: 'journal', text: draft });
  for (const kind of ['writing', 'speaking', 'retell'] as const) await reviewWithClaude({ kind, text: draft, prompt: 'A new project' });
  await recallVariantWithClaude({ original: tense.original, correction: tense.correction });

  const systems = claude.mock.calls.map((call) => (JSON.parse(String(call.arguments[1]?.body)) as { system: string }).system);
  assert.equal(new Set(systems).size, 4, 'the journal and the writing reviews share their instructions');
  // "A2–B1 words" is how Claude has to write its comments, for any learner.
  for (const system of systems) assert.doesNotMatch(system, /\b[ABC][12]\b(?!–B1 words| words)/);
});
