import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { CHUNKS } = await import('../src/content/chunks');
const { checkCard, matchPhrase, shouldRefreshQueue } = await import('../src/lib/recall');
const { roundCards, schedule, vocabToCard } = await import('../src/lib/srs');
const { addDays, today } = await import('../src/lib/storage');
import type { Card } from '../src/lib/storage';

const vocabCard = (back: string): Card => ({
  id: `v:${back}`,
  kind: 'vocab',
  front: 'definition',
  back,
  session: 2,
  box: 0,
  due: today(),
  reps: 0,
  lapses: 0,
  created: today(),
});

const chunkCard = (back: string): Card => ({
  id: `ch:${back}`,
  kind: 'chunk',
  front: 'when to use it',
  back,
  session: 2,
  box: 0,
  due: today(),
  reps: 0,
  lapses: 0,
  created: today(),
});

test('word cards reject another English word as a spelling slip, while keeping real typos and final -s slips close', () => {
  for (const [term, typed] of [
    ['to skip', 'to ship'],
    ['to waste', 'to taste'],
    ['to match', 'to catch'],
    ['scale', 'stale'],
    ['contract', 'contrast'],
    ['to refuse', 'to reuse'],
    ['noise', 'noisy'],
    ['to memorize', 'to memoize'],
    ['to focus on', 'focus in'],
    ['on purpose', 'in purpose'],
    ['as soon as', 'a soon as'],
  ]) {
    assert.equal(checkCard(vocabCard(term), typed), 'wrong', `${typed} for ${term}`);
  }

  for (const [term, typed] of [
    ['to skip', 'to skipp'],
    ['deployment', 'deploymnt'],
    ['endpoint', 'endpoints'],
    ['to skip', 'to skips'],
    ['to skip', 'skips'],
    ['settings', 'setting'],
    ['to keep (someone) posted', 'keeps me posted'],
  ]) {
    assert.equal(checkCard(vocabCard(term), typed), 'close', `${typed} for ${term}`);
  }

  // A hyphen more or less is never another word.
  assert.notEqual(checkCard(vocabCard('read-only'), 'read only'), 'wrong');
  assert.notEqual(checkCard(vocabCard('read-only'), 'readonly'), 'wrong');

  assert.equal(checkCard(vocabCard('to skip'), 'skip'), 'exact');
  assert.equal(checkCard(vocabCard('endpoint'), 'endpoint'), 'exact');
});

test('phrase cards reject wrong real words such as prepositions, while keeping typos and final -s slips close', () => {
  for (const [phrase, typed] of [
    ['Yesterday I worked on…', 'Yesterday I worked in'],
    ["I'm currently working on…", "I'm currently working at"],
    ["I'm currently working on…", "I'm currently working for"],
    ["I think you're on mute.", "I think you're in mute"],
    ['Could you elaborate on…?', 'Could you elaborate in'],
    ['Looping in… for visibility.', 'Looping on for visibility'],
    ["Happy to hop on a quick call if that's easier.", "Happy to hop in a quick call if that's easier"],
  ]) {
    assert.equal(checkCard(chunkCard(phrase), typed), 'wrong', `${typed} for ${phrase}`);
  }

  for (const [phrase, typed] of [
    ['Yesterday I worked on…', 'Yesterday I workd on'],
    ["I'm currently working on…", "I'm curently working on"],
    ['No blockers on my end.', 'No blocker on my end'],
    ['What are the next steps for…?', 'What are the next step for'],
    ["I'm blocked on…", 'Im blocked on'],
    ["That's a great question. Let me think for a second.", "That's a great question, let me think for a second"],
  ]) {
    assert.equal(matchPhrase(typed, phrase), 'close', `${typed} for ${phrase}`);
  }
});

