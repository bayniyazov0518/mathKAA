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
const context = vm.createContext({ window, TextEncoder, URL, Blob,
  document: { currentScript: { src: 'https://board.invalid/modules/kaa-doska/board-files.js' } } });
for (const file of ['math.js', 'constructions.js', 'formulas.js', 'board-files.js', 'library.js', 'board-data.js', 'geometry.js', 'recorder.js']) {
  vm.runInContext(readFileSync(new URL('../modules/kaa-doska/' + file, import.meta.url), 'utf8'), context);
}
for (const file of ['modules/kaa-lab/catalog-150.js', 'core/lab-registry.js']) {
  vm.runInContext(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), context);
}
const { compile, trace, zeros } = window.KAADoskaMath;
const data = window.KAADoskaData;
const geo = window.KAADoskaGeometry;

test('parameter functions and numerical analysis separate roots from poles', () => {
  const fn = compile('a(x-b)^2+c', { a: 2, b: 0.371, c: 0 });
  assert.ok(Math.abs(zeros(fn, -2, 2)[0] - 0.371) < 1e-7);
  assert.deepEqual(Array.from(zeros(compile('1/(x-0.371)'), -2, 2)), []);
  assert.deepEqual(Array.from(zeros(compile('1e-30/(x-0.371)'), -2, 2)), []);
  assert.deepEqual(Array.from(zeros(() => 1e-13, -2, 2)), []);
  assert.ok(Math.abs(zeros(compile('sqrt(x-0.371)'), -2, 2)[0] - 0.371) < 1e-9);
  assert.deepEqual(Array.from(zeros(compile('(x-0.371)^2+0.000000001'), -2, 2)), []);
  assert.deepEqual(Array.from(zeros(x => x ** 2 - 2 * x, -1, 3)), [0, 2]);
  assert.equal(zeros(() => 0, -1, 1), null);
});

test('drafting geometry constrains direction and measures in graph units', () => {
  const { constrain, metrics, snap } = window.KAADoskaConstructions;
  const a = { x: 0, y: 0 }, b = { x: 96, y: 0 }, c = { x: 0, y: 128 };
  const right = constrain(a, { x: 70, y: 35 }, Math.PI / 2);
  assert.ok(Math.abs(right.x) < 1e-12 && Math.abs(right.y - 35) < 1e-12);
  assert.equal(snap({ x: 94, y: 1 }, [b], 32, 4).x, 96);
  assert.equal(snap({ x: 65, y: 41 }, [], 32, 4).y, 32);
  assert.equal(metrics({ type: 'construction', kind: 'angle', points: [a, b, c] }).angle, 90);
  const triangle = metrics({ type: 'polygon', points: [a, b, c] });
  assert.equal(triangle.area, 6);
  assert.equal(triangle.perimeter, 12);
  assert.equal(metrics({ type: 'construction', kind: 'sector', points: [a, b, c] }).area, 9 * Math.PI / 4);
});

test('formula templates lay out canvas strokes and persist as structured objects', () => {
  const formulas = window.KAADoskaFormulas;
  const lines = [], glyphs = [];
  const ctx = { save() {}, restore() {}, beginPath() {}, moveTo() {}, stroke() {},
    lineTo: (...args) => lines.push(args), measureText: str => ({ width: str.length * 10 }),
    fillText: (...args) => glyphs.push(args) };
  const fraction = { kind: 'fraction', values: ['x', '2'] };
  const layout = formulas.layout(ctx, fraction, 24);
  layout.draw(0, 0);
  assert.equal(lines.length, 1);
  assert.ok(glyphs[0][2] < glyphs[1][2]);
  for (const [kind, fields] of Object.entries(formulas.fields)) {
    const value = { kind, values: fields.map(() => 'x') };
    assert.equal(formulas.valid(value), true);
    assert.ok(formulas.layout(ctx, value, 24).width > 0);
  }
  const book = data.workspace(null, () => {});
  book.patch({ objects: [{ id: 'fraction', type: 'formula', formula: fraction, color: '#2563eb', size: 4, x: 5, y: 2 },
    { id: 'guide', type: 'construction', kind: 'ruler', color: '#2563eb', size: 4, points: [{ x: 0, y: 0 }, { x: 32, y: 0 }] }] });
  data.save(book);
  assert.equal(data.load().pages[0].objects[1].kind, 'ruler');
  storage.clear();
});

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

