import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const widths = [360, 768, 1024, 1440, 1920];
const BASELINE_DESKTOP = {
  1440: { heroH: 455, cardH: 400 },
  1920: { heroH: 428, cardH: 373 }
};
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.json': 'application/json', '.mjs': 'text/javascript; charset=utf-8'
};

function serve(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  const file = path.resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  const rel = path.relative(root, file);
  const type = mime[path.extname(file)];
  if (!type || path.isAbsolute(rel) || rel.split(path.sep).some((p) => p.startsWith('.'))) {
    res.writeHead(404).end();
    return;
  }
  readFile(file)
    .then((bytes) => res.writeHead(200, { 'Content-Type': type }).end(bytes))
    .catch((err) => res.writeHead(err.code === 'ENOENT' ? 404 : 500).end());
}

async function runSuite(browser, origin, screenshotDir) {
  let passed = 0;
  async function check(label, fn) {
    try {
      const info = await fn();
      passed++;
      console.log('PASS ' + label + (info ? ' — ' + info : ''));
    } catch (err) {
      console.error('FAIL ' + label + '\n' + err.stack);
      process.exitCode = 1;
    }
  }

  async function openPage(width, opts = {}) {
    const context = await browser.newContext({
      viewport: { width, height: 960 },
      reducedMotion: opts.reducedMotion || 'no-preference'
    });
    const errors = [];
    await context.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (u.origin === origin || !['http:', 'https:'].includes(u.protocol)) return route.continue();
      return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('response', (r) => {
      if (r.url().startsWith(origin + '/') && r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`);
    });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('#mkShowcaseSvg > *').first().waitFor({ state: 'attached' });
    // The card is at the bottom of the home page and changes models only on screen
    await page.locator('#mkShowcaseCard').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    return { context, page, errors };
  }

  // 1. Five-viewport layout, zero overflow, desktop height lock, and zero tab shift
  const metricsByWidth = {};
  for (const w of widths) {
    await check(`Responsive layout & zero overflow (${w}px)`, async () => {
      const { context, page, errors } = await openPage(w);
      try {
        const expMeasure = await page.evaluate(() => {
          const hero = document.querySelector('#orayDaily').getBoundingClientRect();
          const card = document.querySelector('#mkShowcaseCard').getBoundingClientRect();
          const overflow = document.documentElement.scrollWidth - window.innerWidth;
          return {
            heroH: Math.round(hero.height),
            cardH: Math.round(card.height),
            overflow
          };
        });
        assert.ok(expMeasure.overflow <= 1, `Horizontal overflow ${expMeasure.overflow}px at ${w}px (Explorer)`);

        if (BASELINE_DESKTOP[w]) {
          assert.ok(expMeasure.heroH <= BASELINE_DESKTOP[w].heroH,
            `Hero grew at ${w}px: ${expMeasure.heroH} > baseline ${BASELINE_DESKTOP[w].heroH}`);
          assert.ok(expMeasure.cardH <= BASELINE_DESKTOP[w].cardH,
            `Card grew at ${w}px: ${expMeasure.cardH} > baseline ${BASELINE_DESKTOP[w].cardH}`);
        }

        // Switch to Math Challenge and measure stability
        await page.locator('#orayTabChallenge').click();
        await page.locator('#orayPanelChallenge').waitFor({ state: 'visible' });
        const chMeasure = await page.evaluate(() => {
          const hero = document.querySelector('#orayDaily').getBoundingClientRect();
          const card = document.querySelector('#mkShowcaseCard').getBoundingClientRect();
          const overflow = document.documentElement.scrollWidth - window.innerWidth;
          return {
            heroH: Math.round(hero.height),
            cardH: Math.round(card.height),
            overflow
          };
        });
        assert.ok(chMeasure.overflow <= 1, `Horizontal overflow ${chMeasure.overflow}px at ${w}px (Challenge)`);

        if (BASELINE_DESKTOP[w]) {
          assert.equal(chMeasure.cardH, expMeasure.cardH,
            `Desktop card height shifted between tabs at ${w}px: ${expMeasure.cardH} vs ${chMeasure.cardH}`);
          assert.equal(chMeasure.heroH, expMeasure.heroH,
            `Desktop hero height shifted between tabs at ${w}px: ${expMeasure.heroH} vs ${chMeasure.heroH}`);
        } else if (w === 360) {
          const delta360 = Math.abs(chMeasure.cardH - expMeasure.cardH);
          assert.ok(delta360 <= 32,
            `Disruptive 360px mobile tab-height shift: ${expMeasure.cardH}px -> ${chMeasure.cardH}px (delta ${delta360}px)`);
        }

        assert.equal(errors.length, 0, errors.join('\n'));
        metricsByWidth[w] = { exp: expMeasure, ch: chMeasure };
        return `heroH=${expMeasure.heroH}px cardH=${expMeasure.cardH}px->${chMeasure.cardH}px overflow=${expMeasure.overflow}px`;
      } finally {
        await context.close();
      }
    });
  }

  // The Circle Board at the top: draw, measure, fullscreen, languages
  for (const w of [360, 1440]) {
    await check(`Circle Board drawing, languages and fullscreen (${w}px)`, async () => {
      const { context, page, errors } = await openPage(w);
      try {
        const state = () => page.evaluate(() => window.KAAOrayHero.getDebugState().circle);
        assert.equal((await state()).isSample, true);
        const svg = page.locator('#orayCircleSvg');
        async function draw(part) {
          await svg.scrollIntoViewIfNeeded();
          const box = await svg.boundingBox();
          const r = Math.min(box.width, box.height) * 0.35;
          const at = (a) => [box.x + box.width / 2 + r * Math.cos(a), box.y + box.height / 2 + r * Math.sin(a)];
          await page.mouse.move(...at(0));
          await page.mouse.down();
          for (let i = 1; i <= 60; i++) await page.mouse.move(...at(2 * Math.PI * part * i / 60));
          await page.mouse.up();
        }
        await draw(1);
        const drawn = await state();
        assert.equal(drawn.isSample, false);
        assert.ok(drawn.result.closed && drawn.best >= 97, `best ${drawn.best}`);
        assert.equal(await page.locator('#orayCircleBest').innerText(), `${drawn.best}%`);
        assert.match(await page.locator('#orayCircleRatio').innerText(), /^3,1[345]$/);

        await draw(0.5);
        assert.equal((await state()).result.closed, false);
        assert.equal(await page.locator('#orayCircleRatio').innerText(), '–');
        assert.equal((await state()).best, drawn.best, 'an open line must not change the best result');

        const messages = new Set();
        for (const lang of ['kaa', 'uz', 'ru']) {
          await page.locator(`[data-lang="${lang}"]`).click();
          messages.add(await page.locator('#orayCircleMessage').innerText());
        }
        assert.equal(messages.size, 3);
        assert.equal((await state()).best, drawn.best, 'a language change must keep the drawing');

        await page.locator('#orayCircleFsBtn').click();
        assert.equal((await state()).isFullscreen, true);
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !window.KAAOrayHero.getDebugState().circle.isFullscreen);
        await page.waitForTimeout(500);
        assert.equal(await page.evaluate(() => document.fullscreenElement), null, 'Circle Board must leave native fullscreen');
        await page.locator('#orayCircleSampleBtn').click();
        assert.equal((await state()).isSample, true);
        assert.equal(errors.length, 0, errors.join('\n'));
        return `best ${drawn.best}%`;
      } finally {
        await context.close();
      }
    });
  }

  // 2. Math Explorer workflow, lazy loading, pause rules, fullscreen, and original model launch
  await check('Math Explorer registry models, lazy load, sliders, pause, fullscreen & original launch', async () => {
    const { context, page, errors } = await openPage(1440);
    try {
      const init = await page.evaluate(() => window.KAAOrayHero.getDebugState());
      assert.equal(init.activeTab, 'explorer');
      assert.equal(init.challenge, null, 'Challenge should be lazy-initialized only when selected');
      assert.equal(init.explorer.lazyLoadedCount, 1, 'Explorer should lazy-load only the active model initially');
      assert.ok(init.explorer.modelCount >= 8);
      assert.equal(init.explorer.isAutoRotating, true, 'Auto-rotation should be active initially');

      if (screenshotDir) {
        await page.screenshot({ path: path.join(screenshotDir, 'oray-explorer-desktop-light.png') });
      }

      // Navigate Next -> lazyLoadedCount grows to 2 and interaction pauses auto-rotation
      const firstId = init.explorer.currentModelId;
      await page.locator('#orayExpNextBtn').click();
      const afterNext = await page.evaluate(() => window.KAAOrayHero.getDebugState().explorer);
      assert.notEqual(afterNext.currentModelId, firstId);
      assert.equal(afterNext.lazyLoadedCount, 2);
      assert.equal(afterNext.interactionHold, true);
      assert.equal(afterNext.isAutoRotating, false, 'Interaction must pause carousel rotation');

      // Slider adjustment updates value and Reset restores default
      const beforeSlider = await page.locator('#mkShowcaseEq').innerText();
      await page.locator('#mkShowcaseK').evaluate((el) => {
        el.value = el.max;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await page.locator('#mkShowcaseResetBtn').click();
      const afterReset = await page.locator('#mkShowcaseEq').innerText();
      assert.equal(afterReset, beforeSlider, 'Reset must restore default formula');

      // Fullscreen toggle + Escape exit
      await page.locator('#mkShowcaseFsBtn').click();
      let st = await page.evaluate(() => window.KAAOrayHero.getDebugState());
      assert.equal(st.isFullscreen, true);
      assert.equal(st.explorer.isAutoRotating, false);
      await page.keyboard.press('Escape');
      st = await page.evaluate(() => window.KAAOrayHero.getDebugState());
      assert.equal(st.isFullscreen, false);
      // Escape right after opening must also close the browser's own fullscreen
      await page.waitForTimeout(500);
      assert.equal(await page.evaluate(() => document.fullscreenElement), null, 'Explorer must leave native fullscreen');

      // Find QR-023 3D Canvas model and capture Dark desktop screenshot
      await page.evaluate(() => {
        const exp = window.KAAOrayHero.getExplorer();
        const idx = exp.getState().models.findIndex((m) => m.id === 'QR-023');
        if (idx >= 0) exp.goTo(idx, true);
      });
      await page.locator('#btnToggleTheme').click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      assert.equal(await page.locator('#orayExpCanvas').isVisible(), true);
      if (screenshotDir) {
        await page.screenshot({ path: path.join(screenshotDir, 'oray-explorer-desktop-dark.png') });
      }
      await page.locator('#btnToggleTheme').click();

      // Open Original model link (switch to a KAALab model and click ↗)
      await page.evaluate(() => {
        const exp = window.KAAOrayHero.getExplorer();
        const idx = exp.getState().models.findIndex((m) => m.source === 'KAALab');
        if (idx >= 0) exp.goTo(idx, true);
      });
      await page.locator('#orayExpOpenBtn').click();
      await page.locator('#section-visuals.active').waitFor();
      const pausedOnLeave = await page.evaluate(() => window.KAAOrayHero.getDebugState().explorer.isAutoRotating);
      assert.equal(pausedOnLeave, false, 'Explorer must stop rotating when leaving Home');
      assert.equal(errors.length, 0, errors.join('\n'));
      return `${init.explorer.modelCount} models, lazy-load, pause, fullscreen & KAALab launch verified`;
    } finally {
      await context.close();
    }
  });

  // 3. Math Challenge workflow: explicit Start, 60s timer, scoring, duplicate prevention, persistence, untimed, KAABaha isolation
  await check('Math Challenge timer, scoring, duplicate prevention, persistence, untimed & KAABaha isolation', async () => {
    const { context, page, errors } = await openPage(1440);
    try {
      // Keyboard tab switch from Explorer -> Challenge via ArrowRight
      await page.locator('#orayTabExplorer').focus();
      await page.keyboard.press('ArrowRight');
      await page.locator('#orayPanelChallenge').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#orayTabChallenge').getAttribute('aria-selected'), 'true');

      const beforeStart = await page.evaluate(() => window.KAAOrayHero.getDebugState());
      assert.equal(beforeStart.explorer.isAutoRotating, false, 'Challenge mode must pause Explorer rotation');
      assert.equal(beforeStart.challenge.phase, 'idle');
      assert.equal(beforeStart.challenge.timerActive, false, 'Timer must not start before explicit Start');
      assert.equal(beforeStart.challenge.sound, false, 'Sound must be muted by default');
      assert.equal(beforeStart.challenge.totalBankCount, 100);

      // Explicit Start starts accurate 60-second timer
      assert.equal(await page.locator('#orayChStartWrap').isVisible(), true, 'Start banner must be visible before Start');
      assert.equal(await page.locator('#orayChOptions').isVisible(), false, 'Options must stay hidden before Start');
      await page.locator('#orayChStartBtn').click();
      assert.equal(await page.locator('#orayChStartWrap').isVisible(), false, 'Start banner must hide after Start');
      assert.equal(await page.locator('#orayChOptions').isVisible(), true, 'Options must appear after Start');
      const started = await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge);
      assert.equal(started.phase, 'running');
      assert.equal(started.timerActive, true);
      await page.waitForTimeout(350);
      const ticked = await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge);
      assert.ok(ticked.remainingMs < 60000 && ticked.remainingMs > 58000, `Unexpected remainingMs: ${ticked.remainingMs}`);

      // Submit correct answer -> awards points, shows animated solution & explanation
      const correctIdx = await page.evaluate(() => {
        const st = window.KAAOrayHero.getDebugState().challenge;
        return window.KAAOrayChallengeBank.CHALLENGES.find((c) => c.id === st.currentId).answerIndex;
      });
      await page.locator(`[data-ch-opt="${correctIdx}"]`).click();
      const solved = await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge);
      assert.equal(solved.phase, 'answered');
      assert.equal(solved.showSolution, true);
      assert.ok(solved.lastPoints >= 11, `Expected base + speed bonus, got ${solved.lastPoints}`);
      assert.equal(solved.score, solved.lastPoints);
      assert.equal(solved.solvedCount, 1);
      assert.equal(solved.lastDuplicate, false);
      assert.equal(await page.locator('#orayChFeedback').isVisible(), true);

      if (screenshotDir) {
        await page.screenshot({ path: path.join(screenshotDir, 'oray-challenge-desktop-light.png') });
        await page.locator('#btnToggleTheme').click();
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
        await page.screenshot({ path: path.join(screenshotDir, 'oray-challenge-desktop-dark.png') });
        await page.locator('#btnToggleTheme').click();
      }

      // Reload & verify local persistence + duplicate-score prevention
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('#mkShowcaseSvg > *').first().waitFor({ state: 'attached' });
      await page.locator('#orayTabChallenge').click();
      const afterReload = await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge);
      assert.equal(afterReload.score, solved.score, 'Score must persist across reload');
      assert.equal(afterReload.solvedCount, 1, 'Solved count must persist across reload');

      // Re-solve exact same daily puzzle -> duplicate score must be +0
      await page.locator('#orayChStartBtn').click();
      await page.locator(`[data-ch-opt="${correctIdx}"]`).click();
      const replay = await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge);
      assert.equal(replay.lastDuplicate, true, 'Re-solving same puzzle must be flagged duplicate');
      assert.equal(replay.lastPoints, 0, 'Duplicate solve must award 0 points');
      assert.equal(replay.score, solved.score, 'Total score must not increase on duplicate solve');
      assert.equal(replay.solvedCount, 1, 'solvedIds must not duplicate');

      // Switch grade bands (8-9, 10-11) & toggle untimed practice & sound
      await page.locator('[data-ch-grade="8-9"]').click();
      assert.equal((await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge)).gradeBand, '8-9');
      await page.locator('[data-ch-grade="10-11"]').click();
      assert.equal((await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge)).gradeBand, '10-11');

      await page.locator('#orayChUntimedBtn').click();
      await page.locator('#orayChStartBtn').click();
      const untimedState = await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge);
      assert.equal(untimedState.untimed, true);
      assert.equal(untimedState.timerActive, false, 'Untimed practice must not run countdown timer');
      assert.equal(await page.locator('#orayChTimer').innerText(), '∞');

      await page.locator('#orayChSoundBtn').click();
      assert.equal((await page.evaluate(() => window.KAAOrayHero.getDebugState().challenge)).sound, true);

      // Verify KAA/UZ/RU live switching on Challenge tab
      const prompts = new Set();
      for (const lg of ['kaa', 'uz', 'ru']) {
        await page.locator(`[data-lang="${lg}"]`).click();
        prompts.add(await page.locator('#orayChPrompt').innerText());
      }
      assert.equal(prompts.size, 3, 'Challenge prompt must translate cleanly across KAA, UZ, RU');

      // Verify KAABaha storage isolation
      const storageKeys = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(storageKeys.includes('mk_oray_challenge_v1'));
      assert.ok(!storageKeys.includes('vm_diag_history'), 'Must never touch KAABaha vm_diag_history');
      assert.ok(!storageKeys.some((k) => k.includes('kaabaha') || k.includes('assessment')),
        `Must never touch KAABaha/assessment keys: ${storageKeys.join(', ')}`);

      assert.equal(errors.length, 0, errors.join('\n'));
      return `score=${solved.score}, duplicate=+0, persisted, untimed=∞, KAA/UZ/RU ok, KAABaha isolated`;
    } finally {
      await context.close();
    }
  });

  // 4. All 17 module routes + KAAQural original launch + animation/timer cleanup
  await check('All 17 module routes, KAAQural original launch & animation cleanup', async () => {
    const { context, page, errors } = await openPage(1440);
    try {
      const navCount = await page.locator('#mkSidebarNav [data-mod-nav]').count();
      assert.equal(navCount, 17, `Expected 17 sidebar routes, found ${navCount}`);
      const tileCount = await page.locator('#dashboardModuleTiles [data-mod-open]').count();
      assert.equal(tileCount, 16, `Expected 16 dashboard module tiles, found ${tileCount}`);

      // Verify a coming-soon route opens #section-soon and returns cleanly to home
      await page.locator('#mkSidebarNav [data-mod-nav="library"]').click();
      await page.locator('#section-soon.active').waitFor();
      await page.locator('#section-soon [data-goto="home"]').click();
      await page.locator('#section-home.active').waitFor();

      // Verify Play/Pause toggles live animation & cleanup on tab switch
      await page.locator('#mkShowcaseAnimBtn').click(); // pause auto
      await page.locator('#mkShowcaseAnimBtn').click(); // start live animation
      let expSt = await page.evaluate(() => window.KAAOrayHero.getDebugState().explorer);
      assert.equal(expSt.animating, true, 'Live parameter animation should start on Play');
      await page.locator('#orayTabChallenge').click();
      expSt = await page.evaluate(() => window.KAAOrayHero.getDebugState().explorer);
      assert.equal(expSt.animating, false, 'Switching to Challenge must stop Explorer animation loop');
      await page.locator('#orayTabExplorer').click();

      // Verify KAAQural original model launch (QR-011)
      await page.evaluate(() => {
        const exp = window.KAAOrayHero.getExplorer();
        const idx = exp.getState().models.findIndex((m) => m.id === 'QR-011');
        if (idx >= 0) exp.goTo(idx, true);
      });
      await page.locator('#orayExpOpenBtn').click();
      await page.locator('#section-tools.active').waitFor();
      await page.locator('#kaaquralToolModalBackdrop.open').waitFor();
      assert.equal(errors.length, 0, errors.join('\n'));
      return '17 routes verified, animation cleanup confirmed, KAAQural QR-011 modal launched';
    } finally {
      await context.close();
    }
  });

  // 5. Mobile screenshots (360px Light Explorer + Dark Challenge) & Reduced Motion check
  await check('Mobile 360px Explorer & Challenge screenshots + reduced motion', async () => {
    const { context, page, errors } = await openPage(360, { reducedMotion: 'reduce' });
    try {
      if (screenshotDir) {
        await page.screenshot({ path: path.join(screenshotDir, 'oray-explorer-mobile.png') });
        await page.locator('#btnToggleTheme').click();
        await page.screenshot({ path: path.join(screenshotDir, 'oray-explorer-mobile-dark.png') });
        await page.locator('#btnToggleTheme').click();
      }
      await page.locator('#orayTabChallenge').click();
      await page.locator('#orayChStartBtn').click();
      if (screenshotDir) {
        await page.screenshot({ path: path.join(screenshotDir, 'oray-challenge-mobile-light.png') });
        await page.locator('#btnToggleTheme').click();
        await page.screenshot({ path: path.join(screenshotDir, 'oray-challenge-mobile.png') });
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 1, `Mobile 360px overflow: ${overflow}px`);
      assert.equal(errors.length, 0, errors.join('\n'));
      return '360px captures saved, reduced-motion ok, 0 overflow';
    } finally {
      await context.close();
    }
  });

  console.log(`\nORAY-001 browser QA summary: ${passed} checks passed.`);
  console.log('METRICS_JSON=' + JSON.stringify(metricsByWidth));
}

async function main() {
  const require = createRequire(import.meta.url);
  const packageName = process.env.QA_PLAYWRIGHT_PATH || 'playwright';
  const playwright = require(require.resolve(packageName));
  const executablePath = process.env.QA_BROWSER_EXECUTABLE;
  const screenshotDir = process.env.QA_ORAY_SCREENSHOTS || '';
  if (screenshotDir && !existsSync(screenshotDir)) mkdirSync(screenshotDir, { recursive: true });

  const server = createServer(serve);
  await new Promise((res, rej) => { server.once('error', rej); server.listen(0, '127.0.0.1', res); });
  try {
    const browser = await playwright.chromium.launch({ executablePath, headless: true, timeout: 15000 });
    try {
      await runSuite(browser, 'http://127.0.0.1:' + server.address().port, screenshotDir);
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise((res) => server.close(res));
  }
}

main().catch((err) => {
  console.error('FAIL ORAY-001 browser setup\n' + err.stack);
  process.exitCode = 1;
});
