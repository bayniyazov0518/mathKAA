import assert from 'node:assert/strict';
import test from 'node:test';
import '../modules/kaa-qural/04/qr-031-model.js';

const m = globalThis.KAABulitModel;
const make = (counts = [5, 3, 2]) => ({
  id: 'fixture', title: 'Túsinikler', source: '', stop: '', language: 'kaa', sensitive: false,
  words: counts.map((count, i) => ({ word: ['algebra', 'geometriya', 'statistika'][i], count, weight: 1 })),
  settings: { ...m.defaults }
});

test('5, 3, 2 gives exact counts, proportions and percentages', () => {
  const data = m.analysis(make());
  assert.equal(data.total, 10);
  assert.deepEqual(data.rows.map(row => row.count), [5, 3, 2]);
  assert.deepEqual(data.rows.map(row => row.relative), [.5, .3, .2]);
  assert.deepEqual(data.rows.map(row => row.percentage), [50, 30, 20]);
  assert.deepEqual(data.modes, ['algebra']);
});

test('4, 4, 2 has two modes and equal sizes despite different priorities', () => {
  const project = make([4, 4, 2]);
  project.words[1].weight = 8;
  const data = m.analysis(project);
  assert.deepEqual(new Set(data.modes), new Set(['algebra', 'geometriya']));
  const sizes = data.rows.map(row => m.fontSize(row.count, 4, 16, 80));
  assert.equal(sizes[0], sizes[1]);
  assert(sizes[1] > sizes[2]);
  assert(sizes[2] > m.fontSize(1, 4, 16, 80));
  assert.equal(m.fontSize(1, 1, 16, 80), 16);
});

test('Empty and all-zero projects have finite statistics and clear omissions', () => {
  assert.deepEqual(m.analysis(make([])), { rows: [], total: 0, ignored: 0, modes: [] });
  const data = m.analysis(make([0, 0, 0]));
  assert.deepEqual(data.modes, []);
  assert(data.rows.every(row => !row.relative && !row.percentage));
  const layout = m.layout(data.rows, m.defaults, () => assert.fail('zero word was measured'));
  assert.equal(layout.placed.length, 0);
  assert(layout.omitted.every(row => row.reason === 'zero'));
});

test('NFC, Karakalpak casing, internal apostrophes, Uzbek letters and Russian words', () => {
  const source = 'A\u0301LEM álem Ǵ ń Ó Ú Í ı İ i ОТНОШЕНИЕ отношение O‘ZBEK o\'zbek oʻ g’ so\u2019z — \' "a"';
  assert.deepEqual(m.tokenize(source), ['ÁLEM', 'álem', 'Ǵ', 'ń', 'Ó', 'Ú', 'Í', 'ı', 'İ', 'i',
    'ОТНОШЕНИЕ', 'отношение', 'OʻZBEK', 'oʻzbek', 'oʻ', 'gʻ', 'soʻz', 'a']);
  const project = { ...make([]), words: m.sourceRows(source), stop: 'Ǵ, Ó' };
  const counted = m.analysis(project);
  assert.equal(counted.ignored, 2);
  for (const term of ['álem', 'ı', 'i', 'отношение', 'oʻzbek']) {
    assert.equal(counted.rows.find(row => row.word === term).count, 2, term);
  }
  assert.equal(m.analysis({ ...project, sensitive: true }).ignored, 2);
  assert.equal(m.analysis({ ...project, sensitive: true }).rows.find(row => row.word === 'ÁLEM').count, 1);
  assert.equal(m.word('two words'), null);
  assert.equal(m.word('Ǵárezsiz'), 'Ǵárezsiz');
  assert.equal(m.word('o\'zbek'), 'oʻzbek');
});

test('Every shape is deterministic and reports measured words that cannot fit', () => {
  const rows = [...m.analysis(make()).rows, ...Array.from({ length: 40 }, (_, i) => ({
    word: 'term' + i, count: 1, weight: 1
  })), { word: 'a'.repeat(250), count: 5, weight: 1 }];
  const measure = (word, size) => ({ x: 0, y: -size * .8, width: size * .58 * word.length, height: size });
  for (const shape of m.layouts) {
    const prefs = { ...m.defaults, shape, width: 540, height: 340, seed: 19 };
    const packed = m.layout(rows, prefs, measure);
    assert.deepEqual(m.layout(rows, prefs, measure), packed, shape);
    assert(packed.placed.length > 3, shape);
    assert(packed.omitted.some(row => row.word.length === 250 && row.reason === 'noFit'));
    assert.equal(packed.placed.length + packed.omitted.length, rows.length);
    for (const [i, row] of packed.placed.entries()) {
      assert(m.boundary(shape, prefs.width, prefs.height)(row.box));
      assert(m.contains(m.bounds(0, 0, prefs.width, prefs.height), row.box));
      assert(packed.placed.slice(0, i).every(other => !m.intersects(row.box, other.box)));
    }
  }
  const a = m.layout(rows, m.defaults, measure);
  const b = m.layout(rows, { ...m.defaults, seed: 32 }, measure);
  assert.notDeepEqual(a.placed.map(row => [row.x, row.y, row.angle]), b.placed.map(row => [row.x, row.y, row.angle]));
});

test('Placement cap classifies unattempted words explicitly', () => {
  const rows = Array.from({ length: 160 }, (_, i) => ({ word: 'v' + i, count: 1, weight: 1 }));
  const result = m.layout(rows, m.defaults, () => ({ x: 0, y: -8, width: 16, height: 8 }));
  assert.equal(result.omitted.filter(item => item.reason === 'limit').length, 10);
  assert.equal(result.placed.length + result.omitted.length, rows.length);
});

test('Invalid counts, priorities, dimensions, duplicate keys and malformed JSON are rejected', () => {
  const input = make();
  assert.deepEqual(m.parse(JSON.stringify({ format: 'MathKAA.QR-031', version: 1, project: input })), input);
  assert.equal(m.parse('{'), null);
  assert.equal(m.parse(JSON.stringify({ format: 'MathKAA.QR-031', version: 2, project: input })), null);
  for (const key of ['weight', 'count']) {
    for (const value of [-1, 1.5, '3', null, 1000001, Infinity]) {
      const altered = structuredClone(input);
      altered.words[0][key] = value;
      assert.equal(m.validate(altered), null);
    }
  }
  assert.equal(m.validate({ ...input, settings: { ...input.settings, font: 'external' } }), null);
  assert.equal(m.validate({ ...input, settings: { ...input.settings, width: 9000 } }), null);
  assert.equal(m.validate({ ...input, words: [input.words[0], input.words[0]] }), null);
  assert.equal(m.sourceRows('k'.repeat(257)), null);
  assert.equal(m.csv([['Ǵárezsiz', '=1+1', 'a"b']]), '\uFEFF"Ǵárezsiz","\'=1+1","a""b"\r\n');
});
