import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const scope = { window: {} };
for (const file of ['tool-registry.js', 'shared/catalog-search.js']) {
  runInNewContext(read('modules/kaa-qural/' + file), scope);
}
const { filter } = scope.KAAQuralSearch;
const tools = scope.window.KAA_TOOLS;
const ids = (search, extra) => Array.from(filter(tools, {
  search, category: 'all', status: 'all', favOnly: false, favorites: [], ...extra
}), tool => tool.id);

test('catalog search normalizes IDs, all language titles, category labels and multiword terms', () => {
  for (const query of ['038', 'QR038', 'qr – 038', 'suwretke aliw', 'Rasmga olish', 'Снимок', '  dıqqattı  kaakadr  ']) {
    assert.deepEqual(ids(query), ['QR-038'], query);
  }
  for (const [query, id] of [['olshe','QR-024'], ['saykes','QR-029'], ['salistir','QR-039']]) {
    assert(ids(query).includes(id), query);
  }
  assert(ids('ГЕОМЕТРИЧЕСКИЕ ИНСТРУМЕНТЫ').includes('QR-021'));
  assert.deepEqual(ids('<img src=x>'), []);
});

test('search intersects categories, status and favorites with stable canonical IDs', () => {
  assert.deepEqual(ids('QR-038', {category:'4', status:'active', favOnly:true, favorites:['QR-038','QR-039']}), ['QR-038']);
  for (const filters of [{category:'0'}, {status:'coming-soon'}, {favOnly:true, favorites:['QR-039']}]) {
    assert.deepEqual(ids('QR-038', filters), []);
  }
  assert.equal(ids('').length,40);
  assert.equal(ids('',{status:'active'}).length,40);
});

test('QR-038 crop bounds are direction-independent, integer aligned and within image bounds', () => {
  const source = read('modules/kaa-qural/05/QR-038.html');
  const rect = runInNewContext(source.match(/function rect\(a,b\)\{[^\n]+/)[0] + ';rect');
  const first = {x:4,y:2,w:17,h:59};
  for (const points of [[[4.2,2.9],[20.1,60.2]], [[20.1,60.2],[4.2,2.9]]]) {
    assert.deepEqual({...rect(...points)},first);
  }
  assert.deepEqual({...rect([0,0],[2400,999])},{x:0,y:0,w:2400,h:999});
});

test('QR-039 triangle, rectangle and circle ratios follow k squared', () => {
  const source = read('modules/kaa-qural/05/QR-039.html');
  const core = source.match(/function area\([^}]+\}/)[0] + source.match(/function metrics\([^}]+\}/)[0];
  const metrics = runInNewContext(core + ';metrics');
  for (const [type,expected] of [['triangle',18],['rect',24],['circle',9*Math.PI]]) {
    for (const k of [.5,1,1.4,1.8,2]) {
      const [a,b,ratio]=metrics(type,k);
      assert(Math.abs(a-expected)<1e-10);
      assert(Math.abs(b-expected*k*k)<1e-10);
      assert(Math.abs(ratio-k*k)<1e-10);
    }
  }
});
