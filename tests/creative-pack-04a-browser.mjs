import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_CRE_SCREENSHOTS;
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
  if (process.env.QA_CRE_FILTER && !name.includes(process.env.QA_CRE_FILTER)) return;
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
const files = { abacus: catalog + '06/QR-044-abacus.html', trig: catalog + '06/QR-048-trigon.html' };
const shot = (page, name) => screenshots && page.screenshot({path:path.join(screenshots,name+'.png'), fullPage:true});
const seed = {kaa:'"Eski tapsırma | 42"', uz:'"Eski topshiriq | 54"', ru:'"Старая задача | 63"'};
const oldFavorites = ['QR-044','QR-048','QR-038'];
let circlePng;
const png = bytes => [bytes.readUInt32BE(16),bytes.readUInt32BE(20)];
async function download(page, selector) {
  const [received] = await Promise.all([page.waitForEvent('download'),page.locator(selector).click()]);
  return readFile(await received.path());
}
async function launchNav(page, id) {
  const nav = page.locator('[data-mod-nav="'+id+'"]');
  if (!await nav.isVisible()) await page.locator('#btnMobileMenu').click();
  await nav.click();
}
async function enter(page, selector, value) {
  await page.locator(selector).fill(String(value));
  await page.locator(selector).press('Tab');
}
const bead = (page, i, type, j=0) => page.locator('#abak [data-i="'+i+'"][data-k="'+type+'"][data-j="'+j+'"]');
async function construct(page, number) {
  for(const [index,digit] of String(number).padStart(7,'0').split('').entries()) {
    const n=Number(digit);
    if(n>=5) await bead(page,index,'upper').press('Enter');
    if(n%5) await bead(page,index,'lower',n%5-1).press('Space');
  }
}
const catalogSeed = () => {
  if (window !== window.top || localStorage.getItem('cre-004a-fixture')) return;
  localStorage.setItem('cre-004a-fixture','seeded');
  localStorage.setItem('kaaqural-favorites',JSON.stringify(['QR-044','QR-048','QR-038']));
  localStorage.setItem('kaaqural-v2-48-kaa','"Eski tapsırma | 42"');
  localStorage.setItem('kaaqural-v2-48-uz','"Eski topshiriq | 54"');
  localStorage.setItem('kaaqural-v2-48-ru','"Старая задача | 63"');
};

