import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openUploadedLesson } from './uploaded-lesson.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
// CI splits the widths between two jobs with QA_WIDTHS; without it every width runs.
const widths = (process.env.QA_WIDTHS || '360,768,1024,1440,1920').split(',').map(Number);
const languages = ['kaa', 'uz', 'ru'];
const modules = ['home', 'lessons', 'visuals', 'tools', 'eboard', 'constructor'];
const mime = {
  '.woff2': 'font/woff2',
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.json': 'application/json', '.mjs': 'text/javascript', '.wasm': 'application/wasm',
  '.pfb': 'application/octet-stream', '.bcmap': 'application/octet-stream', '.ttf': 'font/ttf'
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

async function goToModule(page, id, view = id) {
  const nav = page.locator('[data-mod-nav="' + id + '"]');
  if (await page.locator('#btnMobileMenu').isVisible()
      && !(await page.locator('body').evaluate(body => body.classList.contains('drawer-open')))) {
    await page.locator('#btnMobileMenu').click();
  }
  await nav.click();
  await page.locator('#section-' + view + '.active').waitFor();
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
    ['Home entrance plays once, and not with reduced motion', async page => {
      const entering = () => page.evaluate(() => document.getAnimations().filter(a => a.animationName === 'mkHomeEnter').length);
      const settled = () => page.locator('#section-home:not(.is-entering)').waitFor();
      await settled();
      await goToModule(page, 'lessons');
      await goToModule(page, 'home');
      assert.equal(await entering(), 0);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      try {
        await settled();
        await goToModule(page, 'lessons');
        const played = await page.evaluate(() => {
          document.querySelector('[data-mod-nav="home"]').click();
          return document.getAnimations().filter(a => a.animationName === 'mkHomeEnter').length;
        });
        assert.ok(played > 10, `only ${played} blocks animated`);
        await settled();
        await page.evaluate(() => document.querySelector('[data-lang="uz"]').click());
        assert.equal(await entering(), 0);
        await page.evaluate(() => document.querySelector('[data-lang="kaa"]').click());
      } finally {
        await page.emulateMedia({ reducedMotion: 'reduce' });
      }
    }],
    ['Six-module navigation', async page => {
      for (const id of [...modules.slice(1), 'home']) await goToModule(page, id);
    }],
    ['KAASınaw and KAAOyın render their content', async page => {
      await goToModule(page, 'constructor');
      await page.locator('#sinaw-professional [data-action="new-test"]').waitFor();
      assert.equal(await page.locator('#section-constructor #practiceGamesGrid').count(), 0);
      await goToModule(page, 'play');
      const games = page.frameLocator('#kaaoyinFrame');
      await games.getByText('Oyınlar katalogı').waitFor();
      assert.equal(await games.locator('#oyinlar article').count(), 7);
      assert.equal(await page.locator('#savedGamesPanel').isVisible(), false);
      // A language change must not restart the game that is open.
      await games.getByRole('button', { name: 'Sudoku 9×9 →' }).click();
      await games.getByRole('button', { name: 'Jańa oyın baslaw' }).click();
      const cells = () => games.locator('button[aria-label*="1"]').count();
      const board = () => page.evaluate(() => JSON.parse(localStorage.getItem('kaaoyin_sudoku_active_v1')).puzzle.join(''));
      await games.getByText('Jańa taxta baslaw').waitFor();
      const before = await board();
      assert.ok(await cells() > 0);
      for (const [lang, label] of [['ru', 'Новая доска'], ['uz', 'Yangi taxta boshlash'], ['kaa', 'Jańa taxta baslaw']]) {
        await page.locator(`[data-lang="${lang}"]`).first().click();
        await games.getByText(label).waitFor();
        assert.equal(await board(), before);
      }
      // Saved data of the wrong shape must not break the section.
      await page.evaluate(() => {
        localStorage.setItem('kaaoyin_stats_v1', '{"history":[{"gameId":"sudoku"},null],"chess":7}');
        localStorage.setItem('kaaoyin_leaderboard_v1', '[]');
        localStorage.setItem('kaaoyin_sudoku_active_v1', '{"board":[]}');
      });
      await page.reload();
      await goToModule(page, 'play');
      await games.getByText('Oyınlar katalogı').waitFor();
    }],
    ['KAASat keeps an open test on a language change, scores it and saves the result', async page => {
      await goToModule(page, 'sat');
      const sat = page.frameLocator('#kaasatFrame');
      const button = name => sat.getByRole('button', { name, exact: true });
      await button('Mock test').click();
      await button('Testti baslaw').first().click();
      await sat.locator('button:has-text("19")').first().click();
      for (const lang of ['ru', 'uz', 'kaa']) {
        await page.locator(`[data-lang="${lang}"]`).first().click();
        await sat.getByText('Question 1 of 12').waitFor();
      }
      await button('Calculator').click();
      await sat.locator('canvas').waitFor();
      await button('Close calculator').click();
      for (const next of ['Continue to Module 2', 'Finish & Score Exam']) {
        await sat.getByRole('button', { name: /^Question \d+ of/ }).click();
        await button('Go to Review Page').click();
        await button(next).first().click();
        if (next === 'Continue to Module 2') await button('Start Module 2').click();
      }
      await sat.getByText('Mock test nátiyjesi').waitFor();
      await sat.getByRole('button', { name: /^Qátelerdi dápterge saqlaw/ }).click();
      const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('mathkaa.kaasat.v1')));
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('mathkaa.kaasat.v1')).errors.length === 23);
      assert.equal((await saved()).attempts[0].module1Score, 1);
      // Saved data of the wrong shape must not break the section.
      await page.evaluate(() => localStorage.setItem('mathkaa.kaasat.v1', '{"attempts":[{"id":1},null],"errors":7}'));
      await page.reload();
      await goToModule(page, 'sat');
      await button('Mock testti baslaw').waitFor();
    }],
    ['KAAJarat follows the shell language, keeps typed text and prints the answers on their own page', async page => {
      await goToModule(page, 'studio');
      const studio = page.frameLocator('#kaajaratFrame');
      const title = studio.locator('input').first();
      await title.fill('Meniń toplamım');
      for (const [lang, save] of [['ru', 'Сохранить'], ['uz', 'Saqlash'], ['kaa', 'Saqlaw']]) {
        await page.locator(`[data-lang="${lang}"]`).first().click();
        await studio.getByText(save, { exact: true }).waitFor();
        assert.equal(await title.inputValue(), 'Meniń toplamım');
      }
      await studio.getByText('KAAAqıl járdeminde jaratıw').waitFor();
      await studio.getByText('Saqlaw', { exact: true }).click();
      assert.ok((await page.evaluate(() => localStorage.getItem('mathkaa.kaajarat.decks.v2'))).includes('Meniń toplamım'));
      await page.goto(new URL('modules/kaa-jarat/app/index.html?embed=1&format=exit_ticket&topic=fractions', page.url()).href);
      await page.locator('.a4-sheet').nth(1).waitFor();
      const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
      assert.equal(pdf.match(/\/Type\s*\/Page\b/g).length, 2);
    }],
    ['Clearing device data removes names and results, and own work only when asked', async page => {
      const markup = '<img src="x" onerror="window.injected = true">';
      const seed = () => page.evaluate(title => {
        localStorage.clear();
        const attempt = { note: 'Aybek' };
        const values = {
          vm_lang: 'kaa', vm_diag_history: '[]', vm_custom_lessons: '[]', 'mathkaa.kaajarat.decks.v2': '[]', 'mathkaa.qr007.v3': 'Aybek',
          'MathKAA.QR-002.v3': 'Aybek', 'mathkaa.kaabaha.v1': 'Aybek', otherSite: 'keep',
          'mathkaa.assessment.v1': JSON.stringify({ kind: 'k', version: 1, data: { assessments: ['mine'], attempts: [attempt] } }),
          mk_recent_activity_v1: JSON.stringify([{ id: title, type: title, module: title, title }])
        };
        for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
      }, markup);
      const clear = async includeWork => {
        await seed();
        await page.reload();
        await page.locator('.mk-recent-item').waitFor({ state: 'attached' });
        assert.equal(await page.locator('.mk-recent-item img').count(), 0, 'A saved title became HTML');
        assert.ok((await page.locator('.mk-recent-item').textContent()).includes(markup));
        await page.locator('#btnDeviceData').click();
        await page.locator('#deviceDataDelete').click();
        if (includeWork) await page.locator('#deviceDataWork').check();
        await page.locator('#deviceDataConfirm').click();
        await page.locator('[data-device-data="done"]').waitFor();
        const saved = await page.evaluate(() => ({ ...localStorage }));
        assert.ok(!JSON.stringify(saved).includes('Aybek'), 'A name stayed on the device');
        assert.equal(saved.otherSite, 'keep');
        assert.equal(saved.vm_lang, 'kaa');
        return saved;
      };
      const kept = await clear(false);
      assert.equal(kept.vm_custom_lessons, '[]');
      assert.deepEqual(JSON.parse(kept['mathkaa.assessment.v1']).data, { assessments: ['mine'], attempts: [] });
      const all = await clear(true);
      assert.equal(kept['mathkaa.kaajarat.decks.v2'], '[]');
      assert.equal('mathkaa.kaajarat.decks.v2' in all, false);
      assert.equal('vm_custom_lessons' in all, false);
      assert.equal('mathkaa.assessment.v1' in all, false);
      await page.reload();
      assert.equal(await page.locator('#deviceDataDialog').isVisible(), false);
    }],
    ['Work saved to a file opens in another browser, and a bad file changes nothing', async page => {
      const work = { 'mathkaa.kaadoska': '"board"', vm_custom_lessons: '[]', 'mathkaa.qr007.v3': 'Aybek' };
      await page.evaluate(values => {
        localStorage.clear();
        for (const [key, value] of Object.entries({ ...values, vm_lang: 'kaa', vm_admin_pin: '4321', otherSite: 'x' })) localStorage.setItem(key, value);
      }, work);
      await page.locator('#btnDeviceData').click();
      const pending = page.waitForEvent('download');
      await page.locator('#deviceDataSave').click();
      const download = await pending;
      assert.match(download.suggestedFilename(), /^mathkaa-\d{4}-\d\d-\d\d\.json$/);
      const raw = await readFile(await download.path(), 'utf8');
      assert.deepEqual(JSON.parse(raw).data, work);
      await page.locator('[data-device-data="saved"] button').click();
      const open = async buffer => {
        await page.locator('#btnDeviceData').click();
        await page.locator('#deviceDataFile').setInputFiles({ name: 'work.json', mimeType: 'application/json', buffer: Buffer.from(buffer) });
      };
      const saved = () => page.evaluate(() => ({ ...localStorage }));
      await page.evaluate(() => { localStorage.setItem('vm_custom_lessons', '["old"]'); localStorage.removeItem('mathkaa.qr007.v3'); });
      const before = await saved();
      const backup = JSON.parse(raw);
      for (const bad of ['{', '{}', JSON.stringify({ ...backup, data: { otherSite: 'y' } }),
        JSON.stringify({ ...backup, data: { vm_admin_pin: '1' } }), JSON.stringify({ ...backup, data: { vm_custom_lessons: 1 } })]) {
        await open(bad);
        await page.locator('[data-device-data="invalid"] button').click();
      }
      assert.deepEqual(await saved(), before);
      await open(JSON.stringify({ ...backup, data: { vm_custom_lessons: 'x'.repeat(6 * 1024 * 1024) } }));
      await page.locator('#deviceDataRestore').click();
      await page.locator('[data-device-data="full"] button').click();
      assert.equal((await saved()).vm_custom_lessons, '["old"]', 'A failed restore lost the old work');
      await open(raw);
      await page.locator('#deviceDataRestore').click();
      await page.locator('[data-device-data="restored"] button').click();
      const after = await saved();
      for (const [key, value] of Object.entries(work)) assert.equal(after[key], value);
      assert.equal(after.otherSite, 'x');
    }],
    ['Tool state from an opened file cannot add markup', async page => {
      const markup = '<img src=x onerror="window.injected = true">';
      const point = { x: 180, y: 260 };
      const states = {
        '02/QR-011': ['kaaqural-v3-011', { lang: 'kaa', theme: 'light', view: { xmin: -10, xmax: 10, ymin: -8, ymax: 8 },
          params: { a: 1, b: 0, c: 0, d: 1 }, funcs: [0, 1, 2].map(() => ({ on: true, expr: 'x', color: markup })) }],
        '03/QR-017': ['kaaqural-v3-017', { ...point, angle: 0, length: 10, unit: markup, scale: 40, segments: [] }],
        '03/QR-019': ['kaaqural-v3-019', { ...point, angle: 65, rotation: 0, radius: markup, length: 170, shapes: [] }]
      };
      const home = page.url();
      for (const [tool, [key, state]] of Object.entries(states)) {
        await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(state)]);
        await page.goto(new URL(`modules/kaa-qural/${tool}.html`, home).href);
        await page.waitForLoadState('load');
        assert.equal(await page.locator('img[src="x"]').count(), 0, tool);
        assert.equal(await page.evaluate(() => window.injected), undefined, tool);
      }
    }],
    ['KAAKlass gives a task by code, and a student opens it and shows the result', async page => {
      page.on('dialog', dialog => dialog.accept());
      const root = page.locator('#kaaklass');
      const act = (name, id) => root.locator('[data-act="' + name + '"]' + (id ? '[data-id="' + id + '"]' : '')).first().click();
      const fits = async view => assert.ok(await page.evaluate(() =>
        document.documentElement.scrollWidth <= document.documentElement.clientWidth), view + ' is wider than the screen');
      const markup = '<img src=x onerror="window.injected = true">';
      await goToModule(page, 'live');
      await act('new-class');
      await root.locator('[name="className"]').fill('6-A ' + markup.slice(0, 20));
      await root.locator('form button[type="submit"]').click();
      await act('tab', 'students');
      await root.locator('[name="names"]').fill('Aybek\nDilnaz\naybek\n' + markup);
      await root.locator('form button[type="submit"]').click();
      assert.equal(await root.locator('.klass-names li').count(), 3, 'Equal names must not be added twice');
      await fits('Students');
      await act('wizard');
      await root.locator('.klass-materials button').first().waitFor();
      await act('material-type', 'lab');
      await root.locator('[name="query"]').fill('LAB-001');
      await act('choose', 'LAB-001');
      await root.locator('[name="day"]').fill('2036-05-25');
      await root.locator('form button[type="submit"]').click();
      const code = await root.locator('.klass-code').innerText();
      const link = await root.locator('[name="link"]').inputValue();
      assert.ok(link.endsWith('/#klass=' + code));
      for (const lang of languages) {
        await page.locator('[data-lang="' + lang + '"]').click();
        await fits('Code page ' + lang);
        assert.equal(await root.locator('.klass-code').innerText(), code);
      }
      await act('board');
      await page.locator('.klass-board [data-board="toggle"]').click();
      await page.locator('.klass-board [data-clock]').filter({ hasText: '00:01' }).waitFor();
      assert.ok(await page.locator('.klass-board').evaluate(board => board.scrollWidth <= board.clientWidth), 'The big screen is cut off');
      await page.locator('.klass-board [data-board="close"]').click();
      await act('class-page');
      await act('tab', 'results');
      await root.locator('[data-mark="score"]').first().fill('80');
      assert.ok(await root.locator('[data-mark="done"]').first().isChecked());
      await root.locator('[data-mark="score"]').first().fill('180');
      const marks = () => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('mathkaa.kaaklass.v1')).classes[0].tasks[0].marks));
      assert.deepEqual(await marks(), [{ done: true, score: 80 }]);
      await fits('Results');
      await act('nav', 'enter');
      await root.locator('[name="code"]').fill('0000-0000');
      await root.locator('form button[type="submit"]').click();
      await root.locator('.klass-notice.is-error').waitFor();
      await root.locator('[name="code"]').fill(code.toLowerCase());
      await root.locator('[name="profile"]').fill('Aybek27');
      await fits('Code entry');
      await root.locator('form button[type="submit"]').click();
      await act('start-task');
      await page.locator('#section-visuals.active').waitFor();
      await page.locator('#kaalabViewerCloseBtn').click();
      await page.locator('[data-return="open"]').click();
      await act('finish-task');
      assert.equal(await root.locator('[data-result-name]').innerText(), 'Aybek27');
      await fits('Result');
      assert.equal(await page.evaluate(() => window.injected), undefined);
      assert.equal(await page.locator('img[src="x"]').count(), 0);
    }],
    ['KAAKlass sends files with a task and refuses other addresses', async page => {
      const root = page.locator('#kaaklass');
      const act = (name, id) => root.locator('[data-act="' + name + '"]' + (id ? '[data-id="' + id + '"]' : '')).first().click();
      const submit = () => root.locator('form button[type="submit"]').click();
      const fits = async view => assert.ok(await page.evaluate(() =>
        document.documentElement.scrollWidth <= document.documentElement.clientWidth), view + ' is wider than the screen');
      const markup = '<img src=x onerror="window.injected = true">';
      const url = 'https://drive.google.com/file/d/1AbC/view?usp=sharing';
      await goToModule(page, 'live');
      await act('new-class');
      await root.locator('[name="className"]').fill('7-A');
      await submit();
      await act('wizard');
      await act('material-type', 'lab');
      await act('choose', 'LAB-001');
      for (let index = 0; index < 3; index++) await act('add-file');
      await root.locator('[name="fileName"]').nth(0).fill(markup);
      await root.locator('[name="fileUrl"]').nth(0).fill('https://example.com/a.pdf');
      await root.locator('[name="fileUrl"]').nth(1).fill('t.me/mathkaa/12');
      await page.locator('[data-lang="ru"]').click();
      await page.locator('[data-lang="kaa"]').click();
      assert.equal(await root.locator('[name="fileUrl"]').nth(1).inputValue(), 't.me/mathkaa/12', 'A language switch lost the files');
      await fits('Files form');
      await submit();
      await root.locator('.klass-notice.is-error').waitFor();
      await root.locator('[name="fileUrl"]').nth(0).fill(url);
      await submit();
      const link = await root.locator('[name="link"]').inputValue();
      assert.ok(link.includes('#klass-task='));
      await fits('Code page with files');
      await act('board');
      await page.locator('.klass-qr svg').waitFor();
      assert.ok(await page.locator('.klass-board').evaluate(board => board.scrollWidth <= board.clientWidth), 'The big screen is cut off');
      await page.locator('.klass-board [data-board="close"]').click();
      const forged = await page.evaluate(async data => {
        const task = await KAAKlassCode.decodeTask(data);
        const pack = files => KAAKlassCode.encodeTask({ ...task, files });
        return [await pack([{ name: 'a', url: 'javascript:window.injected=1' }]), await pack([{ name: 'a', url: 'https://example.com/a' }]),
          await KAAKlassCode.encodeTask({ ...task, ref: 'LAB-999' })];
      }, link.split('klass-task=')[1]);
      await page.evaluate(() => localStorage.clear());
      await page.goto('about:blank');
      await page.goto(link);
      const files = root.locator('.klass-files a');
      await files.first().waitFor();
      assert.deepEqual(await files.evaluateAll(items => items.map(item => [item.href, item.target, item.rel])),
        [[url, '_blank', 'noopener noreferrer'], ['https://t.me/mathkaa/12', '_blank', 'noopener noreferrer']]);
      assert.equal(await files.locator('strong').first().innerText(), markup);
      await fits('Student page with files');
      await page.reload();
      await files.first().waitFor();
      for (const data of forged) {
        await page.goto('about:blank');
        await page.goto(link.split('#')[0] + '#klass-task=' + data);
        await root.locator('.klass-notice.is-error').waitFor();
        assert.equal(await files.count(), 0);
      }
      assert.equal(await page.evaluate(() => window.injected), undefined);
    }],
    ['KAAKlass sends a KAASınaw test in a link and counts its attempts', async page => {
      page.on('dialog', dialog => dialog.accept());
      const markup = '<img src=x onerror="window.injected = true">';
      const option = index => 'opt-' + String(index).repeat(32);
      const questions = Array.from({ length: 20 }, (_, index) => ({
        version: 1, id: 'q-' + String(index).padStart(32, 'f'), type: 'single-choice', points: 1, difficulty: 'standard',
        prompt: markup + ' ' + index + ' + 3 = ?', options: [1, 2, 3, 4].map(option),
        labels: Object.fromEntries([1, 2, 3, 4].map(place => [option(place), String(index + 1 + place)])), answer: option(2)
      }));
      const test = { version: 1, id: 'test-1', title: 'Qosıw ' + markup, grade: 5, subject: 'mathematics', topic: 'Qosıw',
        mode: 'practice', shuffle: true, timeLimitSeconds: null, questions };
      await page.evaluate(assessment => localStorage.setItem('mathkaa.assessment.v1', JSON.stringify({
        kind: 'mathkaa-assessment-backup', version: 1, data: { version: 1, assessments: [assessment], attempts: [], questions: [],
          gradingScales: [], rubrics: [], preferences: { questionLayout: 'single' } }
      })), test);
      const root = page.locator('#kaaklass');
      const act = name => root.locator('[data-act="' + name + '"]').first().click();
      await goToModule(page, 'live');
      await act('new-class');
      await root.locator('[name="className"]').fill('5-B');
      await root.locator('form button[type="submit"]').click();
      await act('wizard');
      await root.locator('[data-act="material-type"][data-id="test"]').click();
      await act('choose');
      await root.locator('[name="attempts"]').selectOption('1');
      await root.locator('form button[type="submit"]').click();
      const link = await root.locator('[name="link"]').inputValue();
      assert.equal(await root.locator('.klass-code').count(), 0, 'A test has no code without a server');
      // The student has none of the teacher's data.
      await page.evaluate(() => localStorage.clear());
      await page.goto('about:blank');
      await page.goto(link);
      await act('start-task');
      const sinaw = page.locator('#sinaw-professional');
      for (let index = 0; index < 20; index++) {
        const prompt = await sinaw.locator('#sinaw-active-prompt').innerText();
        const sum = Number(/(\d+) \+ 3/.exec(prompt)[1]) + (index < 15 ? 3 : 2);
        await sinaw.locator('[data-active-question] label').filter({ hasText: new RegExp('^\\s*' + sum + '\\s*$') }).click();
        if (index < 19) await sinaw.locator('[data-action="next"]').click();
      }
      await sinaw.locator('[data-action="submit"]').first().click();
      await page.locator('[data-return="open"]').click();
      assert.equal(await root.locator('.klass-result b').innerText(), '75%');
      assert.equal(await root.locator('[data-act="start-task"]').count(), 0, 'The only attempt was used');
      for (const bad of ['klass-test=' + link.split('klass-test=')[1].slice(0, -40), 'klass-test=AAAA', 'klass=%3Cimg%20src=x%3E']) {
        await page.goto('about:blank');
        await page.goto(link.split('#')[0] + '#' + bad);
        await root.locator('.klass-notice.is-error').waitFor();
      }
      assert.equal(await page.evaluate(() => window.injected), undefined);
      assert.equal(await page.locator('img[src="x"]').count(), 0);
    }],
    ['KAAKlass gives KAASat questions and takes the result by link', async page => {
      const root = page.locator('#kaaklass');
      const act = name => root.locator('[data-act="' + name + '"]').first().click();
      const fits = async label => {
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(extra <= 1, label + ' overflows by ' + extra + 'px');
      };
      await page.evaluate(() => { navigator.clipboard.writeText = async text => { window.copied = text; }; });
      await goToModule(page, 'live');
      await act('new-class');
      await root.locator('[name="className"]').fill('11-A');
      await root.locator('form button[type="submit"]').click();
      await act('wizard');
      await root.locator('[data-act="material-type"][data-id="sat"]').click();
      await root.locator('[data-act="choose"][data-id="kaasat_practice_1-module1"]').click();
      assert.equal(await root.locator('[name="satQuestion"]:checked').count(), 12);
      await fits('Question list');
      await act('sat-none');
      await root.locator('[data-form="sat-pick"] button[type="submit"]').click();
      await root.locator('.klass-notice.is-error').waitFor();
      // A choice, a picture with a whole number, and a decimal answer.
      for (const id of ['t1_m1_q1', 't1_m1_q4', 't1_m1_q11']) await root.locator('[name="satQuestion"][value="' + id + '"]').check();
      await root.locator('[data-form="sat-pick"] button[type="submit"]').click();
      await root.locator('[name="attempts"]').selectOption('1');
      await root.locator('form button[type="submit"]').click();
      const link = await root.locator('[name="link"]').inputValue();
      assert.ok(link.length < 900, 'The link is too long for a QR code: ' + link.length);
      const teacher = await page.evaluate(() => localStorage.getItem('mathkaa.kaaklass.v1'));
      // The student has none of the teacher's data.
      await page.evaluate(() => localStorage.clear());
      await page.goto('about:blank');
      page.on('dialog', dialog => dialog.accept());
      await page.goto(link);
      await page.evaluate(() => { navigator.clipboard.writeText = async text => { window.copied = text; }; });
      await act('start-task');
      const sinaw = page.locator('#sinaw-professional');
      await sinaw.locator('[data-response][value="o2"]').check();
      await sinaw.locator('[data-action="next"]').click();
      assert.ok(await sinaw.locator('.assessment-image').evaluate(image => image.naturalWidth) > 0, 'The figure is missing');
      await fits('Question with a figure');
      await sinaw.locator('input[name="response"]').fill('121');
      await sinaw.locator('[data-action="next"]').click();
      await sinaw.locator('input[name="response"]').fill('15/2');
      await sinaw.locator('[data-action="submit"]').first().click();
      await page.locator('[data-return="open"]').click();
      assert.equal(await root.locator('.klass-result b').innerText(), '67%');
      await act('copy-result');
      await root.locator('.klass-notice.is-error').waitFor();
      await root.locator('[name="profile"]').fill('Aybek <b>');
      await act('copy-result');
      await page.waitForFunction(() => window.copied);
      const result = await page.evaluate(() => window.copied);
      // Without the class the result has nowhere to go.
      await page.evaluate(() => localStorage.clear());
      await page.goto('about:blank');
      await page.goto(result);
      await root.locator('.klass-notice.is-error').waitFor();
      // The teacher's page counts the score from the answers and writes it down.
      await page.evaluate(data => localStorage.setItem('mathkaa.kaaklass.v1', data), teacher);
      await page.goto('about:blank');
      await page.goto(result);
      await root.locator('[data-form="save-result"]').waitFor();
      assert.equal(await root.locator('.klass-result b').innerText(), '67%');
      assert.equal(await root.locator('.klass-marks').innerText().then(text => text.replace(/\s/g, '')), '✓✗✓');
      await fits('Result from a student');
      await root.locator('[data-form="save-result"] button[type="submit"]').click();
      assert.equal(await root.locator('[data-mark="score"]').inputValue(), '67');
      assert.equal(await root.locator('.klass-table tbody th').innerText(), 'Aybek <b>');
      // The same link pasted into the results page finds the student it already has.
      await root.locator('[name="resultLink"]').fill(' ' + result);
      await root.locator('[data-form="open-result"] button').click();
      await root.locator('[data-form="save-result"] .klass-warning').waitFor();
      assert.equal(await root.locator('[name="incomingStudent"] option').count(), 2);
      const forged = await page.evaluate(async data => {
        const good = await KAAKlassCode.decodeResult(data);
        return KAAKlassCode.encodeResult({ ...good, responses: { q99: 'o1' } });
      }, result.split('klass-result=')[1]);
      for (const bad of ['klass-result=' + forged, 'klass-result=AAAA']) {
        await page.goto('about:blank');
        await page.goto(link.split('#')[0] + '#' + bad);
        await root.locator('.klass-notice.is-error').waitFor();
      }
    }],
    ['KAAKlass gives a lesson, a lab and every game, and each opens for the student', async page => {
      const root = page.locator('#kaaklass');
      const act = (name, id) => root.locator('[data-act="' + name + '"]' + (id ? '[data-id="' + id + '"]' : '')).first().click();
      await goToModule(page, 'live');
      await act('new-class');
      await root.locator('[name="className"]').fill('9-A');
      await root.locator('form button[type="submit"]').click();
      const links = {};
      const games = await page.evaluate(() => ModuleRegistry.getById('play').games.map(game => game.id));
      assert.equal(games.length, 7);
      await act('wizard');
      assert.deepEqual((await root.locator('[data-act="material-type"]').allInnerTexts()).map(text => text.trim()),
        ['KAASabaq', 'KAALab', 'KAAOyın', 'KAASınaw', 'KAASat']);
      for (const [type, ref] of [['lesson'], ['lab', 'LAB-001'], ...games.map(id => ['game', id])]) {
        await act('material-type', type);
        await act('choose', ref);
        await root.locator('form button[type="submit"]').click();
        links[ref ?? type] = await root.locator('[name="link"]').inputValue();
        await act('class-page');
        await act('wizard');
      }
      const open = async key => {
        await page.goto('about:blank');
        await page.goto(links[key]);
        await act('start-task');
      };
      await open('lesson');
      await page.locator('#section-live.active').waitFor({ state: 'detached' });
      assert.equal(await page.locator('#section-lessons.active').count(), 1);
      await open('LAB-001');
      await page.locator('#section-visuals.active').waitFor();
      const names = { 'tez-esap': 'Tez Esap', kakuro: 'Matematikalıq Krossvord', 'game-2048': '2048 Sanlar', sudoku: 'Sudoku 9×9',
        shaxmat: 'Shaxmat', shashka: 'Shashka 8×8', domino: 'Domino Klassik' };
      for (const id of games) {
        await open(id);
        await page.locator('#section-play.active').waitFor();
        await page.frameLocator('#kaaoyinFrame').getByRole('heading', { name: names[id] }).first().waitFor();
        assert.equal(await page.frameLocator('#kaaoyinFrame').locator('#oyinlar article').count(), 0, id + ' opened the catalog');
      }
      // A second game replaces the one that is open.
      await page.evaluate(() => MathKAAShell.openGameById('sudoku'));
      await page.frameLocator('#kaaoyinFrame').getByRole('heading', { name: 'Sudoku 9×9' }).first().waitFor();
      await page.locator('[data-return="open"]').click();
      await act('finish-task');
      await root.locator('.klass-result').waitFor();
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
    ['KAASabaq shows the library, and own lessons only when saved', async page => {
      await goToModule(page, 'lessons');
      await page.locator('#ks-topics button').first().waitFor();
      assert.equal(await page.locator('#catalogModeTabs').isVisible(), false);
      assert.equal(await page.locator('[data-cview="hierarchy"], #hierarchyCatalogView').count(), 0);
      await openUploadedLesson(page);
      await page.frameLocator('#lessonIframe').locator('#uploaded').waitFor();
      assert.doesNotMatch(await page.locator('#lessonIframe').getAttribute('sandbox'), /allow-same-origin/);
      await page.locator('#btnCloseIframeLesson').click();
      assert.equal(await page.locator('#lessonsGrid .lesson-card').count(), 1, 'A removed archive lesson is still listed');
    }],
    ['Uploaded HTML is isolated from platform storage', async page => {
      const upload = `<!-- lesson --><!DOCTYPE html><html lang="kaa"><head><meta charset="utf-8"></head><body><form><button>Ǵ</button></form><script>
        const read = target => { try { return String(target().localStorage.getItem('vm_diag_history')); } catch { return 'blocked'; } };
        localStorage.setItem('own', 'kept');
        document.querySelector('form').addEventListener('submit', event => { event.preventDefault(); document.body.dataset.submitted = 'yes'; });
        document.body.dataset.result = [document.compatMode, origin, read(() => parent), read(() => window), localStorage.getItem('own'), localStorage.length].join('|');
      </script></body></html>`;
      // Uploads saved by the removed Admin mode still open from this browser's storage.
      await page.evaluate(htmlContent => {
        const title = { title: 'Isolated upload', desc: '' };
        localStorage.setItem('vm_admin_pin', '4321');
        localStorage.setItem('vm_diag_history', '[]');
        localStorage.setItem('vm_practice_games_v1', JSON.stringify([
          { id: 'removed', grade: '5', filePath: 'games/fraction_speed_game.html', i18n: { kaa: title, uz: title, ru: title } },
          { id: 'packaged', grade: '5', filePath: './labs/lab_071.html', i18n: { kaa: title, uz: title, ru: title } },
          { id: 'upload', grade: '5', htmlContent, preferInlineHtml: true, i18n: { kaa: title, uz: title, ru: title } }]));
      }, upload);
      await page.reload();
      assert.equal(await page.evaluate(() => localStorage.getItem('vm_admin_pin')), null, 'The old PIN is still stored');
      assert.equal(await page.locator('#btnToggleAdmin, [id*="admin" i]').count(), 0);
      await goToModule(page, 'play');
      assert.equal(await page.locator('[data-play-game="removed"]').count(), 0, 'A removed game is still listed');
      await page.locator('[data-play-game="upload"]').click();
      const iframe = page.locator('#lessonIframe');
      const body = page.frameLocator('#lessonIframe').locator('body[data-result]');
      assert.equal(await body.getAttribute('data-result'), 'CSS1Compat|null|blocked|null|kept|1');
      await body.locator('button').click();
      assert.equal(await body.getAttribute('data-submitted'), 'yes');
      assert.doesNotMatch(await iframe.getAttribute('sandbox'), /allow-same-origin/);
      assert.equal(await page.evaluate(() => localStorage.getItem('own')), null);
      await page.locator('#btnCloseIframeLesson').click();
      // Packaged files are trusted and keep their own saved progress.
      await page.locator('[data-play-game="packaged"]').click();
      await page.locator('#iframeLessonOverlay[aria-hidden="false"]').waitFor();
      assert.equal(await iframe.getAttribute('sandbox'), null);
    }],
    ['Script addresses are rejected for lessons and games', async page => {
      const unsafe = ['javascript:parent.pwned=1', ' JavaScript:parent.pwned=1',
        '%6Aavascript:parent.pwned=1', 'data:text/html,<p>x', 'blob:' + origin + '/x', 'vbscript:x'];
      // Every rejection shows a notice. Remove it, because stacked notices cover the buttons.
      const dismissNotice = async () => {
        await page.locator('#toastContainer .toast').first().waitFor();
        await page.locator('#toastContainer').evaluate(container => container.replaceChildren());
      };
      await page.evaluate(addresses => {
        const title = { title: 'Saved', desc: '' };
        localStorage.setItem('vm_practice_games_v1', JSON.stringify(addresses.map((filePath, i) =>
          ({ id: 'saved-' + i, grade: '5', filePath, i18n: { kaa: title, uz: title, ru: title } }))));
      }, unsafe);
      await page.reload();
      await goToModule(page, 'play');
      const launch = page.locator('[data-play-game^="saved-"]');
      assert.equal(await launch.count(), unsafe.length);
      for (let i = 0; i < unsafe.length; i++) {
        await launch.nth(i).click();
        await dismissNotice();
        assert.notEqual(await page.locator('#iframeLessonOverlay').getAttribute('aria-hidden'), 'false', unsafe[i]);
      }
      assert.equal(await page.evaluate(() => window.pwned), undefined);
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
      const y = bounds.y + bounds.height * 0.48;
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

      await page.locator('#eboardClearBtn').click();
      await page.locator('#eboardConfirmOk').click();
      assert.equal((await state()).objectCount, 0);
      assert.deepEqual(await pixel(), background);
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
    ...[false, true].map(fallback => [
      'KAADoska clear, cancel and undo in ' + (fallback ? 'CSS fullscreen' : 'native fullscreen'),
      async page => {
        await page.evaluate(fallback => {
          const canvas = document.createElement('canvas');
          const snapshot = { src: canvas.toDataURL(), width: 42, height: 32, title: 'LAB' };
          const pages = ['first', 'second'].map(id => ({
            id, name: id, bgMode: 'axes', objects: [{ id, type: 'stroke', points: [{ x: 10, y: 10 }], color: '#2563eb', size: 4 }],
            snapshot, viewport: { x: 18, y: -9, zoom: 1.25 }
          }));
          localStorage.setItem('mathkaa.kaadoska', JSON.stringify({ version: 4, pages, activeId: 'first' }));
          if (fallback) document.getElementById('eboardShell').requestFullscreen = () => Promise.reject(new Error('Fullscreen denied'));
        }, fallback);
        await goToModule(page, 'eboard');
        const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')));
        const before = await stored();
        const clear = page.locator('#eboardClearBtn');
        const dialog = page.locator('#eboardConfirm');
        const fullscreen = () => page.evaluate(() => ({
          active: EBoard.getState().isFullscreen,
          native: document.fullscreenElement === document.getElementById('eboardShell')
        }));
        await page.locator('#eboardFullscreenBtn').click();
        await page.waitForFunction(fallback => EBoard.getState().isFullscreen
          && (document.fullscreenElement === document.getElementById('eboardShell')) !== fallback, fallback);
        await clear.click();
        await dialog.waitFor({ state: 'visible' });
        assert.equal(await dialog.evaluate(el => el.parentElement.id), 'eboardShell');
        assert.equal(await page.locator('#eboardConfirmCancel').evaluate(el => document.activeElement === el), true);
        if (fallback) await page.keyboard.press('Escape');
        else await page.locator('#eboardConfirmCancel').click();
        await dialog.waitFor({ state: 'hidden' });
        await page.waitForFunction(() => document.activeElement.id === 'eboardClearBtn');
        assert.deepEqual(await fullscreen(), { active: true, native: !fallback });
        assert.deepEqual(await stored(), before);

        await clear.click();
        await page.locator('#eboardConfirmOk').click();
        await page.waitForFunction(() => EBoard.getState().objectCount === 0);
        assert.deepEqual(await fullscreen(), { active: true, native: !fallback });
        assert.deepEqual(await stored(), { ...before, pages: [{ ...before.pages[0], objects: [] }, before.pages[1]] });
        await page.locator('#eboardUndoBtn').click();
        assert.deepEqual(await stored(), before);
        assert.deepEqual(await fullscreen(), { active: true, native: !fallback });
      }
    ]),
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
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')).version === 4);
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
      await page.locator('#eboardGeometryMenu > summary').click();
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
      await loc('delete').click();
      await page.locator('#eboardConfirmOk').click();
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
      await page.locator('#eboardGeometryMenu > summary').click();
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
    ['KAADoska Professional inserts resources and presents without changing ink', async page => {
      await page.evaluate(() => {
        localStorage.setItem('mathkaa.kaadoska', '{recover-me');
        // The lesson filter lists only the teacher's own lessons.
        localStorage.setItem('vm_custom_lessons', JSON.stringify([{ id: 'custom-1', isCustom: true, grade: '7',
          rawContent: { title: 'Own lesson', objective: 'Solve 2x = 14' } }]));
      });
      await page.reload();
      await goToModule(page, 'eboard');
      const id = name => page.locator('#eboard' + name);
      const active = () => page.evaluate(() => EBoard.getState());
      const stored = () => page.evaluate(() => {
        const book = JSON.parse(localStorage.getItem('mathkaa.kaadoska'));
        return book.pages.find(page => page.id === book.activeId);
      });
      await page.locator('#eboardFileMenu summary').click();
      await id('Recovery').waitFor();
      const [backup] = await Promise.all([page.waitForEvent('download'), id('RecoverDownload').click()]);
      assert.equal(await readFile(await backup.path(), 'utf8'), '{recover-me');
      await id('RecoverReplace').click();
      await id('ConfirmOk').click();
      await id('Recovery').waitFor({ state: 'hidden' });
      await page.locator('#eboardFileMenu summary').click();
      const original = await active();
      await id('LibraryOpen').click();
      assert.equal(await id('LibrarySearch').evaluate(input => document.activeElement === input), true);
      await id('LibrarySearch').fill('LAB-001');
      await id('LibraryResults').locator('[data-eb-resource="lab:LAB-001"]').click();
      const child = page.frameLocator('#eboardLibraryFrame');
      await child.locator('#expanded').waitFor();
      const isolated = await child.locator('body').evaluate(() => {
        try { void parent.document; return false; } catch { return true; }
      });
      assert.equal(isolated, true);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.activeElement.id === 'eboardLibraryOpen');
      assert.equal((await active()).pageId, original.pageId);
      assert.equal((await active()).objectCount, original.objectCount);

      await id('LibraryOpen').click();
      await id('LibrarySearch').fill('QR-001');
      await id('LibraryResults').locator('[data-eb-resource="tool:QR-001"]').click();
      await child.locator('#mins').waitFor();
      await id('LibrarySearch').fill('');
      await id('LibraryFilter').selectOption('lesson');
      await id('LibraryResults').locator('[data-eb-resource^="lesson:"]').first().click();
      await id('LibraryExcerpt').click();
      assert.ok((await active()).objectCount > 0);
      assert.equal((await stored()).resources.length, 3);
      await id('UndoBtn').click();
      assert.equal((await active()).objectCount, 0);
      assert.equal((await stored()).resources.length, 3);
      await page.locator('.eb-teacher-menu > summary').click();
      await page.locator('.eb-teacher-menu .eb-advanced summary').click();
      await id('AnswerInput').fill('x = 7');
      await id('AnswerSave').click();
      assert.equal(await id('AnswerLive').textContent(), '');
      await id('AnswerReveal').click();
      assert.equal(await id('AnswerLive').textContent(), 'x = 7');
      await page.locator('.eb-teacher-menu > summary').click();
      await id('CurtainToggle').click();
      assert.equal(await id('AnswerLive').textContent(), '');
      assert.equal(await id('PresentationCanvas').evaluate(c => c.getContext('2d').getImageData(2, 2, 1, 1).data[3]), 255);
      await id('CurtainToggle').click();
      assert.equal(await id('AnswerLive').textContent(), 'x = 7');
      await id('AnswerReveal').click();
      assert.equal(await id('AnswerLive').textContent(), '');
      await id('TimerMinutes').fill('1');
      await id('TimerToggle').click();
      await page.waitForFunction(() => document.querySelector('#eboardTimerValue').textContent === '00:59');
      await id('TimerToggle').click();
      await id('TimerReset').click();
      await id('LaserToggle').click();
      await page.locator('.eb-teacher-menu > summary').click();
      const canvas = id('MainCanvas');
      await canvas.scrollIntoViewIfNeeded();
      const bounds = await canvas.boundingBox();
      await page.mouse.click(bounds.x + bounds.width - 24, bounds.y + 44);
      assert.equal((await active()).objectCount, 0);
      await page.keyboard.press('Escape');
      await page.reload();
      if (!await page.locator('#section-eboard').evaluate(el => el.classList.contains('active'))) await goToModule(page, 'eboard');
      await page.waitForFunction(() => EBoard.getState().pageId);
      assert.equal((await stored()).resources.length, 3);
      assert.equal((await stored()).answer, 'x = 7');
    }],
    ['KAADoska records board pages and round-trips local files', async page => {
      page.setDefaultTimeout(12000);
      await goToModule(page, 'eboard');
      const board = page.locator('#eboardMainCanvas');
      const menu = name => page.locator('#eboard' + name + 'Menu summary');
      const button = type => page.locator('[data-eb-file="' + type + '"]');
      const book = () => page.evaluate(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')));
      const id = name => page.locator('#eboard' + name);
      await page.locator('#eboardCollapseToolbarBtn').click();
      await page.evaluate(() => EBoard.setBgMode('dark'));
      await board.scrollIntoViewIfNeeded();
      const box = await board.boundingBox();
      await page.mouse.click(box.x + box.width * 0.65, box.y + box.height * 0.45);
      await menu('Record').click();
      await page.evaluate(() => {
        navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denied for test', 'NotAllowedError'); };
      });
      await id('RecordMic').check();
      await id('RecordStart').click();
      await page.waitForFunction(() => document.querySelector('#eboardRecordStatus').textContent.includes('ruqsat berilmedi'));
      await id('RecordMic').uncheck();
      await id('RecordStart').click();
      await page.waitForFunction(() => document.querySelector('#eboardRecordMenu').dataset.recording === 'true');
      await page.waitForFunction(() => document.querySelector('#eboardRecordTime').textContent !== '00:00');
      await menu('Record').click();
      await id('ClearBtn').click();
      await id('ConfirmOk').click();
      await page.waitForFunction(() => EBoard.getState().objectCount === 0);
      assert.equal(await id('RecordMenu').getAttribute('data-recording'), 'true');
      await menu('Record').click();
      await id('RecordPause').click();
      await page.waitForFunction(() => document.querySelector('#eboardRecordPause .eb-caption').dataset.i18n === 'eboard.recordResume');
      await id('RecordPause').click();
      await menu('Record').click();
      await page.locator('[data-eb-page="add"]').click();
      await menu('Record').click();
      const beforeTransition = await id('RecordTime').textContent();
      await page.waitForFunction(before => {
        const current = document.querySelector('#eboardRecordTime').textContent;
        const seconds = text => text.split(':').reduce((total, value) => total * 60 + Number(value), 0);
        return seconds(current) >= seconds(before) + 2;
      }, beforeTransition);
      await id('RecordStop').click();
      await id('RecordDownload').waitFor();
      await page.waitForFunction(() => document.querySelector('#eboardRecordPreview').videoWidth === 1280);
      const [video] = await Promise.all([page.waitForEvent('download'), id('RecordDownload').click()]);
      assert.equal((await readFile(await video.path())).subarray(0, 4).toString('hex'), '1a45dfa3');
      await id('RecordPreview').scrollIntoViewIfNeeded();
      const layers = await id('RecordPreview').evaluate(video => new Promise(async (resolve, reject) => {
        const surface = document.createElement('canvas');
        surface.width = surface.height = 1;
        const ctx = surface.getContext('2d');
        let dark = false, light = false;
        let callback;
        const timeout = setTimeout(() => finish(), 8000);
        function finish() {
          clearTimeout(timeout);
          video.cancelVideoFrameCallback(callback);
          video.pause();
          resolve({ dark, light });
        }
        function frame() {
          ctx.drawImage(video, 639, 359, 1, 1, 0, 0, 1, 1);
          const red = ctx.getImageData(0, 0, 1, 1).data[0];
          dark ||= red < 50;
          light ||= red > 170;
          if (dark && light) finish();
          else callback = video.requestVideoFrameCallback(frame);
        }
        video.currentTime = 0;
        video.muted = true;
        video.playbackRate = 1.5;
        callback = video.requestVideoFrameCallback(frame);
        try { await video.play(); } catch (error) { clearTimeout(timeout); reject(error); }
      }));
      assert.deepEqual(layers, { dark: true, light: true }, 'The video should contain both page backgrounds');
      if (width === 768 && !await id('RecordFormat').locator('option[value="mp4"]').isDisabled()) {
        await id('RecordQuality').selectOption('1080');
        await id('RecordFormat').selectOption('mp4');
        const existing = await id('RecordPreview').getAttribute('src');
        await id('RecordStart').click();
        await page.waitForFunction(() => document.querySelector('#eboardRecordTime').textContent !== '00:00'
          && !document.querySelector('#eboardRecordPause').disabled);
        await id('RecordStop').click();
        await page.waitForFunction(url => document.querySelector('#eboardRecordPreview').src !== url
          && document.querySelector('#eboardRecordPreview').videoWidth === 1920, existing);
        const [mp4] = await Promise.all([page.waitForEvent('download'), id('RecordDownload').click()]);
        assert.equal((await readFile(await mp4.path())).subarray(4, 8).toString(), 'ftyp');
      }
      await menu('Record').click();
      await menu('File').click();

      async function loadFile(kind, name, mimeType, buffer) {
        const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button(kind).click()]);
        await chooser.setFiles({ name, mimeType, buffer });
        await page.waitForFunction(() => !document.querySelector('[data-eb-file="open"]').disabled);
      }
      async function save(kind) {
        const [download] = await Promise.all([page.waitForEvent('download'), button(kind).click()]);
        const bytes = await readFile(await download.path());
        await page.waitForFunction(() => !document.querySelector('[data-eb-file="open"]').disabled);
        return bytes;
      }
      const image = await page.evaluate(() => {
        const c = document.createElement('canvas');
        c.width = 40;
        c.height = 30;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(0, 0, 40, 30);
        return c.toDataURL('image/png').split(',')[1];
      });
      await loadFile('image', 'shape.png', 'image/png', Buffer.from(image, 'base64'));
      assert.equal((await book()).pages[1].objects[0].type, 'image');
      await menu('File').click();
      await id('ObjectScale').fill('125');
      await id('ObjectScale').press('Tab');
      await page.locator('[data-eb-object="lock"]').click();
      const importedImage = (await book()).pages[1].objects[0];
      assert.equal(importedImage.pose.scale, 1.25);
      assert.equal(importedImage.locked, true);
      await menu('File').click();
      assert.equal((await save('png')).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
      assert.match((await save('svg')).toString(), /<svg[^>]+>.*<image href="data:image\/png/s);
      const pdf = await save('pdf');
      assert.match(pdf.toString('latin1'), /^%PDF-1.4/);
      assert.match(pdf.toString('latin1'), /\/Count 2/);
      await id('PdfPage').fill('2');
      await loadFile('insert', 'board.pdf', 'application/pdf', pdf);
      assert.equal((await book()).pages[1].objects.length, 2);
      const project = await save('project');
      assert.equal(JSON.parse(project).kind, 'KAADoska');
      await loadFile('open', 'invalid.json', 'application/json', Buffer.from('{"version":99}'));
      assert.match(await id('FileStatus').innerText(), /múmkin bolmadı/);
      assert.equal((await book()).pages[1].objects.length, 2);
      await loadFile('open', 'board.kaadoska.json', 'application/json', project);
      assert.deepEqual((await book()).pages, JSON.parse(project).pages);
      for (const [lang, label] of [['uz', 'Video yozish'], ['ru', 'Запись видео'], ['kaa', 'Video jazıw']]) {
        await page.locator('[data-lang="' + lang + '"]').evaluate(action => action.click());
        assert.ok((await menu('Record').innerText()).includes(label));
      }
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
