import assert from 'node:assert/strict';
import { test } from 'node:test';
import { endLabels } from '../src/lib/endLabels';

// The plot of the scores chart: 19 sessions from x = 40 to x = 592, scores 1 to 5 from y = 192 to y = 12.
const x = (i: number) => 40 + (i * 552) / 18;
const y = (v: number) => 192 - ((v - 1) / 4) * 180;
const plot = { left: 40, right: 720, top: 0, bottom: 192 };
const line = (name: string, values: (number | null)[]) => ({ name, values });
const flat = (value: number, until = 19) => Array.from({ length: 19 }, (_, i) => (i < until ? value : null));

test('the lines that reach the last point have their labels in one column, 14px apart or more', () => {
  const labels = endLabels([line('Speaking', flat(4)), line('Writing', flat(4.1)), line('Other', flat(2))], x, y, plot);
  assert.deepEqual(labels.map((label) => label.name), ['Writing', 'Speaking', 'Other']);
  assert.ok(labels.every((label) => label.x === x(18) + 10 && label.anchor === 'start'));
  assert.ok(labels[1].y - labels[0].y >= 14, 'two lines at almost the same height do not share a place');
  // A stack at the bottom moves up, so it stays over the labels of the axis.
  const low = endLabels([line('A', flat(1)), line('B', flat(1)), line('C', flat(1))], x, y, plot);
  assert.ok(Math.max(...low.map((label) => label.y)) <= plot.bottom - 2);
});

test('a line that ends earlier has its label where the other line does not pass', () => {
  // The last session is a short text: it has a writing score and no speaking score.
  const writing: number[] = [...Array.from({ length: 16 }, () => 4), 4.5, 4.5, 4];
  const [write, speak] = endLabels([line('Speaking', flat(4, 18)), line('Writing', writing)], x, y, plot);
  assert.deepEqual([write.name, write.x, write.y], ['Writing', x(18) + 10, y(4)]);
  assert.equal(speak.name, 'Speaking');
  // To the right of its last point, the label would cover the end of the writing line.
  assert.notDeepEqual([speak.x, speak.y], [x(17) + 10, y(4)]);
  const left = speak.anchor === 'start' ? speak.x : speak.x - 'Speaking'.length * 6.3;
  const covers = (px: number, py: number) => px > left - 4 && px < left + 'Speaking'.length * 6.3 + 4 && py > speak.y - 12 && py < speak.y + 9;
  assert.equal(writing.some((v, i) => covers(x(i), y(v))), false, 'no point of the other line is under the label');
});

test('a line that ends earlier and has free room keeps its label at its right', () => {
  const [other, early] = endLabels([line('Dictation', flat(2, 6)), line('Reading', flat(4.5))], x, y, plot);
  assert.equal(other.name, 'Reading');
  assert.deepEqual(early, { name: 'Dictation', x: x(5) + 10, y: y(2), anchor: 'start' });
});

test('a label with no free place is left out, and a chart with no data has no labels', () => {
  // Five lines fill every place around the end of the short one.
  const crowd = [1.7, 2, 2.3, 2.6].map((v, i) => line(`L${i}`, flat(v)));
  const labels = endLabels([line('A long name that needs room', flat(2.15, 9)), ...crowd], x, y, plot);
  assert.deepEqual(labels.map((label) => label.name).sort(), ['L0', 'L1', 'L2', 'L3']);
  assert.deepEqual(endLabels([line('Speaking', flat(4, 0))], x, y, plot), []);
  assert.deepEqual(endLabels([], x, y, plot), []);
});
