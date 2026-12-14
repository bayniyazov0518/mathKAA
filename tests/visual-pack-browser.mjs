import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_VISUAL_SCREENSHOTS;
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = pathname.slice(1) || 'index.html';
    if (relative.split('/').some(part => part.startsWith('.') || part.includes('\\'))) return response.writeHead(400).end();
    const file = path.join(root, relative);
    const bytes = await readFile(file);
    response.writeHead(200, { 'Content-Type': (mime[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' });
    response.end(bytes);
  } catch {
    if (!response.headersSent) response.writeHead(404);
    response.end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
if (screenshots) await mkdir(screenshots, { recursive: true });

let browser;
let passed = 0;
const errors = [];

async function check(name, run, options = {}, init) {
  if (process.env.QA_VISUAL_FILTER && !name.includes(process.env.QA_VISUAL_FILTER)) return;
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('dialog', dialog => dialog.accept());
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['http:', 'https:'].includes(url.protocol) || url.origin === origin) return route.continue();
    return route.fulfill({ status: 200, contentType: route.request().resourceType() === 'stylesheet'
      ? 'text/css' : 'application/javascript', body: '' });
  });
  try {
    if (init) await context.addInitScript(init);
    await run(page);
    passed++;
    console.log('PASS ' + name);
  } catch (error) {
    process.exitCode = 1;
    console.error('FAIL ' + name, error);
  } finally {
    await context.close();
  }
}



const catalog = '/modules/kaa-qural/';
const canonical = id => catalog + '05/QR-' + id + '.html';
const shot = (page, name) => screenshots && page.screenshot({ path: path.join(screenshots, name + '.png'), fullPage: true });
const set = (page, sel, value) => page.locator(sel).evaluate((input, value) => {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}, value);
async function download(page, selector) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()]);
  return await readFile(await download.path());
}
async function raster(page, mimeType, width, height, color) {
  return Buffer.from(await page.evaluate(({mimeType,width,height,color}) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    return canvas.toDataURL(mimeType).split(',')[1];
  }, {mimeType,width,height,color}), 'base64');
}
const upload = (page, selector, name, mimeType, buffer) => page.locator(selector).setInputFiles({ name, mimeType, buffer });
async function drag(page, a, b) {
  const canvas = page.locator('#board');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width*a[0], box.y + box.height*a[1]);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width*b[0], box.y + box.height*b[1], { steps: 8 });
  await page.mouse.up();
}
const pixels = (page, points) => page.locator('#board').evaluate((canvas, points) =>
  points.map(([x,y]) => Array.from(canvas.getContext('2d').getImageData(x,y,1,1).data)), points);
const formats = [['png','image/png'],['jpg','image/jpeg'],['webp','image/webp']];
async function navigate(page, id) {
  const button = page.locator('[data-mod-nav="' + id + '"]');
  if (!await button.isVisible()) await page.locator('#btnMobileMenu').click();
  await button.click();
}

