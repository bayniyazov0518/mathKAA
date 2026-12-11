import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const widths = [360, 768, 1024, 1440, 1920];
const languages = ['kaa', 'uz', 'ru'];
const captureDir = process.env.QA_KAD_SCREENSHOTS;
const cases = [];

function test(title, run, options) {
  cases.push({ title, run, options });
}

function board(page, name) {
  return page.locator('#eboard' + name);
}

function teacher(page) {
  return page.locator('.eb-teacher-menu > summary');
}

function editor(page) {
  return board(page, 'AnswerEditor').locator('summary');
}

function fileMenu(page) {
  return board(page, 'FileMenu').locator('summary');
}

function tool(page, name) {
  return page.locator('[data-eb-tool="' + name + '"]');
}

async function chooseTool(page, name) {
  if (["protractor", "graph", "polygon"].includes(name)) await open(board(page, "GeometryMenu").locator(":scope > summary"));
  await tool(page, name).click();
}

async function open(summary) {
  if (!await summary.evaluate(el => el.parentElement.open)) await summary.click();
}

async function close(summary) {
  if (await summary.evaluate(el => el.parentElement.open)) await summary.click();
}

function savedPage(page) {
  return page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('mathkaa.kaadoska'));
    return raw.pages.find(entry => entry.id === raw.activeId);
  });
}

async function saveAnswer(page, text) {
  await open(teacher(page));
  await open(editor(page));
  await board(page, 'AnswerInput').fill(text);
  await board(page, 'AnswerSave').click();
  assert.equal((await savedPage(page)).answer, text.trim());
}

async function assertAnswer(page, text) {
  assert.equal(await board(page, 'AnswerLive').textContent(), text);
  assert.equal(await board(page, 'AnswerHide').isVisible(), Boolean(text));
}

async function revealedPixels(page) {
  return board(page, 'PresentationCanvas').evaluate(canvas => {
    const { width, height } = canvas;
    const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    const first = pixels.findIndex((alpha, i) => i % 4 === 3 && alpha > 0);
    if (first === -1) return null;
    const pixel = Math.floor(first / 4);
    const bounds = canvas.getBoundingClientRect();
    return {
      x: bounds.left + (pixel % width) * bounds.width / width,
      y: bounds.top + Math.floor(pixel / width) * bounds.height / height
    };
  });
}

async function capture(page, name) {
  if (captureDir) await page.screenshot({ path: path.join(captureDir, name + '.png'), animations: 'disabled' });
}

async function goToBoard(page) {
  if (await page.locator('#section-eboard.active').count()) return;
  const menu = page.locator('#btnMobileMenu');
  if (await menu.isVisible() && !await page.locator('body').evaluate(el => el.classList.contains('drawer-open'))) {
    await menu.click();
  }
  await page.locator('[data-mod-nav=eboard]').click();
  await page.waitForFunction(() => document.querySelector('#section-eboard.active') && window.EBoard?.getState().pageId);
}

async function download(page, button) {
  const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
  return readFile(await file.path());
}

async function canvasPoints(page) {
  const canvas = board(page, 'MainCanvas');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  return [
    [box.x + box.width * .72, box.y + box.height * .53],
    [box.x + box.width * .9, box.y + box.height * .53],
    [box.x + box.width * .83, box.y + box.height * .68]
  ];
}

test('D01 disabled Reveal explains the preparation action', async page => {
  await open(teacher(page));
  assert.equal(await board(page, 'AnswerReveal').isDisabled(), true);
  assert.ok(await board(page, 'AnswerReveal').evaluate(el => Number(getComputedStyle(el).opacity) < 1));
  assert.equal(await board(page, 'AnswerReveal').getAttribute('aria-describedby'), 'eboardAnswerStatus');
  assert.equal(await board(page, 'AnswerStatus').textContent(), await page.evaluate(() => TRANSLATIONS.kaa.eboard.answerEmpty));
  assert.equal(await editor(page).isVisible(), true);
  await open(editor(page));
  assert.equal(await board(page, 'AnswerInput').getAttribute('aria-describedby'), 'eboardAnswerInstructions');
  assert.equal(await board(page, 'AnswerSave').isDisabled(), true);
  assert.notEqual(await board(page, 'AnswerSave').evaluate(el => getComputedStyle(el).backgroundColor),
    await board(page, 'TimerToggle').evaluate(el => getComputedStyle(el).backgroundColor));
  await capture(page, 'desktop-answer-preparation');
});

