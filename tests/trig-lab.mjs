// The trigonometry laboratory: is every answer true, and written as a textbook writes it?
import assert from 'node:assert/strict';
import test from 'node:test';
import '../modules/kaa-lab/11-trigonometry/trig-math.js';

const T = globalThis.KAALabTrig;
const KS = [[1, 2], [1, 1], [2, 1], [3, 1]];
const levels = fn => [...T.exactValues(fn).map(([v]) => v), -1.2, -0.83, -0.3, 0.07, 0.61, 1.4];
const f = (fn, k, x) => T.value(fn, x * k[0] / k[1]);
// Reads the answer's text back into a number, so the formula itself is checked, not only the drawing.
function read(text, n) {
  const js = text.replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2').replace(/·/g, '*')
    .replace(/\(-1\)ⁿ⁺¹/g, `((-1)**${n + 1})`).replace(/\(-1\)ⁿ/g, `((-1)**${Math.abs(n)})`)
    .replace(/(arcsin|arccos|arctg|arcctg)(?: ([\d.]+)|\(([-\d.]+)\))/g, (_, name, a, b) => `${name}(${a ?? b})`)
    .replace(/(\d)π/g, '$1*π').replace(/πn/g, `π*(${n})`).replace(/π/g, 'Math.PI');
  return Function('arcsin', 'arccos', 'arctg', 'arcctg', `return ${js}`)(Math.asin, Math.acos, Math.atan, v => Math.PI / 2 - Math.atan(v));
}
const cases = run => { for (const fn of T.FUNCTIONS) for (const k of KS) for (const m of levels(fn)) run(fn, k, m, `${fn} ${k.join('/')}x, m = ${m}`); };

test('every root of an equation is a root, and none is missing', () => cases((fn, k, m, name) => {
  const { roots, step, text } = T.solveEquation(fn, m, k);
  for (const root of roots) for (const n of [-2, 0, 1]) assert.ok(Math.abs(f(fn, k, root + n * step) - m) < 1e-6, `${name}: ${root}`);
  // Counts the crossings in one full turn on a fine grid.
  const span = 2 * Math.PI * k[1] / k[0], N = 40000, shift = 0.012345;
  let crossings = 0;
  for (let i = 0; i < N; i++) {
    const [a, b] = [i, i + 1].map(j => f(fn, k, shift + j * span / N) - m);
    if (a * b < 0 && Math.abs(a - b) < 1) crossings++;
  }
  if (T.period(fn) === 2 && Math.abs(Math.abs(m) - 1) < 1e-9) crossings = 1;
  assert.equal(Math.round(roots.length * span / step), crossings, `${name}: ${text}`);
}));

test('the written general solution gives roots too', () => cases((fn, k, m, name) => {
  const { roots, step, text } = T.solveEquation(fn, m, k);
  if (!roots.length) return assert.equal(text, 'x ∈ ∅');
  const formulas = text.includes('±') ? ['', '−'].map(s => text.slice(4).replace('±−', s ? '' : '−').replace('±', s)) : [text.slice(4)];
  const found = new Set();
  for (const formula of formulas) for (let n = -3; n <= 3; n++) {
    const x = read(formula, n);
    assert.ok(Math.abs(f(fn, k, x) - m) < 0.02 * (1 + m * m), `${name}: ${text}, n = ${n}, x = ${x}`);
    found.add(roots.findIndex(root => Math.abs((x - root) / step - Math.round((x - root) / step)) < 0.01));
  }
  assert.equal(found.size, roots.length, `${name}: ${text} misses a family`);
  assert.ok(!found.has(-1), `${name}: ${text}`);
}));

test('an inequality holds exactly inside its answer', () => cases((fn, k, m, name) => {
  for (const sign of ['>', '<', '≥', '≤']) {
    const s = T.solveInequality(fn, sign, m, k);
    const holds = y => ({ '>': y > m, '<': y < m, '≥': y >= m, '≤': y <= m })[sign];
    const span = 2 * Math.PI * k[1] / k[0];
    for (let i = 0; i < 2000; i++) {
      const x = -span + 0.000123 + i * 2 * span / 2000;
      const y = f(fn, k, x);
      if (Math.abs(y - m) < 1e-3 || Math.abs(y) > 200) continue;
      const at = ((x - s.from) % s.step + s.step) % s.step;
      const inside = s.kind === 'interval' ? at < s.to - s.from : s.kind === 'all' || s.kind === 'except';
      assert.equal(inside, holds(y), `${name} ${sign}: ${s.text} at x = ${x}`);
    }
    if (s.kind !== 'interval') continue;
    const [from, to] = s.text.split(/ [<≤] x [<≤] /);
    for (const n of [-1, 0, 2]) {
      assert.ok(Math.abs(read(from, n) - s.from - n * s.step) < 0.02, `${name} ${sign}: ${s.text}`);
      assert.ok(Math.abs(read(to, n) - s.to - n * s.step) < 0.02, `${name} ${sign}: ${s.text}`);
    }
  }
}));

test('answers look as in a textbook', () => {
  const eq = (fn, m, k) => T.solveEquation(fn, m, k).text;
  assert.equal(eq('sin', 0.5), 'x = (−1)ⁿ · π/6 + πn');
  assert.equal(eq('sin', -0.5), 'x = (−1)ⁿ⁺¹ · π/6 + πn');
  assert.equal(eq('sin', 0), 'x = πn');
  assert.equal(eq('sin', 1), 'x = π/2 + 2πn');
  assert.equal(eq('cos', 0.5, [2, 1]), 'x = ±π/6 + πn');
  assert.equal(eq('cos', 0), 'x = π/2 + πn');
  assert.equal(eq('cos', -1), 'x = π + 2πn');
  assert.equal(eq('tg', -1), 'x = −π/4 + πn');
  assert.equal(eq('tg', 0.3), 'x = arctg 0,3 + πn');
  assert.equal(eq('cos', -0.3), 'x = ±arccos(−0,3) + 2πn');
  assert.equal(eq('sin', 2), 'x ∈ ∅');
  const iq = (fn, sign, m) => T.solveInequality(fn, sign, m).text;
  assert.equal(iq('sin', '>', 0.5), 'π/6 + 2πn < x < 5π/6 + 2πn');
  assert.equal(iq('cos', '≤', 0), 'π/2 + 2πn ≤ x ≤ 3π/2 + 2πn');
  assert.equal(iq('tg', '≥', 1), 'π/4 + πn ≤ x < π/2 + πn');
  assert.equal(iq('ctg', '>', 0), 'πn < x < π/2 + πn');
  assert.equal(iq('sin', '≥', 1), 'x = π/2 + 2πn');
  assert.equal(iq('sin', '<', 1), 'x ≠ π/2 + 2πn');
  assert.equal(iq('sin', '>', 1), 'x ∈ ∅');
});
