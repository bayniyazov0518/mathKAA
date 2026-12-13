import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const localTool = new URL('../modules/kaa-qural/04/QR-031.html', import.meta.url);
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_QR031_SCREENSHOTS;
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = pathname.slice(1) || 'index.html';
    if (relative.split('/').some(part => part.startsWith('.') || part.includes('\\'))) return response.writeHead(400).end();
    const file = path.join(root, relative);
    response.writeHead(200, { 'Content-Type': (mime[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' });
    response.end(await readFile(file));
  } catch {
    if (!response.headersSent) response.writeHead(404);
    response.end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const tool = origin + '/modules/kaa-qural/04/QR-031.html';
if (screenshots) await mkdir(screenshots, { recursive: true });

let browser;
let passed = 0;
const errors = [];

async function check(name, run, options = {}, init) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('dialog', dialog => dialog.accept());
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['http:', 'https:'].includes(url.protocol) || url.origin === origin) return route.continue();
    return route.fulfill({ status: 200, contentType: route.request().resourceType() === 'stylesheet'
      ? 'text/css' : 'application/javascript', body: '' });
  });
  try {
    if (init) await context.addInitScript(init);
    await run(page);
    passed++;
    console.log('PASS ' + name);
  } catch (error) {
    process.exitCode = 1;
    console.error('FAIL ' + name, error);
  } finally {
    await context.close();
  }
}

const snap = (page, name) => screenshots ? page.screenshot({ path: path.join(screenshots, name + '.png'), fullPage: true }) : undefined;
const words = page => page.locator('#stage svg text[data-word]');
const total = page => page.locator('#summary dd').first().textContent();
const set = async (page, id, value) => {
  const field = page.locator('#' + id);
  await field.fill(String(value));
  await field.press('Tab');
};
const selectView = (page, mode) => page.locator('[data-view="' + mode + '"]').click();

async function download(page, ext) {
  const pending = page.waitForEvent('download');
  await page.locator('#' + ext).click();
  const file = await pending;
  assert.equal(file.suggestedFilename(), 'KAABulit-QR-031.' + ext);
  return readFile(await file.path());
}

async function geometry(page) {
  return page.locator('#stage svg').evaluate(svg => {
    const { width, height } = svg.viewBox.baseVal;
    const nodes = [...svg.querySelectorAll('text[data-word]')];
    const boxes = nodes.map(node => {
      const b = node.getBBox();
      const transform = node.transform.baseVal.consolidate().matrix;
      const points = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]
        .map(([x, y]) => new DOMPoint(x, y).matrixTransform(transform));
      return KAABulitModel.bounds(Math.min(...points.map(p => p.x)), Math.min(...points.map(p => p.y)),
        Math.max(...points.map(p => p.x)) - Math.min(...points.map(p => p.x)),
        Math.max(...points.map(p => p.y)) - Math.min(...points.map(p => p.y)));
    });
    const area = KAABulitModel.bounds(0, 0, width, height);
    return {
      placed: boxes.length,
      clipped: boxes.some(box => !KAABulitModel.contains(area, box)),
      overlap: boxes.some((box, i) => boxes.slice(0, i).some(other => KAABulitModel.intersects(box, other))),
      signature: nodes.map(node => [node.textContent, node.getAttribute('transform'), node.getAttribute('font-size')])
    };
  });
}

