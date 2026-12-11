import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(path.join(root, file), 'utf8');

function createEnv() {
  const ctx = vm.createContext({
    window: {
      localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      matchMedia: () => ({ matches: false })
    },
    document: {
      documentElement: { getAttribute: () => 'light', lang: 'kaa' }
    },
    performance: { now: () => 0 },
    console
  });
  ctx.window.window = ctx.window;
  return ctx;
}

function runScript(ctx, relPath) {
  new vm.Script(read(relPath), { filename: relPath }).runInContext(ctx);
}

let passed = 0;
function check(name, fn) {
  try {
    const info = fn();
    passed++;
    console.log('PASS ' + name + (info ? ' — ' + info : ''));
  } catch (err) {
    console.error('FAIL ' + name + '\n' + err.stack);
    process.exitCode = 1;
  }
}

const ctx = createEnv();
runScript(ctx, 'core/storage.js');
runScript(ctx, 'modules/kaa-lab/catalog-150.js');
runScript(ctx, 'core/lab-registry.js');
runScript(ctx, 'modules/kaa-qural/tool-registry.js');
runScript(ctx, 'modules/kaa-oray/hero-explorer.js');
runScript(ctx, 'modules/kaa-oray/challenge-bank.js');

check('Explorer resolves only verified active registry models', () => {
  const models = ctx.window.KAAOrayExplorer.resolveRegistryModels();
  assert.ok(models.length >= 8, 'Expected at least 8 verified models');
  const activeLabs = new Set(ctx.window.CentralLabRegistry.getActiveLabs().map((l) => l.id));
  const activeTools = new Set(ctx.window.KAA_TOOLS.filter((t) => t.status === 'active').map((t) => t.id));
  for (const m of models) {
    if (m.sourceType === 'lab') assert.ok(activeLabs.has(m.id), `${m.id} is not active in KAALab`);
    else if (m.sourceType === 'tool') assert.ok(activeTools.has(m.id), `${m.id} is not active in KAAQural`);
    else assert.fail(`Unexpected non-registry model ${m.id}`);
    assert.ok(m.title.kaa && m.title.uz && m.title.ru, `Missing trilingual title for ${m.id}`);
  }
  const modes = new Set(models.map((m) => m.mode));
  assert.ok(modes.has('SVG') && modes.has('Canvas') && modes.has('3D'), 'Expected SVG, Canvas and 3D modes');
  return `${models.length} verified models (${[...modes].join(', ')})`;
});

check('Explorer falls back cleanly to linear y = kx + b when registries are absent', () => {
  const emptyCtx = createEnv();
  runScript(emptyCtx, 'modules/kaa-oray/hero-explorer.js');
  const models = emptyCtx.window.KAAOrayExplorer.resolveRegistryModels();
  assert.equal(models.length, 1);
  assert.equal(models[0].sourceType, 'fallback');
  const inst = models[0].factory(models[0]);
  const svgMock = { innerHTML: '' };
  const r1 = inst.render({ svg: svgMock, state: { p1: 0, p2: 2 } });
  assert.equal(r1.formula, 'y = 2');
  assert.ok(r1.readout.includes('OX: ∅'), 'Horizontal line b != 0 must show OX: ∅');
  const r2 = inst.render({ svg: svgMock, state: { p1: 0, p2: 0 } });
  assert.ok(r2.readout.includes('OX: ∀x ∈ ℝ'), 'Horizontal line y = 0 must show OX: ∀x ∈ ℝ');
  const r3 = inst.render({ svg: svgMock, state: { p1: 2, p2: -4 } });
  assert.equal(r3.formula, 'y = 2x − 4');
  assert.ok(r3.readout.includes('OX: (2; 0)'), 'Slope intercept x-root mismatch');
  return 'Linear fallback & k=0 edge cases verified';
});