test('phrase cards ignore inner commas, colons and semicolons', () => {
  assert.equal(matchPhrase('First, then, and finally', 'First…, then…, and finally…'), 'exact');
  assert.equal(matchPhrase('First then and finally', 'First…, then…, and finally…'), 'exact');
  assert.equal(matchPhrase('On the one hand, on the other hand', 'On the one hand…, on the other hand…'), 'exact');
  assert.equal(matchPhrase('On the one hand on the other hand', 'On the one hand…, on the other hand…'), 'exact');
  assert.equal(matchPhrase('In the short term, but in the long run', 'In the short term…, but in the long run…'), 'exact');
  assert.equal(matchPhrase('In the short term but in the long run', 'In the short term…, but in the long run…'), 'exact');
  assert.equal(matchPhrase('Quick heads-up', 'Quick heads-up:…'), 'exact');
  assert.equal(matchPhrase('Quick heads-up: staging is down.', 'Quick heads-up:…'), 'exact');
  assert.equal(matchPhrase('Quick heads-up; staging is down.', 'Quick heads-up:…'), 'exact');
});

test('phrase cards with blanks accept completed sentences with whole-word parts in order', () => {
  for (const [phrase, typed] of [
    ['Yesterday I worked on…', 'Yesterday I worked on the login page.'],
    ["I'm blocked on…", "I'm blocked on the API"],
    ["I've opened a PR for… and it's ready for review.", "I've opened a PR for the user roles guard and it's ready for review."],
    ["Just to play devil's advocate,…", "Just to play devil's advocate, X"],
    ['Quick heads-up:…', 'Quick heads up: staging is down.'],
    ['What does… stand for?', 'What does SLO stand for?'],
    ['What does… stand for?', "What does SLO stand for? I've seen it in tickets."],
    ['Is… in scope for this sprint?', 'Is dark mode in scope for this sprint, or should I leave it for later?'],
    ["I'm on track to finish… by…", "I'm on track to finish the CSV export by Thursday."],
    ['First…, then…, and finally…', 'First we validate the input, then we save it, and finally we send the email.'],
    ['On the one hand…, on the other hand…', 'On the one hand, SSR helps SEO; on the other hand, it adds server costs.'],
    ['In the short term…, but in the long run…', 'In the short term it is faster, but in the long run it will be harder to maintain.'],
    ["We'd gain… at the cost of…", "We'd gain flexibility at the cost of a more complex deploy."],
  ]) {
    assert.equal(matchPhrase(typed, phrase), 'exact', `${typed} for ${phrase}`);
  }

  // Whole words and order matter, and complete phrases without a blank do not accept extra words.
  for (const [phrase, typed] of [
    ['Yesterday I worked on…', 'Yesterday I worked online.'],
    ["I've been working as a… for…", "I've been working as a developer forever."],
    ['First…, then…, and finally…', 'First we validate, then we save it.'],
    ['First…, then…, and finally…', 'First we validate, and finally we send, then we save.'],
    ['Yesterday I worked on…', 'Yesterday I worked in the login page.'],
    ['First…, then…, and finally…', 'First we build it, than we test it, and finally we ship it.'],
    ['No blockers on my end.', 'No blockers on my end today.'],
  ]) {
    assert.equal(matchPhrase(typed, phrase), 'wrong', `${typed} for ${phrase}`);
  }

  // Small spelling slips and final -s slips still count as close inside completed sentences.
  for (const [phrase, typed] of [
    ['Yesterday I worked on…', 'Yesterday I workd on the login page.'],
    ['What are the next steps for…?', 'What are the next step for the migration?'],
    ['First…, then…, and finally…', 'First we build it, then we test it, and finaly we ship it.'],
  ]) {
    assert.equal(matchPhrase(typed, phrase), 'close', `${typed} for ${phrase}`);
  }

  // Every phrase with a blank in the phrase library accepts a completed sentence.
  const withBlank = CHUNKS.filter((chunk) => /…|\.\.\./.test(chunk.phrase));
  assert.ok(withBlank.length > 100);
  for (const chunk of withBlank) {
    const completed = chunk.phrase.replace(/…|\.\.\./g, ' the payment service');
    assert.equal(matchPhrase(completed, chunk.phrase), 'exact', `${chunk.id}: ${completed}`);
  }
});

