import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const storage = new Map();
const window = {
  localStorage: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value)
  }
};
const context = vm.createContext({ window });
for (const file of ['math.js', 'board-data.js']) {
  vm.runInContext(readFileSync(new URL('../modules/kaa-doska/' + file, import.meta.url), 'utf8'), context);
}
const { compile, trace } = window.KAADoskaMath;
const data = window.KAADoskaData;

test('parser keeps mathematical precedence, functions and implicit multiplication', () => {
  assert.equal(compile('f(X) = -X^2 + 2^3^2 + 2x(x+1)')(3), 527);
  assert.equal(compile('2^(-2) + 2^-2')(0), 0.5);
  assert.equal(compile('2(x+1)3 + x2 + (x)(x)')(2), 26);
  assert.equal(compile('y=sin(pi/2)+cos(0)+tan(0)+abs(-2)+sqrt(4)+log(100)+ln(e)')(0), 9);
  assert.equal(compile('2π + 1e-3')(0), 2 * Math.PI + 0.001);
  assert.ok(Number.isNaN(compile('sqrt(x-2)')(1)));
  assert.equal(compile('1/(x-1)')(1), Infinity);
});

test('parser rejects invalid syntax and JavaScript constructs', () => {
  for (const expr of ['', '1+', 'sin()', 'cos(1,2)', 'x.constructor', 'x=1',
    'Math.sin(x)', 'globalThis', 'alert(1)', '2**3', '2..4', '2 3', '1e999',
    'sin x', '() => x', 'x/*x*/', '('.repeat(513)]) {
    assert.equal(compile(expr), null, expr);
  }
});

function graphSegments(expr) {
  const segments = [];
  let from;
  trace({
    moveTo(x, y) { from = { x, y }; },
    lineTo(x, y) {
      const to = { x, y };
      segments.push([from, to]);
      from = to;
    }
  }, compile(expr), -100.5, 100, 32);
  return segments;
}

test('plotter breaks at off-sample poles and undefined domains', () => {
  for (const [expr, pole] of [['1/(x-0.37)', 0.37 * 32], ['tan(x)', Math.PI * 16],
    ['1/x^2', 0]]) {
    const segments = graphSegments(expr);
    assert.ok(segments.some(([, b]) => b.x < pole));
    assert.ok(segments.some(([a]) => a.x > pole));
    assert.ok(!segments.some(([a, b]) => a.x < pole && b.x > pole), expr);
  }
  const root = graphSegments('sqrt(x)');
  assert.ok(root.length > 0);
  assert.ok(root.every(([a]) => a.x >= 0));
  assert.ok(graphSegments('1000x').some(([a, b]) => a.x < 0 && b.x > 0));
});

test('commands undo and redo in order and a new command discards redo', () => {
  const board = [];
  let changes = 0;
  const history = data.history(() => changes++);
  const add = value => history.run({ apply: () => board.push(value), revert: () => board.pop() });
  add('stroke');
  add('erase');
  history.run({ apply: () => { board.length = 0; }, revert: () => board.push('stroke', 'erase') });
  history.undo();
  assert.deepEqual(board, ['stroke', 'erase']);
  history.undo();
  assert.deepEqual(board, ['stroke']);
  history.redo();
  assert.deepEqual(board, ['stroke', 'erase']);
  add('graph');
  assert.equal(history.redoCount, 0);
  assert.equal(history.undoCount, 3);
  assert.equal(changes, 7);
});

test('versioned storage preserves ordered erase strokes and rejects invalid saves', () => {
  const board = {
    bgMode: 'axes',
    snapshot: { src: 'data:image/png;base64,abcd', title: 'LAB', width: 20, height: 10 },
    objects: [{ type: 'erase', size: 4, color: '#2563eb', points: [{ x: 12, y: -4 }] }]
  };
  data.save(board);
  assert.deepEqual(JSON.parse(JSON.stringify(data.load())), board);
  const key = 'mathkaa.kaadoska';
  for (const value of ['{', JSON.stringify({ ...board, version: 99 }),
    JSON.stringify({ ...board, version: 1, objects: [{ type: 'erase', points: [] }] })]) {
    storage.set(key, value);
    assert.equal(data.load(), null);
  }
  const setItem = window.localStorage.setItem;
  window.localStorage.setItem = () => { throw Error('storage full'); };
  assert.doesNotThrow(() => data.save(board));
  window.localStorage.setItem = setItem;
});