check('Challenge bank has exactly 100 distinct, trilingual, categorized challenges', () => {
  const { CATEGORIES, CHALLENGES } = ctx.window.KAAOrayChallengeBank;
  assert.equal(CHALLENGES.length, 100, `Expected 100 challenges, got ${CHALLENGES.length}`);
  assert.equal(CATEGORIES.length, 9, 'Expected 9 categories');
  const validCats = new Set(CATEGORIES.map((c) => c.id));
  const ids = new Set();
  const promptsKaa = new Set();
  const promptsUz = new Set();
  const promptsRu = new Set();
  const catCounts = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  const gradeCounts = { '5-7': 0, '8-9': 0, '10-11': 0 };

  for (let i = 0; i < CHALLENGES.length; i++) {
    const c = CHALLENGES[i];
    const expectedId = `CH-${String(i + 1).padStart(3, '0')}`;
    assert.equal(c.id, expectedId, `Expected ${expectedId}, got ${c.id}`);
    assert.ok(!ids.has(c.id), `Duplicate ID ${c.id}`);
    ids.add(c.id);
    assert.ok(validCats.has(c.category), `Invalid category ${c.category} in ${c.id}`);
    catCounts[c.category]++;
    assert.ok(Object.hasOwn(gradeCounts, c.gradeBand), `Invalid gradeBand ${c.gradeBand} in ${c.id}`);
    gradeCounts[c.gradeBand]++;

    assert.equal(c.options.length, 4, `${c.id} must have 4 options`);
    assert.ok(Number.isInteger(c.answerIndex) && c.answerIndex >= 0 && c.answerIndex < 4, `${c.id} invalid answerIndex`);
    assert.ok(c.visual && typeof c.visual.type === 'string', `${c.id} missing visual.type`);

    for (const lang of ['kaa', 'uz', 'ru']) {
      const t = c.text[lang];
      assert.ok(t && t.title.trim() && t.prompt.trim() && t.explanation.trim(), `${c.id} incomplete ${lang}`);
    }
    assert.ok(!promptsKaa.has(c.text.kaa.prompt), `Duplicate KAA prompt in ${c.id}`);
    assert.ok(!promptsUz.has(c.text.uz.prompt), `Duplicate UZ prompt in ${c.id}`);
    assert.ok(!promptsRu.has(c.text.ru.prompt), `Duplicate RU prompt in ${c.id}`);
    promptsKaa.add(c.text.kaa.prompt);
    promptsUz.add(c.text.uz.prompt);
    promptsRu.add(c.text.ru.prompt);
  }

  for (const [cat, cnt] of Object.entries(catCounts)) {
    assert.ok(cnt >= 10, `Category ${cat} has only ${cnt} puzzles`);
  }
  for (const [gb, cnt] of Object.entries(gradeCounts)) {
    assert.ok(cnt >= 32, `Grade band ${gb} has only ${cnt} puzzles`);
  }
  return `100 unique puzzles | grades=${JSON.stringify(gradeCounts)} | cats=${JSON.stringify(catCounts)}`;
});