test('roundCards drops cards that are no longer due, while keeping the first pos reviewed cards', () => {
  const day = today();
  const due = (id: string, offset = 0): Card => ({
    ...vocabToCard({ id, term: id, es: id, def: id, example: id }, 1),
    due: addDays(day, offset),
  });
  const queue = ['a', 'b', 'c'];

  // Card 'b' reviewed elsewhere today (due tomorrow): dropped from the rest of the round.
  const reviewedB = { a: due('a', -1), b: schedule(due('b'), 'again'), c: due('c', 0) };
  assert.deepEqual(roundCards(queue, 0, reviewedB, day), ['a', 'c'], 'drops non-due card ahead of pos');
  assert.deepEqual(roundCards(queue, 1, reviewedB, day), ['a', 'c'], 'drops current card when graded elsewhere');

  // Card 'a' already reviewed in this round (i < pos): stays in the list so counts stay right.
  const reviewedA = { a: schedule(due('a'), 'good'), b: due('b'), c: due('c') };
  assert.deepEqual(roundCards(queue, 1, reviewedA, day), ['a', 'b', 'c'], 'keeps already reviewed cards');

  // Card 'c' reviewed elsewhere while typing on 'b' at pos 1: 'b' stays at pos 1, 'c' leaves.
  const reviewedC = { a: schedule(due('a'), 'good'), b: due('b'), c: schedule(due('c'), 'good') };
  assert.deepEqual(roundCards(queue, 1, reviewedC, day), ['a', 'b']);

  // All remaining cards reviewed elsewhere: only the already reviewed prefix remains.
  const reviewedRest = { a: schedule(due('a'), 'good'), b: schedule(due('b'), 'again'), c: schedule(due('c'), 'good') };
  assert.deepEqual(roundCards(queue, 1, reviewedRest, day), ['a']);
});

test('shouldRefreshQueue rebuilds only at position 0 with no saved attempt', () => {
  assert.equal(shouldRefreshQueue(null, 0), true);
  assert.equal(shouldRefreshQueue([], 0), true, 'empty saved queue from an earlier day');
  assert.equal(shouldRefreshQueue(['a', 'b'], 0), true, 'saved queue with no attempt yet');
  assert.equal(shouldRefreshQueue(['a'], 0, { pos: 0, typedText: '', match: null, revealed: false }), true, 'cleared input has no attempt');

  assert.equal(shouldRefreshQueue(['a', 'b'], 1), false, 'past card 0');
  assert.equal(shouldRefreshQueue(['a', 'b'], 0, undefined, 1), false, 'older progress past card 0');
  assert.equal(shouldRefreshQueue(['a'], 0, { pos: 0, typedText: 'to sk', match: null, revealed: false }), false, 'typed text saved');
  assert.equal(shouldRefreshQueue(['a'], 0, { pos: 0, typedText: '', match: null, revealed: true, attempt: 'skipped' }), false, 'revealed card');
  assert.equal(shouldRefreshQueue(['a'], 0, { pos: 0, typedText: 'skip', match: 'exact', revealed: false }), false, 'checked answer');
  assert.equal(shouldRefreshQueue(['a'], 0, { pos: 0, typedText: '', match: null, revealed: false, repairPick: 1 }), false, 'repair choice saved');
  assert.equal(shouldRefreshQueue(['a'], 0, { pos: 0, typedText: '', match: null, revealed: false, tileOrder: [0] }), false, 'tile order saved');
  assert.equal(shouldRefreshQueue(['a'], 0, { pos: 0, typedText: '', match: null, revealed: false, variant: { prompt: 'p', answer: 'a' } }), false, 'variant saved');
});

test('phrase cards accept British spelling, also in a completed sentence', () => {
  assert.equal(matchPhrase('Give me a second to organise my thoughts.', 'Give me a second to organize my thoughts.'), 'exact');
  assert.equal(matchPhrase("What's the expected behaviour when the user is offline?", "What's the expected behavior when…?"), 'exact');
  assert.equal(matchPhrase("What's the expected behavior if the user is offline?", "What's the expected behavior when…?"), 'wrong');
  assert.equal(matchPhrase('Yesterday I worked', 'Yesterday I worked on…'), 'wrong');
});
