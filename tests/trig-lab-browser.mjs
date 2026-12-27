// The trigonometry laboratory in a browser: dragging, sliders, play, three languages, small and large windows.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const PORT = 8773;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore' });
await new Promise(resolve => setTimeout(resolve, 700));
const browser = await chromium.launch();

async function run(width, height, lang, words) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${PORT}/modules/kaa-lab/11-trigonometry/trigonometry.html?lang=${lang}`);
  const text = async id => (await page.waitForTimeout(80), page.textContent(id));
  const click = selector => page.click(selector);
  assert.deepEqual(await page.locator('#modes button').allTextContents(), words);
  assert.equal(await text('#answer'), 'sin π/6 = 1/2');

  // The point on the circle follows the hand and stops at round angles.
  const handle = async index => {
    await page.waitForTimeout(900); // The scale glides to its size first.
    return page.evaluate(i => {
      const box = document.querySelectorAll('#board .handle')[i].getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    }, index);
  };
  const [centre, point] = [await handle(0), await handle(1)];
  const radius = Math.hypot(point[0] - centre[0], point[1] - centre[1]);
  await page.mouse.move(...point);
  await page.mouse.down();
  for (const t of [0.8, 1.2, 1.56]) await page.mouse.move(centre[0] + radius * Math.cos(t), centre[1] - radius * Math.sin(t));
  await page.mouse.up();
  assert.equal(await text('#answer'), 'sin π/2 = 1');

  await click('[data-fn="tg"]');
  assert.equal(await text('#answer'), 'tg π/2: ∄');
  await click('[data-fn="cos"]');
  await page.locator('[data-name="a"]').fill('2');
  await page.locator('[data-name="k"]').fill('2');
  assert.equal(await text('#task'), 'y = 2 cos 2x');

  // Equation: the level line is dragged on the circle.
  await click('#reset');
  await click('[data-fn="sin"]');
  await click('[data-mode="equation"]');
  assert.equal(await text('#answer'), 'x = (−1)ⁿ · π/6 + πn, n ∈ ℤ');
  const level = await handle(0);
  await page.mouse.move(...level);
  await page.mouse.down();
  await page.mouse.move(level[0], level[1] - 300, { steps: 4 });
  await page.mouse.up();
  assert.equal(await text('#answer'), 'x ∈ ∅');

  await click('[data-mode="inequality"]');
  await click('[data-sign="≤"]');
  assert.equal(await text('#answer'), 'x ∈ ℝ');
  await page.locator('[data-name="m"]').fill('0.5');
  assert.equal(await text('#answer'), '−7π/6 + 2πn ≤ x ≤ π/6 + 2πn, n ∈ ℤ');
  await click('#unit');
  assert.equal(await text('#answer'), '−210° + 360°·n ≤ x ≤ 30° + 360°·n, n ∈ ℤ');

  await click('#play');
  const first = await text('#task');
  await page.waitForTimeout(500);
  assert.notEqual(await text('#task'), first, 'play moves the level');

  // Every state fits the window.
  await click('#play');
  for (const mode of ['function', 'equation', 'inequality']) for (const fn of ['sin', 'cos', 'tg', 'ctg']) {
    await click(`[data-mode="${mode}"]`);
    await click(`[data-fn="${fn}"]`);
    const over = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...['task', 'answer'].map(id => document.getElementById(id).scrollWidth - document.getElementById(id).clientWidth)]);
    assert.ok(over.every(v => v <= 0), `${width}px ${mode} ${fn} overflows: ${over}`);
    assert.ok(!/NaN|undefined|Infinity/.test(await page.innerHTML('#board')), `${mode} ${fn} draws a broken number`);
  }
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  await Promise.all([
    run(1440, 800, 'kaa', ['Funkciya', 'Teńleme', 'Teńsizlik']),
    run(768, 1024, 'uz', ['Funksiya', 'Tenglama', 'Tengsizlik']),
    run(360, 740, 'ru', ['Функция', 'Уравнение', 'Неравенство'])
  ]);
  console.log('Trigonometry laboratory: all browser checks passed');
} finally {
  await browser.close();
  server.kill();
}
