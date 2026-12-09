import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const widths = [360, 768, 1024, 1440, 1920];
const languages = ['kaa', 'uz', 'ru'];
const modules = ['home', 'lessons', 'visuals', 'tools', 'eboard', 'diagnostics', 'constructor'];
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.json': 'application/json'
};

function serve(req, res) {
  const send = async () => {
    const url = new URL(req.url, 'http://localhost');
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    const relative = path.relative(root, file);
    const type = mime[path.extname(file)];
    if (!type || path.isAbsolute(relative) || relative.split(path.sep).some(part => part.startsWith('.'))) {
      res.writeHead(404).end();
      return;
    }
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': type }).end(bytes);
  };
  send().catch(error => res.writeHead(error.code === 'ENOENT' ? 404 : 500).end());
}

async function goToModule(page, id) {
  const nav = page.locator('[data-mod-nav="' + id + '"]');
  if (await page.locator('#btnMobileMenu').isVisible()
      && !(await page.locator('body').evaluate(body => body.classList.contains('drawer-open')))) {
    await page.locator('#btnMobileMenu').click();
  }
  await nav.click();
  await page.locator('#section-' + id + '.active').waitFor();
}

async function runScenarios(browser, origin, width) {
  const context = await browser.newContext({ viewport: { width, height: 960 }, reducedMotion: 'reduce' });
  const errors = [];
  // Exercise the app's offline fallback without depending on external CDN availability.
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin || !['http:', 'https:'].includes(url.protocol)) return route.continue();
    const types = { stylesheet: 'text/css', script: 'application/javascript' };
    return route.fulfill({ status: 200, contentType: types[route.request().resourceType()] || 'text/plain', body: '' });
  });
  const scenarios = [
    ['Home loads', async page => {
      await page.locator('#section-home h1').waitFor();
      await page.locator('#mkShowcaseSvg > *').first().waitFor({ state: 'attached' });
    }],
    ['Six-module navigation', async page => {
      for (const id of [...modules.slice(1), 'home']) await goToModule(page, id);
    }],
    ['KAABaha and KAASınaw render their content', async page => {
      await goToModule(page, 'diagnostics');
      await page.locator('#diagSidebar').waitFor();
      await goToModule(page, 'constructor');
      await page.locator('#practiceGamesGrid > *').first().waitFor();
    }],
    ['Language switching and Light/Dark themes', async page => {
      const headings = new Set();
      for (const lang of languages) {
        await page.locator('[data-lang="' + lang + '"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        headings.add(await page.locator('#section-home h1').innerText());
        for (const theme of ['dark', 'light']) {
          await page.locator('#btnToggleTheme').click();
          assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        }
      }
      assert.equal(headings.size, 3, 'The home heading should be translated in all three languages');
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('lang'), 'ru');
    }],
    ['KAALab search and filters', async page => {
      await goToModule(page, 'visuals');
      assert.equal(await page.locator('[data-lab-cat]').count(), 15);
      await page.locator('#labCatalogSearch').fill('LAB-068');
      await page.locator('[data-reg-id="LAB-068"]').waitFor();
      assert.equal(await page.locator('[data-reg-id]').count(), 1);
      await page.locator('#labStatusFilter').selectOption('testing');
      assert.equal(await page.locator('[data-reg-id]').count(), 0);
      await page.locator('#labStatusFilter').selectOption('all');
      await page.locator('#labCatalogSearch').fill('');
      await page.locator('#labCategorySelect').selectOption('01-arithmetic');
      assert.equal(await page.locator('[data-reg-id]').count(), 10);
    }],
    ['LAB-001 normal viewer launch', async page => {
      await goToModule(page, 'visuals');
      await page.locator('#labCatalogSearch').fill('LAB-001');
      await page.locator('[data-launch-lab="LAB-001"]').click();
      const frame = page.frameLocator('#kaalabViewerFrame');
      await frame.locator('#numberInput').waitFor();
      await frame.locator('#numberInput').fill('109');
      await frame.locator('#applyBtn').click();
      await frame.locator('#expanded').filter({ hasText: /^100 \+ 9$/ }).waitFor();
      await page.locator('#kaalabViewerCloseBtn').click();
    }],
    ['LAB-002 integer models and return to catalog', async page => {
      await goToModule(page, 'visuals');
      await page.locator('#labCatalogSearch').fill('LAB-002');
      const launch = page.locator('[data-launch-lab="LAB-002"]');
      await launch.click();
      const frame = page.frameLocator('#kaalabViewerFrame');
      await frame.locator('#temperatureValue').filter({hasText:'+3 °C'}).waitFor();
      await frame.locator('#cancelPairs').click();
      await frame.locator('#pairSummary').filter({hasText:'✓'}).waitFor();
      assert.equal(await frame.locator('#chips .chip').count(), 3);
      await frame.locator('#a').fill('-20');
      await frame.locator('#b').fill('20');
      await frame.locator('#operation').selectOption('subtract');
      await frame.locator('#apply').click();
      await frame.locator('#temperatureValue').filter({hasText:'−40 °C'}).waitFor();
      await frame.locator('#step').click();
      await frame.locator('#floorValue').filter({hasText:'−20'}).waitFor();
      await frame.locator('#step').click();
      await frame.locator('#floorValue').filter({hasText:'−21'}).waitFor();
      await frame.locator('#undo').click();
      await frame.locator('#floorValue').filter({hasText:'−20'}).waitFor();
      await frame.locator('#redo').click();
      await frame.locator('#floorValue').filter({hasText:'−21'}).waitFor();
      await frame.locator('#assessmentTab').click();
      await frame.locator('#question-0-2').check();
      await frame.locator('[data-lang="ru"]').click();
      await frame.locator('h1').filter({hasText:'Целые числа'}).waitFor();
      assert.equal(await frame.locator('#quizProgress').innerText(), '1 / 5');
      await frame.locator('#simulationTab').click();
      assert.equal(await frame.locator('#floorValue').innerText(), '−21');
      await frame.locator('#returnLab').click();
      await page.locator('#kaalabHtmlViewerBackdrop').waitFor({state:'hidden'});
      assert.equal(await launch.evaluate(el=>document.activeElement===el), true);
    }],

    ...['003','004','005'].map(id=>[`LAB-${id} studio and return`, async page=>{
      await goToModule(page,'visuals');
      await page.locator('#labCatalogSearch').fill('LAB-'+id);
      const launch=page.locator('[data-launch-lab="LAB-'+id+'"]');
      await launch.click();
      const frame=page.frameLocator('#kaalabViewerFrame');
      const display=frame.locator('#result');
      // The HTML can be visible before deferred scripts initialize the operands.
      await frame.locator('#parameters:not([inert])').waitFor();
      const expectText=async (locator,text)=>{
        await locator.and(frame.getByText(text,{exact:true})).waitFor();
        assert.equal(await locator.innerText(),text);
      };
      const apply=async (a,b)=>{
        await frame.locator('#a').fill(String(a));
        if(b!==undefined) await frame.locator('#b').fill(String(b));
        await frame.locator('#parameters button[type=submit]').click();
      };
      if(id==='003'){
        await apply(0);
        await expectText(frame.locator('#temperature'),'0 °C');
        await expectText(frame.locator('#elevation'),'0 m');
        await apply(20);
        await expectText(frame.locator('#temperature'),'+20 °C');
        assert.match(await frame.locator('#direction').innerText(),/→/);
      } else if(id==='004'){
        await apply(0,0);
        await expectText(frame.locator('#opposite'),'0 ↔ 0');
        await apply(-9,4);
        await expectText(frame.locator('#magnitude'),'|−9| > |4|');
        await expectText(frame.locator('#distance'),'9');
      } else {
        await apply(-5,-8);
        await expectText(display,'−5 > −8');
        const cards=frame.locator('#sortList li');
        await cards.nth(3).locator('strong').dragTo(cards.first().locator('strong'));
        assert.equal(await cards.first().locator('strong').innerText(),'−7');
        await cards.nth(1).locator('[data-direction="1"]').press('Enter');
        assert.equal(await cards.nth(1).locator('strong').innerText(),'−3');
        await cards.nth(2).locator('[data-direction="1"]').click();
        await cards.nth(3).locator('[data-direction="1"]').click();
        assert.match(await frame.locator('#sortStatus').innerText(),/Durıs/);
        await frame.locator('#descending').click();
        for(let index=4;index>0;index--){
          await cards.nth(4).locator('strong').dragTo(cards.nth(4-index).locator('strong'));
        }
        assert.match(await frame.locator('#sortStatus').innerText(),/Durıs/);
        await frame.locator('#domain').selectOption('natural');
        await apply(1,20);
        await expectText(display,'1 < 20');
      }
      const expected=await display.innerText();
      await frame.locator('#assessmentTab').click();
      await frame.locator('#question-0-0').check();
      assert.equal(await frame.locator('#quizCount').innerText(),'1 / 5');
      for(const language of ['uz','ru','kaa']){
        await frame.locator('[data-lang="'+language+'"]').click();
        await frame.locator('html[lang="'+language+'"]').waitFor({state:'attached'});
        assert.equal(await frame.locator('#quizCount').innerText(),'1 / 5');
      }
      await frame.locator('#experimentTab').click();
      await frame.locator('#nextTrial').click();
      await frame.locator('#simulationTab[aria-selected=true]').waitFor();
      assert.notEqual(await display.innerText(),expected);
      const preserved=await display.innerText();
      await frame.locator('html').evaluate(el=>el.ownerDocument.defaultView.postMessage({type:'setTheme',theme:'dark'},location.origin));
      await frame.locator('html[data-theme=dark]').waitFor({state:'attached'});
      assert.equal(await display.innerText(),preserved);
      await frame.locator('#returnLab').click();
      await page.locator('#kaalabHtmlViewerBackdrop').waitFor({state:'hidden'});
      assert.equal(await launch.evaluate(el=>el===document.activeElement),true);
    }]),
    ['KAASabaq opens a local HTML lesson', async page => {
      await goToModule(page, 'lessons');
      await page.locator('[data-cview="all"]').click();
      await page.locator('button[data-open-iframe]').first().click();
      const iframe = page.locator('#lessonIframe');
      await iframe.waitFor();
      const src = await iframe.getAttribute('src');
      assert.match(src, /\.html\?lang=kaa$/);
      const frame = await (await iframe.elementHandle()).contentFrame();
      await frame.waitForURL(new URL(src, origin).href);
      await frame.locator('body > :not(script):not(style)').first().waitFor({ state: 'attached' });
    }],
    ['KAADoska draws, undoes and redoes a stroke', async page => {
      await goToModule(page, 'eboard');
      await page.locator('[data-eb-tool="pen"]').click();
      const canvas = page.locator('#eboardMainCanvas');
      await canvas.scrollIntoViewIfNeeded();
      const bounds = await canvas.boundingBox();
      assert.ok(bounds && bounds.width > 80 && bounds.height > 80, 'Board canvas did not size');
      // The floating toolbar covers the upper-left part of the canvas.
      const x = bounds.x + bounds.width - 24;
      const y = bounds.y + 24;
      assert.ok(await canvas.evaluate((element, point) => document.elementFromPoint(point.x, point.y) === element, { x, y }),
        'The stroke start is obscured');
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - 48, y + 48, { steps: 5 });
      await page.mouse.up();
      const objects = () => page.evaluate(() => window.EBoard.getState().objectCount);
      assert.equal(await objects(), 1, 'Stroke was not recorded');
      await page.locator('#eboardUndoBtn').click();
      assert.equal(await objects(), 0, 'Undo did not remove the stroke');
      await page.locator('#eboardRedoBtn').click();
      assert.equal(await objects(), 1, 'Redo did not restore the stroke');
    }],
    ['KAADoska graph, ink, restoration and fullscreen', async page => {
      await goToModule(page, 'eboard');
      await page.locator('#eboardCollapseToolbarBtn').click();
      const canvas = page.locator('#eboardMainCanvas');
      const state = () => page.evaluate(() => EBoard.getState());
      const pixel = (x = 0, y = 64) => canvas.evaluate((c, [dx, dy]) => {
        const r = c.getBoundingClientRect();
        return Array.from(c.getContext('2d').getImageData(
          Math.floor((r.width / 2 + dx) * c.width / r.width),
          Math.floor((r.height / 2 + dy) * c.height / r.height), 1, 1).data);
      }, [x, y]);
      const tool = name => page.evaluate(name => EBoard.setTool(name), name);
      const point = async (dx = 0, dy = 64) => {
        await canvas.scrollIntoViewIfNeeded();
        const bounds = await canvas.boundingBox();
        return [bounds.x + bounds.width / 2 + dx, bounds.y + bounds.height / 2 + dy];
      };
      await tool('graph');
      const expr = page.locator('#eboardGraphExpr');
      await expr.fill('x.constructor');
      await expr.press('Enter');
      assert.match(await page.locator('#eboardGraphError').innerText(), /Ańlatpa nadurıs/);
      assert.equal((await state()).objectCount, 0);
      for (const [lang, message] of [['uz', /Ifoda noto‘g‘ri/], ['ru', /Некорректное выражение/],
        ['kaa', /Ańlatpa nadurıs/]]) {
        await page.locator('[data-lang="' + lang + '"]').evaluate(button => button.click());
        assert.match(await page.locator('#eboardGraphError').innerText(), message);
      }
      await expr.fill('-2');
      await expr.press('Enter');
      assert.equal((await state()).bgMode, 'axes');
      const graphPixel = await pixel();
      await page.locator('#eboardUndoBtn').click();
      assert.equal((await state()).bgMode, 'grid');
      assert.notDeepEqual(await pixel(), graphPixel);
      await page.locator('#eboardRedoBtn').click();

      await tool('eraser');
      await page.mouse.click(...await point());
      const axisPixel = await pixel();
      assert.ok(axisPixel[0] < 135 && axisPixel[2] < 155, 'Erasing should expose the dark axis');
      assert.notDeepEqual(axisPixel, graphPixel);
      await page.locator('#eboardUndoBtn').click();

      await page.evaluate(() => {
        const snapshot = document.createElement('canvas');
        snapshot.width = 120;
        snapshot.height = 200;
        const ctx = snapshot.getContext('2d');
        ctx.fillStyle = '#df9820';
        ctx.fillRect(0, 0, 120, 200);
        EBoard.loadSnapshot(snapshot.toDataURL(), 'LAB');
      });
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')).snapshot);
      await page.waitForFunction(() => {
        const c = document.getElementById('eboardMainCanvas');
        return c.getContext('2d').getImageData(c.width / 2, c.height / 2 + 40, 1, 1).data[0] === 223;
      });
      const background = await pixel(0, 50);
      await tool('eraser');
      const at = await point();
      await canvas.evaluate(c => c.addEventListener('pointerdown', e => {
        c.dataset.testPointer = e.pointerId;
      }, { once: true }));
      await page.mouse.move(...at);
      await page.mouse.down();
      assert.deepEqual(await pixel(), background);
      await canvas.evaluate(c => c.dispatchEvent(new PointerEvent('pointercancel', {
        pointerId: Number(c.dataset.testPointer), isPrimary: true
      })));
      await page.mouse.up();
      assert.equal((await state()).objectCount, 1);
      assert.deepEqual(await pixel(), graphPixel);
      await page.mouse.click(...at);
      assert.deepEqual(await pixel(), background);
      await page.locator('#eboardUndoBtn').click();
      assert.deepEqual(await pixel(), graphPixel);
      await page.locator('#eboardRedoBtn').click();

      page.once('dialog', dialog => dialog.accept());
      await page.locator('#eboardClearBtn').click();
      assert.equal((await state()).objectCount, 0);
      assert.notDeepEqual(await pixel(), background);
      await page.locator('#eboardUndoBtn').click();
      await page.waitForFunction(() => {
        const c = document.getElementById('eboardMainCanvas');
        return c.getContext('2d').getImageData(c.width / 2, c.height / 2 + 64, 1, 1).data[0] === 223;
      });
      assert.deepEqual(await pixel(), background);

      const viewport = page.viewportSize();
      await page.setViewportSize({ width: viewport.width + 46, height: viewport.height + 30 });
      await page.waitForFunction(() => {
        const c = document.getElementById('eboardMainCanvas');
        return Math.abs(c.getBoundingClientRect().width - c.width / devicePixelRatio) < 1;
      });
      assert.deepEqual(await pixel(), background);
      assert.deepEqual(await pixel(32, 64), graphPixel);
      await page.setViewportSize(viewport);

      await page.locator('#eboardFullscreenBtn').click();
      assert.equal((await state()).isFullscreen, true);
      assert.deepEqual(await pixel(), background);
      assert.deepEqual(await pixel(32, 64), graphPixel);
      const exitedNative = await page.evaluate(async () => {
        if (!document.fullscreenElement) return false;
        await document.exitFullscreen();
        return true;
      });
      if (!exitedNative) await page.keyboard.press('Escape');
      await page.waitForFunction(() => !EBoard.getState().isFullscreen
        && !document.getElementById('eboardShell').classList.contains('is-fullscreen'));

      await page.reload();
      if (!await page.locator('#section-eboard').evaluate(el => el.classList.contains('active'))) {
        await goToModule(page, 'eboard');
      }
      await page.waitForFunction(() => EBoard.getState().objectCount === 2);
      await page.waitForFunction(() => {
        const c = document.getElementById('eboardMainCanvas');
        return c.getContext('2d').getImageData(c.width / 2, c.height / 2 + 64, 1, 1).data[0] === 223;
      });
      assert.deepEqual(await pixel(), background);
      assert.equal((await state()).bgMode, 'axes');
    }]
  ];

  async function report(label, verify) {
    try {
      await verify();
      console.log('PASS ' + width + 'px ' + label);
    } catch (error) {
      console.error('FAIL ' + width + 'px ' + label + '\n' + error.message);
      process.exitCode = 1;
    }
  }

  try {
    for (const [label, verify] of scenarios) {
      await report(label, async () => {
        const page = await context.newPage();
        try {
          page.setDefaultTimeout(5000);
          page.on('pageerror', error => errors.push(label + ': ' + error.message));
          page.on('console', message => {
            if (message.type() === 'error') errors.push(label + ': ' + message.text());
          });
          page.on('response', response => {
            if (response.url().startsWith(origin + '/') && response.status() >= 400) {
              errors.push(label + ': HTTP ' + response.status() + ' ' + response.url());
            }
          });
          await page.goto(origin, { timeout: 10000 });
          await verify(page);
        } finally {
          await page.evaluate(() => localStorage.clear()).catch(() => {});
          await page.close();
        }
      });
    }
    await report('No JavaScript, console or local HTTP errors', () => {
      assert.equal(errors.length, 0, errors.join('\n'));
    });
  } finally {
    await context.close();
  }
}

async function main() {
  const require = createRequire(import.meta.url);
  const packageName = process.env.QA_PLAYWRIGHT_PATH || 'playwright';
  let entry;
  try {
    entry = require.resolve(packageName);
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND' || process.env.QA_PLAYWRIGHT_PATH) throw error;
  }
  const executablePath = process.env.QA_BROWSER_EXECUTABLE;
  const playwright = entry && require(entry);
  const destination = executablePath || playwright?.chromium.executablePath();
  if (!playwright || !destination || !existsSync(destination)) {
    const required = process.env.QA_REQUIRE_BROWSER === '1' || executablePath;
    console[required ? 'error' : 'log']((required ? 'FAIL' : 'SKIPPED') + ' browser smoke — install Playwright and Chromium or configure an installed Chromium browser');
    if (required) process.exitCode = 1;
    return;
  }
  const { chromium } = playwright;
  const server = createServer(serve);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  try {
    const browser = await chromium.launch({ executablePath, headless: true, timeout: 15000 });
    try {
      const origin = 'http://127.0.0.1:' + server.address().port;
      for (const width of widths) await runScenarios(browser, origin, width);
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => {
  console.error('FAIL browser setup\n' + error.message);
  process.exitCode = 1;
});
