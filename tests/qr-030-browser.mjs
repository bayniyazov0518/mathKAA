import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const localTool = new URL('../modules/kaa-qural/04/QR-030.html', import.meta.url);
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_QR030_SCREENSHOTS;
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = pathname.slice(1) || 'index.html';
    if (relative.split('/').some(part => part.startsWith('.') || part.includes('\\'))) return response.writeHead(400).end();
    const file = path.join(root, relative);
    const bytes = await readFile(file);
    response.writeHead(200, { 'Content-Type': (mime[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' });
    response.end(bytes);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const tool = origin + '/modules/kaa-qural/04/QR-030.html';
if (screenshots) await mkdir(screenshots, { recursive: true });

let browser;
let passed = 0;
const errors = [];

async function check(name, fn, opts = {}, init) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce', ...opts });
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
    await fn(page, context);
    passed++;
    console.log('PASS ' + name);
  } catch (error) {
    process.exitCode = 1;
    console.error('FAIL ' + name, error);
  } finally {
    await context.close();
  }
}

const shoot = (page, name) => screenshots ? page.screenshot({ path: path.join(screenshots, name + '.png'), fullPage: true }) : undefined;
const panel = page => page.locator('#options .option-row');
const before = page => page.locator('#status');
async function vote(page, index, value) {
  const input = panel(page).nth(index).locator('[data-field="votes"]');
  await input.fill(String(value));
  await input.press('Tab');
}
async function download(page, ext) {
  const pending = page.waitForEvent('download');
  await page.locator('#' + ext).click();
  const file = await pending;
  assert.equal(file.suggestedFilename(), 'KAAPikir-QR-030.' + ext);
  return readFile(await file.path());
}
const assertOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.QA_BROWSER_EXECUTABLE });

  await check('Five views, screenshot evidence, responsive 360–1920px, all locales and both themes', async page => {
    await page.goto(tool);
    await page.locator('#chart-view svg').waitFor();
    assert.equal(await page.locator('#summary dd').first().textContent(), '60');
    await shoot(page, 'desktop-bar-light');
    await page.locator('#theme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.locator('#chart').selectOption('pie');
    assert.equal(await page.locator('#chart-view path').count(), 3);
    await shoot(page, 'desktop-pie-dark');
    await page.locator('#theme').click();
    for (const [mode, name] of [['doughnut', 'desktop-doughnut'], ['horizontal', 'horizontal-bar'], ['table', 'frequency-table']]) {
      await page.locator('#chart').selectOption(mode);
      await page.locator(mode === 'table' ? '#chart-view table' : '#chart-view svg').waitFor();
      await shoot(page, name);
    }
    for (const width of [360, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 950 });
      for (const lang of ['kaa', 'uz', 'ru']) {
        await page.locator('[data-lang="' + lang + '"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        for (const mode of ['table', 'vertical']) {
          await page.locator('#chart').selectOption(mode);
          assert(await assertOverflow(page), width + ' / ' + lang + ' / ' + mode);
          await page.locator('#theme').click();
          assert(await assertOverflow(page), width + ' / ' + lang + ' / dark');
          await page.locator('#theme').click();
        }
        assert.equal(await page.locator('#summary dd').first().textContent(), '60');
      }
      if (width === 360 || width === 768) {
        await page.locator('[data-lang="kaa"]').click();
        await shoot(page, width === 360 ? 'mobile-360' : 'tablet-768');
      }
    }
  });

  await check('Author, reorder, recolor, compare, save, duplicate, reopen and reset votes', async page => {
    await page.goto(tool);
    await page.locator('#title').fill('Sınıp talǵamı');
    await page.locator('#question').fill('Qaysı temanı tańlaysız?');
    await page.locator('#snapshot').click();
    await vote(page, 0, 15);
    await vote(page, 1, 10);
    await vote(page, 2, 5);
    await page.locator('#mode').selectOption('multiple');
    await page.locator('#respondents').fill('20');
    await page.locator('#respondents').press('Tab');
    await page.locator('#chart').selectOption('pie');
    assert.match(await page.locator('#legend').textContent(), /50%.*75%/u);
    assert.equal(await page.locator('#chart-view path').first().getAttribute('d'),
      'M 0 -133 A 133 133 0 0 1 0 133 L 0 0 Z');
    await panel(page).first().locator('input[type=color]').fill('#bb22aa');
    await panel(page).first().locator('[data-field="label"]').fill('Ámeliy algebra');
    await panel(page).first().getByRole('button', { name: /Tómenge/ }).click();
    await panel(page).last().getByRole('button', { name: /Óshiriw/ }).click();
    await page.locator('#add').click();
    assert.match(await page.locator('#comparison-view').textContent(), /Algebra → Ámeliy algebra/);
    assert.match(await page.locator('#comparison-view').textContent(), /Variant joq/);
    assert.match(await page.locator('#difference').textContent(), /5/);
    await shoot(page, 'comparison-mode');
    await page.locator('#save').click();
    const original = await page.locator('#reopen').inputValue();
    await page.locator('#duplicate').click();
    assert.notEqual(await page.locator('#reopen').inputValue(), original);
    await page.locator('#reopen').selectOption(original);
    await page.reload();
    assert.equal(await page.locator('#title').inputValue(), 'Sınıp talǵamı');
    assert.equal(await panel(page).nth(1).locator('input[type=color]').inputValue(), '#bb22aa');
    await vote(page, 0, -5);
    assert.match(await before(page).textContent(), /pútin san/);
    assert.equal(await panel(page).first().locator('[data-field="votes"]').inputValue(), '10');
    await panel(page).first().getByRole('button', { name: /Dawıs qosıw/ }).click();
    await panel(page).first().getByRole('button', { name: /Dawıstı azaytıw/ }).click();
    await page.locator('#reset').click();
    assert.match(await page.locator('#chart-view').textContent(), /Ele dawıs joq/);
    assert.equal(await page.locator('#title').inputValue(), 'Sınıp talǵamı');
    await page.locator('#new').click();
    assert.equal(await panel(page).count(), 2);
    assert(await panel(page).first().getByRole('button', { name: /Óshiriw/ }).isDisabled());
    for (let index = 2; index < 12; index++) await page.locator('#add').click();
    assert(await page.locator('#add').isDisabled());
    await page.locator('#preset').selectOption('1');
    assert.equal(await panel(page).count(), 4);
  });

  await check('Valid Unicode CSV, inert SVG, PNG, JSON round trip, malformed import and print layout', async page => {
    await page.goto(tool);
    const long = 'Ǵárezsiz ' + 'ǵ'.repeat(80);
    await page.locator('#title').fill('=SUM(A1)');
    await panel(page).first().locator('[data-field="label"]').fill(long);
    await panel(page).nth(1).locator('[data-field="label"]').fill('@SUM(A1)');
    const csv = await download(page, 'csv');
    assert.equal(csv.subarray(0, 3).toString('hex'), 'efbbbf');
    assert(csv.toString().includes('\'=SUM(A1)') && csv.toString().includes('\'@SUM(A1)') && csv.toString().includes(long));
    await page.locator('#chart').selectOption('table');
    const svg = (await download(page, 'svg')).toString();
    assert(await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
      return doc.documentElement.localName === 'svg' && !doc.querySelector('parsererror, script, foreignObject') &&
        doc.documentElement.textContent.includes('Ǵárezsiz') &&
        doc.documentElement.textContent.match(/ǵ/g).length === 80;
    }, svg));
    const png = await download(page, 'png');
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    const json = await download(page, 'json');
    assert.equal(JSON.parse(json).survey.options[0].label, long);
    await page.locator('#file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{') });
    await before(page).filter({ hasText: 'nadurıs' }).waitFor();
    await page.locator('#file').setInputFiles({ name: 'valid.json', mimeType: 'application/json', buffer: json });
    await page.waitForFunction(() => document.querySelector('#reopen').value !== '');
    assert.equal(await panel(page).first().locator('[data-field="label"]').inputValue(), long);
    await page.emulateMedia({ media: 'print' });
    assert(!(await page.locator('.editor').isVisible()));
    assert(await page.locator('#chart-view table').isVisible());
  });

  await check('Keyboard, native fullscreen and offline packaged HTML', async page => {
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
    assert.equal(await page.locator('#summary dd').first().textContent(), '60');
    assert.equal((await download(page, 'png')).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    await page.locator('#return').click();
    await page.waitForURL('**/kaa-qural/index.html?**');
  }, { offline: true, hasTouch: true });

  await check('Storage denial leaves a usable session and JSON export', async page => {
    await page.goto(tool);
    await before(page).filter({ hasText: 'JSON' }).waitFor();
    await page.locator('#title').fill('Saqlaw sınawı');
    await page.locator('#save').click();
    await before(page).filter({ hasText: 'JSON' }).waitFor();
    assert.equal(JSON.parse(await download(page, 'json')).survey.title, 'Saqlaw sınawı');
  }, {}, () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } }));

  await check('Legacy localized editor content migrates with original storage bytes intact', async page => {
    await page.goto(tool);
    assert.equal(await page.locator('#question').inputValue(), 'Burınǵı soraw');
    assert.deepEqual(await panel(page).locator('[data-field="label"]').evaluateAll(inputs => inputs.map(input => input.value)), ['Birinshi', 'Ekinshi']);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('kaaqural-v2-30-kaa'))), 'Burınǵı soraw\nBirinshi\nEkinshi');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('kaaqural-v3-030')).version), 1);
  }, {}, () => localStorage.setItem('kaaqural-v2-30-kaa', JSON.stringify('Burınǵı soraw\nBirinshi\nEkinshi')));

  await check('KAASabaq section context and QR-030 launch/return, canonical catalog and floating Bridge v1', async page => {
    await page.goto(origin);
    await page.locator('[data-mod-nav="lessons"]').click();
    await page.locator('#section-lessons').waitFor();
    await page.locator('[data-cview="all"]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson = page.locator('#lessonIframe');
    const lessonSrc = await lesson.getAttribute('src');
    assert.match(lessonSrc, /\.html\?lang=kaa$/);
    await page.locator('#btnIframeOpenQural').click();
    const registry = await page.evaluate(() => ({
      tools: KAA_TOOLS.length, categories: new Set(KAA_TOOLS.map(item => item.category)).size,
      qr: KAA_TOOLS.find(item => item.id === 'QR-030').file
    }));
    assert.equal(registry.tools, 48);
    assert.equal(registry.categories, 6);
    assert.equal(registry.qr, '04/QR-030.html');
    assert.equal(await page.locator('[data-mod-nav]').evaluateAll(items => new Set(items.map(item => item.dataset.modNav)).size), 17);
    await page.evaluate(() => {
      KAAQuralHost.configure({ lang: 'uz', theme: 'dark' });
    });
    await page.locator('#kaaquralHostPane select').selectOption('QR-030');
    const frame = page.frameLocator('#kaaquralHostPane iframe[src*="QR-030"]');
    await frame.locator('#chart-view svg').waitFor();
    assert.equal(await frame.locator('html').getAttribute('lang'), 'uz');
    assert.equal(await frame.locator('html').getAttribute('data-theme'), 'dark');
    await page.evaluate(() => KAAQuralHost.close());
    assert(await lesson.isVisible());
    assert.equal(await lesson.getAttribute('src'), lessonSrc);
    await page.locator('#btnCloseIframeLesson').click();
    await page.locator('[data-mod-nav="tools"]').click();
    await page.evaluate(() => KAAQuralCatalog.openToolModal('QR-030'));
    await page.frameLocator('#kaaquralToolIframe').locator('#chart-view svg').waitFor();
    await page.locator('#kaaquralModalCloseBtn').click();
    await page.locator('[data-mod-nav="eboard"]').click();
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
    await page.locator('[data-eb-page="add"]').click();
    const baseline = await page.evaluate(() => EBoard.getState());
    await page.evaluate(() => {
      KAAQuralHost.configure({ lang: 'kaa', theme: 'light' });
      KAAQuralHost.open('QR-030');
    });
    await frame.locator('#chart').selectOption('pie');
    const send = frame.locator('#kaaBoardSend');
    await send.evaluate(button => { button.click(); button.click(); });
    await frame.locator('#status').filter({ hasText: 'Doskaǵa qosıldı.' }).waitFor();
    const after = await page.evaluate(() => EBoard.getState());
    assert.equal(after.pageId, baseline.pageId);
    assert.equal(after.objectCount, baseline.objectCount + 1);
    await shoot(page, 'kaadoska-bridge');
    await page.evaluate(() => KAAQuralHost.close());
    await page.locator('#eboardUndoBtn').click();
    assert.equal(await page.evaluate(() => EBoard.getState().objectCount), baseline.objectCount);
  });

  await check('Bridge timeout re-enables sender and standalone explains host requirement', async page => {
    await page.goto(tool);
    await page.locator('#kaaBoardSend').click();
    await before(page).filter({ hasText: 'KAAQural' }).waitFor();
    await page.route('**/qural-bridge.js', route => route.fulfill({ body: '' }));
    await page.goto(origin);
    await page.evaluate(() => KAAQuralHost.open('QR-030'));
    const frame = page.frameLocator('#kaaquralHostPane iframe[src*="QR-030"]');
    await frame.locator('#kaaBoardSend').click();
    await frame.locator('#status').filter({ hasText: 'Doska tastıyıqlamadı.' }).waitFor();
    assert(await frame.locator('#kaaBoardSend').isEnabled());
  });

  assert.deepEqual(errors, []);
  console.log('PASS Zero browser runtime and console errors');
  console.log(passed + ' QR-030 browser case groups passed.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