test('D02 draft survives blur and only Save commits', async page => {
  await saveAnswer(page, 'x = 7');
  await open(editor(page));
  const input = board(page, 'AnswerInput');
  await input.fill('draft');
  await input.press('Tab');
  assert.equal((await savedPage(page)).answer, 'x = 7');
  assert.equal(await board(page, 'AnswerReveal').isDisabled(), true);
  assert.equal(await board(page, 'AnswerSave').isEnabled(), true);
  assert.equal(await board(page, 'AnswerStatus').textContent(), await page.evaluate(() => TRANSLATIONS.kaa.eboard.answerUnsaved));
  await open(fileMenu(page));
  await open(teacher(page));
  assert.equal(await input.inputValue(), 'draft');
  await board(page, 'AnswerCancel').click();
  assert.equal(await input.inputValue(), 'x = 7');
  assert.equal(await board(page, 'AnswerReveal').isEnabled(), true);
  await saveAnswer(page, '  y = 8  ');
  await assertAnswer(page, '');
});

test('D03 answer edits and history prevent accidental reveal', async page => {
  await saveAnswer(page, 'x = 7');
  await board(page, 'AnswerReveal').click();
  await assertAnswer(page, 'x = 7');
  await open(teacher(page));
  await open(editor(page));
  await board(page, 'AnswerInput').fill('y = 8');
  await assertAnswer(page, '');
  assert.equal((await savedPage(page)).answer, 'x = 7');
  await board(page, 'AnswerSave').click();
  await board(page, 'AnswerReveal').click();
  await assertAnswer(page, 'y = 8');
  await board(page, 'UndoBtn').click();
  await assertAnswer(page, '');
  assert.equal(await revealedPixels(page), null);
  assert.equal((await savedPage(page)).answer, 'x = 7');
  await board(page, 'RedoBtn').click();
  await assertAnswer(page, '');
  assert.equal((await savedPage(page)).answer, 'y = 8');
  await open(teacher(page));
  await board(page, 'AnswerReveal').click();
  await saveAnswer(page, '');
  assert.equal(await board(page, 'AnswerReveal').isDisabled(), true);
  assert.equal(await board(page, 'AnswerReveal').locator('.eb-caption').getAttribute('data-i18n'), 'eboard.answerReveal');
  await assertAnswer(page, '');
  await board(page, 'UndoBtn').click();
  await assertAnswer(page, '');
  assert.equal((await savedPage(page)).answer, 'y = 8');
  await open(teacher(page));
  await board(page, 'AnswerReveal').click();
  const original = (await savedPage(page)).id;
  await page.locator('[data-eb-page=add]').click();
  await assertAnswer(page, '');
  await board(page, 'PageSelect').selectOption(original);
  await assertAnswer(page, '');
  assert.equal((await savedPage(page)).answer, 'y = 8');
  await open(teacher(page));
  await board(page, 'AnswerReveal').click();
  await page.reload();
  await goToBoard(page);
  await assertAnswer(page, '');
  assert.equal((await savedPage(page)).answer, 'y = 8');
});

test('D04 Escape closes the disclosure and returns focus', async page => {
  await teacher(page).focus();
  await page.keyboard.press('Enter');
  await open(editor(page));
  await board(page, 'AnswerInput').focus();
  await page.keyboard.press('Escape');
  assert.equal(await teacher(page).evaluate(el => el.parentElement.open), false);
  assert.ok(await teacher(page).evaluate(el => el === document.activeElement));
});

test('D05 persistent input names and announced palette selection', async page => {
  const labels = await page.evaluate(() => TRANSLATIONS.kaa.eboard);
  await chooseTool(page, 'protractor');
  assert.equal(await page.getByRole('slider', { name: labels.protAngleLabel }).count(), 1);
  await chooseTool(page, 'graph');
  assert.equal(await page.getByRole('textbox', { name: labels.graphTitle }).count(), 1);
  await chooseTool(page, 'text');
  const [[x, y]] = await canvasPoints(page);
  await page.mouse.click(x, y);
  assert.equal(await page.getByRole('textbox', { name: labels.textTitle }).count(), 1);
  await board(page, 'TextCancelBtn').click();
  await open(board(page, 'AppearanceMenu').locator(':scope > summary'));
  const blue = page.getByRole('button', { name: labels.colorBlue, exact: true });
  const red = page.getByRole('button', { name: labels.colorRed, exact: true });
  assert.equal(await blue.getAttribute('aria-pressed'), 'true');
  await red.click();
  assert.equal(await blue.getAttribute('aria-pressed'), 'false');
  assert.equal(await red.getAttribute('aria-pressed'), 'true');
  await close(board(page, 'AppearanceMenu').locator(':scope > summary'));
  await page.mouse.click(x, y);
  assert.equal((await savedPage(page)).objects.at(-1).color, '#dc2626');
});

