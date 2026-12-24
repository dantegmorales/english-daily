import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { AppState, Card, SessionRecord } from '../src/lib/storage';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.worker')) return { format: 'module', source: 'export default "";', shortCircuit: true };
    return nextLoad(url, context);
  },
});

Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { fixToCard, hasCard, parseFixes } = await import('../src/lib/srs');
const { importCoachFeedback, parseCoachFeedback } = await import('../src/lib/feedback');
const { getState, setState } = await import('../src/lib/storage');

const now = new Date().toISOString();
const record = (n: number): SessionRecord => ({ n, startedAt: now, seconds: 0, score: {}, wrong: [] });
const stateWith = (cards: Record<string, Card>, records: Record<number, SessionRecord> = {}): AppState =>
  ({ v: 1, records, cards } as AppState);

test('short fix ids stay unchanged and long fixes with the same start get distinct ids', () => {
  const short = fixToCard('I am agree', 'I agree', 2);
  assert.equal(short.id, 'fix:i agree');

  const exact60 = 'a'.repeat(60);
  assert.equal(fixToCard('x', exact60, 2).id, `fix:${exact60}`);

  const a = fixToCard(
    'When I started working on this project two years ago, the team have five developers',
    'When I started working on this project two years ago, the team had five developers',
    2,
  );
  const b = fixToCard(
    'When I started working on this project two years ago, the team didn\'t had tests',
    'When I started working on this project two years ago, the team didn\'t have tests',
    2,
  );
  assert.notEqual(a.id, b.id);
  assert.ok(a.id.startsWith('fix:when i started working on this project two years ago, the te:'));
  assert.ok(b.id.startsWith('fix:when i started working on this project two years ago, the te:'));
  assert.equal(a.id, fixToCard('other wrong', a.back, 3).id);

  // Old saved long card under the 60-character id counts as already in the deck only for the same back text.
  const legacyId = `fix:${a.back.toLowerCase().slice(0, 60)}`;
  const deck = { [legacyId]: { ...a, id: legacyId } };
  assert.equal(hasCard(deck, a), true);
  assert.equal(hasCard(deck, b), false);
  assert.equal(hasCard({ [short.id]: short }, short), true);

  // importCoachFeedback skips the old long card and adds the different long card.
  setState(() => stateWith(deck, { 2: record(2) }));
  const text = [
    'SCORE: 4/5',
    'FIXES:',
    `❌ ${a.front} → ✅ ${a.back}`,
    `❌ ${b.front} → ✅ ${b.back}`,
  ].join('\n');
  assert.equal(importCoachFeedback(text, { n: 2, kind: 'writing' }), true);
  const saved = getState().cards;
  assert.equal(Object.keys(saved).length, 2);
  assert.equal(hasCard(saved, a), true);
  assert.equal(hasCard(saved, b), true);
  assert.equal(saved[a.id], undefined);
  assert.ok(saved[b.id]);
});

test('parseFixes keeps leading sentence numbers and removes only list marks and numbers', () => {
  const rows = [
    ['❌ 3 tests is failing → ✅ 3 tests are failing', '3 tests is failing', '3 tests are failing'],
    ['❌ 2 years ago I start → ✅ 2 years ago, I started', '2 years ago I start', '2 years ago, I started'],
    ['❌ 1.5 seconds is too long → ✅ 1.5 seconds are too long', '1.5 seconds is too long', '1.5 seconds are too long'],
    ['❌ 10 users is online → ✅ 10 users are online', '10 users is online', '10 users are online'],
    ['1. ❌ 3 tests is failing → ✅ 3 tests are failing', '3 tests is failing', '3 tests are failing'],
    ['2) ❌ 2 years ago I start → ✅ 2 years ago, I started', '2 years ago I start', '2 years ago, I started'],
    ['- ❌ I am agree → ✅ I agree', 'I am agree', 'I agree'],
    ['1.❌ I am agree → ✅ I agree', 'I am agree', 'I agree'],
    ['1 - ❌ I am agree → ✅ I agree', 'I am agree', 'I agree'],
    ['1.I am agree → I agree', 'I am agree', 'I agree'],
    ['2) 3 tests is failing → 3 tests are failing', '3 tests is failing', '3 tests are failing'],
  ] as const;
  for (const [input, front, back] of rows) {
    const cards = parseFixes(input, 2);
    assert.equal(cards.length, 1, input);
    assert.equal(cards[0].front, front, input);
    assert.equal(cards[0].back, back, input);
  }
});

test('parseFixes removes bold marks before trimming and outer quotes without breaking inner quotes', () => {
  const rows = [
    ['"I am agree" → "I agree"', 'I am agree', 'I agree'],
    ['“I am agree” → “I agree”', 'I am agree', 'I agree'],
    ["'I don't know' → 'I didn't know'", "I don't know", "I didn't know"],
    ['**❌ I am agree** → **✅ I agree**', 'I am agree', 'I agree'],
    ['**❌ "I am agree"** → **✅ "I agree"**', 'I am agree', 'I agree'],
    ['"I am agree → I agree"', 'I am agree', 'I agree'],
    ["'I don't know → I didn't know'", "I don't know", "I didn't know"],
    ["❌ This is my parent's → ✅ This is my parents'", "This is my parent's", "This is my parents'"],
    ['❌ He said "hello" → ✅ He said "hi"', 'He said "hello"', 'He said "hi"'],
    ['❌ The button says "Save" → ✅ The button says "Submit"', 'The button says "Save"', 'The button says "Submit"'],
  ] as const;
  for (const [input, front, back] of rows) {
    const cards = parseFixes(input, 2);
    assert.equal(cards.length, 1, input);
    assert.equal(cards[0].front, front, input);
    assert.equal(cards[0].back, back, input);
  }
});

