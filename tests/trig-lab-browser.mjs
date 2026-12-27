// The trigonometry laboratory in a browser: the three scenes, dragging, typing, three languages, small and large windows.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const PORT = 8773;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore' });
await new Promise(resolve => setTimeout(resolve, 700));
const browser = await chromium.launch();

async function run(width, height, lang, words, bad) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${PORT}/modules/kaa-lab/11-trigonometry/trigonometry.html?lang=${lang}`);
  const text = async id => (await page.waitForTimeout(80), page.textContent(id));
  const click = selector => page.click(selector);
  const view = name => click(`#views [data-view="${name}"]`);
  const type = async line => { await page.fill('#formula', line); await page.press('#formula', 'Enter'); await page.waitForTimeout(80); };
  const fits = async name => {
    const over = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
    assert.ok(over.every(v => v <= 0), `${width}px ${name} overflows: ${over}`);
    assert.ok(!/NaN|undefined|Infinity/.test(await page.evaluate(() => document.querySelector('#board').innerHTML + document.querySelector('#world').innerHTML)), `${name} draws a broken number`);
  };
  assert.deepEqual(await page.locator('#views button').evaluateAll(all => all.map(b => b.textContent)), words);

  // Scenes: a wrong answer gives no star, a right one does, five stars finish the scene.
  const on = () => page.locator('#stars .on').count();
  for (const name of ['shanaraq', 'qala', 'tolqin']) {
    await view(name);
    await page.waitForTimeout(150);
    await fits(name);
    for (let i = 0; i < 5; i++) {
      await page.waitForFunction(() => !document.querySelector('#mission').classList.contains('right'));
      await page.evaluate(() => { const { circle } = KAALabTrigScenes.peek(); circle.deg = 5; });
      await click('[data-check]');
      assert.equal(await on(), i, `${name}: no star for a wrong answer`);
      assert.ok(await page.locator('#mission.wrong').count());
      await page.evaluate(key => {
        const { circle, fortress, sea, mission } = KAALabTrigScenes.peek();
        if (key === 'shanaraq') for (circle.deg = 0; !mission.ok(circle.deg) && circle.deg < 360;) circle.deg += 15;
        if (key === 'qala') {
          if (mission.ask) document.querySelector('#reply').value = String(fortress.h);
          else for (fortress.d = 10; !mission.ok() && fortress.d < 80;) fortress.d++;
        }
        if (key === 'tolqin') sea.wave = { ...sea.aim };
      }, name);
      await click('[data-check]');
      assert.equal(await on(), i + 1, `${name}: star ${i + 1}`);
    }
  }

  // Whatever numbers are drawn, every mission can be solved with the controls on the screen.
  const stuck = await page.evaluate(() => {
    const { circle, fortress, sea } = KAALabTrigScenes.peek();
    const bad = [];
    const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
    for (let i = 0; i < 300; i++) for (let n = 0; n < 5; n++) {
      const turn = circle.missions[n]();
      if (!range(0, 23).some(j => turn.ok(j * 15))) bad.push(`shanaraq ${n}`);
      const go = fortress.missions[n]();
      if (go.ask ? fortress.d < 10 || fortress.d > 80 : !range(10, 80).some(d => { fortress.d = d; return go.ok(); })) bad.push(`qala ${n}, h = ${fortress.h}`);
      const swim = sea.missions[n]();
      if (swim.ok()) bad.push(`tolqin ${n} is solved from the start`);
      sea.wave = { ...sea.aim };
      if (!swim.ok() || sea.aim.a < 0.5 || sea.aim.a > 3 || Math.abs(sea.aim.c) > 12) bad.push(`tolqin ${n}`);
    }
    return bad;
  });
  assert.deepEqual(stuck, []);

  // The point on the circle follows the hand and stops at round angles.
  await view('function');
  assert.equal(await text('#answer'), 'sin π/6 = 1/2');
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
  await click('#functions [data-fn="tg"]');
  assert.equal(await text('#answer'), 'tg π/2: ∄');

  // Typing. What the sliders can show moves the sliders; the rest stays a formula.
  await type('2cos(2x + π/4) − 0.5');
  assert.equal(await page.inputValue('[data-name="a"]'), '2');
  assert.equal(await page.inputValue('#formula'), '2 cos(2x + π/4) − 0,5');
  await type('sin x + cos 3x');
  assert.equal(await page.locator('[data-name="a"]').count(), 0);
  assert.equal(await page.locator('#board .orbit').count(), 2, 'two waves are two arrows');
  await type('a sin(bx)');
  await page.locator('[data-name="p-a"]').fill('3');
  assert.equal(await page.evaluate(() => KAALabTrigBoard.state.params.a), 3);
  await type('sin(x');
  assert.equal(await text('#hint'), bad);
  assert.ok(await page.isVisible('#hint'));
  assert.equal(await text('#formula').then(() => page.inputValue('#formula')), 'a sin bx', 'the last good formula stays');
  await type('2sin x = √3');
  assert.equal(await page.getAttribute('[data-view="equation"]', 'aria-pressed'), 'true');
  assert.equal(await text('#answer'), 'x = π/3 + 2πn; 2π/3 + 2πn, n ∈ ℤ');
  await page.fill('#level', '0.6');
  assert.equal(await text('#answer'), 'x = (−1)ⁿ · arcsin 0,3 + πn, n ∈ ℤ');
  await page.press('#level', 'Enter');
  await type('sin 2x > cos x');
  assert.equal(await text('#answer'), 'π/6 + 2πn < x < π/2 + 2πn; 5π/6 + 2πn < x < 3π/2 + 2πn, n ∈ ℤ');
  await fits('typed inequality');

  // The level line is dragged on the circle.
  await click('#reset');
  await click('#functions [data-fn="sin"]');
  await view('equation');
  assert.equal(await text('#answer'), 'x = (−1)ⁿ · π/6 + πn, n ∈ ℤ');
  const level = await handle(0);
  await page.mouse.move(...level);
  await page.mouse.down();
  await page.mouse.move(level[0], level[1] - 300, { steps: 4 });
  await page.mouse.up();
  assert.equal(await text('#answer'), 'x ∈ ∅');
  await view('inequality');
  await click('[data-sign="≤"]');
  assert.equal(await text('#answer'), 'x ∈ ℝ');
  await page.locator('[data-name="m"]').fill('0.5');
  assert.equal(await text('#answer'), '−7π/6 + 2πn ≤ x ≤ π/6 + 2πn, n ∈ ℤ');
  await click('#unit');
  assert.equal(await text('#answer'), '−210° + 360°·n ≤ x ≤ 30° + 360°·n, n ∈ ℤ');
  await click('#play');
  const first = await page.inputValue('#level');
  await page.waitForTimeout(500);
  assert.notEqual(await page.inputValue('#level'), first, 'play moves the level');
  await click('#play');

  for (const mode of ['function', 'equation', 'inequality']) {
    await view(mode);
    for (const fn of ['sin', 'cos', 'tg', 'ctg']) { await click(`#functions [data-fn="${fn}"]`); await page.waitForTimeout(40); await fits(`${mode} ${fn}`); }
    for (const line of ['1/cos x', 'x/3 + sin 2x', '√(sin x)', '5']) { await type(line); await page.waitForTimeout(40); await fits(`${mode} ${line}`); }
  }
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  await Promise.all([
    run(1440, 800, 'kaa', ['Shańaraq', 'Qala', 'Tolqın', 'Funkciya', 'Teńleme', 'Teńsizlik'], 'Formulanı tekseriń'),
    run(768, 1024, 'uz', ['Chang‘aroq', 'Qal’a', 'To‘lqin', 'Funksiya', 'Tenglama', 'Tengsizlik'], 'Formulani tekshiring'),
    run(360, 740, 'ru', ['Шанырак', 'Крепость', 'Волна', 'Функция', 'Уравнение', 'Неравенство'], 'Проверьте формулу')
  ]);
  console.log('Trigonometry laboratory: all browser checks passed');
} finally {
  await browser.close();
  server.kill();
}
