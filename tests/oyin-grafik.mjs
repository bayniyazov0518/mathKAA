// Checks the levels of the KAAOyın game "Juldızlı grafik": every level can be won and every text exists in three languages.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../modules/kaa-oyin/games/grafik/math.js';

const G = globalThis.GrafikMath;
const data = JSON.parse(readFileSync(new URL('../modules/kaa-oyin/games/grafik/levels.json', import.meta.url), 'utf8'));
const LANGS = ['kaa', 'uz', 'ru'];
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

near(G.value('linear', { k: -2, b: 3 }, 4), -5);
near(G.value('vertex', { a: -0.5, m: -1, n: 4 }, 3), -4);
near(G.value('zeros', { a: 0.5, p: -2, q: 4 }, 0), -4);
near(G.value('exponent', { a: 0.5, m: 1, n: -5 }, -2), 3);
near(G.value('sine', { A: 4, k: 2, c: -1 }, Math.PI / 4), 3);

const text = html => html.replace(/<[^>]+>/g, '');
assert.equal(text(G.formula('linear', { k: -1, b: -2 })), 'y = −x − 2');
assert.equal(text(G.formula('linear', { k: 0, b: 0 })), 'y = 0');
assert.equal(text(G.formula('vertex', { a: -0.5, m: -1, n: 0 })), 'y = −0,5(x + 1)²');
assert.equal(text(G.formula('zeros', { a: 1, p: 3, q: 0 })), 'y = x(x − 3)');
assert.equal(text(G.formula('zeros', { a: 2, p: 0, q: 0 })), 'y = 2x²');
assert.equal(text(G.formula('sine', { A: -1, k: 1, c: 0 })), 'y = −sin x');
assert.equal(G.piLabel(-1.5), '−3π/2');

const uiKeys = Object.keys(data.ui.kaa).sort();
LANGS.forEach(l => assert.deepEqual(Object.keys(data.ui[l]).sort(), uiKeys, `ui.${l}`));

const ids = new Set();
let count = 0;
for (const chapter of data.chapters) {
  for (const texts of [chapter.name, chapter.hint, ...Object.values(chapter.analysis)]) {
    LANGS.forEach(l => assert.ok(texts[l]?.trim(), `${chapter.id}: ${l} text is missing`));
  }
  for (const level of chapter.levels) {
    assert.ok(!ids.has(level.id), `${level.id}: id is repeated`);
    ids.add(level.id);
    chapter.params.forEach(def => {
      for (const p of [chapter.start, level.solution]) {
        assert.ok(G.paramValues(def).includes(p[def.id]), `${level.id}: ${def.id} cannot be set to ${p[def.id]}`);
      }
    });
    level.stars.forEach(([x, y]) => {
      const at = G.toBoard(chapter, G.starX(chapter, x), y);
      assert.ok(at.x > 0 && at.x < G.W && at.y > 0 && at.y < G.H, `${level.id}: a star is off the board`);
    });
    assert.ok(G.launch(chapter, level, level.solution).win, `${level.id}: the solution does not win`);
    assert.ok(!G.launch(chapter, level, chapter.start).win, `${level.id}: the start position already wins`);
    count++;
  }
}
console.log(`KAAOyın grafik: ${count} levels pass.`);
