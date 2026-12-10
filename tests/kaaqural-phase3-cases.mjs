import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

async function download(page, selector, extension) {
  const pending = page.waitForEvent('download');
  await page.locator(selector).click();
  const file = await pending;
  assert(file.suggestedFilename().endsWith('.' + extension));
  return readFile(await file.path());
}

export async function runPhase3({ browser, context, origin, page, id, openDirect, check }) {
  await check('QR-006 queue, duplicate names, defer, undo, completion, CSV and migration', async () => {
    await openDirect(6);
    await page.evaluate(() => {
      localStorage.removeItem('kaaqural-v3-006');
      localStorage.setItem('kaaqural-v2-6-kaa', JSON.stringify('Ada\nAli\nAda'));
      localStorage.setItem('kaaqural-v2-6-ru', JSON.stringify('Анна\nОлег'));
    });
    await openDirect(6, '?lang=kaa');
    assert.equal(await id('names').inputValue(), 'Ada\nAli\nAda');
    await id('start').click();
    assert.equal(await id('current').textContent(), 'Ada');
    await id('skip').click();
    assert.equal(await id('current').textContent(), 'Ali');
    await id('undo').click();
    assert.equal(await id('current').textContent(), 'Ada');
    await id('answer').click();
    await page.reload();
    assert.equal(await id('current').textContent(), 'Ali');
    await id('answer').click();
    await id('answer').click();
    assert.equal(await id('answered').textContent(), '3');
    assert(await id('answer').isDisabled());
    assert.equal((await download(page, '#csv', 'csv')).toString().match(/"Ada"/g).length, 2);
    await page.locator('[data-lang="ru"]').click();
    await id('legacyNames').click();
    assert.equal(await id('names').inputValue(), 'Анна\nОлег');
    assert.equal(await id('answered').textContent(), '3');
    await id('order').selectOption('shuffle');
    await id('start').click();
    await id('confirmAccept').click();
    await page.waitForFunction(() => document.getElementById('total').textContent === '2');
    const names = [];
    for (let i = 0; i < 2; i++) {
      names.push(await id('current').textContent());
      await id('answer').click();
    }
    assert.deepEqual(names.sort(), ['Анна', 'Олег']);
  });

  await check('QR-007 capacity, seat swaps, shrinking, undo, CSV, print and reload', async () => {
    await openDirect(7);
    await id('names').fill('Ada\nAli\nAynur');
    await id('apply').click();
    await id('confirmAccept').click();
    await id('total').filter({ hasText: /^3$/ }).waitFor();
    await id('rows').fill('1');
    await id('cols').fill('2');
    await id('resize').click();
    const seats = page.locator('#desks .seat');
    assert.equal(await seats.count(), 4);
    await id('waiting').getByRole('button', { name: 'Aynur' }).click();
    await seats.nth(3).click();
    assert.match(await seats.nth(3).textContent(), /Aynur/);
    await id('ordered').click();
    await seats.nth(0).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    assert.match(await seats.nth(0).textContent(), /Ali/);
    await id('undo').click();
    assert.match(await seats.nth(0).textContent(), /Ada/);
    assert.equal(await id('empty').textContent(), '1');
    await id('cols').fill('1');
    await id('resize').click();
    assert.equal(await seats.count(), 2);
    assert.equal(await id('total').textContent(), '3');
    assert(await id('waiting').getByRole('button', { name: 'Aynur' }).isVisible());
    assert.match((await download(page, '#csv', 'csv')).toString(), /Ada/);
    await page.evaluate(() => { window.print = () => { window.printInvoked = true; }; });
    await id('print').click();
    assert(await page.evaluate(() => window.printInvoked));
    await page.emulateMedia({ media: 'print' });
    assert(await seats.first().isVisible());
    assert(!(await page.locator('header').isVisible()));
    await page.emulateMedia({ media: 'screen' });
    await page.reload();
    assert.equal(await id('total').textContent(), '3');
    assert.equal(await seats.count(), 2);
  });

  await check('QR-008 plan editing, reorder, clock accuracy, pause, transitions and persistence', async () => {
    const timer = await context.newPage();
    try {
      await timer.clock.install();
      await timer.goto(origin + '/modules/kaa-qural/01/QR-008.html?lang=kaa');
      const el = name => timer.locator('#' + name);
      const rows = timer.locator('#editor .phase');
      assert.equal(await el('total').textContent(), '45');
      const initial = await rows.count();
      await el('add').click();
      const last = rows.last();
      await last.locator('input').first().fill('Pilot stage');
      await last.locator('input[type="number"]').fill('1');
      await last.locator('button').first().click();
      assert.equal(await rows.nth(initial - 1).locator('input').first().inputValue(), 'Pilot stage');
      await rows.last().locator('button').last().click();
      assert.equal(await rows.count(), initial);
      const total = Number(await el('total').textContent());
      assert(total > 0);
      await el('planName').fill('Phase 3 lesson');
      await el('save').click();
      await el('start').click();
      const first = await el('clock').textContent();
      await timer.clock.fastForward(3200);
      await el('start').click();
      const stopped = await el('clock').textContent();
      const seconds = value => value.split(':').reduce((a, b) => a * 60 + Number(b), 0);
      assert(Math.abs(seconds(first) - seconds(stopped) - 3) <= 1);
      await timer.clock.fastForward(3000);
      assert.equal(await el('clock').textContent(), stopped);
      await el('start').click();
      await timer.clock.fastForward(2200);
      assert(seconds(await el('clock').textContent()) < seconds(stopped));
      await el('next').click();
      assert.match(await el('completed').textContent(), /^1\//);
      assert(Number.parseInt(await el('percent').textContent(), 10) > 0);
      await timer.reload();
      assert.match(await el('completed').textContent(), /^1\//);
      await el('saved').selectOption('Phase 3 lesson');
      await el('load').click();
      await el('confirmAccept').click();
      await timer.waitForFunction(() => document.getElementById('completed').textContent.startsWith('0/'));
      assert.equal(Number(await el('total').textContent()), total);
      assert((await rows.locator('input').evaluateAll(inputs => inputs.map(x => x.value))).includes('Pilot stage'));
    } finally {
      await timer.close();
    }
  });

  await check('QR-009 supplied 58 checks plus precision, clipboard and persistent history', async () => {
    await openDirect(9, '?lang=kaa&theme=light');
    let count = 0;
    for (const [expr, expected, unit] of [
      ['2+3*4',14], ['(2+3)*4',20], ['-2^2',-4], ['2^3^2',512], ['2^-2',.25],
      ['sin(30)',.5], ['cos(pi)',-1,'rad'], ['sin(pi/2)',1,'rad'], ['asin(0.5)',30],
      ['sqrt(81)',9], ['5!',120], ['log(100)',2], ['ln(e)',1], ['50%',.5], ['1e-3+2',2.001], ['0.1+0.2',.3]
    ]) {
      const result = await page.evaluate(([expr, unit]) => calc(expr, unit), [expr, unit]);
      assert(Math.abs(result - expected) < 1e-10, expr);
      count++;
    }
    for (const expr of ['1/0','sqrt(-1)','tan(90)','2+','alert(1)','171!','2 3','log(0)','(-1)!','1e999']) {
      await assert.rejects(page.evaluate(expr => calc(expr), expr), undefined, expr);
      count++;
    }
    for (const [a, b, op, expected] of [
      ['1/2','1/3','+','5/6'], ['-2/3','4/5','/','-5/6'], ['2 1/3','1/3','+','8/3'],
      ['1/2','1/2','-','0/1'], ['3/4','2/3','*','1/2'], ['9007199254740993','1','+','9007199254740994/1']
    ]) {
      assert.equal(await page.evaluate(([a,b,op]) => fcalc(a,b,op).join('/'), [a,b,op]), expected);
      count++;
    }
    for (const [value, from, expected] of [['FF',16,'255'],['9007199254740993',10,'9007199254740993'],['-101',2,'-5'],['77',8,'63']]) {
      assert.equal(await page.evaluate(([value,from]) => base(value,from,10), [value,from]), expected);
      count++;
    }
    for (const [a,b,op,expected] of [['200','15','of','30'],['200','15','increase','230'],['200','15','decrease','170'],['15','200','ratio','7.5']]) {
      assert.equal(await page.evaluate(([a,b,op]) => pct(a,b,op), [a,b,op]), expected);
      count++;
    }
    for (const [fn,args] of [['frac',['1/0']],['fcalc',['1','0','/']],['base',['2',2,10]],['pct',['1','0','ratio']]]) {
      await assert.rejects(page.evaluate(([fn,args]) => ({frac,fcalc,base,pct})[fn](...args), [fn,args]));
      count++;
    }
    const tabs = page.locator('#tabs button');
    for (let i = 0; i < 5; i++) {
      await tabs.nth(i).click();
      assert(await (i < 2 ? page.locator('#controls .keys') : page.locator('#controls .fields')).isVisible());
      count++;
    }
    for (const lang of ['uz','ru','kaa']) {
      await page.locator('[data-lang="' + lang + '"]').click();
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
    }
    count++;
    await id('theme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    count++;
    await tabs.first().click();
    await id('expr').fill('17+20');
    await id('expr').press('Enter');
    assert.equal(await id('result').textContent(), '37');
    await id('history').getByText('17+20 = 37').click();
    assert.equal(await id('expr').inputValue(), '17+20');
    count++;
    for (const width of [360,768,1024,1440,1920]) {
      await page.setViewportSize({ width, height: 960 });
      assert(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
      count++;
    }
    const faults = [];
    const error = value => faults.push(value.message);
    page.on('pageerror', error);
    try {
      await page.reload();
      await id('history').getByText('17+20 = 37').click();
      assert.equal(await id('result').textContent(), '37');
      await context.grantPermissions(['clipboard-read','clipboard-write'], { origin });
      await id('copy').click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '37');
      assert.deepEqual(faults, []);
      count++;
    } finally {
      page.off('pageerror', error);
    }
    assert.equal(count, 58);
    assert.equal(await page.evaluate(() => calc('COS(60)'), undefined).then(x => Math.round(x * 10)), 5);
    assert.equal(await page.evaluate(() => base('20000000000001',16,10)), '9007199254740993');
    for (const expression of ['0^-2','sqrt(-1)^0','asin(2)','2**3','1e999*0']) {
      await assert.rejects(page.evaluate(expression => calc(expression), expression));
    }
  });

  await check('QR-010 supplied 26 checks plus stored formulas, clipboard and export pixels', async () => {
    await openDirect(10, '?lang=kaa&theme=light');
    const forms = [
      String.raw`\frac{-b\pm\sqrt{b^2-4ac}}{2a}`,
      String.raw`\int_{0}^{1} x^2 dx=\frac{1}{3}`,
      String.raw`\sum_{k=1}^{n} k`, String.raw`\matrix{a,b;c,d}`,
      String.raw`\lim_{x\to0}\frac{\sin x}{x}`,
      String.raw`\frac{\frac{a}{b}}{\sqrt{c}}`, 'a_{i}^{2}'
    ];
    let count = 0;
    for (const [index, form] of forms.entries()) {
      if (index < 5) await page.locator('#samples button').nth(index).click();
      else await id('source').fill(form);
      assert(await page.locator('#preview svg text').count());
      assert(!(await id('svg').isDisabled()));
      count++;
    }
    for (const form of [String.raw`\frac{1}{`, String.raw`\bogus{a}`, String.raw`\matrix{a,b;c}`]) {
      await id('source').fill(form);
      assert(await id('svg').isDisabled());
      assert(await id('error').textContent());
      count++;
    }
    await id('source').fill('<em>x</em>');
    assert.equal(await page.locator('#preview svg text').allTextContents().then(pieces => pieces.join('')), '<em>x</em>');
    assert.equal(await page.locator('#preview em').count(), 0);
    count++;
    await id('clear').click();
    await id('undo').click();
    assert.equal(await id('source').inputValue(), '<em>x</em>');
    count++;
    await id('source').fill('');
    await page.locator('#palette button').first().click();
    assert.match(await id('source').inputValue(), /\\frac/);
    count++;
    await id('source').fill(forms[5]);
    await id('save').click();
    assert(await id('saved').getByRole('button', { name: forms[5], exact: true }).isVisible());
    count++;
    const svg = await download(page, '#svg', 'svg');
    assert(await page.evaluate(data => {
      const doc = new DOMParser().parseFromString(data,'image/svg+xml');
      return !doc.querySelector('parsererror') && doc.documentElement.namespaceURI === 'http://www.w3.org/2000/svg';
    }, svg.toString()));
    count++;
    const png = await download(page, '#png', 'png');
    assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
    const pixels = await page.evaluate(async bytes => {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
      const canvas = document.createElement('canvas');
      canvas.width=image.width; canvas.height=image.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(image,0,0);
      const {data}=ctx.getImageData(0,0,canvas.width,canvas.height);
      let opaque=0;
      for(let i=3;i<data.length;i+=4)if(data[i]===255)opaque++;
      return {opaque, corner:data[3]};
    }, Array.from(png));
    assert(pixels.opaque > 0);
    assert.equal(pixels.corner, 0);
    count++;
    for (const lang of ['uz','ru','kaa']) {
      await page.locator('[data-lang="' + lang + '"]').click();
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      count++;
    }
    await id('theme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    count++;
    for (const width of [360,768,1024,1440,1920]) {
      await page.setViewportSize({ width, height: 960 });
      assert(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
      count++;
    }
    const errors = [];
    const onError = error => errors.push(error.message);
    page.on('pageerror',onError);
    try {
      await page.reload();
      assert.equal(await id('source').inputValue(),forms[5]);
      await id('copy').click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), forms[5]);
      assert.deepEqual(errors,[]);
      count++;
    } finally {
      page.off('pageerror',onError);
    }
    assert.equal(count,26);
  });

  await check('QR-006–010 remain usable when localStorage is unavailable', async () => {
    const restricted = await browser.newContext();
    try {
      await restricted.addInitScript(() => Object.defineProperty(window,'localStorage',{
        get(){throw new DOMException('Storage disabled','SecurityError');}
      }));
      const local=await restricted.newPage();
      const interactions=[
        ['01/QR-006.html','#start','#current'],
        ['01/QR-007.html','#ordered','#placed'],
        ['01/QR-008.html','#start','#clock'],
        ['02/QR-009.html',null,'#result'],
        ['02/QR-010.html','#save','#preview svg']
      ];
      for(const [file,action,result] of interactions){
        await local.goto(origin+'/modules/kaa-qural/'+file);
        if(file.includes('006'))await local.locator('#names').fill('Local learner');
        if(action)await local.locator(action).click();
        else {
          await local.locator('#expr').fill('2+2');
          await local.locator('#expr').press('Enter');
        }
        assert(await local.locator(result).isVisible());
      }
    } finally {
      await restricted.close();
    }
  });
}
