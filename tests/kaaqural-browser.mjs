import assert from 'node:assert/strict';
import { runPhase3 } from './kaaqural-phase3-cases.mjs';
import { runPackage03 } from './kaaqural-package03.mjs';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openUploadedLesson } from "./uploaded-lesson.mjs";

const root = fileURLToPath(new URL('../', import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const relative = decodeURIComponent(url.pathname.slice(1)) || 'index.html';
    if (relative.split('/').some(part => part.startsWith('.') || part.includes('\\'))) {
      response.writeHead(400).end();
      return;
    }
    const bytes = await readFile(path.join(root, relative));
    response.writeHead(200, { 'Content-Type': mime[path.extname(relative)] || 'application/octet-stream' })
      .end(request.method === 'HEAD' ? undefined : bytes);
  } catch {
    response.writeHead(404).end();
  }
});
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_QURAL_SCREENSHOTS;
const widths = [360, 768, 1024, 1440, 1920];
const toolDir = '/modules/kaa-qural/';
const toolId = id => 'QR-' + String(id).padStart(3, '0');
const file = id => (id <= 8 ? '01/' : '02/') + toolId(id) + '.html';

async function check(label, run) {
  try {
    await run();
    console.log('PASS ' + label);
  } catch (error) {
    console.error('FAIL ' + label, error);
    process.exitCode = 1;
  }
}

async function screenshot(page, name) {
  if (screenshots) await page.screenshot({ path: path.join(screenshots, name + '.png'), fullPage: true });
}

async function csv(page, expected) {
  const pending = page.waitForEvent('download');
  await page.locator('#export').click();
  const downloaded = await pending;
  assert.match(downloaded.suggestedFilename(), /\.csv$/);
  assert.match(await readFile(await downloaded.path(), 'utf8'), expected);
}