check('Mathematical answer audit across all 9 categories', () => {
  const byId = new Map(ctx.window.KAAOrayChallengeBank.CHALLENGES.map((c) => [c.id, c]));
  const answerOf = (id) => {
    const c = byId.get(id);
    const opt = c.options[c.answerIndex];
    return typeof opt === 'object' ? opt.kaa : opt;
  };
  const expected = {
    'CH-001': String((5 * 6) / 2),              // 15
    'CH-002': String(4 * 4 - 3 * 3),            // 7
    'CH-003': '↓',
    'CH-004': String(4 * 4 - 2 * 2),            // 12
    'CH-005': String(6 * 3),                    // 18
    'CH-006': String((25 + 1) / 2),             // 13
    'CH-007': String(2 ** 5),                   // 32
    'CH-008': String(2 * 10 + 2),               // 22
    'CH-009': String(1 + (3 * 4) / 2),          // 7
    'CH-010': '8',                              // Fib(5)
    'CH-011': String((6 * (6 - 3)) / 2),        // 9
    'CH-012': String(5 * 5),                    // 25
    'CH-013': '2',
    'CH-014': '«+» belgisinen',
    'CH-015': '2',
    'CH-016': '5 + 3 = 8',
    'CH-017': '3D tetraedr qurıp',
    'CH-018': 'VI = IV + II',
    'CH-019': '0',
    'CH-020': '5',
    'CH-021': String(2 * 3 * 4),                // 24
    'CH-022': '999',
    'CH-023': '6',
    'CH-024': String(2 ** 3 - 7),               // 1
    'CH-025': String(3 + 2 + 2 + 1),            // 8
    'CH-026': String(9 + 4),                    // 13
    'CH-027': String(27 - 4),                   // 23
    'CH-028': String((3 - 2) ** 3),             // 1
    'CH-029': String(12 * (3 - 2)),             // 12
    'CH-030': String(6 * (3 - 2) ** 2),         // 6
    'CH-031': String(3 + 2 + 1 + 2 + 2 + 1 + 1 + 1 + 1), // 14
    'CH-032': String((4 - 2) ** 3),             // 8
    'CH-033': String(12 * (4 - 2)),             // 24
    'CH-034': String(27 - 7),                   // 20
    'CH-035': '7',
    'CH-036': '4',
    'CH-037': '15',
    'CH-038': '1',
    'CH-039': '5',
    'CH-040': '2',
    'CH-041': '18',
    'CH-042': '6',
    'CH-043': '3',
    'CH-044': '13',
    'CH-045': '15',
    'CH-046': '6',
    'CH-047': '4',
    'CH-048': '2',
    'CH-049': '3',
    'CH-050': '4',
    'CH-051': '9:00',
    'CH-052': '7:40',
    'CH-053': '6',
    'CH-054': 'H',
    'CH-055': '72°',
    'CH-056': '3',
    'CH-057': '8',
    'CH-058': '1/4',
    'CH-059': '2',
    'CH-060': '2',
    'CH-061': '10',
    'CH-062': '1 : 1',
    'CH-063': '12',
    'CH-064': '8',
    'CH-065': 'Yaq, reńler teń emes',
    'CH-066': '5',
    'CH-067': '8',
    'CH-068': String(4 * 4 + 1 * 1),            // 17
    'CH-069': '2 L',
    'CH-070': '6',
    'CH-071': '2',
    'CH-072': '1 L',
    'CH-073': 'Yaq, tek jup litrlar shıǵadı',
    'CH-074': '8 L → 5 L',
    'CH-075': '4 L',
    'CH-076': '3 L',
    'CH-077': 'Awa, EÚUB(8,11)=1',
    'CH-078': '1 L',
    'CH-079': '1 min',
    'CH-080': '4',
    'CH-081': 'Saat boyınsha (↻)',
    'CH-082': 'Tuwrı múyeshlik',
    'CH-083': 'Úshmúyeshlik',
    'CH-084': 'Aylanbaydı (qatıp qaladı)',
    'CH-085': '3',
    'CH-086': '5',
    'CH-087': '10',
    'CH-088': '√5',
    'CH-089': '12',
    'CH-090': '1 úlken halqa',
    'CH-091': '3',
    'CH-092': '10',
    'CH-093': '3',
    'CH-094': 'Eshkini',
    'CH-095': '17',
    'CH-096': '75°',
    'CH-097': '31',
    'CH-098': 'A — ótirikshi, B — rıcar',
    'CH-099': '11',
    'CH-100': 'Sárshembi'
  };
  assert.equal(Object.keys(expected).length, 100, 'All 100 puzzles must be audited');
  for (const [id, want] of Object.entries(expected)) {
    assert.equal(answerOf(id), want, `Math check failed for ${id}: expected ${want}, got ${answerOf(id)}`);
  }
  return `${Object.keys(expected).length} exact mathematical assertions verified`;
});

check('Daily challenge selector is deterministic per date and grade band', () => {
  const bank = ctx.window.KAAOrayChallengeBank;
  const d1 = new Date(2026, 11, 11);
  const a = bank.getDailyChallenge('5-7', d1);
  const b = bank.getDailyChallenge('5-7', d1);
  assert.equal(a.challenge.id, b.challenge.id);
  assert.equal(a.challenge.gradeBand, '5-7');
  const g89 = bank.getDailyChallenge('8-9', d1);
  assert.equal(g89.challenge.gradeBand, '8-9');
  const g1011 = bank.getDailyChallenge('10-11', d1);
  assert.equal(g1011.challenge.gradeBand, '10-11');
  return `${a.challenge.id} / ${g89.challenge.id} / ${g1011.challenge.id}`;
});

console.log(`\nORAY-001 unit checks completed: ${passed} passed.`);

