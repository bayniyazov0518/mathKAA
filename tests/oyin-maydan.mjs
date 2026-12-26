// Checks the rules and texts of the KAAOyın game "Maydan iyelew" and plays complete games in every mode.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../modules/kaa-oyin/games/maydan/math.js';

const M = globalThis.MaydanMath;
const data = JSON.parse(readFileSync(new URL('../modules/kaa-oyin/games/maydan/content.json', import.meta.url), 'utf8'));
const LANGS = ['kaa', 'uz', 'ru'];

const uiKeys = Object.keys(data.ui.kaa).sort();
LANGS.forEach(l => assert.deepEqual(Object.keys(data.ui[l]).sort(), uiKeys, `ui.${l}`));
data.modes.forEach(m => LANGS.forEach(l => assert.ok(m.name[l] && m.task[l], `${m.id}: ${l} text is missing`)));

assert.deepEqual(M.shapes({ type: 'sides', a: 3, b: 5 }), [[3, 5], [5, 3]]);
assert.deepEqual(M.shapes({ type: 'sides', a: 4, b: 4 }), [[4, 4]]);
assert.deepEqual(M.shapes({ type: 'area', v: 12 }), [[1, 12], [2, 6], [3, 4], [4, 3], [6, 2], [12, 1]]);
assert.deepEqual(M.shapes({ type: 'perimeter', v: 10 }), [[1, 4], [2, 3], [3, 2], [4, 1]]);

const empty = M.newBoard(data.board);
const { cols, rows } = data.board;
assert.equal(M.placeError(empty, 0, { x: 0, y: 0, w: 3, h: 2 }), null);
assert.equal(M.placeError(empty, 0, { x: 1, y: 0, w: 3, h: 2 }), 'first');
assert.equal(M.placeError(empty, 1, { x: cols - 2, y: rows - 1, w: 2, h: 1 }), null);
const one = M.place(empty, 0, { x: 0, y: 0, w: 3, h: 2 });
assert.equal(M.placeError(one, 0, { x: 2, y: 1, w: 2, h: 2 }), 'busy');
assert.equal(M.placeError(one, 0, { x: 3, y: 2, w: 2, h: 2 }), 'touch', 'a corner is not a side');
assert.equal(M.placeError(one, 0, { x: 3, y: 1, w: 2, h: 2 }), null);
assert.equal(M.score(one, 0), 6);

let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
for (const mode of data.modes) {
  const values = mode.values || [];
  values.forEach(v => assert.ok(M.moves(empty, 0, { type: mode.id, v }).length, `${mode.id} ${v} does not fit the board`));
  let wins = [0, 0], turns = 0;
  for (let n = 0; n < 60; n++) {
    let board = empty, passes = 0;
    const sum = [0, 0];
    for (let turn = 0; turn < data.rounds * 2 && passes < 4; turn++) {
      const task = M.makeTask(mode, random), p = turn % 2;
      const r = M.computerMove(board, p, task, random);
      if (!r) { passes++; continue; }
      passes = 0; turns++;
      assert.ok(M.fits(task, r) && !M.placeError(board, p, r));
      board = M.place(board, p, r);
      sum[p] += r.w * r.h;
    }
    assert.deepEqual([M.score(board, 0), M.score(board, 1)], sum);
    if (sum[0] !== sum[1]) wins[sum[0] > sum[1] ? 0 : 1]++;
  }
  console.log(`${mode.id}: 60 games, ${(turns / 60).toFixed(1)} moves on average, wins ${wins.join(':')}`);
}
