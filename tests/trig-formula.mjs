// A function typed by hand: is it read as written, and is every answer true?
import assert from 'node:assert/strict';
import test from 'node:test';
import '../modules/kaa-lab/11-trigonometry/trig-math.js';
import '../modules/kaa-lab/11-trigonometry/trig-formula.js';

const F = globalThis.KAALabFormula;
const { sin, cos, tan, PI, sqrt, abs } = Math;
const at = (text, x) => F.build(F.read(text)).f(x);

test('typed text is read as it is meant', () => {
  const cases = {
    'sin x': x => sin(x), 'sinx': x => sin(x), '2sin2x': x => 2 * sin(2 * x), 'sin 2x cos 3x': x => sin(2 * x) * cos(3 * x),
    'sin²x': x => sin(x) ** 2, 'sin^2 x': x => sin(x) ** 2, 'sin(x)^2': x => sin(x) ** 2, 'sin x²': x => sin(x * x), 'cos x/2': x => cos(x) / 2, 'cos(x/2)': x => cos(x / 2),
    '−sin(−x)': x => sin(x), '3,5cos(2x − π/3) + 1': x => 3.5 * cos(2 * x - PI / 3) + 1, 'tg x · ctg 2x': x => tan(x) / tan(2 * x),
    '√3 sin x − cos x': x => sqrt(3) * sin(x) - cos(x), '√(1 + sin x)': x => sqrt(1 + sin(x)), '|sin x| + |cos x|': x => abs(sin(x)) + abs(cos(x)),
    'x sin x': x => x * sin(x), 'sin(x + 30°)': x => sin(x + PI / 6), 'sin х': x => sin(x), '1/(2 + cos x)': x => 1 / (2 + cos(x)), 'sin 2·x': x => sin(2 * x), '2 - 3 - sin x': x => -1 - sin(x),
    '-x^2': x => -x * x, 'arcsin(sin x)': x => Math.asin(sin(x)), 'sin cos x': x => sin(cos(x)), 'sin πx': x => sin(PI * x), 'sin^2 x + cos^2 x': () => 1
  };
  for (const [text, f] of Object.entries(cases)) for (const x of [0.3, 1.1, 2.9]) {
    assert.ok(abs(at(text, x) - f(x)) < 1e-12 || Number.isNaN(f(x)), text);
    // What the page writes back must mean the same.
    const again = F.write(F.read(text));
    assert.ok(abs(at(again, x) - f(x)) < 1e-12 || Number.isNaN(f(x)), `${text} → ${again}`);
  }
  assert.equal(F.build(F.read('a sin(bx)'), { a: 3, b: 2 }).f(0.4), 3 * sin(0.8));
  assert.deepEqual(F.paramsOf(F.read('a sin(bx) + c')), ['a', 'b', 'c']);
});

test('broken or foreign text is refused', () => {
  for (const text of ['', 'sin', 'sin x +', '(sin x', 'sin x)', '|sin x', 'alert(1)', 'x; x', 'constructor', 'window', '2 = 3 = 4', 'sin x'.padEnd(90, '+1')]) assert.throws(() => F.readLine(text), text);
});

test('a line with a sign is split', () => {
  assert.equal(F.readLine('2sin x >= √3').sign, '≥');
  assert.ok(abs(F.readLine('2sin x >= √3').level - sqrt(3)) < 1e-12);
  assert.equal(F.readLine('y = sin x').sign, undefined);
  const both = F.readLine('sin x = cos x');
  assert.equal(F.solve(F.build(both.tree), '=', both.level).text, 'x = π/4 + πn');
});

test('answers', () => {
  const say = line => { const { tree, sign, level } = F.readLine(line); return F.solve(F.build(tree), sign, level).text; };
  assert.equal(say('2cos x = 1'), 'x = ±π/3 + 2πn');
  assert.equal(say('sin x + cos x = 0'), 'x = 3π/4 + πn');
  assert.equal(say('sin²x = 1'), 'x = π/2 + πn');
  assert.equal(say('sin²x + cos²x = 1'), 'x ∈ ℝ');
  assert.equal(say('tg x · ctg x = 1'), 'x ≠ πn/2'); // everywhere it exists
  assert.equal(say('sin x = 2'), 'x ∈ ∅');
  assert.equal(say('sin 2x / sin x = 0'), 'x = π/2 + πn');
  assert.equal(say('sin 2x / cos x = 0'), 'x = πn');
  assert.equal(say('sin πx = 0'), 'x = n');
  assert.equal(say('sin x · cos x > 0'), 'πn < x < π/2 + πn');
  assert.equal(say('sin²x > 0'), 'x ≠ πn');
  assert.equal(say('sin²x ≤ 0'), 'x = πn');
  assert.equal(say('sin x = 1/3').startsWith('x ≈ '), true);
  assert.equal(say('√(sin x) ≥ 0'), '2πn ≤ x ≤ π + 2πn');
  assert.equal(say('1/sin x > 0'), '2πn < x < π + 2πn');
  assert.match(say('x + sin x = 0'), /^\[.*\]: x = 0$/);
  assert.match(say('sin x + cos x = 1.2'), /^x ≈ /);
});

test('every answer holds against the function itself', () => {
  const formulas = ['sin x + cos x', '2sin x − cos 2x', 'sin x + sin(3x)/3', 'sin²x − cos x', 'tg x + ctg x', 'tg²x', '|sin x| + cos x', 'sin x cos 2x', '√(1 + 2cos x)', '1/(1 + sin²x)', 'sin(x/2) + cos(x/3)', 'cos(2x + π/3) + 1/2', 'x/3 + sin 2x', 'sin(x²)', 'tg x − 2sin x', '1/cos x', 'sin 5x + sin 4x', 'sin(cos x)', 'tg(x/2) sin x', '3'];
  for (const text of formulas) for (const level of [-1, -0.37, 0, 0.5, sqrt(2) / 2, 1, 1.5, 3]) for (const sign of ['=', '>', '<', '≥', '≤']) {
    const built = F.build(F.read(text));
    const s = F.solve(built, sign, level);
    const name = `${text} ${sign} ${level}: ${s.text}`;
    const mod = (x, p) => ((x % p) + p) % p;
    for (const root of s.roots) if (s.kind !== 'except') assert.ok(abs(built.f(root) - level) < 1e-4, name);
    const N = 3001;
    let before = NaN;
    for (let i = 0; i < N; i++) {
      const x = -2 * PI + 0.00077 + i * (4 * PI - 0.002) / N;
      const y = built.f(x);
      if (sign === '=') {
        // A crossing between two samples needs a root there.
        if ((before - level) * (y - level) < 0 && abs(y - before) < 0.5) {
          const w = 4 * PI / N;
          assert.ok(s.kind === 'all' || s.kind === 'except' || s.roots.some(r => { const d = built.period ? mod(x - r + 1e-6, s.gap) : x - r + 1e-6; return d >= 0 && d <= w + 2e-6; }), `${name} misses a root near ${x}`);
        }
        before = y;
        continue;
      }
      if (abs(y - level) < 1e-3 || abs(y) > 300) continue;
      const inside = s.kind === 'all' || s.kind === 'except' || s.list.some(({ from, to }) => (built.period ? mod(x - from, built.period) < to - from : x > from && x < to));
      assert.equal(inside, { '>': y > level, '<': y < level, '≥': y >= level, '≤': y <= level }[sign], `${name} at ${x}`);
    }
  }
});