test('D06 every workspace panel can open without intercepting its neighbors', async page => {
  const menus = page.locator('#eboardShell .eb-workspace-menu:not(.eb-tool-menu)');
  assert.equal(await menus.count(), 5);
  for (const menu of await menus.all()) {
    await open(menu.locator(':scope > summary'));
    assert.equal(await menus.locator('xpath=self::*[@open]').count(), 1);
    assert.ok(await menu.evaluate(el => el.open));
  }
  await open(teacher(page));
  await board(page, 'TimerMinutes').fill('1');
  await board(page, 'TimerToggle').click();
  assert.match(await board(page, 'TimerBadge').textContent(), /^0[01]:[0-5]\d$/);
  await board(page, 'TimerReset').click();
  assert.equal(await board(page, 'TimerBadge').textContent(), '');
  await open(fileMenu(page));
  const png = await download(page, page.locator('[data-eb-file=png]'));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  const [picker] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-eb-file=image]').click()]);
  await picker.setFiles({ name: 'board.png', mimeType: 'image/png', buffer: png });
  await page.waitForFunction(() => EBoard.getState().objectCount === 1 && EBoard.getState().selectedId);
  assert.ok(await fileMenu(page).evaluate(el => el.parentElement.open));
  await close(fileMenu(page));
  await page.locator('[data-eb-object=lock]').click();
  assert.equal((await savedPage(page)).objects[0].locked, true);
});

test('D07 revealed card remains clear and Hide is reachable', async page => {
  await saveAnswer(page, 'x = 7');
  await board(page, 'AnswerReveal').click();
  await assertAnswer(page, 'x = 7');
  assert.equal(await teacher(page).evaluate(el => el.parentElement.open), false);
  const card = await revealedPixels(page);
  assert.ok(card);
  await open(teacher(page));
  const panel = await page.locator('.eb-teacher-menu .eb-workspace-panel').boundingBox();
  assert.ok(panel.y + panel.height < card.y, 'Teacher controls must end above the first answer pixel');
  await capture(page, 'desktop-answer-unobscured');
  await board(page, 'AnswerHide').click();
  await assertAnswer(page, '');
  assert.equal(await revealedPixels(page), null);
  assert.equal((await savedPage(page)).answer, 'x = 7');
});

test('D08 geometry grid fits with the default scroll position', async page => {
  const grids = board(page, 'Toolbar').locator('.eb-tools-grid');
  await open(board(page, "GeometryMenu").locator(":scope > summary"));
  await grids.last().scrollIntoViewIfNeeded();
  const sizes = await grids.evaluateAll(els => els.map(el => [el.clientWidth, el.scrollWidth]));
  assert.ok(sizes.every(([width, scroll]) => scroll <= width + 1), JSON.stringify(sizes));
  for (const name of ['rect', 'protractor']) {
    const btn = tool(page, name);
    assert.ok(await btn.evaluate(el => {
      const b = el.getBoundingClientRect(), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
      return el.contains(hit);
    }), name + ' should be hit without horizontal scrolling');
  }
  await chooseTool(page, 'protractor');
  assert.equal(await board(page, 'ProtAngle').isVisible(), true);
});

test('D09 same-ID project reopen hides the answer and retains editable text', async page => {
  await saveAnswer(page, 'x = 7');
  await board(page, 'AnswerReveal').click();
  const original = (await savedPage(page)).id;
  await open(fileMenu(page));
  const json = await download(page, page.locator('[data-eb-file=project]'));
  const project = JSON.parse(json);
  assert.equal(project.version, 4);
  assert.equal(project.activeId, original);
  assert.equal(project.pages[0].answer, 'x = 7');
  assert.ok(!('revealed' in project.pages[0]));
  await assertAnswer(page, 'x = 7');
  const [picker] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-eb-file=open]').click()]);
  await picker.setFiles({ name: 'same-project.kaadoska.json', mimeType: 'application/json', buffer: json });
  await page.waitForFunction(() => !document.querySelector('[data-eb-file=open]').disabled
    && document.querySelector('#eboardAnswerHide').hidden);
  assert.equal((await savedPage(page)).id, original);
  assert.equal((await savedPage(page)).answer, 'x = 7');
  await assertAnswer(page, '');
  assert.equal(await revealedPixels(page), null);
});

