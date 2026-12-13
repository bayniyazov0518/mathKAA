import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

async function scripts(file) {
  const html = await readFile(new URL('../modules/kaa-qural/' + file, import.meta.url), 'utf8');
  return Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), match => match[1]);
}
const plain = value => JSON.parse(JSON.stringify(value));

test('QR-025 live percentage function, zero and independent rounding', async () => {
  const [source] = await scripts('04/QR-025.html');
  const body = source.match(/function percent\(n,total\)\{[^{}]+\}/)?.[0];
  assert(body);
  const percent = vm.runInNewContext('(' + body + ')');
  for (let a = 0; a < 20; a++) for (let b = 0; b < 20; b++) for (let c = 0; c < 20; c++) {
    const total = a + b + c;
    const values = [a, b, c].map(n => percent(n, total));
    assert(Math.abs(values.reduce((sum, n) => sum + n, 0) - (total ? 100 : 0)) < 1e-9);
  }
  assert.deepEqual([12, 5, 3].map(n => percent(n, 20)), [60, 25, 15]);
  assert.deepEqual([1, 1, 1].map(n => percent(n, 3).toFixed(1)), ['33.3', '33.3', '33.3']);
});

test('QR-032 candidate parity, medians, modes, missing ratings and safe CSV', async () => {
  const [source] = await scripts('04/QR-032.html');
  assert.equal(createHash('sha256').update(source.trim()).digest('hex'), '0396afebff5ae073e17b3afa033bd377fb5250769a77b709573815d2b07e5869');
  const context = vm.createContext({});
  vm.runInContext(source, context);
  const m = context.JuwmaqMath;
  assert.deepEqual(plain(m.stats([1, 2, 2, 4, 5, null])), {
    n: 5, counts: [1, 2, 0, 1, 1], percent: [20, 40, 0, 20, 20], median: 2, modes: [2], mean: 2.8
  });
  assert.equal(m.stats([2, 4]).median, 3);
  assert.deepEqual(plain(m.stats([1, 5]).modes), [1, 5]);
  assert.equal(m.stats([null, 6]).median, null);
  assert(m.valid({ title: 'Legacy', mode: 'custom', questions: ['Question'], responses: [{ rating: null, answers: ['Text'] }] }));
  assert(!m.valid({ title: 'Bad', mode: 'custom', questions: ['Question'], responses: [{ rating: 9, answers: ['Text'] }] }));
  assert.equal(m.csv('=1+1'), '"\'=1+1"');
});

test('QR-033 geometry validates, intersects, clips, and unions focus zones', async () => {
  const [source] = await scripts('05/QR-033.html');
  const context = vm.createContext({});
  vm.runInContext(source, context);
  const m = context.SpotMath;
  const a = { shape: 'ellipse', x: 480, y: 270, rx: 100, ry: 50 };
  const b = { shape: 'rect', x: 550, y: 270, rx: 80, ry: 35 };
  assert(m.validZone(a));
  assert(!m.validZone({ ...a, shape: 'circle' }));
  assert(!m.validZone({ ...a, x: NaN }));
  assert.deepEqual(plain(m.intervals([a], 270)), [[380, 580]]);
  assert.deepEqual(plain(m.intervals([a, b], 270)), [[380, 630]]);
  assert.deepEqual(plain(m.intervals([{ ...b, x: 5 }], 270)), [[0, 85]]);
  assert.deepEqual(plain(m.intervals([a], 340)), []);
  assert.equal(m.move(a, -10, 650).x, 0);
  assert.equal(m.move(a, -10, 650).y, 540);
  assert.deepEqual(plain(m.fit(400, 100)), { x: 0, y: 150, width: 960, height: 240 });
  assert.match(m.overlay([a]), /M0 0H960V2H0Z/);
});