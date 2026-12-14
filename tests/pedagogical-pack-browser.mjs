import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_PEDAGOGICAL_SCREENSHOTS;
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
    if (!response.headersSent) response.writeHead(404);
    response.end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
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

const catalog = '/modules/kaa-qural/';
const files = { 25: '04/QR-025.html', 32: '04/QR-032.html', 33: '05/QR-033.html' };
const qaData = key => ({ 25: 'mathkaa.qr025.v3', 32: 'MathKAA.QR-032.v3.library', 33: 'MathKAA.QR-033.v3.project' })[key];
const take = (page, name) => screenshots ? page.screenshot({ path: path.join(screenshots, name + '.png'), fullPage: true }) : undefined;
const setRange = (target, value) => target.evaluate((node, number) => {
  node.value = number;
  node.dispatchEvent(new Event('input', { bubbles: true }));
  node.dispatchEvent(new Event('change', { bubbles: true }));
}, value);
const upload = (target, object) => target.setInputFiles({
  name: 'project.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(object))
});
async function download(page, id) {
  const received = page.waitForEvent('download');
  await page.locator('#' + id).click();
  return readFile(await (await received).path());
}

try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.QA_BROWSER_EXECUTABLE });
  await check('QR-025 counts, rounding, undo, history, confirmed mode, reload, and exports', async page => {
    await page.goto(origin + catalog + files[25]);
    const count = () => page.locator('#total').textContent();
    assert.equal(await count(), '0');
    assert(await page.evaluate(() => {
      for (let a = 0; a < 20; a++) for (let b = 0; b < 20; b++) for (let c = 0; c < 20; c++) {
        const total = a + b + c;
        if (Math.abs([a, b, c].reduce((s, x) => s + 100 * x / (total || 1), 0) - (total ? 100 : 0)) > 1e-9) return false;
      }
      return true;
    }));
    for (const [index, n] of [12, 5, 3].entries()) for (let i = 0; i < n; i++) await page.locator('.cast').nth(index).click();
    assert.equal(await count(), '20');
    assert.equal(await page.locator('#ready').textContent(), '60.0%');
    await page.locator('.adjust button').first().click();
    assert.equal(await count(), '19');
    await page.locator('#undo').click();
    await page.locator('#saveRound').click();
    await page.reload();
    assert.equal(await count(), '20');
    assert.equal(await page.locator('.histrow').count(), 1);
    await take(page, 'qr-025-desktop');
    const source = await download(page, 'json');
    assert.equal((await download(page, 'png')).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.match((await download(page, 'svg')).toString(), /60\.0%/);
    assert((await download(page, 'csv')).toString().includes('60.0'));
    await page.locator('#emoji').click();
    assert.equal(await page.locator('.cast').count(), 5);
    assert.equal(await count(), '0');
    await page.locator('#present').click();
    await page.keyboard.press('Escape');
    await page.locator('#sound').click();
    await page.locator('.cast').last().click();
    await page.locator('#sound').click();
    await upload(page.locator('#file'), JSON.parse(source));
    await page.waitForFunction(() => document.querySelector('#total').textContent === '20');
    await upload(page.locator('#file'), { schema: 1, toolId: 'QR-025', state: {} });
    await page.locator('#status').filter({ hasText: /nadurıs/i }).waitFor();
    assert.equal(await count(), '20');
  });

  await check('QR-032 migration preserves legacy data, counts and private answers', async page => {
    await page.goto(origin + catalog + files[32]);
    assert.equal(await page.locator('#questions textarea').count(), 6);
    const legacy = 'kaaqural-v2-32-kaa';
    await page.evaluate(key => {
      localStorage.setItem(key, JSON.stringify('Túsindińiz be?\nNe qıyın boldı?'));
      localStorage.setItem(key + '-responses', JSON.stringify([{ question: 'Túsindińiz be?', answer: 'LEGACY PRIVATE' }]));
    }, legacy);
    await page.locator('#legacy').click();
    assert.equal(await page.locator('#metrics strong').first().textContent(), '1');
    assert.equal(await page.locator('#questions textarea').count(), 2);
    assert(await page.evaluate(key => JSON.parse(localStorage.getItem(key + '-responses'))[0].answer === 'LEGACY PRIVATE', legacy));
    assert(await page.evaluate(key => JSON.parse(localStorage.getItem(key))[0].responses[0].rating === null, qaData(32)));
    await page.locator('#fresh').click();
    await page.locator('#title').fill('MathKAA · 7');
    await page.locator('#bulk').fill('1,2,2,4,5');
    await page.locator('#bulkAdd').click();
    assert.deepEqual(await page.locator('#metrics strong').allTextContents(), ['5', '5', '2', '2', '2.8']);
    await page.locator('[data-view=student]').click();
    await page.locator('#answer0').fill('PRIVATE STUDENT Ǵ');
    await page.locator('#answer5').fill('Úshmúyeshlik');
    await page.locator('#rating button').last().click();
    await take(page, 'qr-032-student');
    await page.locator('#submit').click();
    await page.locator('[data-view=presentation]').click();
    assert.equal(await page.locator('#privateList').textContent(), '');
    assert(!(await page.locator('#json').isVisible()));
    await take(page, 'qr-032-presentation');
    await page.locator('#full').click();
    assert.equal(await page.locator('#metrics strong').first().textContent(), '6');
    const svg = await download(page, 'svg');
    const csv = await download(page, 'csv');
    assert(!svg.toString().includes('PRIVATE'));
    assert(!csv.toString().includes('PRIVATE'));
    assert.equal((await download(page, 'png')).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    const json = (await download(page, 'json')).toString();
    assert(json.includes('PRIVATE STUDENT'));
    await page.reload();
    await page.locator('#library').selectOption({ label: 'MathKAA · 7' });
    await page.locator('#open').click();
    assert.equal(await page.locator('#metrics strong').first().textContent(), '6');
    await upload(page.locator('#file'), JSON.parse(json));
    await page.waitForFunction(() => document.querySelector('#library').options.length === 4);
    await upload(page.locator('#file'), { format: 'MathKAA.QR-032', version: 1 });
    await page.locator('#status').filter({ hasText: /nadurıs|tekseriń/i }).waitFor();
    assert.equal(await page.locator('#metrics strong').first().textContent(), '6');
  });

  await check('QR-033 ellipse, curtain, magnifier, laser, protected exports and persistence', async page => {
    await page.goto(origin + catalog + files[33]);
    assert.deepEqual(await page.evaluate(() => SpotMath.intervals([{ shape: 'ellipse', x: 480, y: 270, rx: 100, ry: 50 }], 270)), [[380, 580]]);
    await page.locator('#addEllipse').click();
    await setRange(page.locator('#x'), 720);
    await page.locator('#tour').click();
    assert.equal(await page.locator('#tourCount').textContent(), '2/2');
    await page.locator('#nextZone').click();
    await page.locator('#tourCount').filter({ hasText: '1/2' }).waitFor();
    await page.locator('#tour').click();
    await page.locator('#lens').click();
    await page.locator('#zoom').selectOption('3');
    await page.locator('#stage').press('ArrowRight');
    assert.match(await page.locator('#stage g[transform]').first().getAttribute('transform'), /scale\(3\)/);
    await take(page, 'qr-033-magnifier');
    await page.locator('#curtain').click();
    assert.equal(await page.locator('#curtain33').getAttribute('height'), '540');
    await setRange(page.locator('#cover'), 40);
    assert.equal(await page.locator('#curtain33').getAttribute('height'), '216');
    await page.locator('#curtainSide').selectOption('left');
    assert.equal(await page.locator('#curtain33').getAttribute('width'), '384');
    await page.locator('#laser').click();
    assert.equal(await page.locator('#stage clipPath').count(), 0);
    const start = await page.locator('#laser33').getAttribute('cx');
    await page.locator('#stage').press('ArrowRight');
    assert.equal(Number(await page.locator('#laser33').getAttribute('cx')), Number(start) + 10);
    await take(page, 'qr-033-curtain-laser');
    await page.locator('#stage').click({ position: { x: 70, y: 80 } });
    assert.notEqual(await page.locator('#laser33').getAttribute('cx'), start);
    const svg = (await download(page, 'svg')).toString();
    assert(!/curtain33|laser33|lensClip33/.test(svg));
    const png = await download(page, 'png');
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    await page.locator('#imageFile').setInputFiles({ name: 'diagram.png', mimeType: 'image/png', buffer: png });
    await page.locator('#stage image').waitFor();
    assert((await download(page, 'svg')).toString().includes('<image'));
    const project = JSON.parse(await download(page, 'json'));
    assert.equal(project.material, 'image');
    await page.locator('#save').click();
    await page.reload();
    await page.locator('#load').click();
    await page.locator('#stage image').waitFor();
    await page.locator('#material').selectOption('geometry');
    await upload(page.locator('#projectFile'), project);
    await page.locator('#stage image').waitFor();
    await page.locator('#undo').click();
    assert.equal(await page.locator('#stage image').count(), 0);
    await page.locator('#redo').click();
    await page.locator('#stage image').waitFor();
    await page.locator('#full').click();
    await page.waitForFunction(() => Boolean(document.fullscreenElement));
    await page.locator('#full').click();
    await page.waitForFunction(() => !document.fullscreenElement);
  });

  await check('All three tools use KAA/UZ/RU, light/dark and five viewport widths', async page => {
    for (const [id, file] of Object.entries(files)) {
      await page.goto(origin + catalog + file);
      for (const width of [360, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        for (const lang of ['kaa', 'uz', 'ru']) {
          if (id === '25') await page.locator('#lang').selectOption(lang);
          else await page.locator('[data-lang="' + lang + '"]').click();
          assert.equal(await page.locator('html').getAttribute('lang'), lang);
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' ' + width + ' ' + lang);
          await page.locator('#theme').click();
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' dark ' + width + ' ' + lang);
          if (lang === 'kaa' && width === 360) await take(page, 'qr-0' + id + '-mobile-dark');
          await page.locator('#theme').click();
        }
      }
    }
  });

  await check('All three tools work offline from the actual packaged file URLs', async page => {
    for (const [id, file] of Object.entries(files)) {
      await page.goto(new URL('../modules/kaa-qural/' + file, import.meta.url).href);
      if (id === '25') { await page.locator('.cast').first().tap(); assert.equal(await page.locator('#total').textContent(), '1'); }
      if (id === '32') { assert.equal(await page.locator('#questions textarea').count(), 6); }
      if (id === '33') { await page.locator('#lens').tap(); assert.equal(await page.locator('#stage clipPath').count(), 1); }
      assert.equal((await download(page, 'png')).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    }
  }, { offline: true, hasTouch: true });

  for (const fault of ['SecurityError', 'QuotaExceededError', 'conflict']) {
    await check('Storage protection — ' + fault, async page => {
      for (const [id, file] of Object.entries(files)) {
        await page.goto(origin + catalog + file);
        if (fault === 'conflict') await page.evaluate(key => localStorage.setItem(key, 'foreign-data'), qaData(id));
        if (id === '25') await page.locator('.cast').first().click();
        else await page.locator('#save').click();
        assert.match(await page.locator('#status').textContent(), /saqlaw|saqlan|saqla|saqlanbaydı/i);
        if (fault === 'conflict') assert.equal(await page.evaluate(key => localStorage.getItem(key), qaData(id)), 'foreign-data');
      }
    }, {}, fault === 'SecurityError' ? () => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });
    } : fault === 'QuotaExceededError' ? () => {
      Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); };
    } : undefined);
  }

  await check('Canonical catalog, KAASabaq launch/return, live theme, and real Bridge v1 undo', async page => {
    await page.goto(origin);
    await page.locator('[data-mod-nav="lessons"]').click();
    await page.locator('[data-cview="all"]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson = page.locator('#lessonIframe');
    const src = await lesson.getAttribute('src');
    await page.locator('#btnIframeOpenQural').click();
    for (const [id, file] of Object.entries(files)) {
      const tool = 'QR-0' + id;
      await page.locator('#kaaquralHostPane select').selectOption(tool);
      const frame = page.frameLocator('#kaaquralHostPane iframe[src*="' + tool + '"]');
      await frame.locator('html').waitFor();
      await page.evaluate(() => KAAQuralHost.configure({ lang: 'uz', theme: 'dark' }));
      await frame.locator('html[lang="uz"][data-theme="dark"]').waitFor();
      assert((await page.locator('#kaaquralHostPane iframe[src*="' + tool + '"]').getAttribute('src')).includes(file));
    }
    await page.evaluate(() => KAAQuralHost.close());
    assert(await lesson.isVisible());
    assert.equal(await lesson.getAttribute('src'), src);
    await page.locator('#btnCloseIframeLesson').click();
    await page.locator('[data-mod-nav="eboard"]').click();
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
    await page.locator('[data-eb-page="add"]').click();
    for (const id of [25, 32, 33]) {
      const tool = 'QR-0' + id;
      await page.evaluate(tool => { KAAQuralHost.configure({ lang: 'kaa', theme: 'light' }); KAAQuralHost.open(tool); }, tool);
      const frame = page.frameLocator('#kaaquralHostPane iframe[src*="' + tool + '"]');
      const before = await page.evaluate(() => EBoard.getState());
      const launch = frame.locator(id === 32 ? '#kaaBoardSend' : '#board');
      await launch.evaluate(el => { el.click(); el.click(); });
      await page.waitForFunction(count => EBoard.getState().objectCount === count + 1, before.objectCount);
      assert.equal((await page.evaluate(() => EBoard.getState())).pageId, before.pageId);
      await page.evaluate(() => KAAQuralHost.close());
      await take(page, 'qr-0' + id + '-board');
      await page.locator('#eboardUndoBtn').click();
      assert.equal(await page.evaluate(() => EBoard.getState().objectCount), before.objectCount);
    }
  });


  await check('Catalog shows 40 tools, hides removed links and keeps legacy storage', async page => {
    const removed = [26, 27, 28, 34, 35, 36, 37, 40].map(id => 'QR-0' + id);
    await page.goto(origin + catalog + 'index.html?tool=QR-035');
    assert.equal(await page.locator('#viewer').evaluate(dialog => dialog.open), false);
    assert.deepEqual(await page.locator('#stats strong').allTextContents(), ['40', '40', '0']);
    const all = await page.evaluate(() => KAA_TOOLS);
    assert.equal(all.length, 40);
    assert.deepEqual(Array.from({ length: 6 }, (_, n) => all.filter(x => x.category === n).length), [8, 8, 8, 5, 3, 8]);
    assert(all.every(tool => tool.id === 'QR-' + String(tool.number).padStart(3, '0')));
    assert(removed.every(id => !all.some(tool => tool.id === id)));
    await page.evaluate(() => {
      localStorage.setItem('kaaqural-favorites', JSON.stringify(['QR-029','QR-035']));
      localStorage.setItem('kaaqural-v2-35-kaa', JSON.stringify('Historic author data'));
    });
    for (const relative of ['04/QR-026.html','04/QR-027.html','04/QR-028.html','05/QR-035.html']) {
      assert.equal((await page.request.get(origin + catalog + relative)).status(), 404, relative);
    }
    await page.goto(origin);
    await page.locator('[data-mod-nav="tools"]').click();
    assert.equal(await page.locator('[data-kq-cat="all"]').getAttribute('data-kq-cat'), 'all');
    assert.match(await page.locator('#kqFavToggleBtn').textContent(), /\(1\)/);
    for (const id of removed) assert.equal(await page.locator('[data-tool-id="' + id + '"]').count(), 0);
    await page.evaluate(() => KAAQuralHost.open('QR-035'));
    const dock = page.locator('#kaaquralHostPane select');
    assert.equal(await dock.inputValue(), '');
    for (const id of removed) assert.equal(await dock.locator('option[value="' + id + '"]').count(), 0);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('kaaqural-favorites'))), ['QR-029','QR-035']);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('kaaqural-v2-35-kaa'))), 'Historic author data');
    assert.equal(await page.locator('[data-mod-nav]').evaluateAll(items => new Set(items.map(item => item.dataset.modNav)).size), 17);
    await take(page, 'catalog-40-tools');
  });

  await check('Retained QR-029 matching and QR-048 puzzle still resolve by their original IDs', async page => {
    await page.goto(origin + catalog + '04/QR-029.html');
    assert.match(await page.locator('h1').textContent(), /KAASáykes/u);
    await page.locator('summary[data-t=edit]').click();
    await page.locator('#editor').fill('2 × 3 | 6\n3 × 4 | 12\n5 × 5 | 25');
    await page.locator('#apply').click();
    for (const [index, answer] of ['6', '12', '25'].entries()) {
      await page.locator('#deck button').getByText(answer, { exact: true }).click();
      await page.locator('[data-slot="' + index + '"]').click();
    }
    await page.locator('#check').click();
    assert.equal(await page.locator('#score').textContent(), '3/3');
    await page.goto(origin + catalog + '06/QR-048.html');
    assert.match(await page.locator('.brand').textContent(), /KAAOyla/u);
    await page.locator('.quiz-stage input').fill('6');
    await page.locator('.quiz-stage button').first().click();
    assert.match(await page.locator('.quiz-stage .feedback').textContent(), /Durıs/u);
  });

  assert.deepEqual(errors, []);

  console.log('PASS Zero runtime and console errors');
  console.log(passed + ' Pedagogical Pack browser groups passed.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