test('D10 Escape cancels a polygon draft and Finish still commits', async page => {
  await chooseTool(page, 'polygon');
  const points = await canvasPoints(page);
  await page.mouse.click(...points[0]);
  assert.equal(await board(page, 'PolygonFinish').isDisabled(), true);
  for (const point of points.slice(1)) await page.mouse.click(...point);
  assert.equal(await board(page, 'PolygonFinish').isEnabled(), true);
  await page.keyboard.press('Escape');
  assert.equal(await board(page, 'PolygonActions').isVisible(), false);
  assert.ok(await board(page, 'PreviewCanvas').evaluate(c => {
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    return !data.some((value, i) => i % 4 === 3 && value);
  }));
  await chooseTool(page, 'pen');
  assert.equal(await page.evaluate(() => EBoard.getState().objectCount), 0);
  await chooseTool(page, 'polygon');
  for (const point of points) await page.mouse.click(...point);
  await board(page, 'PolygonFinish').click();
  const [polygon] = (await savedPage(page)).objects;
  assert.equal(polygon.type, 'polygon');
  assert.equal(polygon.closed, true);
  assert.equal(polygon.points.length, 3);
});

test('D11 switching Graph to Text closes the old popover immediately', async page => {
  await chooseTool(page, 'graph');
  assert.equal(await board(page, 'GraphPopover').isVisible(), true);
  await chooseTool(page, 'text');
  assert.equal(await board(page, 'GraphPopover').isVisible(), false);
  assert.equal(await board(page, 'TextPopover').isVisible(), false);
  const [[x, y]] = await canvasPoints(page);
  await page.mouse.click(x, y);
  await board(page, 'TextInput').fill('x = 7');
  await board(page, 'TextInput').press('Enter');
  assert.equal((await savedPage(page)).objects.at(-1).text, 'x = 7');
});

test('D12 KAALab is usable after board native and CSS fullscreen', async page => {
  for (const fallback of [false, true]) {
    await goToBoard(page);
    if (fallback) await board(page, 'Shell').evaluate(el => {
      el.requestFullscreen = () => Promise.reject(new Error('QA CSS fallback'));
    });
    await board(page, 'FullscreenBtn').click();
    await page.waitForFunction(isFallback => EBoard.getState().isFullscreen
      && (document.fullscreenElement?.id === 'eboardShell') !== isFallback, fallback);
    if (!fallback) {
      await page.evaluate(() => { document.exitFullscreen = () => Promise.reject(new Error('QA denied exit')); });
      await board(page, 'OpenLabBtn').click();
      await board(page, 'StatusPill').filter({ hasText: await page.evaluate(() => TRANSLATIONS.kaa.eboard.exitBeforeLab) }).waitFor();
      assert.equal(await page.evaluate(() => document.fullscreenElement?.id), 'eboardShell');
      assert.equal(await page.locator('#section-eboard.active').count(), 1);
      await page.evaluate(() => { delete document.exitFullscreen; });
    }
    await board(page, 'OpenLabBtn').click();
    await page.locator('#section-visuals.active').waitFor();
    assert.equal(await page.evaluate(() => document.fullscreenElement?.id ?? null), null);
    assert.equal(await page.evaluate(() => EBoard.getState().isFullscreen), false);
    const heading = page.locator('#section-visuals h1');
    await heading.scrollIntoViewIfNeeded();
    assert.ok(await heading.evaluate(el => {
      const b = el.getBoundingClientRect();
      return Boolean(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('#section-visuals'));
    }));
    await page.locator('#labCatalogSearch').fill('LAB-001');
    await page.locator('[data-launch-lab="LAB-001"]').waitFor();
    if (!fallback) await capture(page, 'desktop-fullscreen-returns-to-lab');
    await goToBoard(page);
    assert.equal(await page.evaluate(() => EBoard.getState().isFullscreen), false);
  }
});


test('Presentation and exports preserve separation in normal, native and CSS fullscreen', async page => {
  const kinds = ['png', 'svg', 'pdf'];
  function saveFile(kind) {
    return download(page, page.locator('[data-eb-file="' + kind + '"]'));
  }
  await open(fileMenu(page));
  const boardOnly = new Map();
  for (const kind of kinds) boardOnly.set(kind, await saveFile(kind));
  await saveAnswer(page, 'AUDIT ANSWER 431');
  await assertAnswer(page, '');
  assert.equal(await revealedPixels(page), null);
  await open(fileMenu(page));
  for (const kind of kinds) assert.deepEqual(await saveFile(kind), boardOnly.get(kind), kind + ' hidden');
  await open(teacher(page));
  await board(page, 'AnswerReveal').click();
  await open(fileMenu(page));
  for (const kind of kinds) assert.deepEqual(await saveFile(kind), boardOnly.get(kind), kind + ' revealed');
  await close(fileMenu(page));
  await board(page, 'AnswerHide').click();
  for (const mode of ['native', 'css']) {
    if (mode === 'css') await board(page, 'Shell').evaluate(el => {
      el.requestFullscreen = () => Promise.reject(new Error('QA CSS fallback'));
    });
    await board(page, 'FullscreenBtn').click();
    await page.waitForFunction(name => EBoard.getState().isFullscreen
      && (document.fullscreenElement?.id === 'eboardShell') === (name === 'native'), mode);
    for (let i = 0; i < 2; i++) {
      await open(teacher(page));
      await board(page, 'AnswerReveal').click();
      await assertAnswer(page, 'AUDIT ANSWER 431');
      assert.ok(await revealedPixels(page));
      if (i === 0) await capture(page, 'fullscreen-' + mode + '-answer');
      await board(page, 'AnswerHide').click();
      await assertAnswer(page, '');
      assert.equal(await revealedPixels(page), null);
    }
    await board(page, 'FullscreenBtn').click();
    await page.waitForFunction(() => !EBoard.getState().isFullscreen);
  }
});

