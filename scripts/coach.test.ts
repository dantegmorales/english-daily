import assert from 'node:assert/strict';
import test from 'node:test';
import { parseRetellAnalysis, parseWritingAnalysis } from '../server/coach';

const draft = 'I am working in a new project. Then I finish it. It was good.';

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
