import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_CRE_SCREENSHOTS;
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const relative = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(1) || 'index.html';
    if (relative.split('/').some(part => part.startsWith('.') || part.includes('\\'))) return response.writeHead(400).end();
    const file = path.join(root, relative);
    const bytes = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    response.end(bytes);
  } catch {
    if (!response.headersSent) response.writeHead(404);
    response.end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
if (screenshots) await mkdir(screenshots, { recursive: true });

const catalog = '/modules/kaa-qural/';
const key = 'mathkaa-qr041-professional-v3';
const routes = [
  ['041', 'QR-041-wheel.html', '#wheel', 'KAARuletka'],
  ['042', 'QR-042-probability.html?mode=dice', '#dice.selected', 'KAAKubik'],
  ['043', 'QR-042-probability.html?mode=coin', '#coin.selected', 'KAATańge'],
  ['045', 'QR-045-blocks.html', '#board', 'KAABlok']
];
const wheel = origin + catalog + '06/' + routes[0][1];
const legacy = { kaa: 'Eski soraw\nEkinshi soraw', uz: 'Avvalgi savol\nIkkinchi savol', ru: 'Старый вопрос\nВторой вопрос' };
const favorites = routes.map(([id]) => 'QR-' + id);
const expectedFavorites = ['QR-041@KAARuletka','QR-042@KAAItimalliq-dice','QR-043@KAAItimalliq-coin','QR-045@KAABlok'];
const shot = (page, file) => screenshots && page.screenshot({ path: path.join(screenshots, file + '.png'), fullPage: true });
const pageErrors = [];
let browser;
let failures = 0;
let passes = 0;

async function check(name, test, init) {
  if (process.env.QA_CRE_FILTER && !name.includes(process.env.QA_CRE_FILTER)) return;
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  context.on('page', page => {
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
  });
  await context.route(/^https?:/, route => {
    const url = new URL(route.request().url());
    return url.origin === origin ? route.continue() : route.fulfill({ status: 200, body: '' });
  });
  if (init) await context.addInitScript(init);
  try {
    await test(await context.newPage());
    passes++;
    console.log('PASS ' + name);
  } catch (error) {
    failures++;
    console.error('FAIL ' + name, error);
  } finally {
    await context.close();
  }
}

async function seed(page) {
  await page.evaluate(({ legacy, favorites }) => {
    for (const [lang, value] of Object.entries(legacy)) localStorage.setItem('kaaqural-v2-41-' + lang, JSON.stringify(value));
    localStorage.setItem('kaaqural-favorites', JSON.stringify(favorites));
  }, { legacy, favorites });
}

async function openNav(page, id) {
  await page.locator('[data-mod-nav="' + id + '"]').click();
}

async function exported(page, selector) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()]);
  return readFile(await download.path());
}