test('Recorder adds answer only to the frames while it is revealed', async page => {
  const [[x, y]] = await canvasPoints(page);
  await page.mouse.click(x, y);
  await saveAnswer(page, 'AUDIT ANSWER');
  const record = board(page, 'RecordMenu').locator('summary');
  await open(record);
  await board(page, 'RecordStart').click();
  await page.waitForFunction(() => document.querySelector('#eboardRecordTime').textContent !== '00:00');
  await open(teacher(page));
  await board(page, 'AnswerReveal').click();
  const a = await board(page, 'MainCanvas').evaluate(c => [c.clientWidth, c.clientHeight]);
  await page.waitForTimeout(1100);
  await board(page, 'AnswerHide').click();
  await page.waitForTimeout(1100);
  await open(record);
  await board(page, 'RecordStop').click();
  await page.waitForFunction(() => document.querySelector('#eboardRecordPreview').videoWidth === 1280);
  const frames = await board(page, 'RecordPreview').evaluate((video, [w, h]) => new Promise((resolve, reject) => {
    const ratio = Math.min(video.videoWidth / w, video.videoHeight / h);
    const y = Math.round((video.videoHeight - h * ratio) / 2 + (h - 48) * ratio);
    const x = Math.round(video.videoWidth / 2) - 70;
    const target = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
    const ctx = target.getContext('2d');
    const reds = [];
    let callback;
    const timer = setTimeout(finish, 7000);
    function finish() {
      clearTimeout(timer);
      video.cancelVideoFrameCallback(callback);
      video.pause();
      resolve(reds);
    }
    function frame() {
      ctx.drawImage(video, x, y, 1, 1, 0, 0, 1, 1);
      reds.push(ctx.getImageData(0, 0, 1, 1).data[0]);
      callback = video.requestVideoFrameCallback(frame);
    }
    video.muted = true;
    video.addEventListener('ended', finish, { once: true });
    callback = video.requestVideoFrameCallback(frame);
    video.play().catch(reject);
  }), a);
  const firstLight = frames.findIndex(red => red > 180);
  const firstDark = frames.findIndex((red, index) => index > firstLight && red < 65);
  const nextLight = frames.findIndex((red, index) => index > firstDark && red > 180);
  assert.ok(firstLight >= 0 && firstDark > firstLight && nextLight > firstDark, JSON.stringify(frames));
});

test('Simulated mobile touch prepares, reveals, hides and cancels a polygon', async page => {
  await teacher(page).tap();
  await editor(page).tap();
  await board(page, 'AnswerInput').fill('x = 7');
  await board(page, 'AnswerSave').tap();
  await board(page, 'AnswerReveal').tap();
  await assertAnswer(page, 'x = 7');
  await capture(page, 'mobile-touch-answer-revealed');
  await board(page, 'AnswerHide').tap();
  await assertAnswer(page, '');
  await board(page, 'GeometryMenu').locator(':scope > summary').tap();
  await tool(page, 'polygon').tap();
  for (const [x, y] of await canvasPoints(page)) await page.touchscreen.tap(x, y);
  assert.equal(await board(page, 'PolygonFinish').isEnabled(), true);
  await board(page, 'PolygonCancel').tap();
  assert.equal(await board(page, 'PolygonActions').isVisible(), false);
  assert.equal(await page.evaluate(() => EBoard.getState().objectCount), 0);
}, { width: 360, touch: true });