test('v3.1.0 migrates in order and round-trips pages, viewport and object data', () => {
  const legacy = {
    version: 1,
    bgMode: 'axes',
    snapshot: { src: 'data:image/png;base64,abcd', title: 'LAB', width: 20, height: 10 },
    objects: [
      { type: 'stroke', size: 4, color: '#2563eb', points: [{ x: 12, y: -4 }] },
      { type: 'erase', size: 4, color: '#2563eb', points: [{ x: 12, y: -4 }] }
    ]
  };
  const key = 'mathkaa.kaadoska';
  storage.set(key, JSON.stringify(legacy));
  const migrated = data.load();
  const page = migrated.pages[0];
  assert.equal(migrated.activeId, page.id);
  assert.equal(page.bgMode, 'axes');
  assert.deepEqual(JSON.parse(JSON.stringify(page.snapshot)), legacy.snapshot);
  assert.deepEqual(JSON.parse(JSON.stringify(page.objects.map(({ id, ...obj }) => obj))), legacy.objects);
  assert.notEqual(page.objects[0].id, page.objects[1].id);
  page.viewport = { x: -37, y: 23, zoom: 2 };
  page.objects[0].points[0].pressure = 0.4;
  page.objects[0].pose = { x: 25, y: 4, angle: 0.2, scale: 1.6 };
  page.objects[0].locked = true;
  data.save(migrated);
  assert.equal(JSON.parse(storage.get(key)).version, 4);
  assert.equal(JSON.stringify(data.load()), JSON.stringify(migrated));

  for (const value of ['{', JSON.stringify({ version: 99 }),
    JSON.stringify({ ...legacy, objects: [{ type: 'erase', points: [] }] })]) {
    storage.set(key, value);
    assert.equal(data.load(), null);
    data.save(migrated);
    assert.equal(storage.get(key), value);
  }
  const future = JSON.stringify({ version: 99 });
  storage.set(key, future);
  data.save(migrated);
  assert.equal(storage.get(key), future);
  storage.delete(key);
  const setItem = window.localStorage.setItem;
  window.localStorage.setItem = () => { throw Error('storage full'); };
  assert.doesNotThrow(() => data.save(migrated));
  window.localStorage.setItem = setItem;
});

test('editable projects round-trip images, viewport and legacy version 2', () => {
  const page = data.newPage();
  page.viewport = { x: 12, y: -4, zoom: 1.35 };
  page.objects = [{
    id: 'image', type: 'image', x: 4, y: 5, width: 75, height: 40, size: 3, color: '#2563eb',
    locked: true, src: 'data:image/png;base64,AAAA', pose: { x: 3, y: 4, angle: 0.1, scale: 1.3 }
  }];
  const imported = data.importProject(data.project({ pages: [page], activeId: page.id }));
  assert.deepEqual(JSON.parse(JSON.stringify(imported.pages[0])), JSON.parse(JSON.stringify(page)));
  const older = { ...page, objects: [] };
  assert.equal(data.importProject(JSON.stringify({ version: 2, pages: [older], activeId: older.id })).activeId, page.id);
  assert.equal(data.importProject(JSON.stringify({ version: 3, pages: [older], activeId: older.id })).activeId, page.id);
  page.objects[0].src = 'https://external.invalid/pixel.png';
  assert.equal(data.importProject(data.project({ pages: [page], activeId: page.id })), null);
  assert.equal(data.importProject(JSON.stringify({ version: 99 })), null);
});

