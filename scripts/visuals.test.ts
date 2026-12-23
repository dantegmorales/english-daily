import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SESSIONS, WEEKS } from '../src/content';
import type { GrammarNote, Visual } from '../src/content/types';
import { VISUALS } from '../src/content/visuals';
import { dotsOf, markInWords, movedKeys } from '../src/lib/visuals';

const notes: [string, GrammarNote][] = [
  ...WEEKS.map((week, i): [string, GrammarNote] => [`w${i + 1}`, week]),
  ...Object.values(SESSIONS).flatMap((s): [string, GrammarNote][] => (s.grammar ? [[String(s.n), s.grammar]] : [])),
];
const textsOf = (v: Visual): string[] => (v.kind === 'timeline' ? v.marks.map((m) => m.text)
  : v.kind === 'order' ? v.rows.map((row) => row.words.map((w) => w.text).join(' '))
    : v.kind === 'flow' ? v.steps.map((s) => s.text) : v.items.map((x) => x.text));

test('every explanation has one or two drawings, and every drawing has its explanation', () => {
  assert.deepEqual(notes.filter(([, note]) => ![1, 2].includes(note.visuals?.length ?? 0)).map(([key]) => key), []);
  assert.deepEqual(Object.keys(VISUALS).filter((key) => !notes.some(([name]) => name === key)), []);
});

test('the data of the drawings is right', () => {
  const pictures = readFileSync('src/components/Scene.tsx', 'utf8');
  for (const [key, list] of Object.entries(VISUALS)) {
    for (const v of list) {
      const where = `${key} "${v.title}"`;
      const texts = textsOf(v);
      assert.ok(texts.length > 0 && new Set(texts).size === texts.length, `${where}: a sentence is there twice`);
      for (const text of texts) {
        assert.equal(text.split('*').length % 2, 1, `${where}: an odd asterisk in "${text}"`);
        assert.ok(text.split(/\s+/).length <= 14, `${where}: a long sentence, "${text}"`);
      }
      if (v.kind === 'timeline') {
        assert.ok(v.marks.length <= 4, where);
        for (const { at, from, to } of v.marks) {
          assert.ok(at === undefined ? from !== undefined && to !== undefined && from < to : from === undefined && to === undefined, `${where}: use at, or from and to`);
          for (const x of [at, from, to]) assert.ok(x === undefined || (x >= 0 && x <= 100), where);
        }
      } else if (v.kind === 'order') {
        assert.ok(v.rows.length >= 2, where);
        for (const { words } of v.rows) {
          const keys = words.flatMap((w) => w.key ?? []);
          assert.equal(new Set(keys).size, keys.length, `${where}: a key is twice in a row`);
        }
      } else if (v.kind === 'scale') {
        for (const { value } of v.items) assert.ok(value >= 0 && value <= 100, where);
      } else if (v.kind === 'scene') {
        for (const { picture } of v.items) assert.ok(pictures.includes(`  '${picture}': `), `${where}: there is no picture "${picture}"`);
      }
    }
  }
});

test('a mark of time in words', () => {
  assert.equal(markInWords({ text: '', at: 20 }), 'one event in the past');
  assert.equal(markInWords({ text: '', at: 20, unreal: true }), 'Imagined, not real: one event in the past');
  assert.equal(markInWords({ text: '', from: 20, to: 50, open: true }), 'an action that lasts, from the past to now, and it goes on');
  assert.equal(markInWords({ text: '', from: 5, to: 30, repeat: true }), 'again and again, in the past');
  assert.equal(dotsOf(10, 40)[0], 10);
  assert.equal(dotsOf(10, 40).at(-1), 40);
});

test('a word moves when it passes another word', () => {
  const words = (keys: string) => [...keys].map((key) => ({ text: key, key, role: 'other' as const }));
  assert.deepEqual([...movedKeys(words('abc'), words('bac'))].sort(), ['a', 'b']);
  assert.deepEqual([...movedKeys(words('abc'), words('xabc'))], []);
});