for (const width of widths) {
  test('Responsive ' + width + ' px · KAA/UZ/RU · Light/Dark', async page => {
    await saveAnswer(page, 'x = 7');
    await close(teacher(page));
    for (const lang of languages) {
      await page.locator('[data-lang="' + lang + '"]').click();
      const labels = await page.evaluate(lang => TRANSLATIONS[lang].eboard, lang);
      for (const theme of ['light', 'dark']) {
        if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#btnToggleTheme').click();
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        const geometry = board(page, 'GeometryMenu').locator(':scope > summary');
        await open(geometry);
        const grids = await board(page, 'Toolbar').locator('.eb-tools-grid').evaluateAll(els =>
          els.map(el => ({ width: el.clientWidth, content: el.scrollWidth })));
        assert.ok(grids.every(el => el.width > 0 && el.content <= el.width + 1), JSON.stringify(grids));
        await close(geometry);
        await open(teacher(page));
        assert.equal(await board(page, 'AnswerStatus').textContent(), labels.answerReady);
        assert.equal(await board(page, 'AnswerReveal').innerText(), labels.answerReveal);
        await board(page, 'AnswerReveal').click();
        assert.equal(await board(page, 'AnswerHide').innerText(), labels.answerHide);
        await assertAnswer(page, 'x = 7');
        const card = await revealedPixels(page);
        assert.ok(card);
        await open(teacher(page));
        const panel = await page.locator('.eb-teacher-menu .eb-workspace-panel').boundingBox();
        assert.ok(panel.y + panel.height < card.y, 'Answer card must remain above footer and below open panel');
        await close(teacher(page));
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(overflow <= 1, 'full viewport overflow: ' + overflow);
        await board(page, 'AnswerHide').click();
        await assertAnswer(page, '');
        if (width === 360 && lang === 'ru' && theme === 'dark') {
          await open(teacher(page));
          await open(editor(page));
          await capture(page, 'mobile-dark-answer-controls');
          await close(teacher(page));
        }
      }
    }
  }, { width });
}

test('Stage C · icon names, contrast and keyboard focus in Light and Dark', async page => {
  const shell = board(page, 'Shell');
  const print = values => JSON.stringify(values.map(value => Math.round(value * 100) / 100));
  for (const theme of ['light', 'dark']) {
    if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#btnToggleTheme').click();
    const values = await shell.evaluate(root => {
      function luminance(color) {
        const rgb = color.match(/[\d.]+/g).slice(0, 3).map(Number);
        return rgb.map(value => {
          const s = value / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
      }
      function contrast(first, second) {
        const sorted = [luminance(first), luminance(second)].sort((a, b) => b - a);
        return (sorted[0] + 0.05) / (sorted[1] + 0.05);
      }
      return ['[data-eb-tool=pen]', '[data-eb-tool=text]', '#eboardPngBtn', '#eboardClearBtn', '#eboardFullscreenBtn']
        .map(selector => {
          const btn = root.querySelector(selector);
          const style = getComputedStyle(btn);
          const svg = btn.querySelector('svg');
          return [contrast(style.color, style.backgroundColor), svg?.getAttribute('viewBox'), svg?.getAttribute('aria-hidden')];
        });
    });
    for (const [ratio, viewBox, hidden] of values) {
      assert.ok(ratio >= 4.5, theme + ': ' + print(values.map(v => v[0])));
      assert.equal(viewBox, '0 0 24 24');
      assert.equal(hidden, 'true');
    }
    console.log('MEASURE contrast ' + theme + ' pen, text, PNG, clear, fullscreen ' + print(values.map(v => v[0])));
  }
  const pen = tool(page, 'pen');
  const tip = board(page, 'Tooltip');
  await pen.hover();
  await tip.waitFor();
  assert.match(await tip.textContent(), /· P$/);
  await page.keyboard.press('Escape');
  assert.equal(await tip.isVisible(), false);

  await tool(page, 'pan').focus();
  await page.keyboard.press('Tab');
  assert.ok(await pen.evaluate(el => el === document.activeElement && el.matches(':focus-visible')));
  assert.ok(await pen.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth) >= 3));
  await tip.waitFor();
  assert.match(await tip.textContent(), /· P$/);
  await page.keyboard.press('Space');
  assert.equal(await pen.getAttribute('aria-pressed'), 'true');

  const geometry = board(page, 'GeometryMenu').locator(':scope > summary');
  await geometry.focus();
  await page.keyboard.press('Enter');
  assert.equal(await tool(page, 'graph').isVisible(), true);
  await page.keyboard.press('Escape');
  assert.equal(await tool(page, 'graph').isVisible(), false);
  assert.ok(await geometry.evaluate(el => el === document.activeElement));
  await board(page, 'FullscreenBtn').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'eboardShell');
  assert.equal(await board(page, 'FullscreenBtn').locator('svg.mk-svg-board-exitFullscreen').count(), 1);
  await board(page, 'FullscreenBtn').click();
  await page.waitForFunction(() => !EBoard.getState().isFullscreen);
});

