import assert from 'node:assert/strict';
import test from 'node:test';
import '../modules/kaa-qural/04/qr-030-math.js';

const { survey, stats, validate, compare, sector, parse, csv, option, limit } = globalThis.KAAPikirMath;
const fixture = votes => survey('Statistika', 'Qaysı tema?', ['Algebra', 'Geometriya', 'Statistika'], votes);
const near = (actual, expected, tolerance = 1e-9) => assert(Math.abs(actual - expected) <= tolerance, `${actual} ≈ ${expected}`);

test('A. Frequencies, percentages, angles and mode for 10, 20 and 30', () => {
  const result = stats(fixture([10, 20, 30]));
  assert.equal(result.total, 60);
  assert.equal(result.max, 30);
  assert.equal(result.min, 10);
  assert.deepEqual(result.modes, ['Statistika']);
  assert.deepEqual(result.rows.map(row => row.votes), [10, 20, 30]);
  assert.deepEqual(result.rows.map(row => row.angle), [60, 120, 180]);
  result.rows.forEach((row, index) => near(row.percentage, [100 / 6, 100 / 3, 50][index]));
});

test('B. Zero total produces finite zero frequencies and no mode', () => {
  const result = stats(fixture([0, 0, 0]));
  assert.deepEqual(result.modes, []);
  assert.equal(result.total, 0);
  assert(result.rows.every(row => row.relative === 0 && row.percentage === 0 && row.angle === 0));
});

test('C. Three equal positive frequencies are tied modes', () => {
  const result = stats(fixture([5, 5, 5]));
  assert.deepEqual(result.modes, ['Algebra', 'Geometriya', 'Statistika']);
  assert.deepEqual(result.rows.map(row => row.angle), [120, 120, 120]);
});

test('D. Multiple-answer denominators remain separate', () => {
  const item = { ...fixture([15, 10, 5]), mode: 'multiple', respondents: 20 };
  assert(validate(item));
  const result = stats(item);
  assert.deepEqual(result.rows.map(row => row.respondentPercentage), [75, 50, 25]);
  assert.deepEqual(result.rows.map(row => row.angle), [180, 120, 60]);
  result.rows.forEach((row, index) => near(row.percentage, [50, 100 / 3, 100 / 6][index]));
  assert(stats({ ...item, respondents: null }).rows.every(row => row.respondentPercentage === null));
  for (const invalid of [0, 14, -5, 20.5, Infinity, '20', limit + 1]) assert.equal(validate({ ...item, respondents: invalid }), null);
  assert(validate({ ...item, respondents: 40 }), 'respondents may abstain from selecting an answer');
});

test('E. Invalid counts, duplicate category IDs and unsafe colors are rejected', () => {
  for (const votes of [-1, 3.5, Infinity, NaN, '', null, '5', limit + 1]) {
    const invalid = fixture([0, 0, 1]);
    invalid.options[0].votes = votes;
    assert.equal(validate(invalid), null, String(votes));
  }
  const malformed = fixture([1, 2, 3]);
  malformed.options[0].color = 'url(https://example.com)';
  assert.equal(validate(malformed), null);
  malformed.options[0].color = '#abcdef';
  malformed.options[1].id = malformed.options[0].id;
  assert.equal(validate(malformed), null);
  assert(validate(fixture([limit, 0, 0])));
});

test('F. Full-precision totals and independent SVG geometry', () => {
  const result = stats(fixture([1, 1, 1]));
  assert.equal(result.rows.map(row => row.percentage.toFixed(2)).join(','), '33.33,33.33,33.33');
  near(result.rows.reduce((sum, row) => sum + row.percentage, 0), 100);
  assert.match(sector(0, 90, 10), /^M 0 -10 A 10 10 0 0 1 10 0 L 0 0 Z$/);
  assert.match(sector(90, 360, 10), /A 10 10 0 1 1 0 -10/);
  assert.equal(sector(40, 40, 10), '');
  assert.equal((sector(0, 360, 10).match(/ A /g) || []).length, 2);
  assert.equal((sector(0, 360, 10, 5).match(/ A /g) || []).length, 4);
  assert.match(sector(0, 360, 10, 5), /A 5 5 0 0 0/);
});

test('G. Changed order and labels retain identity, while missing and zero differ', () => {
  const before = fixture([10, 0, 20]);
  const after = structuredClone(before);
  after.options = [after.options[1], after.options[0], option('Jańa variant', 3, 0)];
  after.options[1].label = 'Ámeliy algebra';
  const rows = compare(after, before);
  assert.equal(rows[0].absolute, 0);
  assert.equal(rows[0].points, 0);
  assert.equal(rows[1].then.label, 'Algebra');
  assert.equal(rows[1].now.label, 'Ámeliy algebra');
  near(rows[1].points, 200 / 3);
  assert.equal(rows[2].then, undefined);
  assert.equal(rows[2].absolute, null);
  assert.equal(rows[3].now, undefined);
  assert.equal(rows[3].absolute, null);
  assert.equal(compare(after, { ...before, mode: 'multiple' })[1].points, null);
  assert.equal(compare(after, { ...before, options: before.options.map(item => ({ ...item, votes: 0 })) })[1].points, null);
});

test('JSON round-trip preserves Unicode and CSV neutralizes spreadsheet formula prefixes', () => {
  const original = fixture([0, 1, 2]);
  original.options[0].label = 'Ǵárezsiz 😃';
  const wrapped = { format: 'MathKAA.QR-030', version: 1, survey: original };
  assert.deepEqual(parse(JSON.stringify(wrapped)), original);
  assert.equal(parse(JSON.stringify({ ...wrapped, version: 2 })), null);
  assert.equal(parse('{"format":'), null);
  assert.equal(csv([['Ǵárezsiz', ' =1+1', '+1', '-1', '@SUM(1)', 'a"b', -1]]),
    '\uFEFF"Ǵárezsiz","\' =1+1","\'+1","\'-1","\'@SUM(1)","a""b","-1"\r\n');
});