try {
  browser=await chromium.launch({headless:true,executablePath:process.env.QA_BROWSER_EXECUTABLE});
  await check('KAAAbak place value, rods, pointer, keyboard, undo and arithmetic practice',async page=>{
    await page.goto(origin+files.abacus);
    assert.match(await page.locator('main').textContent(),/QR-044 · v3\.1\.0/);
    assert.equal(await page.locator('#number').textContent(),'24 680');
    await page.locator('#reset').click();
    await bead(page,5,'upper').click();
    assert.equal(await page.locator('#number').textContent(),'50');
    await bead(page,6,'lower',3).press('Space');
    assert.equal(await page.locator('#number').textContent(),'54');
    await page.locator('#undo').click();
    assert.equal(await page.locator('#number').textContent(),'50');
    const box=await bead(page,6,'upper').boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2+34,{steps:6});
    await page.mouse.up();
    assert.equal(await page.locator('#number').textContent(),'55');
    for(const rods of [7,9,13]){
      await page.locator('#rods').selectOption(String(rods));
      assert.equal(await page.locator('#abak [data-k="upper"]').count(),rods);
      assert.equal(await page.locator('#number').textContent(),'55');
    }
    await page.locator('#value').fill('9999999999999');
    await page.locator('#value').press('Enter');
    assert.equal(await page.locator('#number').textContent(),'9 999 999 999 999');
    await page.locator('#rods').selectOption('9');
    assert.equal(await page.locator('#rods').inputValue(),'13');
    await page.locator('#reset').click();
    await page.locator('#rods').selectOption('7');
    await page.locator('#mode').selectOption('practice');
    await page.locator('#operation').selectOption('add');
    const addition=(await page.locator('#task').textContent()).match(/(\d+) \+ (\d+)/);
    await page.locator('#check').click();
    assert.equal(await page.locator('#attempts').textContent(),'1');
    await construct(page,Number(addition[1])+Number(addition[2]));
    await page.locator('#check').click();
    assert.equal(await page.locator('#correct').textContent(),'1');
    assert.equal(await page.locator('#attempts').textContent(),'2');
    assert(await page.locator('#check').isDisabled());
    await page.locator('#operation').selectOption('sub');
    const sub=(await page.locator('#task').textContent()).match(/(\d+) − (\d+)/);
    assert(Number(sub[1])>=Number(sub[2]));
    await construct(page,Number(sub[1])-Number(sub[2]));
    await page.locator('#check').click();
    assert.equal(await page.locator('#correct').textContent(),'2');
    await shot(page,'abacus-practice');
  });

  await check('KAATrigon fractional degrees, exact values, graph gaps, animation and downloads',async page=>{
    await page.goto(origin+files.trig);
    assert.match(await page.locator('.hero').textContent(),/QR-048 · v3.1.0 Professional/);
    for(const [angle,key] of [[90,'tg'],[270,'tg'],[0,'ctg'],[180,'ctg'],[360,'ctg']]){
      await page.locator('[data-angle="'+angle+'"]').click();
      assert.equal(await page.locator('[data-function="'+key+'"]').textContent(),'Anıqlanbaǵan');
    }
    await page.locator('[data-angle="30"]').click();
    assert.equal(await page.locator('#radian').textContent(),'π/6');
    assert.match(await page.locator('[data-function="sin"] + small').textContent(),/1\/2/);
    for(const [deg,sign] of [[89.5,1],[90.5,-1],[269.75,1],[270.25,-1]]){
      await enter(page,'#numeric',deg);
      assert.equal(await page.locator('#angleText').textContent(),deg+'°');
      assert.match(await page.locator('#radian').textContent(),/^≈/);
      const tangent=Number(await page.locator('[data-function="tg"]').textContent());
      assert.equal(Math.sign(tangent),sign);
      assert(Math.abs(tangent-Math.tan(deg*Math.PI/180))<.0001);
    }
    const graph=await page.locator('#graph g[clip-path] path').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('d')));
    assert.deepEqual(graph.map(d=>(d.match(/M/g)||[]).length),[1,1,3,2]);
    for(const [d,poles] of [[graph[2],[90,270]],[graph[3],[180]]]){
      for(const segment of d.split('M').filter(Boolean)){
        const x=segment.trim().split(/L/).map(point=>Number(point.trim().split(' ')[0]));
        for(const pole of poles){const pos=38+pole*744/360;assert(!(x[0]<pos&&x.at(-1)>pos));}
      }
    }
    await page.locator('#reset').click();
    await page.locator('#play').click();
    await page.waitForFunction(()=>document.querySelector('#angleText').textContent!=='45°');
    await page.locator('#play').click();
    const stopped=await page.locator('#angleText').textContent();
    await page.waitForTimeout(140);
    assert.equal(await page.locator('#angleText').textContent(),stopped);
    await page.locator('[data-angle="135"]').click();
    const vector=await download(page,'#svgExport');
    assert.match(vector.toString('utf8'),/<svg\b[^>]+viewBox="0 0 520 440"/);
    circlePng=await download(page,'#pngExport');
    assert.equal(circlePng.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.deepEqual(png(circlePng),[1040,880]);
    await shot(page,'trigon-desktop');
  });

  await check('Historical route, lesson URL and puzzle namespaces remain intact',async page=>{
    await page.goto(origin+catalog+'06/QR-044.html?lang=ru');
    assert.match(await page.locator('.brand').textContent(),/KAAMashina/);
    assert.match(await page.locator('#kqToolSub').textContent(),/Математическая машина/);
    assert.match(await page.locator('.output').first().textContent(),/11/);
    assert.equal(await page.evaluate(()=>localStorage.getItem('kaaqural-v2-44-ru')),null);
    for(const [lang,answer] of [['kaa','42'],['uz','54'],['ru','63']]){
      await page.goto(origin+catalog+'06/QR-048.html?lang='+lang);
      assert.match(await page.locator('.brand').textContent(),/KAAOyla/);
      assert.equal(await page.locator('.editor-panel textarea').inputValue(),JSON.parse(seed[lang]));
      await page.locator('.quiz-stage input').fill(answer);
      await page.locator('.quiz-stage button').first().click();
      assert.match(await page.locator('.quiz-stage .feedback').textContent(),/Durıs|To‘g‘ri|Верно/);
    }
    for(const [id,name] of [['044','KAAMashina'],['048','KAAOyla']]){
      await page.goto(origin+catalog+'index.html?tool=QR-'+id);
      const viewer=page.frameLocator('#frame');
      assert.match(await viewer.locator('.brand').textContent(),new RegExp(name));
    }
    await page.goto(origin+catalog+'index.html?tool=QR-048&edition=professional');
    assert.equal(await page.frameLocator('#frame').locator('h1').textContent(),'KAATrigon');
    for(const file of Object.values(files)) await page.goto(origin+file);
    for(const [lang,value] of Object.entries(seed)){
      assert.equal(await page.evaluate(lang=>localStorage.getItem('kaaqural-v2-48-'+lang),lang),value);
    }
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaaqural-favorites'))),oldFavorites);
  },{},catalogSeed);

  for(const platform of [true,false]) await check((platform?'Platform':'Standalone')+' catalog new names, icons, localized search and historical favorites',async page=>{
    await page.goto(origin+(platform?'':catalog+'index.html'));
    if(platform) await launchNav(page,'tools');
    const input=page.locator(platform?'#kqSearchInput':'#search');
    const cards=page.locator(platform?'.kq-tool-card':'#catalog .tile');
    await cards.first().waitFor();
    assert.equal(await cards.count(),40);
    for(const [query,name] of [
      ['qr044','KAAAbak'],['KAAAbak','KAAAbak'],['соробан','KAAAbak'],
      ['048','KAATrigon'],['birlik shenber','KAATrigon'],['единичная окружность','KAATrigon'],['geometrik vositalar','KAAÓlshe']
    ]){
      await input.fill(query);
      assert.match((await cards.allTextContents()).join(' '),new RegExp(name));
    }
    await input.fill('044');
    assert.equal(await cards.count(),1);
    assert.equal(await cards.first().locator('svg rect[x="5"][y="6"]').count(),1);
    const favorite=page.locator(platform?'#kqFavToggleBtn':'#fav');
    const favoriteStar=cards.first().locator(platform?'[data-kq-fav]':'.star');
    assert.equal(await favoriteStar.getAttribute('aria-pressed'),'false');
    await favoriteStar.click();
    await input.fill('048');
    assert.equal(await cards.first().locator('svg circle[cx="24"][cy="24"][r="17"]').count(),1);
    if(platform){
      await cards.first().locator('[data-kq-open]').click();
      assert.equal(await page.frameLocator('#kaaquralToolIframe').locator('h1').textContent(),'KAATrigon');
      await page.evaluate(()=>KAAQuralCatalog.closeModal());
    }else{
      await cards.first().locator('.primary').click();
      assert.equal(await page.frameLocator('#frame').locator('h1').textContent(),'KAATrigon');
      await page.locator('#close').click();
    }
    await input.fill('');
    await favorite.click();
    assert.equal(await cards.count(),2);
    assert.equal(await page.locator('a[href*="06/QR-044.html"]').count(),1);
    assert.equal(await page.locator('a[href*="06/QR-048.html"]').count(),1);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaaqural-favorites'))),[...oldFavorites,'QR-044@KAAAbak']);
    await shot(page,platform?'platform-historical-favorites':'standalone-historical-favorites');
    await page.locator(platform?'#kqReset':'#reset').click();
    assert.equal(await cards.count(),40);
  },{},catalogSeed);

  await check('KAASabaq dock language/theme, inactive Trigon pause and manual PNG import into KAADoska',async page=>{
    await page.goto(origin);
    assert.equal(await page.locator('[data-mod-nav]').evaluateAll(x=>new Set(x.map(n=>n.dataset.modNav)).size),17);
    await launchNav(page,'lessons');
    await page.locator('[data-cview="all"]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson=page.locator('#lessonIframe');
    const src=await lesson.getAttribute('src');
    await page.locator('#btnIframeOpenQural').click();
    const dock=page.locator('#kaaquralHostPane select');
    assert.equal(await dock.locator('option:not([value=""])').count(),40);
    await dock.selectOption('QR-048');
    const trig=page.frameLocator('#kaaquralHostPane iframe[src*="QR-048-trigon"]');
    await page.evaluate(()=>KAAQuralHost.configure({lang:'ru',theme:'dark'}));
    await trig.locator('html[lang="ru"] body.dark').waitFor();
    await trig.locator('#play').click();
    await trig.locator('#play').filter({hasText:'Пауза'}).waitFor();
    await dock.selectOption('QR-044');
    await trig.locator('#play').filter({hasText:'Пуск'}).waitFor({state:'attached'});
    const angle=await trig.locator('#angleText').textContent();
    await page.waitForTimeout(180);
    assert.equal(await trig.locator('#angleText').textContent(),angle);
    const abacus=page.frameLocator('#kaaquralHostPane iframe[src*="QR-044-abacus"]');
    await abacus.locator('html[lang="ru"] body.dark').waitFor();
    await page.evaluate(()=>KAAQuralHost.configure({lang:'uz',theme:'light'}));
    await abacus.locator('html[lang="uz"] body:not(.dark)').waitFor();
    await page.evaluate(()=>KAAQuralHost.close());
    assert(await lesson.isVisible());
    assert.equal(await lesson.getAttribute('src'),src);
    await page.locator('#btnCloseIframeLesson').click();
    await launchNav(page,'eboard');
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
    await page.locator('[data-eb-page="add"]').click();
    await page.locator('#eboardFileMenu summary').click();
    assert(circlePng?.length);
    const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.locator('[data-eb-file="image"]').click()]);
    await chooser.setFiles({name:'KAATrigon.png',mimeType:'image/png',buffer:circlePng});
    await page.waitForFunction(()=>EBoard.getState().objectCount===1);
    await shot(page,'manual-trigon-png');
    await page.locator('#eboardUndoBtn').click();
    assert.equal(await page.evaluate(()=>EBoard.getState().objectCount),0);
  });

  for(const [name,file] of Object.entries(files)) await check(name+' locale, five responsive widths, fullscreen and offline file',async page=>{
    const requests=[];
    page.on('request',req=>{if(req.url().startsWith('http')&&req.url()!==origin+file)requests.push(req.url());});
    await page.goto(origin+file);
    for(const lang of ['uz','ru','kaa']){
      await page.locator('#lang').selectOption(lang);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
    }
    await page.locator('#full').click();
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.locator('#full').click();
    await page.waitForFunction(()=>!document.fullscreenElement);
    for(const width of [360,768,1024,1440,1920]){
      await page.setViewportSize({width,height:850});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width);
    }
    await page.context().setOffline(true);
    await page.goto(pathToFileURL(path.join(root,file)).href+'?lang=uz&theme=dark');
    assert.equal(await page.locator('html').getAttribute('lang'),'uz');
    assert(await page.locator('body.dark').count());
    const isAbacus=name==='abacus';
    assert(await page.locator(isAbacus?'#abak':'#circle').isVisible());
    if(isAbacus){
      await page.locator('#reset').click();
      await bead(page,6,'upper').press('Enter');
      assert.equal(await page.locator('#number').textContent(),'5');
    }else{
      await page.locator('[data-angle="60"]').click();
      assert.equal(await page.locator('#radian').textContent(),'π/3');
    }
    await page.setViewportSize({width:360,height:850});
    await shot(page,name+'-offline-mobile-dark');
    assert.deepEqual(requests,[]);
  });
  assert.deepEqual(errors,[]);
  console.log(passed+' CRE-004A browser groups passed.');
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