try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.QA_BROWSER_EXECUTABLE });
  let cropExport, compareExport;

  await check('QR-038 raster formats, scaled dimensions, clipboard event, accurate crop and annotation', async page => {
    await page.goto(origin + canonical('038'));
    for (const [ext,mime] of formats) {
      const bytes = await raster(page,mime,300,200,'#ffffff');
      await upload(page,'#file','sample.'+ext,mime,bytes);
      await page.waitForFunction(() => document.querySelector('#w').textContent === '300');
      await page.locator('#demo').click();
    }
    const large = await raster(page,'image/png',3000,1200,'#ffffff');
    await upload(page,'#file','large.png','image/png',large);
    await page.waitForFunction(() => document.querySelector('#w').textContent === '2400');
    const ordinary = await raster(page,'image/png',400,300,'#ffffff');
    await page.evaluate(bytes => {
      const data = new DataTransfer();
      data.items.add(new File([new Uint8Array(bytes)], 'paste.png', {type:'image/png'}));
      document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,cancelable:true}));
    },Array.from(ordinary));
    await page.waitForFunction(() => document.querySelector('#w').textContent === '400');
    for (const zoom of [50, 150, 200]) {
      await set(page,'#zoom',zoom);
      const offset=zoom===50?.1:.3;
      await drag(page,[offset,.2],[offset+.4,.7]);
      await page.locator('#apply').click();
      assert(Math.abs(Number(await page.locator('#w').textContent())-160)<=2);
      assert(Math.abs(Number(await page.locator('#h').textContent())-150)<=2);
      await page.locator('#undo').click();
      assert.equal(await page.locator('#w').textContent(),'400');
    }
    await set(page,'#zoom',100);
    await page.locator('[data-mode="pen"]').click();
    await drag(page,[.25,.5],[.75,.5]);
    assert.deepEqual((await pixels(page,[[200,150]]))[0].slice(0,3),[220,38,38]);
    assert.deepEqual((await pixels(page,[[200,125]]))[0].slice(0,3),[255,255,255]);
    await page.locator('#undo').click();
    assert.deepEqual((await pixels(page,[[200,150]]))[0].slice(0,3),[255,255,255]);
    await page.locator('#redo').click();
    await page.locator('#right').click();
    assert.equal(await page.locator('#w').textContent(),'300');
    await page.locator('#reset').click();
    await upload(page,'#file','bad.png','image/png',Buffer.from('broken'));
    await page.locator('#status').filter({hasText:'ashılmadı'}).waitFor();
    assert.equal(await page.locator('#w').textContent(),'400');
    cropExport = await download(page,'#png');
    assert.deepEqual([cropExport.readUInt32BE(16),cropExport.readUInt32BE(20)],[400,300]);
    assert.equal((await download(page,'#jpeg')).readUInt16BE(0),0xffd8);
    await page.locator('#demo').click();
    await page.locator('[data-mode="arrow"]').click();
    await drag(page,[.5,.5],[.63,.27]);
    await shot(page,'qr-038-desktop');
    await page.locator('#theme').click();
    await page.setViewportSize({width:360,height:850});
    await shot(page,'qr-038-mobile-dark');
  });

  await check('QR-039 aspect fit, overlay, keyboard wipe endpoints, raster exports and image safety', async page => {
    await page.goto(origin + canonical('039'));
    await page.locator('#source').selectOption('image');
    for (const [key,ext,mime,color,width,height] of [
      ['A','png','image/png','#ff0000',400,200],
      ['B','jpg','image/jpeg','#0000ff',200,400],
      ['B','webp','image/webp','#0000ff',200,200]
    ]) {
      await upload(page,'#file'+key,key+'.'+ext,mime,await raster(page,mime,width,height,color));
      await page.waitForFunction(([key,text]) => document.querySelector('#stat'+key).textContent === text,[key,width+' × '+height]);
    }
    await page.locator('#grid').uncheck();
    assert.deepEqual((await pixels(page,[[225,270],[225,100]] )).map(p=>p.slice(0,3)),[[255,0,0],[255,255,255]]);
    assert((await pixels(page,[[675,110]]))[0][2]>245);
    assert(!((await page.locator('#statA').textContent()).includes('cm')));
    await page.locator('[data-mode="overlay"]').click();
    await set(page,'#blend',50);
    const mixed=(await pixels(page,[[430,270]]))[0];
    assert(mixed[0]>115 && mixed[0]<140 && mixed[2]>115 && mixed[2]<140);
    await shot(page,'qr-039-overlay');
    await page.locator('[data-mode="wipe"]').click();
    await drag(page,[.5,.5],[.75,.5]);
    assert.equal(await page.locator('#wipe').inputValue(),'75');
    await page.locator('#board').press('ArrowLeft');
    assert.equal(await page.locator('#wipe').inputValue(),'73');
    for (const [value,channel] of [[0,2],[100,0]]) {
      await set(page,'#wipe',value);
      assert((await pixels(page,[[430,270]]))[0][channel]>245);
    }
    await set(page,'#wipe',50);
    const visible=await pixels(page,[[350,270],[550,270]]);
    compareExport = await download(page,'#png');
    assert.deepEqual([compareExport.readUInt32BE(16),compareExport.readUInt32BE(20)],[900,540]);
    const exported = await page.evaluate(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
      const c=document.createElement('canvas');c.width=900;c.height=540;
      const ctx=c.getContext('2d');ctx.drawImage(bitmap,0,0);
      return [350,550].map(x=>Array.from(ctx.getImageData(x,270,1,1).data));
    },Array.from(compareExport));
    assert.deepEqual(exported,visible);
    assert.equal((await download(page,'#jpeg')).readUInt16BE(0),0xffd8);
    const webp=await download(page,'#webp');
    assert.equal(webp.toString('ascii',8,12),'WEBP');
    await page.locator('#swap').click();
    assert.equal(await page.locator('#statA').textContent(),'200 × 200');
    await upload(page,'#fileA','bad.png','image/png',Buffer.from('invalid'));
    await page.locator('#status').filter({hasText:'ashılmadı'}).waitFor();
    assert.equal(await page.locator('#statA').textContent(),'200 × 200');
    await page.locator('#source').selectOption('triangle');
    await set(page,'#angle',30);
    await page.locator('#reset').click();
    assert.equal(await page.locator('#angle').inputValue(),'0');
    assert.equal(await page.locator('#statB').textContent(),'35.28 cm²');
    await page.locator('#theme').click();
    await page.setViewportSize({width:360,height:850});
    await shot(page,'qr-039-mobile-dark');
  });

  for (const surface of ['platform','standalone']) await check(surface+' catalog search, combined filters, accessibility and stored favorites', async page => {
    const platform=surface==='platform';
    await page.goto(origin+(platform?'':catalog+'index.html'));
    if (platform) await navigate(page,'tools');
    const input=page.locator(platform?'#kqSearchInput':'#search');
    const clear=page.locator(platform?'#kqClear':'#clear');
    const count=page.locator(platform?'#kqResultCount':'#resultCount');
    const cards=page.locator(platform?'.kq-tool-card':'#catalog .tile');
    const chip = id => page.locator(platform?'[data-kq-cat="'+id+'"]':'[data-category="'+id+'"]');
    await cards.first().waitFor();
    assert.equal(await cards.count(),40);
    await input.evaluate(el=>{ window.visSearchInput=el; });
    for (const query of ['QR-038','QR038','038','   suwretke    aliw   ','Rasmga olish','Снимок','KAAKadr dıqqattı']) {
      await input.fill(query);
      assert.equal(await cards.count(),1,query);
      assert.match(await cards.first().textContent(),/KAAKadr/);
    }
    for (const [query,name] of [['olshe','KAAÓlshe'],['saykes','KAASáykes'],['salistir','KAASalıstır'],['творческие инструменты','']]) {
      await input.fill(query);
      if (name) assert.match(await cards.allTextContents().then(items=>items.join(' ')),new RegExp(name));
      else assert(await cards.count()>0);
    }
    await input.fill('039');
    assert.equal(await count.getAttribute('aria-live'),'polite');
    assert.match(await count.textContent(),/1$/);
    assert(await input.evaluate(el=>el===window.visSearchInput && el===document.activeElement));
    await clear.press('Enter');
    assert.equal(await input.inputValue(),'');
    await chip('4').press('Space');
    assert.equal(await chip('4').getAttribute('aria-pressed'),'true');
    await input.fill('038');
    await cards.first().locator(platform?'[data-kq-fav]':'.star').click();
    const favorite=page.locator(platform?'#kqFavToggleBtn':'#fav');
    await favorite.click();
    if(platform) await page.locator('[data-kq-status="active"]').click();
    else await page.locator('#status').selectOption('active');
    assert.equal(await favorite.getAttribute('aria-pressed'),'true');
    assert.equal(await cards.count(),1);
    await shot(page,surface+'-search-filtered');
    await input.fill('039');
    assert.equal(await cards.count(),0);
    await shot(page,surface+'-search-empty');
    await page.locator(platform?'#kqResetFiltersBtn':'#catalog .kq-empty-state button').click();
    await cards.first().waitFor();
    assert.equal(await cards.count(),40);
    assert.equal(await favorite.getAttribute('aria-pressed'),'false');
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaaqural-favorites'))),['QR-038']);
    if(platform) await page.locator('[data-kq-status="coming-soon"]').click();
    else await page.locator('#status').selectOption('coming-soon');
    assert.equal(await cards.count(),0);
    await page.locator(platform?'#kqReset':'#reset').click();
    await page.reload();
    if (platform && !await input.isVisible()) await navigate(page,'tools');
    await favorite.click();
    assert.equal(await cards.count(),1);
    if(platform) {
      await cards.first().locator('[data-kq-open]').click();
      assert.match(await page.locator('#kaaquralToolIframe').getAttribute('src'),/05\/QR-038\.html/);
      await page.evaluate(()=>KAAQuralCatalog.closeModal());
    } else {
      await cards.first().locator('.primary').click();
      assert.match(await page.locator('#frame').getAttribute('src'),/05\/QR-038\.html/);
      await page.locator('#close').click();
    }
    await page.locator(platform?'#kqReset':'#reset').click();
    for(const [lang,label] of [['ru','Результаты'],['uz','Natija'],['kaa','Nátiyje']]) {
      if(platform) {
        await page.locator('[data-lang="'+lang+'"]').first().click();
      } else {
        await page.locator('#lang').selectOption(lang);
      }
      assert.match(await count.textContent(),new RegExp(label));
    }
    const searchPanel=page.locator('.kq-catalog-search');
    assert.equal(await searchPanel.locator('.kq-cat-pills button svg').count(),7);
    for(const width of [360,768,1024,1440,1920]) {
      await page.setViewportSize({width,height:850});
      assert(await searchPanel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),surface+' '+width);
    }
    await page.setViewportSize({width:360,height:850});
    await page.locator(platform?'#btnToggleTheme':'#theme').evaluate(el=>el.click());
    await input.fill('geometrik vositalar');
    assert(await cards.count()>0);
    assert.notEqual(await searchPanel.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
    await input.fill('039');
    await shot(page,surface+'-search-mobile-dark');
    if (!platform) {
      await page.context().setOffline(true);
      await page.goto(pathToFileURL(path.join(root, 'modules/kaa-qural/index.html')).href);
      await page.locator('#search').fill('QR039');
      assert.equal(await page.locator('#catalog .tile').count(),1);
    }
  });

  await check('Canonical lessons dock and manual KAADoska imports for both PNG downloads', async page => {
    await page.goto(origin);
    assert.equal(await page.locator('[data-mod-nav]').evaluateAll(items=>new Set(items.map(x=>x.dataset.modNav)).size),17);
    await navigate(page,'lessons');
    await page.locator('[data-cview="all"]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson = page.locator('#lessonIframe');
    const original = await lesson.getAttribute('src');
    await page.locator('#btnIframeOpenQural').click();
    const dock=page.locator('#kaaquralHostPane select');
    for (const id of ['038','039']) {
      await dock.selectOption('QR-'+id);
      const frame=page.frameLocator('#kaaquralHostPane iframe[src*="QR-'+id+'"]');
      await frame.locator('#board').waitFor({state:'attached'});
      await page.evaluate(()=>KAAQuralHost.configure({lang:'ru',theme:'dark'}));
      await frame.locator('html[lang="ru"][data-theme="dark"]').waitFor();
      await page.evaluate(()=>KAAQuralHost.configure({lang:'uz',theme:'light'}));
      await frame.locator('html[lang="uz"][data-theme="light"]').waitFor();
    }
    await page.evaluate(()=>KAAQuralHost.close());
    assert(await lesson.isVisible());
    assert.equal(await lesson.getAttribute('src'),original);
    await page.locator('#btnCloseIframeLesson').click();
    await navigate(page,'eboard');
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
    await page.locator('[data-eb-page="add"]').click();
    await page.locator('#eboardFileMenu summary').click();
    for (const [i,buffer] of [cropExport,compareExport].entries()) {
      assert(buffer?.length);
      const menu=page.locator('[data-eb-file="image"]');
      if(!await menu.isVisible())await page.locator('#eboardFileMenu summary').click();
      const [chooser] = await Promise.all([page.waitForEvent('filechooser'),menu.click()]);
      await chooser.setFiles({name:'visual-'+i+'.png',mimeType:'image/png',buffer});
      await page.waitForFunction(count=>EBoard.getState().objectCount===count,i+1);
    }
    await shot(page,'kaadoska-manual-png');
  });

  for (const id of ['038','039']) await check('QR-'+id+' responsive, keyboard fullscreen, locale and offline file', async page => {
    const requests=[];
    page.on('request',req=>{if(req.url().startsWith('http')&&!req.url().startsWith(origin))requests.push(req.url());});
    await page.goto(origin+canonical(id));
    for(const lang of ['uz','ru','kaa']) {
      await page.locator('[data-lang="'+lang+'"]').press('Enter');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
    }
    await page.locator('#full').click();
    await page.waitForFunction(()=>Boolean(document.fullscreenElement));
    await page.locator('#full').click();
    for(const width of [360,768,1024,1440,1920]) {
      await page.setViewportSize({width,height:840});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width);
    }
    await page.context().setOffline(true);
    await page.goto(pathToFileURL(path.join(root,canonical(id))).href+'?lang=uz&theme=dark');
    assert.equal(await page.locator('html').getAttribute('lang'),'uz');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    if(id==='038') await page.locator('#demo').click();
    assert(await page.locator('#board').isVisible());
    assert.deepEqual(requests,[]);
  });
  assert.deepEqual(errors,[]);
  console.log(passed+' Visual & Search Pack browser groups passed.');
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