try {
  browser = await chromium.launch({ executablePath: process.env.QA_BROWSER_EXECUTABLE });

  await check('Real wheel reload, explicit three-language import, and stale tabs', async page => {
    await page.goto(wheel);
    await seed(page);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), null);
    assert.equal(await page.locator('#list .item').count(), 8);
    for (const [lang, value] of Object.entries(legacy)) {
      await page.locator('#lang').selectOption(lang);
      await page.locator('#legacy').click();
      assert.deepEqual(await page.evaluate(() => deck.map(question => question.q)), value.split('\n'));
      assert.equal(await page.evaluate(lang => localStorage.getItem('kaaqural-v2-41-' + lang), lang), JSON.stringify(value));
    }
    await page.waitForFunction(key => !!localStorage.getItem(key), key);
    await page.reload();
    assert.deepEqual(await page.evaluate(() => deck.map(question => question.q)), legacy.ru.split('\n'));
    const other = await page.context().newPage();
    await other.goto(wheel);
    await page.locator('#add').click();
    await page.locator('#question').fill('One tab saves this question');
    await page.locator('#save').click();
    await page.waitForFunction(key => localStorage.getItem(key).includes('One tab saves this question'), key);
    const snapshot = await page.evaluate(key => localStorage.getItem(key), key);
    await other.locator('#add').click();
    assert.equal(await other.evaluate(key => localStorage.getItem(key), key), snapshot);
    await other.waitForFunction(() => document.getElementById('notice').textContent === tr('storage'));
    await other.reload();
    assert.equal(await other.evaluate(() => deck.at(-1).q), 'One tab saves this question');
    await shot(page, 'wheel-real-storage');
  });

  await check('Wheel malformed deck, unreadable image and quota preservation', async page => {
    await page.goto(wheel);
    await page.evaluate(key => localStorage.setItem(key, '{bad'), key);
    await page.reload();
    await page.locator('#add').click();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), '{bad');
    await page.evaluate(key => localStorage.removeItem(key), key);
    await page.reload();
    const before = await page.evaluate(() => JSON.stringify(deck));
    await page.locator('#import').setInputFiles({
      name: 'corrupt-image.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ version: 1, questions: [{ id: 'a', q: 'Q', a: 'A', p: 1, img: 'data:image/png;base64,AA==' }] }))
    });
    await page.waitForFunction(() => !loading);
    assert.equal(await page.evaluate(() => JSON.stringify(deck)), before);
    for (const fault of ['QuotaExceededError', 'SecurityError']) {
      await page.reload();
      await page.locator('#add').click();
      await page.waitForFunction(() => document.getElementById('notice').textContent === tr('saved'));
      const snapshot = await page.evaluate(key => localStorage.getItem(key), key);
      await page.evaluate(({ key, fault }) => {
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name, value) {
          if (name === key) throw new DOMException(fault, fault);
          return original.call(this, name, value);
        };
      }, { key, fault });
      await page.locator('#add').click();
      assert.equal(await page.evaluate(key => localStorage.getItem(key), key), snapshot);
      await page.waitForFunction(() => document.getElementById('notice').textContent === tr('storage'));
    }
  });

  await check('Historical tool URLs, catalog deep links and shared wheels', async page => {
    await page.goto(wheel);
    await seed(page);
    for (const [id, , , name] of routes) {
      const legacyName = id === '043' ? 'KAATanga' : name;
      await page.goto(origin + catalog + '06/QR-' + id + '.html');
      assert.match(await page.locator('.brand').textContent(), new RegExp(legacyName));
      await page.goto(origin + catalog + 'index.html?tool=QR-' + id);
      assert.match(await page.frameLocator('#frame').locator('.brand').textContent(), new RegExp(legacyName));
      await page.goto(origin + catalog + 'index.html?tool=QR-' + id + '&edition=professional');
      await page.frameLocator('#frame').locator(routes.find(route => route[0] === id)[2]).waitFor();
    }
    await page.goto(origin + catalog + '06/QR-041.html');
    assert.equal(await page.locator('.editor-panel textarea').inputValue(), legacy.kaa);
    await page.goto(origin + catalog + '01/QR-002.html');
    const entries = page.locator('#entries');
    assert.notEqual(await entries.inputValue(), legacy.kaa);
    await entries.fill('Amina');
    await page.locator('#apply').click();
    await page.locator('#spin').click();
    await page.waitForFunction(() => document.getElementById('winner').textContent === 'Amina');
    await page.goto(origin + catalog + '01/QR-006.html');
    const names = page.locator('#names');
    assert.notEqual(await names.inputValue(), legacy.kaa);
    await names.fill('Baxıt');
    await page.locator('#start').click();
    await page.waitForFunction(() => document.getElementById('current').textContent === 'Baxıt');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), null);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('kaaqural-favorites'))), favorites);
  });

  for (const platform of [true, false]) await check((platform ? 'Platform' : 'Standalone') + ' catalog, localized search, modes and edition favorites', async page => {
    await page.goto(origin + '/');
    await seed(page);
    if (platform) {
      await page.reload();
      await openNav(page, 'tools');
    } else {
      await page.goto(origin + catalog + 'index.html');
    }
    const input = page.locator(platform ? '#kqSearchInput' : '#search');
    const cards = page.locator(platform ? '.kq-tool-card' : '#catalog .tile');
    await cards.first().waitFor();
    assert.equal(await cards.count(), 40);
    for (const [query, name] of [['sorawlar ruletkasi','KAARuletka'],['kaaitimalliq','KAAItimallıq'],['игральные кости','KAAKubik'],['tanga tashlash','KAATańge'],['kaatanga','KAATańge'],['математические блоки','KAABlok']]) {
      await input.fill(query);
      assert.match((await cards.allTextContents()).join(' '), new RegExp(name));
    }
    for (const [id, , selector] of routes) {
      await input.fill('qr' + id);
      assert.equal(await cards.count(), 1);
      const star = cards.first().locator(platform ? '[data-kq-fav]' : '.star');
      assert.equal(await star.getAttribute('aria-pressed'), 'false');
      await star.click();
      await cards.first().locator(platform ? '[data-kq-open]' : '.primary').click();
      await page.frameLocator(platform ? '#kaaquralToolIframe' : '#frame').locator(selector).waitFor();
      if (platform) await page.evaluate(() => KAAQuralCatalog.closeModal());
      else await page.locator('#close').click();
    }
    await input.fill('');
    await page.locator(platform ? '#kqFavToggleBtn' : '#fav').click();
    assert.equal(await cards.count(), 4);
    for (const [id] of routes) assert.equal(await page.locator('a[href*="06/QR-' + id + '.html"]').count(), 1);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('kaaqural-favorites'))), [...favorites, ...expectedFavorites]);
    await shot(page, platform ? 'platform-catalog-favorites' : 'standalone-catalog-favorites');
  });

  await check('Global search resolves compact IDs, old names and localized titles', async page => {
    await page.goto(origin);
    const input = page.locator('#globalSearchInput');
    const results = page.locator('#globalSearchDropdown');
    for (const [query, id] of [['qr041','041'],['kaakubik','042'],['KAATanga','043'],['KAATange','043'],['Математические блоки','045']]) {
      await input.fill(query);
      await results.getByText(new RegExp('QR-' + id)).waitFor();
    }
    await results.getByText(/QR-045/).click();
    await page.frameLocator('#kaaquralToolIframe').locator('#board').waitFor();
  });

  await check('KAASabaq launch and return, host context and cancellation', async page => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(origin);
    assert.equal(await page.locator('[data-mod-nav]').evaluateAll(links => new Set(links.map(link => link.dataset.modNav)).size), 17);
    await openNav(page, 'lessons');
    await page.locator('[data-cview="all"]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson = page.locator('#lessonIframe');
    const src = await lesson.getAttribute('src');
    await page.locator('#btnIframeOpenQural').click();
    const pane = page.locator('#kaaquralHostPane');
    const dock = pane.locator('select');
    assert.equal(await dock.locator('option:not([value=""])').count(), 40);
    await dock.selectOption('QR-041');
    const wheelFrame = page.frameLocator('#kaaquralHostPane iframe[src*="QR-041-wheel"]');
    await page.evaluate(() => KAAQuralHost.configure({ lang: 'ru', theme: 'dark' }));
    await wheelFrame.locator('html[lang=ru] body.dark').waitFor();
    await wheelFrame.locator('#spin').press('Enter');
    assert(await wheelFrame.locator('#wheel').evaluate(() => busy));
    await pane.locator('button[aria-expanded="true"]').click();
    await page.waitForFunction(() => !document.querySelector('iframe[src*="QR-041-wheel"]').contentWindow.eval('busy'));
    assert.equal(await wheelFrame.locator('#draws').textContent(), '0');
    await pane.locator('button[aria-expanded="false"]').click();
    await dock.selectOption('QR-042');
    const dice = page.frameLocator('#kaaquralHostPane iframe[src*="mode=dice"]');
    await dice.locator('#dice.selected').waitFor();
    await dice.locator('#speed').selectOption('1200');
    await dice.locator('#roll').click();
    await dice.locator('#roll').evaluate(() => {
      window.dispatchEvent(new MessageEvent('message', { source: window, origin: location.origin, data: { type: 'KAAQURAL_ACTIVE', active: false } }));
    });
    assert(await dice.locator('#roll').evaluate(() => busy));
    await dock.selectOption('QR-043');
    await page.waitForFunction(() => !document.querySelector('iframe[src*="mode=dice"]').contentWindow.eval('busy'));
    assert.equal(await dice.locator('#total').textContent(), '0');
    const coin = page.frameLocator('#kaaquralHostPane iframe[src*="mode=coin"]');
    await coin.locator('#coin.selected').waitFor();
    await coin.locator('[data-n="1000"]').click();
    assert.equal(await coin.locator('#total').evaluate(() => sum(state.coin.counts)), 1000);
    await shot(page, 'kaasabaq-coin-mode');
    await dock.selectOption('QR-045');
    const blocks = page.frameLocator('#kaaquralHostPane iframe[src*="QR-045-blocks"]');
    await page.evaluate(() => KAAQuralHost.configure({ lang: 'uz', theme: 'light' }));
    await blocks.locator('html[lang=uz] body:not(.dark) #board').waitFor();
    await page.evaluate(() => KAAQuralHost.close());
    assert(await lesson.isVisible());
    assert.equal(await lesson.getAttribute('src'), src);
  });

  await check('KAADoska library keeps sandboxed Professional launch modes', async page => {
    await page.goto(origin);
    await openNav(page, 'eboard');
    await page.locator('#eboardLibraryOpen').click();
    const search = page.locator('#eboardLibrarySearch');
    const compact = page.locator('#eboardLibraryResults button');
    const preview = page.locator('#eboardLibraryFrame');
    assert.equal(await preview.getAttribute('sandbox'), 'allow-scripts');
    for (const [id, , selector] of routes) {
      await search.fill('QR-' + id);
      await compact.click();
      await page.frameLocator('#eboardLibraryFrame').locator(selector).waitFor();
    }
  });

  await check('KAABlok SVG decodes and renders the displayed place-value model', async page => {
    await page.goto(origin + catalog + '06/' + routes[3][1]);
    const numeric = await page.locator('#total').textContent();
    const svg = await exported(page, '#export');
    assert.match(svg.toString(), new RegExp(numeric));
    const data = await page.evaluate(async source => {
      const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
      const blob = new Blob([source], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let colored = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i+3] && Math.max(...pixels.subarray(i,i+3)) - Math.min(...pixels.subarray(i,i+3)) > 30) colored++;
        }
        return { valid: !parsed.querySelector('parsererror'), width: canvas.width, colored };
      } finally {
        URL.revokeObjectURL(url);
      }
    }, svg.toString());
    assert(data.valid && data.width >= 500 && data.colored > 100, JSON.stringify(data));
    await shot(page, 'blocks-export-model');
  });

  for (const [id, file, selector] of routes) await check('QR-' + id + ' offline standalone, keyboard, fullscreen and responsive', async page => {
    const [pathname, mode] = file.split('?');
    const url = pathToFileURL(path.join(root, catalog, '06', pathname)).href;
    const requests = [];
    page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    await page.context().setOffline(true);
    await page.goto(url + '?theme=dark&lang=uz' + (mode ? '&' + mode : ''));
    await page.locator(selector).waitFor();
    assert(await page.locator('body.dark').count());
    assert.equal(await page.locator('html').getAttribute('lang'), 'uz');
    for (const lang of ['ru', 'kaa']) {
      await page.locator('#lang').selectOption(lang);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
    }
    const fullscreen = page.locator(id === '045' ? '#fullscreen' : '#full');
    await fullscreen.press('Enter');
    await page.waitForFunction(() => !!document.fullscreenElement);
    await fullscreen.press('Enter');
    await page.waitForFunction(() => !document.fullscreenElement);
    if (id === '041') {
      await page.locator('#spin').press('Enter');
      await page.waitForFunction(() => document.getElementById('draws').textContent === '1');
    } else if (id === '045') {
      await page.locator('#count0').fill('9');
      await page.locator('#count0').press('Tab');
      assert.equal(await page.locator('#count0').inputValue(), '9');
    } else {
      await page.locator('#roll').press('Enter');
      assert.equal(await page.locator('#total').textContent(), '1');
    }
    for (const width of [1920,1440,1024,768,360]) {
      await page.setViewportSize({ width, height: 900 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Width ' + width);
    }
    await shot(page, 'qr-' + id + '-offline-dark');
    assert.deepEqual(requests, []);
  });

  assert.deepEqual(pageErrors, []);
  console.log(passes + ' CRE-004BCD integration groups passed.');
  if (failures) process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