try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.QA_BROWSER_EXECUTABLE });

  await check('Shapes, seeded SVG geometry, glyph bounds, long words, and explicit omissions', async page => {
    await page.goto(tool);
    await words(page).first().waitFor();
    await snap(page, 'desktop-ellipse');
    for (const shape of ['rectangle', 'circle', 'ellipse', 'plus', 'pi']) {
      await page.locator('#shape').selectOption(shape);
      const m = await geometry(page);
      assert(m.placed >= 3 && !m.clipped && !m.overlap, JSON.stringify({ shape, ...m }));
      await set(page, 'seed', 57);
      const changed = await geometry(page);
      assert.notDeepEqual(changed.signature, m.signature);
      await set(page, 'seed', 31);
      assert.deepEqual(await geometry(page), m);
    }
    await snap(page, 'pi-layout');
    await page.locator('#orientation').selectOption('horizontal');
    const long = 'ǵ'.repeat(196);
    await page.locator('#source').fill(long + ' ' + long + ' Álem geometriya teńleme');
    await page.locator('#count').click();
    await page.locator('#omitted-label').click();
    assert.match(await page.locator('#omitted-words').textContent(), /Orın jetispeydi/u);
    assert((await page.locator('#omitted-words').textContent()).includes(long));
    assert(!(await geometry(page)).clipped);
    assert(!(await geometry(page)).overlap);
    await snap(page, 'unplaced-word');
  });

  await check('Unicode counts, case and stop words, word editing, merge, presets and persistence', async page => {
    await page.goto(tool);
    await page.locator('#source').fill('Álem A\u0301lem álem Í ı O‘ZBEK o\'zbek Круг круг');
    await page.locator('#count').click();
    assert.equal(await total(page), '9');
    assert.equal(await page.locator('#summary dd').nth(1).textContent(), '4');
    await page.locator('#stop').fill('álem');
    assert.equal(await total(page), '6');
    assert.equal(await page.locator('#summary dd').nth(2).textContent(), '3');
    await page.locator('#stop').fill('');
    await page.locator('#sensitive').check();
    assert.equal(await page.locator('#summary dd').nth(1).textContent(), '8');
    await page.locator('#sensitive').uncheck();
    await page.locator('#word').fill('teńleme');
    await page.locator('#frequency').fill('2');
    await page.locator('#weight').fill('8');
    await page.locator('#apply').click();
    assert.equal(await total(page), '11');
    await page.locator('#frequency').fill('2.5');
    await page.locator('#apply').click();
    assert.equal(await total(page), '11');
    await page.locator('#frequency').fill('4');
    await page.locator('#apply').click();
    assert.equal(await total(page), '13');
    await page.locator('#merge-target').selectOption('álem');
    await page.locator('#merge').click();
    assert.equal(await page.locator('#frequency').inputValue(), '7');
    assert.equal(await total(page), '13');
    await page.locator('#remove').click();
    assert.equal(await total(page), '6');
    await page.locator('#preset').selectOption('1');
    await page.locator('#title').fill('Ǵárezsiz joybar');
    await set(page, 'seed', 202);
    await page.locator('#save').click();
    const original = await page.locator('#reopen').inputValue();
    await page.locator('#duplicate').click();
    assert.notEqual(await page.locator('#reopen').inputValue(), original);
    await page.locator('#reopen').selectOption(original);
    await page.reload();
    assert.equal(await page.locator('#title').inputValue(), 'Ǵárezsiz joybar');
    assert.equal(await page.locator('#seed').inputValue(), '202');
    await page.locator('#clear').click();
    assert.equal(await total(page), '0');
    await page.locator('#new').click();
    assert.equal(await page.locator('#source').inputValue(), '');
  });

  await check('Responsive Chrome, three locales, both themes, selection and all views', async page => {
    await page.goto(tool);
    const orig = await geometry(page);
    await words(page).first().focus();
    await page.keyboard.press('Enter');
    await page.locator('#selected').waitFor();
    assert.equal(await words(page).first().getAttribute('aria-pressed'), 'true');
    await page.locator('#theme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.locator('#palette').selectOption('ocean');
    assert.deepEqual(await geometry(page), orig);
    await snap(page, 'desktop-dark');
    for (const [mode, name] of [['table', 'frequency-table'], ['bars', 'frequency-bars']]) {
      await selectView(page, mode);
      await page.locator(mode === 'table' ? '#stage table' : '#stage meter').first().waitFor();
      await snap(page, name);
    }
    await page.locator('#theme').click();
    for (const width of [360, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const lang of ['kaa', 'uz', 'ru']) {
        await page.locator('[data-lang="' + lang + '"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        for (const mode of ['cloud', 'table', 'bars']) {
          await selectView(page, mode);
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + ' ' + lang + ' ' + mode);
          await page.locator('#theme').click();
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          await page.locator('#theme').click();
        }
      }
      if (width === 360 || width === 768) {
        await page.locator('[data-lang="kaa"]').click();
        await selectView(page, 'cloud');
        await snap(page, width === 360 ? 'mobile-360' : 'tablet-768');
      }
    }
    await selectView(page, 'cloud');
    assert.deepEqual(await geometry(page), orig);
  });

  await check('Inert SVG layout matches display, high-resolution PNG, Unicode CSV, JSON and print', async page => {
    await page.goto(tool);
    await page.locator('#source').fill("Ǵárezsiz Ǵárezsiz o'zbek геометрия");
    await page.locator('#count').click();
    const painted = (await geometry(page)).signature;
    const svg = (await download(page, 'svg')).toString('utf8');
    const exported = await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
      if (doc.querySelector('parsererror, script, foreignObject, [href], [onclick]')) return null;
      return [...doc.querySelectorAll('text')].map(node =>
        [node.textContent, node.getAttribute('transform'), node.getAttribute('font-size')]);
    }, svg);
    assert.deepEqual(exported, painted);
    const png = await download(page, 'png');
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), 2280);
    assert.equal(png.readUInt32BE(20), 1320);
    const csv = await download(page, 'csv');
    assert.equal(csv.subarray(0, 3).toString('hex'), 'efbbbf');
    assert.match(csv.toString(), /"ǵárezsiz","2","0.5","50"/u);
    assert.match(csv.toString(), /oʻzbek/u);
    const json = await download(page, 'json');
    await page.locator('#file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{') });
    await page.locator('#status').filter({ hasText: 'nadurıs' }).waitFor();
    await page.locator('#file').setInputFiles({ name: 'valid.json', mimeType: 'application/json', buffer: json });
    await page.waitForFunction(() => Boolean(document.querySelector('#reopen').value));
    assert.deepEqual((await geometry(page)).signature, painted);
    await page.emulateMedia({ media: 'print' });
    assert(!(await page.locator('.editor').isVisible()));
    assert(await page.locator('#stage svg').isVisible());
  });

  await check('Native fullscreen, keyboard, offline local assets and local catalog return', async page => {
    await page.goto(localTool.href);
    await page.locator('#return').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.lang), 'kaa');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('html').getAttribute('lang'), 'uz');
    await page.locator('#full').click();
    await page.waitForFunction(() => Boolean(document.fullscreenElement));
    await page.locator('#full').click();
    await page.waitForFunction(() => !document.fullscreenElement);
    assert.equal((await download(page, 'png')).readUInt32BE(16), 2280);
    await page.locator('#return').click();
    await page.waitForURL('**/kaa-qural/index.html?**');
  }, { offline: true, hasTouch: true });

  await check('Storage denial keeps edit and JSON export usable', async page => {
    await page.goto(tool);
    await page.locator('#status').filter({ hasText: 'JSON' }).waitFor();
    await page.locator('#title').fill('Seans joǵalmadı');
    await page.locator('#save').click();
    assert.equal(JSON.parse(await download(page, 'json')).project.title, 'Seans joǵalmadı');
  }, {}, () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } }));

  await check('Quota fallback keeps stored projects and unrelated QR-030 data intact', async page => {
    await page.goto(tool);
    await page.locator('#title').fill('Saqlaw sınawı');
    await page.locator('#save').click();
    await page.locator('#status').filter({ hasText: 'JSON' }).waitFor();
    assert.equal(JSON.parse(await download(page, 'json')).project.title, 'Saqlaw sınawı');
    assert.equal(await page.evaluate(() => localStorage.getItem('kaaqural-v3-030')), 'protected');
  }, {}, () => {
    const original = Storage.prototype.setItem;
    original.call(localStorage, 'kaaqural-v3-030', 'protected');
    Storage.prototype.setItem = function (key, value) {
      if (key === 'kaaqural-v3-031') throw new DOMException('quota', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });

  await check('Canonical catalog, KAASabaq return and one ACKed/undoable Bridge v1 object', async page => {
    await page.goto(origin);
    await page.locator('[data-mod-nav="lessons"]').click();
    await page.locator('[data-cview="all"]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson = page.locator('#lessonIframe');
    const src = await lesson.getAttribute('src');
    await page.locator('#btnIframeOpenQural').click();
    await page.evaluate(() => KAAQuralHost.configure({ lang: 'uz', theme: 'dark' }));
    await page.locator('#kaaquralHostPane select').selectOption('QR-031');
    const frame = page.frameLocator('#kaaquralHostPane iframe[src*="QR-031"]');
    await frame.locator('#stage svg').waitFor();
    assert.equal(await frame.locator('html').getAttribute('lang'), 'uz');
    assert.equal(await frame.locator('html').getAttribute('data-theme'), 'dark');
    await page.evaluate(() => KAAQuralHost.close());
    assert(await lesson.isVisible());
    assert.equal(await lesson.getAttribute('src'), src);
    await page.locator('#btnCloseIframeLesson').click();
    const shape = await page.evaluate(() => ({
      tools: KAA_TOOLS.length, categories: new Set(KAA_TOOLS.map(item => item.category)).size,
      nav: new Set([...document.querySelectorAll('[data-mod-nav]')].map(item => item.dataset.modNav)).size,
      qr: KAA_TOOLS.find(item => item.id === 'QR-031').file
    }));
    assert.deepEqual(shape, { tools: 48, categories: 6, nav: 17, qr: '04/QR-031.html' });
    await page.locator('[data-mod-nav="tools"]').click();
    await page.evaluate(() => KAAQuralCatalog.openToolModal('QR-031'));
    await page.frameLocator('#kaaquralToolIframe').locator('#stage svg').waitFor();
    await page.locator('#kaaquralModalCloseBtn').click();
    await page.locator('[data-mod-nav="eboard"]').click();
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
    await page.locator('[data-eb-page="add"]').click();
    const before = await page.evaluate(() => EBoard.getState());
    await page.evaluate(() => {
      KAAQuralHost.configure({ lang: 'kaa', theme: 'light' });
      KAAQuralHost.open('QR-031');
    });
    await frame.locator('#kaaBoardSend').evaluate(button => { button.click(); button.click(); });
    await frame.locator('#status').filter({ hasText: 'Doskaǵa qosıldı.' }).waitFor();
    const after = await page.evaluate(() => EBoard.getState());
    assert.equal(after.pageId, before.pageId);
    assert.equal(after.objectCount, before.objectCount + 1);
    await page.evaluate(() => KAAQuralHost.close());
    await snap(page, 'kaadoska-bridge');
    await page.locator('#eboardUndoBtn').click();
    assert.equal(await page.evaluate(() => EBoard.getState().objectCount), before.objectCount);
  });

  await check('Bridge timeouts and mismatched ACK recover the send control', async page => {
    await page.goto(tool);
    await page.locator('#kaaBoardSend').click();
    await page.locator('#status').filter({ hasText: 'KAAQural' }).waitFor();
    await page.route('**/qural-bridge.js', route => route.fulfill({ body: '' }));
    await page.goto(origin);
    await page.evaluate(() => KAAQuralHost.open('QR-031'));
    const frame = page.frameLocator('#kaaquralHostPane iframe[src*="QR-031"]');
    await frame.locator('#kaaBoardSend').click();
    await page.evaluate(() => document.querySelector('#kaaquralHostPane iframe[src*="QR-031"]').contentWindow
      .postMessage({ type: 'KAAQURAL_EXPORT_ACK', requestId: 'wrong', ok: true }, location.origin));
    assert(await frame.locator('#kaaBoardSend').isDisabled());
    await frame.locator('#status').filter({ hasText: 'Doska tastıyıqlamadı.' }).waitFor();
    assert(await frame.locator('#kaaBoardSend').isEnabled());
  });

  assert.deepEqual(errors, []);
  console.log('PASS Zero browser runtime and console errors');
  console.log(passed + ' QR-031 browser case groups passed.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