async function run(browser, origin) {
  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(5500);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (/\/shared\/(engine|upgrade)\.js$/.test(url.pathname)) return route.abort();
    if (url.origin === origin || !['http:', 'https:'].includes(url.protocol)) return route.continue();
    return route.fulfill({ status: 200, contentType: route.request().resourceType() === 'stylesheet' ? 'text/css' : 'text/javascript', body: '' });
  });
  if (process.env.QA_QURAL_PACKAGE_ONLY === '1') {
    await runPackage03({ page, origin, check, screenshot, context });
    await check('No package JavaScript page or console errors', () => assert.deepEqual(errors, []));
    await context.close();
    return;
  }
  const openDirect = (id, query = '') => page.goto(origin + toolDir + file(id) + query);
  const id = value => page.locator('#' + value);
  const dock = tool => page.frameLocator('#kaaquralHostPane iframe[src*="' + toolId(tool) + '"]');
  const open = tool => page.evaluate(id => KAAQuralHost.open(id), toolId(tool));
  const close = () => page.evaluate(() => KAAQuralHost.close());
  const configure = (lang, theme) => page.evaluate(settings => KAAQuralHost.configure(settings), { lang, theme });

  for (const width of widths) {
    await check(width + 'px all ten standalone in KAA, UZ and RU without legacy engines', async () => {
      await page.setViewportSize({ width, height: 960 });
      for (let tool = 1; tool <= 10; tool++) {
        await openDirect(tool, '?lang=kaa&theme=light');
        assert.equal(await page.locator('html').getAttribute('lang'), 'kaa');
        await page.locator('[data-lang="uz"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'), 'uz');
        await page.locator('[data-lang="ru"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'), 'ru');
        await page.locator('[data-lang="kaa"]').click();
        await id('theme').focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        assert.equal(overflow, false, toolId(tool));
        assert.equal(await page.locator('[data-t]').evaluateAll(nodes => nodes.filter(node => !node.textContent.trim()).length), 0);
        if (width === 1440 && tool >= 6 || width === 360 && (tool === 1 || tool === 10)) {
          await id('theme').click();
          await screenshot(page, toolId(tool) + '-' + width);
        }
      }
    });
  }
  await page.setViewportSize({ width: 1440, height: 960 });
  await check('All ten standalone HTML files open from disk offline', async () => {
    const offline = await browser.newContext({ offline: true });
    try {
      const local = await offline.newPage();
      for (let tool = 1; tool <= 10; tool++) {
        await local.goto(pathToFileURL(path.join(root, 'modules', 'kaa-qural', file(tool))).href);
        assert(await local.locator('h1').isVisible());
        await local.locator('[data-lang="ru"]').click();
        assert.equal(await local.locator('html').getAttribute('lang'), 'ru');
      }
    } finally {
      await offline.close();
    }
  });
  await check('Wheel retains legacy teacher list and exports persistent draw history', async () => {
    await openDirect(2);
    await page.evaluate(() => {
      localStorage.removeItem('MathKAA.QR-002.v3');
      localStorage.setItem('kaaqural-v2-2-kaa', JSON.stringify('Pilot Ada'));
      localStorage.setItem('kaaqural-v2-2-uz', JSON.stringify('Pilot Aziza'));
    });
    await openDirect(2, '?lang=kaa');
    assert.equal(await id('entries').inputValue(), 'Pilot Ada');
    await id('spin').click();
    await id('history').getByText('Pilot Ada').waitFor();
    await csv(page, /Pilot Ada/);
    await page.reload();
    await id('history').getByText('Pilot Ada').waitFor();
    await page.locator('[data-lang="uz"]').click();
    assert.equal(await id('entries').inputValue(), 'Pilot Ada');
    await id('legacyEntries').click();
    assert.equal(await id('entries').inputValue(), 'Pilot Aziza');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('kaaqural-v2-2-uz'))), 'Pilot Aziza');
  });

  await check('Groups generate and export the teacher roster', async () => {
    await openDirect(3);
    await id('names').fill('Pilot Ada\nPilot Ali\nPilot Oraz\nPilot Ana');
    await id('number').fill('2');
    await id('generate').click();
    assert.equal(await id('groups').textContent(), '2');
    await csv(page, /Pilot Ada/);
    await page.reload();
    assert.match(await id('names').inputValue(), /Pilot Oraz/);
  });

  await check('KAABall count 2–8, scores, CSV, native and CSS presentation', async () => {
    await openDirect(4);
    for (let count = Number(await id('count').textContent()); count > 2; count--) await id('countMinus').click();
    assert.equal(await id('count').textContent(), '2');
    assert(await id('countMinus').isDisabled());
    for (let count = 2; count < 8; count++) await id('countPlus').click();
    assert.equal(await id('count').textContent(), '8');
    assert(await id('countPlus').isDisabled());
    await id('teams').locator('input').first().fill('Pilot Alpha');
    await id('plus0').click();
    await page.locator('details.settings summary').click();
    await csv(page, /Pilot Alpha/);
    await page.reload();
    assert.equal(await id('score0').textContent(), '1');
    await id('full').click();
    await page.waitForFunction(() => Boolean(document.fullscreenElement));
    await id('exitView').click();
    await page.waitForFunction(() => !document.fullscreenElement);
    await page.evaluate(() => document.documentElement.requestFullscreen = () => Promise.reject(new Error('Denied')));
    await id('full').click();
    await id('exitView').waitFor();
    assert.equal(await page.evaluate(() => document.fullscreenElement), null);
    await id('exitView').click();
    await id('exitView').waitFor({ state: 'hidden' });
  });

  await check('Standalone catalog deep links and KAASabaq floating shortcut', async () => {
    await page.goto(origin + toolDir + 'index.html?tool=QR-001&lang=uz&theme=dark');
    await page.frameLocator('#frame').locator('#mins').waitFor();
    assert.equal(await page.frameLocator('#frame').locator('html').getAttribute('lang'), 'uz');
    await page.goto(origin);
    await openUploadedLesson(page);
    await id('btnIframeOpenQural').click();
    await id('kaaquralHostPane').waitFor();
    await open(1);
    await dock(1).locator('#mins').waitFor();
    for (let tool = 1; tool <= 10; tool++) {
      await open(tool);
      for (const [language, theme] of [['uz', 'dark'], ['ru', 'light'], ['kaa', 'dark']]) {
        await configure(language, theme);
        await dock(tool).locator('html[lang="' + language + '"][data-theme="' + theme + '"]').waitFor();
      }
    }
    await open(9);
    await dock(9).locator('#expr').fill('31+11');
    await close();
    await id('btnCloseIframeLesson').click();
    await page.locator('[data-mod-nav="visuals"]').click();
    await id('kaalabViewerFrame').waitFor({ state: 'attached' });
    await open(9);
    assert.equal(await dock(9).locator('#expr').inputValue(), '31+11');
  });

  await check('Standalone native fullscreen and touch controls', async () => {
    const touch = await browser.newContext({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true });
    try {
      const screen = await touch.newPage();
      screen.setDefaultTimeout(5500);
      for (let tool = 1; tool <= 10; tool++) {
        await screen.goto(origin + toolDir + file(tool));
        await screen.locator('[data-lang="uz"]').tap();
        assert.equal(await screen.locator('html').getAttribute('lang'), 'uz');
        await screen.locator('#full').tap();
        await screen.waitForFunction(() => !!document.fullscreenElement);
        if (tool === 3) {
          await screen.locator('#clear').tap();
          await screen.locator('#confirmAction[open]').waitFor();
          await screen.locator('#confirmCancel').tap();
          assert(await screen.evaluate(() => !!document.fullscreenElement));
        }
        await screen.locator(tool === 4 ? '#exitView' : '#full').tap();
        await screen.waitForFunction(() => !document.fullscreenElement);
        if (tool >= 6) {
          await screen.evaluate(() => document.documentElement.requestFullscreen = () => Promise.reject(new Error('Denied')));
          await screen.locator('#full').tap();
          await screen.locator('body.presentation').waitFor();
          assert.equal(await screen.evaluate(() => document.fullscreenElement), null);
          await screen.locator('#full').tap();
          await screen.locator('body.presentation').waitFor({ state: 'detached' });
        }
      }
    } finally {
      await touch.close();
    }
  });

  await check('KAADoska native fullscreen retains all pilot state after repeated entry and exit', async () => {
    await page.goto(origin);
    await page.locator('[data-mod-nav="eboard"]').click();
    await id('eboardOpenQuralBtn').click();
    await open(2);
    await dock(2).locator('#entries').fill('Kept wheel draft');
    await open(3);
    await dock(3).locator('#names').fill('A\nB\nC');
    await dock(3).locator('#generate').click();
    await open(4);
    await dock(4).locator('#plus0').click();
    const score = await dock(4).locator('#score0').textContent();
    const drafts = [
      [6, '#names', 'Queue classroom draft'],
      [7, '#names', 'Seating classroom draft'],
      [8, '#planName', 'Lesson classroom draft'],
      [9, '#expr', '19+23'],
      [10, '#source', 'x_{i}^{2}']
    ];
    for (const [tool, selector, value] of drafts) {
      await open(tool);
      await dock(tool).locator(selector).fill(value);
    }
    await open(1);
    await dock(1).locator('#mins').fill('137');
    await dock(1).locator('#apply').click();
    await configure('ru', 'dark');
    await dock(1).getByRole('button', { name: 'Сброс', exact: true }).waitFor();
    const controls = await dock(1).locator('button[data-t], button#start, label span[data-t]').allTextContents();
    for (const label of controls) assert.match(label, /[А-Яа-яЁё]/u);
    assert.equal(await dock(1).locator('html').getAttribute('data-theme'), 'dark');

    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt === 1) await page.evaluate(() => Element.prototype.moveBefore = undefined);
      if (attempt === 2) await page.evaluate(() => document.getElementById('eboardShell').requestFullscreen = () => Promise.reject(new Error('Denied')));
      await id('eboardFullscreenBtn').click();
      await page.waitForFunction(native => EBoard.getState().isFullscreen && Boolean(document.fullscreenElement) === native, attempt < 2);
      assert.equal(await dock(1).locator('#mins').inputValue(), '137');
      // The pane opens on fullscreenchange, which can come a frame after fullscreenElement is set.
      if (attempt === 1) await page.waitForFunction(() => document.getElementById('kaaquralHostPane').matches(':popover-open'));
      if (attempt === 0) await screenshot(page, 'QR-001-native-board-fullscreen');
      for (const [tool, selector] of [[2, '#entries'], [3, '#names'], [4, '#score0'], [5, '#demo'], [6, '#answer'], [7, '#desks'], [8, '#clock'], [9, '#expr'], [10, '#source']]) {
        await open(tool);
        await dock(tool).locator(selector).waitFor();
      }
      for (const [tool, selector, value] of drafts) {
        assert.equal(await dock(tool).locator(selector).inputValue(), value);
      }
      await open(1);
      await id('eboardFullscreenBtn').click();
      await page.waitForFunction(() => !EBoard.getState().isFullscreen && !document.fullscreenElement);
      assert.equal(await dock(1).locator('#mins').inputValue(), '137');
    }
    await open(2);
    assert.equal(await dock(2).locator('#entries').inputValue(), 'Kept wheel draft');
    await open(3);
    assert.equal(await dock(3).locator('#names').inputValue(), 'A\nB\nC');
    await open(4);
    assert.equal(await dock(4).locator('#score0').textContent(), score);
    await close();
    await open(1);
    assert.equal(await dock(1).locator('#mins').inputValue(), '137');
  });

  await check('KAADoska sandbox library launches QR-006–010 by canonical ID', async () => {
    await page.goto(origin);
    await page.locator('[data-mod-nav="eboard"]').click();
    await id('eboardLibraryOpen').click();
    const preview = page.frameLocator('#eboardLibraryFrame');
    for (const [tool, selector] of [[6, '#answer'], [7, '#desks'], [8, '#clock'], [9, '#expr'], [10, '#source']]) {
      await id('eboardLibrarySearch').fill(toolId(tool));
      await id('eboardLibraryResults').locator('[data-eb-resource="tool:' + toolId(tool) + '"]').click();
      await preview.locator(selector).waitFor();
      assert(new URL(await id('eboardLibraryFrame').getAttribute('src'), origin).pathname.endsWith('/' + file(tool)));
    }
  });

  await check('QR-005 denial, demo, active and pending microphone cleanup', async () => {
    await context.addInitScript(() => {
      window.testTracks = [];
      navigator.mediaDevices.getUserMedia = async () => {
        if (window.testMode === 'deny') throw new DOMException('Denied', 'NotAllowedError');
        const track = Object.assign(new EventTarget(), { stopped: false, stop() { this.stopped = true; } });
        window.testTracks.push(track);
        const stream = { getTracks: () => [track] };
        if (window.testMode === 'pending') return new Promise(resolve => { window.finishMicrophone = () => resolve(stream); });
        return stream;
      };
      window.AudioContext = class {
        destination = {};
        async resume() {}
        async close() { window.closedAudio = (window.closedAudio || 0) + 1; }
        createMediaStreamSource() { return { connect() {} }; }
        createAnalyser() { return { getFloatTimeDomainData() {} }; }
      };
    });
    await page.goto(origin);
    await open(5);
    const mic = dock(5);
    await mic.locator('#mic').evaluate(() => { window.testMode = 'deny'; });
    await mic.locator('#mic').click();
    await mic.locator('#message').filter({ hasText: /ruxsat berilmedi/ }).waitFor();
    await mic.locator('#demo').click();
    await mic.locator('#demoLevel').waitFor();
    await screenshot(page, 'QR-005-demo-in-dock');
    await mic.locator('#mic').evaluate(() => { window.testMode = 'allow'; });
    await mic.locator('#mic').click();
    await mic.locator('#mic:disabled').waitFor();
    await open(1);
    const handle = await page.locator('#kaaquralHostPane iframe[src*="QR-005"]').elementHandle();
    const frame = await handle.contentFrame();
    await frame.waitForFunction(() => testTracks[0]?.stopped && closedAudio === 1);
    await open(5);
    await mic.locator('#mic').evaluate(() => { window.testMode = 'pending'; });
    await mic.locator('#mic').click();
    await frame.waitForFunction(() => Boolean(window.finishMicrophone));
    await close();
    await frame.waitForFunction(() => !document.getElementById('mic').disabled);
    await frame.evaluate(() => window.finishMicrophone());
    await frame.waitForFunction(() => testTracks[1]?.stopped);
    await open(5);
    await mic.locator('#mic').evaluate(() => { window.testMode = 'allow'; });
    await mic.locator('#mic').click();
    await frame.waitForFunction(() => testTracks.length === 3);
    await page.locator('#kaaquralHostBar button').first().click();
    await frame.waitForFunction(() => testTracks[2]?.stopped && closedAudio === 2);
  });

  await check('QR-005 granted Chromium media stream ends when the dock closes', async () => {
    const media = await browser.newContext();
    try {
      await media.grantPermissions(['microphone'], { origin });
      await media.addInitScript(() => {
        if (!navigator.mediaDevices) return;
        const request = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = async options => {
          try {
            window.pilotMediaStream = await request(options);
            return window.pilotMediaStream;
          } catch (error) {
            window.pilotMediaError = error.name + ': ' + error.message;
            throw error;
          }
        };
      });
      const parent = await media.newPage();
      await parent.route('**/*', route => route.request().url().startsWith(origin + '/')
        ? route.continue()
        : route.fulfill({ body: '', contentType: route.request().resourceType() === 'stylesheet' ? 'text/css' : 'text/javascript' }));
      await parent.goto(origin);
      await parent.evaluate(() => KAAQuralHost.open('QR-005'));
      const iframe = await parent.locator('#kaaquralHostPane iframe').elementHandle();
      const resource = await iframe.contentFrame();
      assert(await resource.evaluate(() => isSecureContext));
      await resource.locator('#mic').click();
      await resource.waitForFunction(() => window.pilotMediaStream || window.pilotMediaError);
      assert.equal(await resource.evaluate(() => window.pilotMediaError), undefined, 'Synthetic microphone permission');
      assert.equal(await resource.evaluate(() => pilotMediaStream.getAudioTracks()[0].readyState), 'live');
      assert.equal(await resource.evaluate(() => pilotMediaStream.getVideoTracks().length), 0);
      await parent.evaluate(() => KAAQuralHost.close());
      await resource.waitForFunction(() => pilotMediaStream.getAudioTracks()[0].readyState === 'ended');

      await parent.evaluate(() => KAAQuralHost.open());
      const catalogHandle = await parent.locator('#kaaquralHostPane iframe[src*="index.html"]').elementHandle();
      const catalog = await catalogHandle.contentFrame();
      await catalog.waitForURL(/\/kaa-qural\/index\.html/);
      await catalog.evaluate(() => { location.search = 'tool=QR-005'; });
      const previewHandle = await catalog.locator('#frame[src*="QR-005"]').elementHandle();
      const preview = await previewHandle.contentFrame();
      await preview.locator('#mic').click();
      await preview.waitForFunction(() => window.pilotMediaStream?.getAudioTracks()[0]?.readyState === 'live');
      await parent.evaluate(() => KAAQuralHost.close());
      await preview.waitForFunction(() => pilotMediaStream.getAudioTracks()[0].readyState === 'ended');
    } finally {
      await media.close();
    }
  });

  await runPhase3({ browser, context, origin, page, id, openDirect, check, screenshot });
  await runPackage03({ page, origin, check, screenshot, context });

  await check('No JavaScript page or console errors', () => assert.deepEqual(errors, []));
  await context.close();
}

if (screenshots) await mkdir(screenshots, { recursive: true });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.QA_BROWSER_EXECUTABLE,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
  });
  await run(browser, 'http://127.0.0.1:' + server.address().port);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