test('Stage C · subtle motion and reduced-motion override', async page => {
  const pen = tool(page, 'pen');
  const controls = board(page, 'GeometryMenu');
  await controls.locator(':scope > summary').click();
  const panel = controls.locator('.eb-tool-panel');
  assert.equal(await panel.evaluate(el => getComputedStyle(el).animationName), 'none');
  assert.equal(await pen.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  await close(controls.locator(':scope > summary'));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await controls.locator(':scope > summary').click();
  assert.equal(await panel.evaluate(el => getComputedStyle(el).animationDuration), '0.18s');
  assert.match(await pen.evaluate(el => getComputedStyle(el).transitionDuration), /0\.18s/);
  await page.keyboard.press('Escape');
  assert.equal(await panel.isVisible(), false);
});

test('Stage C · desktop workspace and functional open tools', async page => {
  const geometry = board(page, 'GeometryMenu').locator(':scope > summary');
  const appearance = board(page, 'AppearanceMenu').locator(':scope > summary');
  assert.equal(await tool(page, 'graph').isVisible(), false);
  await geometry.click();
  await appearance.click();
  assert.equal(await tool(page, 'graph').isVisible(), false);
  await page.locator('[data-eb-bg=axes]').click();
  await open(geometry);
  assert.equal(await page.locator('[data-eb-bg=axes]').isVisible(), false);
  await tool(page, 'graph').click();
  await board(page, 'GraphExpr').fill('x^2/8-2');
  await board(page, 'GraphExpr').press('Enter');
  assert.equal((await savedPage(page)).objects.at(-1).expr, 'x^2/8-2');
  await capture(page, 'desktop-light-workspace');
  await open(geometry);
  await capture(page, 'desktop-light-geometry');
  await close(geometry);
  await open(appearance);
  await page.locator('[data-eb-bg=dark]').click();
  await close(appearance);
  await page.locator('#btnToggleTheme').click();
  await saveAnswer(page, 'x = ±4');
  await board(page, 'AnswerReveal').click();
  await assertAnswer(page, 'x = ±4');
  await capture(page, 'desktop-dark-workspace');
});

for (const width of [768, 1024]) {
  test('Stage C · ' + width + ' × 540 landscape, no horizontal scroll in fullscreen', async page => {
    await board(page, 'FullscreenBtn').click();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'eboardShell');
    const summary = board(page, 'GeometryMenu').locator(':scope > summary');
    await summary.click();
    const graph = tool(page, 'graph');
    await graph.scrollIntoViewIfNeeded();
    assert.ok(await graph.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.height >= 44 && r.width >= 44 && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }));
    const regions = await page.locator('#eboardShell, #eboardWorkspaceBar, .eboard-header, #eboardToolbar').evaluateAll(nodes =>
      nodes.map(el => [el.id || el.className, el.scrollWidth, el.clientWidth]));
    assert.ok(regions.every(([, content, frame]) => content <= frame + 1), JSON.stringify(regions));
    await graph.click();
    await board(page, 'GraphExpr').fill('2*x+1');
    await board(page, 'GraphExpr').press('Enter');
    assert.equal((await savedPage(page)).objects.at(-1).type, 'graph');
    await capture(page, 'landscape-' + width + '-fullscreen');
    await board(page, 'FullscreenBtn').click();
    await page.waitForFunction(() => !EBoard.getState().isFullscreen);
  }, { width, height: 540 });
}

test('Stage C · mobile drawing targets and exclusive touch panels', async page => {
  const primary = await board(page, 'Toolbar').locator('.eb-draw-tools button').evaluateAll(items => items.map(item => {
    const r = item.getBoundingClientRect();
    return [r.width, r.height];
  }));
  assert.equal(primary.length, 6);
  assert.ok(primary.every(([w, h]) => w >= 44 && h >= 44), JSON.stringify(primary));
  const geometry = board(page, 'GeometryMenu').locator(':scope > summary');
  await geometry.tap();
  assert.equal(await tool(page, 'rect').isVisible(), true);
  await teacher(page).tap();
  assert.equal(await tool(page, 'rect').isVisible(), false);
  assert.equal(await board(page, 'Toolbar').isVisible(), false);
  await editor(page).tap();
  await board(page, 'AnswerInput').fill('x = 7');
  await board(page, 'AnswerSave').tap();
  await board(page, 'AnswerReveal').tap();
  assert.equal(await teacher(page).evaluate(el => el.parentElement.open), false);
  assert.equal(await board(page, 'AnswerHide').isVisible(), true);
  assert.ok(await board(page, 'AnswerHide').evaluate(btn => btn.getBoundingClientRect().height >= 44));
  assert.equal(await board(page, 'Toolbar').isVisible(), true);
  await capture(page, 'mobile-light-workspace');
  await board(page, 'AnswerHide').tap();
  await assertAnswer(page, '');
}, { width: 360, touch: true });

test('Stage D · v4.1.0 metadata agrees in the registry and manifest', async page => {
  const version = await page.evaluate(async () => {
    const manifest = await fetch('modules/kaa-doska/module.json').then(res => res.json());
    return [ModuleRegistry.getById('eboard').version, manifest.version, manifest.route];
  });
  assert.deepEqual(version, ['4.1.0', '4.1.0', 'eboard']);
});