test('library admits packaged HTML only and project resources cannot supply URLs', () => {
  const source = 'https://board.invalid/demo/index.html';
  const resolve = window.KAADoskaLibrary.packagedPath;
  const lab001Path = 'modules/kaa-lab/01-arithmetic/LAB-001-natural-numbers.html';
  assert.equal(resolve('lab', lab001Path, source, 'LAB-001')?.href, new URL(lab001Path, source).href);
  assert.equal(resolve('lab', './labs/lab_001.html', source, 'LAB-001'), null);
  for (const lab of window.KAALabCatalog150.LABS_150.filter(item => item.status === 'active' && item.file)) {
    const expected = new URL(lab.file, source);
    assert.equal(resolve('lab', lab.file, source, lab.id)?.href, expected.href, lab.id);
    assert.equal(resolve('lab', lab.file, 'file:///MathKAA/index.html', lab.id)?.href,
      new URL(lab.file, 'file:///MathKAA/index.html').href, lab.id);
  }
  assert.equal(resolve('lab', './labs/lab_006.html', source, 'LAB-007'), null);
  for (const url of ['labs/lab_031.html', 'labs/lab_999.html', 'modules/kaa-lab/01-arithmetic/LAB-001-other.html',
    'labs/%2e%2e/labs/lab_006.html', 'labs/%5clab_006.html', 'https://board.invalid/demo/labs/lab_006.html',
    '//board.invalid/demo/labs/lab_006.html', 'labs/lab_006.html?x=1', 'labs/lab_006.html#x']) {
    assert.equal(resolve('lab', url, source), null, url);
  }
  window.CentralLabRegistry.registerLab({ id: 'LAB-999', status: 'active', file: './labs/lab_999.html' });
  assert.equal(resolve('lab', './labs/lab_999.html', source, 'LAB-999'), null);
  assert.equal(resolve('tool', '01/QR-001.html', source).pathname, '/demo/modules/kaa-qural/01/QR-001.html');
  assert.match(resolve('lesson', 'lessons/Karakalpak sabaq.html', 'file:///MathKAA/index.html').href, /Karakalpak%20sabaq/);
  for (const url of ['https://else.invalid/lessons/x.html', 'javascript:alert(1)', '../modules/kaa-sabaq/lessons/x.html',
    'lessons/%2e%2e/x.html', 'lessons/x.html?returnTo=other', 'lessons/x.html#y', 'lessons/%5c..%5cx.html']) {
    assert.equal(resolve('lesson', url, source), null, url);
  }
  const page = data.newPage();
  page.resources = [{ kind: 'tool', id: 'QR-001' }];
  assert.ok(data.importProject(data.project({ pages: [page], activeId: page.id })));
  page.resources[0].url = 'https://else.invalid/';
  assert.equal(data.importProject(data.project({ pages: [page], activeId: page.id })), null);
});

test('corrupt storage remains downloadable until an explicit recovery write', () => {
  const key = 'mathkaa.kaadoska';
  const raw = '{invalid';
  const board = data.workspace(null, () => {});
  storage.set(key, raw);
  assert.equal(data.load(), null);
  assert.equal(data.save(board), false);
  assert.equal(storage.get(key), raw);
  assert.equal(data.recoverable(), raw);
  assert.equal(data.recover('different', board), false);
  assert.equal(data.recover(raw, board), true);
  assert.equal(data.load().activeId, board.activeId);
  assert.equal(data.recoverable(), null);
  storage.clear();
});

test('PDF export writes a page tree and byte-correct cross-reference', async () => {
  const JPEG = Uint8Array.of(255, 216, 255, 217);
  const spec = { jpeg: JPEG, width: 720, height: 480 };
  const blob = window.KAADoskaFiles.pdf([spec, spec]);
  const raw = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  assert.match(raw, /^%PDF-1\.4/);
  assert.match(raw, /\/Count 2/);
  const offset = Number(/startxref\n(\d+)/.exec(raw)[1]);
  assert.match(raw.slice(offset), /^xref\n0 9/);
  const refs = raw.slice(offset).split('\n').slice(3, 11);
  for (const [index, ref] of refs.entries()) {
    assert.ok(raw.slice(Number(ref.slice(0, 10))).startsWith((index + 1) + ' 0 obj'));
  }
});

