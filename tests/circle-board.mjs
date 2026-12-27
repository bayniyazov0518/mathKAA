// The Circle Board on the home page: does it measure a drawn line correctly?
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const context = {};
vm.runInNewContext(readFileSync(new URL('../modules/kaa-oray/circle-board.js', import.meta.url), 'utf8'), context);
const { measure } = context.KAAOrayCircle;

const curve = (rx, ry, part = 1, n = 120) => Array.from({ length: n }, (_, i) => {
  const a = 2 * Math.PI * part * i / n;
  return [370 + rx * Math.cos(a), 220 + ry * Math.sin(a)];
});

test('an exact circle scores 100 % and gives π', () => {
  const m = measure(curve(150, 150));
  assert.ok(m.closed);
  assert.equal(m.score, 100);
  assert.ok(Math.abs(m.ratio - Math.PI) < 0.005, `C : d = ${m.ratio}`);
  assert.ok(Math.abs(m.diameter - 15) < 0.02, `d = ${m.diameter}`);
  assert.ok(Math.abs(m.length - 15 * Math.PI) < 0.05, `C = ${m.length}`);
});

test('the direction of drawing does not matter', () => {
  const m = measure(curve(150, 150).reverse());
  assert.ok(m.closed);
  assert.equal(m.score, 100);
});

test('points crowded on one side do not move the centre', () => {
  const points = [...Array(400)].map((_, i) => i < 300 ? i / 300 * Math.PI : Math.PI + (i - 300) / 100 * Math.PI)
    .map(a => [370 + 150 * Math.cos(a), 220 + 150 * Math.sin(a)]);
  const m = measure(points);
  assert.ok(Math.hypot(m.cx - 370, m.cy - 220) < 1);
  assert.equal(m.score, 100);
});

test('the flatter the oval, the lower the score', () => {
  const scores = [150, 135, 110, 80].map(ry => measure(curve(150, ry)).score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.ok(scores[1] < 90 && scores[3] < 40, scores.join());
});

test('a line that is not a closed circle gets no score', () => {
  assert.ok(!measure(curve(150, 150, 0.6)).closed, 'an arc');
  assert.ok(!measure(curve(150, 150, 2)).closed, 'two rounds');
  assert.ok(!measure(Array.from({ length: 60 }, (_, i) => [100 + 8 * i, 200])).closed, 'a straight line');
  assert.ok(measure(curve(20, 20)).small, 'a tiny circle');
  assert.equal(measure([[1, 1], [2, 2]]), null, 'a tap');
  assert.equal(measure(Array(20).fill([5, 5])), null, 'no movement');
});