test('parseFixes keeps corrections that change only capital letters', () => {
  const cards = parseFixes('❌ I work on monday → ✅ I work on Monday', 2);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].front, 'I work on monday');
  assert.equal(cards[0].back, 'I work on Monday');

  // An identical line is still ignored.
  assert.equal(parseFixes('❌ I work on Monday → ✅ I work on Monday', 2).length, 0);
});

test('parseCoachFeedback reads score variants and keeps refusing invalid scores', () => {
  const cases: Array<[string, 'speaking' | 'writing', number | undefined]> = [
    ['SCORE: 4/5.', 'speaking', 4],
    ['SCORE: 4/5. Good job', 'speaking', 4],
    ['SCORE: 4/5 - good', 'speaking', 4],
    ['SCORE: 4/50', 'speaking', undefined],
    ['SCORE: 4/5.5', 'speaking', undefined],
    ['SCORE: 4/5,5', 'speaking', undefined],
    ['📊 SCORE: 4/5', 'speaking', 4],
    ['Final score: 4/5', 'speaking', 4],
    ['Your score: 4/5', 'speaking', 4],
    ['SCORE: 4 (good)', 'speaking', 4],
    ['SCORE: 4 (out of 10)', 'speaking', undefined],
    ['Part B: SCORE: 4/5', 'writing', 4],
    ['Part B (writing) SCORE: 4/5', 'writing', 4],
    ['SCORE: 4/5\nPart A: correct\nPart B: good job', 'writing', 4],
    ['Part A: SCORE: 3/5\nPart B: good job', 'writing', undefined],
    ['Part A: SCORE: 3/5\nPart B: SCORE: 4/5', 'writing', 4],
    ['SCORE: 4/5\nPart A: correct\nPart B: SCORE: 5/5', 'writing', 5],
  ];
  for (const [text, kind, expected] of cases) {
    assert.equal(parseCoachFeedback(text, 2, kind).score, expected, JSON.stringify({ text, kind }));
  }
});

test('parseCoachFeedback reads close correction variants and ignores non-correction arrows outside FIXES', () => {
  const variants = [
    'SCORE: 4/5\nFIXES:\n❌ I am agree\n→ ✅ I agree',
    'SCORE: 4/5\nFIXES:\n❌ I am agree\n=> ✅ I agree',
    'SCORE: 4/5\n❌ I am agree\n→ ✅ I agree',
    'SCORE: 4/5\nFIXES:\n❌ I am agree ✅ I agree',
    'SCORE: 4/5\nFIXES:\n❌ I am agree => ✅ I agree',
    'SCORE: 4/5\nFIXES:\n❌ I am agree ➡️ ✅ I agree',
    'SCORE: 4/5\nFIXES:\n❌ I am agree ⟶ ✅ I agree',
    'SCORE: 4/5\nFIXES:\n❌ I am agree – ✅ I agree',
    'SCORE: 4/5\nFIXES:\n| ❌ I am agree | ✅ I agree |',
    'SCORE: 4/5\nFIXES:\n❌ I am agree →\n✅ I agree',
    'SCORE: 4/5\nFIXES:\n| ❌ You said | ✅ Better | Why |\n|---|---|---|\n| ❌ I am agree | ✅ I agree | agree is a verb |',
  ];
  for (const text of variants) {
    const parsed = parseCoachFeedback(text, 2, 'speaking');
    assert.equal(parsed.score, 4, text);
    assert.equal(parsed.cards.length, 1, text);
    assert.equal(parsed.cards[0].front, 'I am agree', text);
    assert.equal(parsed.cards[0].back, 'I agree', text);
  }

  // Arrows outside FIXES that are not ❌/✅ corrections must not become cards.
  const nonFixes = [
    'SCORE: 4/5\nTIP: If x => y, return early.',
    'SCORE: 4/5\nGo to Settings → Theme to change colors.',
    'SCORE: 4/5\nFIXES:\n❌ I am agree → ✅ I agree\n📊 SCORE: 4/5\nSee docs → API.',
  ];
  assert.equal(parseCoachFeedback(nonFixes[0], 2, 'speaking').cards.length, 0);
  assert.equal(parseCoachFeedback(nonFixes[1], 2, 'speaking').cards.length, 0);
  // Marks without an arrow are a correction only inside FIXES.
  assert.equal(parseCoachFeedback('SCORE: 4/5\n❌ Articles ✅ Past tense', 2, 'speaking').cards.length, 0);
  assert.equal(parseCoachFeedback('SCORE: 4/5\nFIXES:\n❌ = what you said ✅ = better version', 2, 'speaking').cards.length, 0);
  // A correction can start with the words of a score line.
  const score = parseCoachFeedback('SCORE: 4/5\nFIXES:\n❌ Your score are good\n✅ Your score is good\nHe go → He goes', 2, 'speaking');
  assert.deepEqual(score.cards.map((card) => card.back), ['Your score is good', 'He goes']);
  const third = parseCoachFeedback(nonFixes[2], 2, 'speaking');
  assert.equal(third.score, 4);
  assert.equal(third.cards.length, 1);
  assert.equal(third.cards[0].back, 'I agree');
});