test('recorder handles mute, timing, pause, stop and microphone denial', async () => {
  let time = 10, paints = 0, tick, closed = false;
  let lastRecorder, finished;
  const audio = { enabled: true, stopped: false, stop() { this.stopped = true; } };
  const video = { stopped: false, stop() { this.stopped = true; } };
  const tracks = [video];
  const stream = { getTracks: () => tracks, addTrack: track => tracks.push(track) };
  class Recorder {
    static isTypeSupported(type) { return type.startsWith('video/webm'); }
    constructor(_, options) { this.mimeType = options.mimeType; lastRecorder = this; }
    start() { this.state = 'recording'; queueMicrotask(() => this.onstart()); }
    pause() { this.state = 'paused'; }
    resume() { this.state = 'recording'; }
    stop() {
      this.state = 'inactive';
      queueMicrotask(() => {
        this.ondataavailable({ data: new Blob(['board']) });
        this.onstop();
      });
    }
  }
  const surface = { getContext: () => ({}), captureStream: () => stream };
  class MeterContext {
    async resume() {}
    async close() { closed = true; }
    createAnalyser() {
      return { fftSize: 512, getByteTimeDomainData(samples) { samples.fill(144); } };
    }
    createMediaStreamSource() { return { connect() {} }; }
  }
  const env = { MediaRecorder: Recorder, performance: { now: () => time },
    navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [audio], getAudioTracks: () => [audio] }) } },
    AudioContext: MeterContext, setTimeout, clearTimeout, setInterval: fn => { tick = fn; }, clearInterval() {} };
  let state;
  const controller = window.KAADoskaRecorder.create(surface, () => paints++, next => { state = next; },
    (blob, format) => { finished = { blob, format }; }, env);
  await controller.start({ height: 1080, format: 'webm', microphone: true });
  assert.equal(surface.width, 1920);
  assert.equal(paints, 2);
  assert.equal(lastRecorder.state, 'recording');
  time = 200;
  tick();
  assert.ok(state.level > 0);
  controller.mute();
  assert.equal(audio.enabled, false);
  time = 1010;
  controller.pause();
  assert.equal(state.elapsed, 1000);
  time = 1510;
  controller.resume();
  time = 2010;
  controller.stop();
  await new Promise(resolve => queueMicrotask(resolve));
  assert.equal(state.elapsed, 1500);
  assert.equal(finished.format, 'webm');
  assert.equal(await finished.blob.text(), 'board');
  assert.equal(audio.stopped && video.stopped, true);
  assert.equal(closed, true);
  env.navigator.mediaDevices.getUserMedia = async () => { throw { name: 'NotAllowedError' }; };
  await controller.start({ height: 720, format: 'webm', microphone: true });
  assert.equal(state.status, 'recordDenied');
  assert.equal(state.phase, 'idle');
  await controller.start({ height: 720, format: 'mp4', microphone: false });
  assert.equal(state.status, 'recordUnsupported');
  await controller.start({ height: 720, format: 'webm', microphone: false });
  time += 45 * 60 * 1000;
  tick();
  await new Promise(resolve => queueMicrotask(resolve));
  assert.equal(state.status, 'recordLimit');
  assert.equal(state.phase, 'idle');
  assert.equal(state.level, 0);
  assert.equal(surface.width, 1);
});

test('page commands preserve isolation and later viewport navigation', () => {
  const book = data.workspace(null, () => {});
  const first = book.page;
  const second = data.newPage();
  book.changePages([first, second], second.id);
  book.patch({ name: 'A', objects: ['stroke'] });
  book.setViewport({ x: 10, y: 20, zoom: 1.2 }, false);
  book.navigate(first.id);
  assert.equal(book.page.objects.length, 0);
  book.history.undo();
  assert.equal(book.page, second);
  assert.equal(second.objects.length, 0);
  assert.equal(second.viewport.zoom, 1.2);
  book.history.undo();
  assert.equal(book.pages.length, 1);
  book.history.redo();
  book.history.redo();
  assert.equal(book.page.name, 'A');
  assert.equal(book.page.objects[0], 'stroke');
  book.changePages([second, first], second.id);
  assert.equal(book.pages[0], second);
  book.history.undo();
  assert.equal(book.pages[0], first);
});

test('world transforms round-trip and zoom preserves its pointer anchor', () => {
  const view = { cx: 320, cy: 220 };
  const viewport = { x: 17, y: -20, zoom: 1.4 };
  const pixel = { x: 180, y: 330 };
  const anchor = geo.world(view, viewport, pixel);
  const zoomed = geo.anchoredViewport(view, anchor, pixel, 20);
  assert.equal(zoomed.zoom, 4);
  const actual = geo.screen(view, zoomed, anchor);
  assert.ok(geo.distance(actual, pixel) < 1e-9);
  const center = { x: 5, y: 5 };
  const obj = { pose: { x: 10, y: 15, angle: 0, scale: 1 } };
  const moved = geo.dragPose('move', obj, center, center, { x: 10, y: 12 });
  assert.equal(moved.x, 15);
  assert.equal(moved.y, 22);
  const resized = geo.dragPose('resize', obj, center, { x: 25, y: 20 }, { x: 45, y: 20 });
  assert.equal(resized.scale, 3);
  const rotated = geo.dragPose('rotate', obj, center, { x: 25, y: 20 }, { x: 15, y: 30 });
  assert.equal(rotated.angle, Math.PI / 2);
  const point = { x: 10, y: 5 };
  assert.ok(geo.distance(geo.toLocal(geo.toWorld(point, center, rotated), center, rotated), point) < 1e-9);
});