test('Stage D · long mobile answers remain readable and disappear completely when hidden', async page => {
  const canvas = board(page, 'PresentationCanvas');
  await canvas.evaluate(el => {
    const ctx = el.getContext('2d');
    const clear = ctx.clearRect.bind(ctx), paint = ctx.fillText.bind(ctx);
    el.qaAnswerLines = [];
    ctx.clearRect = (...args) => {
      el.qaAnswerLines = [];
      clear(...args);
    };
    ctx.fillText = (text, x, y, width) => {
      el.qaAnswerLines.push({ text, y, font: ctx.font });
      if (width === undefined) paint(text, x, y);
      else paint(text, x, y, width);
    };
  });
  const lines = Array.from({ length: 16 }, (_, i) => {
    const n = i + 1;
    return n + '. x = ' + n + '; tekseriw';
  });
  const text = lines.join('\n');
  const readLines = () => canvas.evaluate(el => el.qaAnswerLines);
  await saveAnswer(page, text);
  assert.deepEqual(await readLines(), []);
  await board(page, 'AnswerReveal').click();
  await assertAnswer(page, text);
  const rendered = await readLines();
  assert.deepEqual(rendered.map(line => line.text), lines);
  assert.ok(rendered.every(line => /14px/.test(line.font)));
  assert.ok(rendered[1].y - rendered[0].y >= 17.5);
  assert.ok(rendered.at(-1).y + 14 < await canvas.evaluate(el => el.clientHeight));
  await capture(page, 'mobile-long-answer');
  await open(teacher(page));
  const card = await revealedPixels(page);
  const panel = await page.locator('.eb-teacher-menu .eb-workspace-panel').boundingBox();
  assert.ok(panel.y + panel.height < card.y);
  await board(page, 'AnswerHide').click();
  await assertAnswer(page, '');
  assert.equal(await revealedPixels(page), null);
  assert.deepEqual(await readLines(), []);

  const crowded = Array.from({ length: 32 }, (_, i) => 'x = ' + (i + 1)).join('\n');
  await saveAnswer(page, crowded);
  await board(page, 'AnswerReveal').click();
  await assertAnswer(page, crowded);
  assert.ok((await readLines()).at(-1).text.endsWith('…'));
  await board(page, 'AnswerHide').click();
  await assertAnswer(page, '');
  assert.equal(await revealedPixels(page), null);
  assert.equal((await savedPage(page)).answer, crowded);
}, { width: 360 });

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp'
};

async function serve(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    const rel = path.relative(root, file);
    const type = types[path.extname(file)];
    if (!type || path.isAbsolute(rel) || rel.split(path.sep).some(part => part.startsWith('.'))) {
      res.writeHead(404).end();
      return;
    }
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': type }).end(bytes);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
}

async function main() {
  const chromium = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright').chromium;
  const executablePath = process.env.QA_BROWSER_EXECUTABLE;
  if (executablePath && !existsSync(executablePath)) throw new Error('Chrome executable unavailable');
  if (captureDir) await mkdir(captureDir, { recursive: true });
  const server = createServer(serve);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = 'http://127.0.0.1:' + server.address().port;
    const browser = await chromium.launch({ executablePath, headless: true });
    try {
      for (const { title, run, options } of cases) {
        const width = options?.width ?? 1440;
        const context = await browser.newContext({
          viewport: { width, height: options?.height ?? (width <= 360 ? 800 : 960) },
          hasTouch: Boolean(options?.touch),
          reducedMotion: 'reduce'
        });
        try {
          await context.route('**/*', route => {
            const url = new URL(route.request().url());
            if (url.origin === origin || !['http:', 'https:'].includes(url.protocol)) return route.continue();
            const mime = { stylesheet: 'text/css', script: 'text/javascript' };
            return route.fulfill({ status: 200, contentType: mime[route.request().resourceType()] || 'text/plain', body: '' });
          });
          const page = await context.newPage();
          page.setDefaultTimeout(10000);
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
          page.on('response', response => {
            if (response.url().startsWith(origin + '/') && response.status() >= 400) {
              errors.push('HTTP ' + response.status() + ' ' + response.url());
            }
          });
          await page.goto(origin);
          await goToBoard(page);
          await run(page);
          assert.deepEqual(errors, []);
          console.log('PASS ' + title);
        } catch (error) {
          process.exitCode = 1;
          console.error('FAIL ' + title + '\n' + error.stack);
        } finally {
          await context.close();
        }
      }
    } finally {
      await browser.close();
    }
  } finally {
    server.close();
  }
}

await main();
