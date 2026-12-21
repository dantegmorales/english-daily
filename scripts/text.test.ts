import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hintGivesAnswer, pickWordOrder, wordCount } from '../src/lib/text';
import { SESSIONS, PLAN, isSaturday } from '../src/content';

test('a gap hint that shows the answer is detected', () => {
  assert.equal(hintGivesAnswer('went (past of go)', ['went']), true);
  assert.equal(hintGivesAnswer('past of "go"', ['went']), false);
  assert.equal(hintGivesAnswer('use "have been" + -ing', ['have been working']), false);
  assert.equal(hintGivesAnswer("don't + verb", ["don't"]), true);
  assert.equal(hintGivesAnswer('an article', ['a']), false, 'a word inside another word is not a leak');
});

test('Word order sentences are short enough for tiles on a phone', () => {
  const long: string[] = [];
  for (const n of PLAN) {
    const s = SESSIONS[n];
    if (n === 1 || isSaturday(n) || !s.reading.length) continue;
    const sentence = pickWordOrder(s.reading, s.vocab.map((v) => v.term));
    assert.ok(wordCount(sentence) >= 6, `S${n}: ${sentence}`);
    if (wordCount(sentence) > 12) long.push(`S${n} (${wordCount(sentence)})`);
  }
  // A reading without a short sentence uses its shortest one.
  assert.ok(long.length <= 3, long.join(', '));
});
