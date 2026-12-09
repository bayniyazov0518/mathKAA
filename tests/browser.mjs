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
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')).pages[0].snapshot);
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
    }],
    ['KAADoska workspace edits objects and isolates persistent pages', async page => {
      await page.evaluate(() => localStorage.setItem('mathkaa.kaadoska', JSON.stringify({
        version: 1, bgMode: 'grid', snapshot: null, objects: [
          { type: 'stroke', color: '#2563eb', size: 4, points: [{ x: 40, y: 75 }] }
        ]
      })));
      await goToModule(page, 'eboard');
      const canvas = page.locator('#eboardMainCanvas');
      const get = () => page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem('mathkaa.kaadoska'));
        return { saved, page: saved.pages.find(item => item.id === saved.activeId), state: EBoard.getState() };
      });
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')).version === 2);
      const original = (await get()).page.id;
      assert.equal((await get()).page.objects[0].id, 'legacy-0');
      const loc = name => page.locator('[data-eb-page="' + name + '"]');
      await loc('add').click();
      const second = (await get()).page.id;
      assert.notEqual(second, original);
      assert.equal((await get()).page.objects.length, 0);
      await page.locator('#eboardPageMenu summary').click();
      await page.locator('#eboardPageName').fill('Doska 2');
      await page.locator('#eboardPageName').press('Enter');
      assert.equal((await get()).page.name, 'Doska 2');
      await page.locator('#eboardPageMenu summary').click();
      await page.locator('[data-eb-tool="rect"]').click();
      await page.locator('#eboardCollapseToolbarBtn').click();
      await canvas.scrollIntoViewIfNeeded();
      const box = await canvas.boundingBox();
      const at = (dx, dy) => [box.x + box.width / 2 + dx, box.y + box.height / 2 + dy];
      const drag = async (x, y, dx, dy) => {
        await page.mouse.move(...at(x, y));
        await page.mouse.down();
        await page.mouse.move(...at(x + dx, y + dy), { steps: 6 });
        await page.mouse.up();
      };
      await drag(-46, -80, 82, 58);
      assert.equal((await get()).page.objects[0].type, 'rect');
      await page.keyboard.press('v');
      await drag(-5, -51, 22, 8);
      let [rect] = (await get()).page.objects;
      assert.ok(Math.abs(rect.pose.x - 22) < 2 && Math.abs(rect.pose.y - 8) < 2);
      await drag(65, -7, 20, 16);
      [rect] = (await get()).page.objects;
      assert.ok(rect.pose.scale > 1.1, 'The resize handle should increase the scale');
      await page.locator('#eboardObjectAngle').fill('45');
      await page.locator('#eboardObjectAngle').press('Tab');
      assert.equal((await get()).page.objects[0].pose.angle, Math.PI / 4);
      const lock = page.locator('[data-eb-object="lock"]');
      await lock.click();
      assert.equal((await get()).page.objects[0].locked, true);
      assert.equal(await page.locator('#eboardObjectScale').isDisabled(), true);
      assert.equal(await page.locator('[data-eb-object="delete"]').isDisabled(), true);
      await drag(17, -43, 30, 0);
      assert.deepEqual((await get()).page.objects[0].pose, { ...rect.pose, angle: Math.PI / 4 });
      await lock.click();
      await page.locator('[data-eb-object="duplicate"]').click();
      assert.equal((await get()).page.objects.length, 2);
      await page.locator('[data-eb-object="delete"]').click();
      assert.equal((await get()).page.objects.length, 1);
      await canvas.focus();
      await page.keyboard.press('Control+z');
      assert.equal((await get()).page.objects.length, 2);
      await page.keyboard.press('Control+Shift+z');
      assert.equal((await get()).page.objects.length, 1);

      await page.keyboard.press('h');
      await drag(0, -82, 40, 18);
      assert.ok(Math.abs((await get()).page.viewport.x + 40) < 2);
      await page.locator('[data-eb-zoom="in"]').click();
      const viewport = (await get()).page.viewport;
      assert.equal(viewport.zoom, 1.25);
      await loc('previous').click();
      assert.equal((await get()).page.id, original);
      assert.equal((await get()).page.viewport.zoom, 1);
      assert.equal((await get()).page.objects.length, 1);
      await loc('next').click();
      assert.deepEqual((await get()).page.viewport, viewport);

      await page.locator('#eboardPageMenu summary').click();
      await loc('duplicate').click();
      const copy = (await get()).page.id;
      assert.notEqual(copy, second);
      assert.equal((await get()).page.objects.length, 1);
      await page.locator('#eboardPageMenu summary').click();
      await loc('earlier').click();
      assert.equal((await get()).saved.pages[1].id, copy);
      page.once('dialog', dialog => dialog.accept());
      await loc('delete').click();
      assert.equal((await get()).saved.pages.length, 2);
      await page.locator('#eboardUndoBtn').click();
      assert.equal((await get()).saved.pages[1].id, copy);
      await page.locator('#eboardRedoBtn').click();
      assert.equal((await get()).saved.pages.length, 2);
      await page.locator('#eboardPageSelect').selectOption(second);
      for (const [lang, text] of [['uz', 'Sahifa qo‘shish'], ['ru', 'Добавить страницу'], ['kaa', 'Bet qosıw']]) {
        await page.locator('[data-lang="' + lang + '"]').evaluate(button => button.click());
        assert.equal(await loc('add').getAttribute('aria-label'), text);
        assert.equal((await get()).page.name, 'Doska 2');
      }
      await page.reload();
      if (!await page.locator('#section-eboard').evaluate(el => el.classList.contains('active'))) {
        await goToModule(page, 'eboard');
      }
      await page.waitForFunction(id => EBoard.getState().pageId === id, second);
      assert.deepEqual((await get()).state.viewport, viewport);
      assert.equal((await get()).state.objectCount, 1);
    }],
    ['KAADoska drafts geometry, analyzes graphs and stores typeset formulas', async page => {
      await goToModule(page, 'eboard');
      const tool = name => page.evaluate(name => EBoard.setTool(name), name);
      const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')).pages[0].objects);
      await page.locator('#eboardAdvancedTools summary').first().click();
      await page.locator('[data-eb-tool="ruler"]').click();
      await page.locator('#eboardCollapseToolbarBtn').click();
      const canvas = page.locator('#eboardMainCanvas');
      await canvas.scrollIntoViewIfNeeded();
      const box = await canvas.boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2 - 60;
      await page.mouse.move(x - 48, y);
      await page.mouse.down();
      await page.mouse.move(x + 48, y);
      await page.mouse.up();
      assert.equal((await stored())[0].kind, 'ruler');
      await tool('select');
      await page.mouse.click(x, y);
      assert.match(await page.locator('#eboardMeasurement').innerText(), /3 u/);
      await page.locator('#eboardTraceGuide').click();
      assert.equal((await stored())[1].type, 'line');
      await page.locator('#eboardUndoBtn').click();
      assert.equal((await stored()).length, 1);

      await tool('graph');
      const expr = page.locator('#eboardGraphExpr');
      await expr.fill('x');
      await expr.press('Enter');
      await tool('graph');
      await expr.fill('a*x^2');
      await page.locator('#eboardGraphPopover details').last().locator('summary').click();
      await page.locator('#eboardGraphFrom').fill('-2');
      await page.locator('#eboardGraphTo').fill('2');
      await page.locator('#eboardAnalyze').click();
      assert.match(await page.locator('#eboardGraphResults').innerText(), /0, 1/);
      assert.equal(await page.locator('#eboardGraphResults tbody tr').count(), 9);
      await expr.press('Enter');
      assert.equal((await stored()).filter(obj => obj.type === 'graph').length, 2);

      await tool('formula');
      await page.locator('#eboardFormulaKind').selectOption('fraction');
      const inputs = page.locator('#eboardFormulaFields input');
      await inputs.nth(0).fill('x');
      await inputs.nth(1).fill('2');
      assert.equal(await page.locator('#eboardFormulaPreview').evaluate(c =>
        c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((n, i) => i % 4 === 3 && n)), true);
      await page.locator('#eboardFormulaPopover button[type="submit"]').click();
      assert.deepEqual((await stored()).at(-1).formula, { kind: 'fraction', values: ['x', '2'] });
      await page.reload();
      if (!await page.locator('#section-eboard').evaluate(el => el.classList.contains('active'))) {
        await goToModule(page, 'eboard');
      }
      await page.waitForFunction(() => EBoard.getState().objectCount === 4);
      await page.locator('#eboardCollapseToolbarBtn').click();
      await canvas.scrollIntoViewIfNeeded();
      const current = await canvas.boundingBox();
      const middle = { x: current.x + current.width / 2, y: current.y + current.height / 2 };
      async function draw(dx, dy, ex, ey) {
        await page.mouse.move(middle.x + dx, middle.y + dy);
        await page.mouse.down();
        await page.mouse.move(middle.x + ex, middle.y + ey);
        await page.mouse.up();
      }
      await tool('line');
      await draw(-42, 45, 25, 45);
      const source = (await stored()).at(-1);
      await tool('select');
      await page.mouse.click(middle.x - 8, middle.y + 45);
      await tool('perpendicular');
      await draw(45, 90, 62, 120);
      assert.equal((await stored()).at(-1).reference, source.id);
      const blue = (dx, dy) => canvas.evaluate((c, [x, y]) => {
        const data = c.getContext('2d').getImageData(Math.round(c.width / 2 + x),
          Math.round(c.height / 2 + y), 1, 1).data;
        return data[0] < 95 && data[2] > 180;
      }, [dx, dy]);
      assert.equal(await blue(45, 110), true);
      await tool('select');
      await page.mouse.click(middle.x - 8, middle.y + 45);
      await page.locator('#eboardObjectAngle').fill('90');
      await page.locator('#eboardObjectAngle').press('Tab');
      assert.equal(await blue(45, 110), false);
      assert.equal(await blue(65, 90), true);
    }],
    ['KAADoska captures pen pressure and pinch without stray ink', async page => {
      await goToModule(page, 'eboard');
      await page.locator('#eboardCollapseToolbarBtn').click();
      const canvas = page.locator('#eboardMainCanvas');
      await canvas.scrollIntoViewIfNeeded();
      const { x, y, width, height } = await canvas.boundingBox();
      const cx = x + width / 2;
      const cy = y + height / 2;
      const cdp = await page.context().newCDPSession(page);
      const pen = (type, offset, force, buttons) => cdp.send('Input.dispatchMouseEvent', {
        type, x: cx + offset, y: cy, pointerType: 'pen', force, buttons,
        button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1
      });
      try {
        await pen('mousePressed', -35, 0.2, 1);
        await pen('mouseMoved', 15, 0.8, 1);
        await pen('mouseReleased', 15, 0, 0);
        const points = await page.evaluate(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')).pages[0].objects[0].points);
        assert.ok(points.some(p => Math.abs(p.pressure - 0.2) < 0.02));
        assert.ok(points.some(p => Math.abs(p.pressure - 0.8) < 0.02));

        const ink = () => canvas.evaluate(c => Array.from(c.getContext('2d').getImageData(
          Math.floor(c.width / 2 - 6), Math.floor(c.height / 2), 1, 1).data));
        const strokePixel = await ink();
        assert.ok(strokePixel[2] > 180 && strokePixel[0] < 80);
        await page.evaluate(() => EBoard.setTool('select'));
        await page.mouse.click(cx - 6, cy);
        await page.locator('[data-eb-object="lock"]').click();
        await page.evaluate(() => EBoard.setTool('eraser'));
        await page.mouse.click(cx - 6, cy);
        assert.deepEqual(await ink(), strokePixel, 'The eraser must preserve locked ink');

        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
        const touch = (type, offsets) => cdp.send('Input.dispatchTouchEvent', {
          type, touchPoints: offsets.map((dx, id) => ({ x: cx + dx, y: cy - 50, id }))
        });
        await touch('touchStart', [-25, 25]);
        await touch('touchMove', [-50, 50]);
        await touch('touchEnd', []);
        await page.waitForFunction(() => EBoard.getState().viewport.zoom > 1.8);
        assert.equal(await page.evaluate(() => EBoard.getState().objectCount), 2);
      } finally {
        await cdp.detach();
      }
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
