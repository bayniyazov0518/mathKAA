import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || 'playwright');
const screenshots = process.env.QA_GEOMETRY_SCREENSHOTS;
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
  if (process.env.QA_GEOMETRY_FILTER && !name.includes(process.env.QA_GEOMETRY_FILTER)) return;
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


const paths = {21:'03/QR-021.html',22:'03/QR-022.html',23:'03/QR-023.html',24:'03/QR-024.html',29:'04/QR-029.html'};
const open = (page,id,query='') => page.goto(origin+'/modules/kaa-qural/'+paths[id]+query);
const shot = (page,name) => screenshots && page.screenshot({path:path.join(screenshots,name+'.png'),fullPage:true});
const upload = (page, data) => page.locator('#file').setInputFiles({name:'pack.json', mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
const range = (locator,value) => locator.evaluate((node,v)=>{node.value=v;node.dispatchEvent(new Event('input',{bubbles:true}));},value);
const pos = (page,x,y) => page.locator('#board').evaluate((board,point)=>{
  const p = new DOMPoint(...point).matrixTransform(board.getScreenCTM());
  return {x:p.x,y:p.y};
},[x,y]);

async function drag(page, selector, dx, dy, touch=false, offsetX=0) {
  const handle = page.locator(selector);
  await handle.scrollIntoViewIfNeeded();
  const {x,y} = await handle.evaluate((element,offset)=>{
    const p = new DOMPoint(element.cx.baseVal.value,element.cy.baseVal.value).matrixTransform(element.getScreenCTM());
    return {x:p.x+offset,y:p.y};
  },offsetX);
  const p = await pos(page,0,0), q = await pos(page,dx,dy);
  const destination = {x:x+q.x-p.x,y:y+q.y-p.y};
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let i=1;i<=5;i++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',
      touchPoints:[{x:x+(destination.x-x)*i/5,y:y+(destination.y-y)*i/5}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await cdp.detach();
  } else {
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(destination.x,destination.y,{steps:5});
    await page.mouse.up();
  }
}

async function download(page,id) {
  const [file] = await Promise.all([page.waitForEvent('download'),page.locator('#'+id).click()]);
  return readFile(await file.path());
}

async function exports(page,id) {
  const prefix = id===21?'act-':'';
  const [svg,png,json] = id===21?['SVG','PNG','JSON']:['svg','png','json'];
  const xml = (await download(page,prefix+svg)).toString();
  assert(await page.evaluate(text=>{
    const document = new DOMParser().parseFromString(text,'image/svg+xml');
    return document.documentElement.localName==='svg'&&!document.querySelector('parsererror,script,foreignObject,image,[tabindex]');
  },xml));
  const bitmap = await download(page,prefix+png);
  assert.equal(bitmap.subarray(1,4).toString(),'PNG');
  assert.deepEqual([bitmap.readUInt32BE(16),bitmap.readUInt32BE(20)],id===21?[1600,1120]:[1520,1160]);
  return JSON.parse((await download(page,prefix+json)).toString());
}

async function openTor(page) {
  await page.locator('.tools-panel details summary').click();
  await page.locator('.analysis summary').click();
}

const legacy = 'Abc | 8\nDef | 8\nGhi | 9';
const afterFile = page => page.waitForFunction(()=>document.querySelector('#file').value==='');
const title = {21:'KAATor',22:'KAAVektor',23:'KAA3D',24:'KAAÓlshe',29:'KAASáykes'};

try {
  browser = await chromium.launch({headless:true,executablePath:process.env.QA_BROWSER_EXECUTABLE});
  await check('QR-021 exact pointer movement, snap, history, transforms and exports', async page=>{
    await open(page,21);
    assert.equal(await page.evaluate('state.points.length'),0);
    await openTor(page);
    await page.locator('#demo-triangle').click();
    assert.equal(await page.evaluate('MathCore.area(state.points)'),24);
    await drag(page,'[data-point="0"]',50,0);
    assert.equal(await page.evaluate('state.points[0].x'),-3);
    await page.locator('#act-undo').click();
    assert.equal(await page.evaluate('state.points[0].x'),-4);
    await page.locator('#act-redo').click();
    assert.equal(await page.evaluate('state.points[0].x'),-3);
    await page.locator('#demo-distance').click();
    await page.locator('#mid').click();
    assert.deepEqual(await page.evaluate('state.points[2]'),{x:-1,y:0.5});
    await page.locator('#demo-triangle').click();
    await page.locator('#translate').click();
    assert.deepEqual(await page.evaluate('state.points[0]'),{x:-2,y:-1});
    await page.locator('#reflect').click();
    await page.locator('#rotate').click();
    assert.deepEqual(await page.evaluate('state.points[0]'),{x:1,y:2});
    await page.locator('#act-clear').click();
    await page.locator('#tool-chain').click();
    await page.locator('#board').scrollIntoViewIfNeeded();
    for(const [x,y] of [[300,280],[400,280],[500,230]]) {
      const p = await pos(page,x,y);
      await page.mouse.click(p.x,p.y);
    }
    assert.equal(await page.evaluate('state.shapes.length'),2);
    await page.locator('#palette button').nth(2).click();
    await page.locator('#recolor').click();
    const state = await exports(page,21);
    assert.notEqual(state.shapes[0].color,state.shapes[1].color);
    await page.locator('#act-save').click();
    await page.reload();
    await page.locator('#act-open').click();
    assert.deepEqual(await page.evaluate('state'),state);
    await upload(page,{version:1,points:[{x:99999,y:0}],shapes:[]});
    await afterFile(page);
    assert.deepEqual(await page.evaluate('state'),state);
    await upload(page,state);
    await afterFile(page);
    await shot(page,'qr-021-desktop');
  });

  await check('QR-021 scroll and touch capture at mobile width',async page=>{
    await open(page,21,'?theme=dark');
    await openTor(page);
    await page.locator('#demo-triangle').click();
    await drag(page,'[data-point="0"]',50,0,true,12);
    assert.deepEqual(await page.evaluate('state.points[0]'),{x:-3,y:-2});
    assert.equal(await page.evaluate('drag'),null);
    await shot(page,'qr-021-touch-dark');
  },{viewport:{width:360,height:760},hasTouch:true,isMobile:true});

  await check('QR-022 overlapping handles, arithmetic controls, animation and round-trip',async page=>{
    await open(page,22);
    assert.equal(await page.locator('#mr').textContent(),'(4, 3)');
    await page.locator('#op').selectOption('sub');
    assert.equal(await page.locator('#mr').textContent(),'(2, -1)');
    await page.locator('#op').selectOption('scale');
    await range(page.locator('#k'),-1.5);
    assert.match(await page.locator('#mr').textContent(),/-4[.,]5/);
    await page.locator('#reset').click();
    const data = await exports(page,22);
    await upload(page,{...data,u:[2,2],v:[2,2]});
    await afterFile(page);
    await drag(page,'[data-handle="u"]',-61,0);
    assert.deepEqual(await page.evaluate('state.u'),[1,2]);
    assert.deepEqual(await page.evaluate('state.v'),[2,2]);
    await drag(page,'[data-handle="v"]',61,0);
    assert.deepEqual(await page.evaluate('state.v'),[3,2]);
    await page.locator('#animate').click();
    await page.waitForFunction(()=>progress>0&&progress<1);
    await page.waitForFunction(()=>progress===1);
    await upload(page,{...data,u:[1e5,0]});
    await afterFile(page);
    assert.deepEqual(await page.evaluate('state.v'),[3,2]);
    await upload(page,data);
    await afterFile(page);
    assert.equal(await page.locator('#mr').textContent(),'(4, 3)');
    await shot(page,'qr-022-vector-construction');
  },{reducedMotion:'no-preference'});

  await check('QR-023 seven models and nets, rotation, auto-spin, transparency and round-trip',async page=>{
    await open(page,23);
    const choices=page.locator('#choices button');
    for(let i=0;i<7;i++) {
      await choices.nth(i).click();
      assert(await page.locator('#board polygon').count()>0);
      await page.locator('#net').click();
      if(i===6) assert.equal(await page.locator('#board polygon,#board path,#board circle').count(),0);
      if(i===5) {
        assert.equal(await page.locator('#board path').count(),1);
        await shot(page,'qr-023-cone-net');
      }
      await page.locator('#solid').click();
    }
    await choices.first().click();
    await page.locator('#board').scrollIntoViewIfNeeded();
    const p = await pos(page,380,290);
    const yaw=await page.evaluate('state.yaw');
    await page.mouse.move(p.x,p.y);
    await page.mouse.down();
    await page.mouse.move(p.x+50,p.y+25,{steps:5});
    await page.mouse.up();
    assert.notEqual(await page.evaluate('state.yaw'),yaw);
    const keyboardYaw=await page.evaluate('state.yaw');
    await page.locator('#board').press('ArrowLeft');
    assert(await page.evaluate('state.yaw')<keyboardYaw);
    await page.locator('#transparent').check();
    assert.equal(await page.locator('#board polygon').first().getAttribute('fill-opacity'),'0.19');
    const spinStart=await page.evaluate('state.yaw');
    await page.locator('#spin').check();
    await page.waitForFunction(old=>state.yaw!==old,spinStart);
    await page.locator('#spin').uncheck();
    const data=await exports(page,23);
    await page.locator('#reset').click();
    await upload(page,data);
    await afterFile(page);
    assert.deepEqual(await page.evaluate('state'),data.state);
    await choices.last().click();
    await shot(page,'qr-023-sphere');
  },{reducedMotion:'no-preference'});

  await check('QR-024 all 12 drag handles, numeric extremes, unit labels and round-trip',async page=>{
    await open(page,24);
    const specs={rect:{a:[25,0],b:[0,-25]},square:{a:[25,0]},triangle:{a:[25,0],h:[0,-25]},
      circle:{r:[40,0]},trapezoid:{a:[25,0],b:[25,0],h:[0,-25]},cuboid:{a:[25,0],b:[25,-25],h:[0,-25]}};
    for(const [shape,keys] of Object.entries(specs)) {
      await page.locator('[data-shape="'+shape+'"]').click();
      for(const [key,[dx,dy]] of Object.entries(keys)) {
        await range(page.locator('#s'+key),4);
        await drag(page,'[data-handle="'+key+'"]',dx,dy);
        assert(await page.evaluate(k=>state[k],key)>4,shape+' '+key);
      }
    }
    await page.locator('#na').fill('12');
    await page.locator('#nh').fill('0.5');
    await page.locator('#nh').press('Tab');
    assert.equal(await page.locator('#na').inputValue(),'12');
    assert.match(await page.locator('#m1').textContent(),/cm²/);
    assert.match(await page.locator('#m3').textContent(),/cm³/);
    const data=await exports(page,24);
    await page.locator('#reset').click();
    await upload(page,data);
    await afterFile(page);
    assert.equal(await page.locator('#na').inputValue(),'12');
    await shot(page,'qr-024-measurement');
  });

  await check('QR-029 editor, raster cards, duplicate answers, one-to-one placement, JSON and storage',async page=>{
    await open(page,29);
    await page.evaluate(text=>localStorage.setItem('kaaqural-v2-29-kaa',JSON.stringify(text)),legacy);
    await page.locator('summary[data-t=edit]').click();
    await page.locator('#legacy').click();
    assert.equal(await page.locator('#targets .slot').count(),3);
    await page.locator('[data-answer="0"]').press('Enter');
    await page.locator('[data-slot="1"]').press('Enter');
    assert(await page.locator('[data-slot="1"]').evaluate(button=>document.activeElement===button));
    await page.locator('[data-answer="1"]').dragTo(page.locator('[data-slot="0"]'));
    await page.locator('[data-answer="2"]').click();
    await page.locator('[data-slot="2"]').click();
    await page.locator('#check').click();
    assert.equal(await page.locator('#score').textContent(),'3/3');
    await page.locator('#restart').click();
    await page.locator('#sound').uncheck();
    await page.locator('#visualOpen').click();
    await page.locator('#addRow').click();
    await page.locator('#rows .remove').last().click();
    await page.locator('#pair-0-0').fill('Question with an image');
    const encoded=await page.evaluate(()=>{
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=24;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#2563eb';
      ctx.fillRect(0,0,24,24);
      return canvas.toDataURL('image/png').split(',')[1];
    });
    const pixel=Buffer.from(encoded,'base64');
    await page.locator('#rows input[type=file]').first().setInputFiles({name:'pixel.png',mimeType:'image/png',buffer:pixel});
    await page.locator('#rows img').waitFor();
    await page.locator('#rows input[type=file]').nth(1).setInputFiles({name:'answer.png',mimeType:'image/png',buffer:pixel});
    await page.locator('#rows img').nth(1).waitFor();
    await page.locator('#saveLocal').click();
    const stored=await page.evaluate(()=>localStorage.getItem('mathkaa-qr029-v311'));
    assert(stored);
    await page.reload();
    await page.locator('#visualOpen').click();
    await page.locator('#openLocal').click();
    await page.locator('#rows img').nth(1).waitFor();
    assert.equal(await page.locator('#pair-0-0').inputValue(),'Question with an image');
    await page.locator('#startVisual').click();
    assert.equal(await page.locator('#targets img').count(),1);
    await page.locator('summary[data-t=edit]').click();
    const data=JSON.parse((await download(page,'save')).toString());
    assert.equal(data.version,2);
    assert(data.pairs[0][3].startsWith('data:image/'));
    await upload(page,{...data,pairs:[['bad','image','data:image/png;base64,AAAA',''],['OK','Valid','','']]});
    await afterFile(page);
    assert.equal(await page.locator('#targets img').count(),1);
    await upload(page,{tool:'QR-029',version:1,pairs:[['v1 question','answer'],['next','second']]});
    await afterFile(page);
    assert.match(await page.locator('#targets').textContent(),/v1 question/);
    await upload(page,data);
    await afterFile(page);
    assert.match(await page.locator('#targets').textContent(),/Question with an image/);
    assert.equal(await page.evaluate(()=>localStorage.getItem('kaaqural-v2-29-kaa')),JSON.stringify(legacy));
    for(const i of [0,1,2]) {
      await page.locator('[data-answer="'+i+'"]').click();
      await page.locator('[data-slot="'+i+'"]').click();
    }
    await page.locator('#check').click();
    assert.equal(await page.locator('#score').textContent(),'3/3');
    await shot(page,'qr-029-image-match');
    await page.locator('#visualOpen').click();
    await shot(page,'qr-029-editor');
  });

  await check('QR-029 storage denial and quota preserve the current draft',async page=>{
    await open(page,29);
    await page.locator('#visualOpen').click();
    await page.locator('#pair-0-0').fill('Preserve the draft');
    const panel=page.locator('#editStatus');
    for(const failure of ['QuotaExceededError','SecurityError']) {
      await page.evaluate(name=>{Storage.prototype.setItem=()=>{throw new DOMException('',name);};},failure);
      await page.locator('#saveLocal').click();
      assert((await panel.textContent()).length>0);
      assert.equal(await page.locator('#pair-0-0').inputValue(),'Preserve the draft');
    }
  });

  await check('QR-029 emulated touch matching',async page=>{
    await open(page,29,'?theme=dark');
    await page.locator('[data-answer="0"]').tap();
    await page.locator('[data-slot="0"]').tap();
    assert.match(await page.locator('#filled').textContent(),/^1\//);
  },{viewport:{width:360,height:760},hasTouch:true,isMobile:true});

  for (const [id,file] of Object.entries(paths)) {
    await check('QR-0'+id+' Chrome viewport matrix, locales, themes, keyboard, fullscreen and offline file',async page=>{
      await open(page,id);
      assert.equal(await page.locator('h1').textContent(),title[id]);
      const theme=page.locator('#theme');
      await theme.focus();
      await theme.press('Enter');
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
      const text=[];
      for (const lang of ['kaa','uz','ru']) {
        await page.locator('[data-lang="'+lang+'"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'),lang);
        text.push(await page.locator('main').textContent());
      }
      assert.equal(new Set(text).size,3);
      const fullscreen=page.locator(id==='21'?'#fullHeader':'#full');
      await fullscreen.click();
      await page.waitForFunction(()=>!!document.fullscreenElement);
      await fullscreen.click();
      await page.waitForFunction(()=>!document.fullscreenElement);
      for(const width of [360,768,1024,1440,1920]) {
        await page.setViewportSize({width,height:850});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width '+width);
      }
      const network=[];
      page.on('request',request=>{if(/^https?:/.test(request.url())) network.push(request.url());});
      await page.context().setOffline(true);
      await page.goto(pathToFileURL(path.join(root,'modules/kaa-qural',file)).href+'?lang=uz&theme=dark');
      assert.equal(await page.locator('h1').textContent(),title[id]);
      assert.equal(await page.locator('html').getAttribute('lang'),'uz');
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
      if(id==='29') await page.locator('[data-answer="0"]').click();
      else assert(await page.locator('#board > *').count()>0);
      await page.setViewportSize({width:360,height:850});
      await shot(page,'qr-0'+id+'-offline-dark');
      assert.deepEqual(network,[]);
    });
  }

  await check('Five canonical launches, platform registry, live locales and KAASabaq return',async page=>{
    await page.goto(origin);
    assert.equal(await page.locator('[data-mod-nav]').evaluateAll(items=>new Set(items.map(item=>item.dataset.modNav)).size),17);
    await page.locator('[data-mod-nav="lessons"]').click();
    await page.locator('[data-cview="all"]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson=page.locator('#lessonIframe');
    const src=await lesson.getAttribute('src');
    await page.locator('#btnIframeOpenQural').click();
    const dock=page.locator('#kaaquralHostPane select');
    assert.equal(await dock.locator('option:not([value=""])').count(),38);
    for(const [id,file] of Object.entries(paths)) {
      const tool='QR-0'+id;
      await dock.selectOption(tool);
      const selector='#kaaquralHostPane iframe[src*="'+tool+'"]';
      assert((await page.locator(selector).getAttribute('src')).includes(file));
      const frame=page.frameLocator(selector);
      await frame.locator('h1').waitFor();
      await page.evaluate(()=>KAAQuralHost.configure({lang:'ru',theme:'dark'}));
      await frame.locator('html[lang="ru"][data-theme="dark"]').waitFor();
      await page.evaluate(()=>KAAQuralHost.configure({lang:'uz',theme:'light'}));
      await frame.locator('html[lang="uz"][data-theme="light"]').waitFor();
    }
    await page.evaluate(()=>KAAQuralHost.close());
    assert(await lesson.isVisible());
    assert.equal(await lesson.getAttribute('src'),src);
    await shot(page,'kaasabaq-return');
  });

  await check('Real KAADoska Bridge v1 imports four geometry tools once and undo restores state',async page=>{
    await page.goto(origin);
    await page.locator('[data-mod-nav="eboard"]').click();
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
    await page.locator('[data-eb-page="add"]').click();
    for(const id of [21,22,23,24]) {
      const tool='QR-0'+id;
      await page.evaluate(tool=>KAAQuralHost.open(tool),tool);
      const frame=page.frameLocator('#kaaquralHostPane iframe[src*="'+tool+'"]');
      if(id===21) await frame.locator('#gallery button').first().click();
      if(id===23) {
        await frame.locator('#choices button').nth(5).click();
        await frame.locator('#net').click();
      }
      const before=await page.evaluate(()=>EBoard.getState());
      await frame.locator(id===21?'#act-board':'#boardExport').evaluate(button=>{button.click();button.click();});
      try { await page.waitForFunction(old=>EBoard.getState().objectCount===old+1,before.objectCount); } catch (error) { console.error(tool, 'Bridge status:', await frame.locator('#status').textContent()); throw error; }
      assert.equal((await page.evaluate(()=>EBoard.getState())).pageId,before.pageId);
      await page.evaluate(()=>KAAQuralHost.close());
      if(id===23) await shot(page,'kaadoska-cone-import');
      await page.locator('#eboardUndoBtn').click();
      assert.equal(await page.evaluate(()=>EBoard.getState().objectCount),before.objectCount);
    }
  });

  assert.deepEqual(errors,[]);
  console.log(passed+' Geometry Pack browser groups passed.');
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
