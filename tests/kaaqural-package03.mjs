import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const p = value => 'QR-' + String(value).padStart(3, '0');
const folder = tool => tool <= 16 ? '02' : '03';
const button = tool => tool >= 18 ? '#board' : '#kaaBoardSend';
const math = {
  9: () => calc('2+3*4') === 14 && calc('COS(60)') > .499999,
  10: () => makeSVG('\\frac{1}{\\sqrt{2}}', 24).includes('<path'),
  11: () => {
    const pole = compile('1/(x-0.123)');
    return compile('x^2')(3) === 9 &&
      findRoots(compile('x^2-4')).some(x => Math.abs(x-2) < 1e-6) &&
      findRoots(compile('(x-0.123)^2')).some(x => Math.abs(x-.123) < 1e-6) &&
      findRoots(pole).length === 0 &&
      findIntersections([{fn:pole},{fn:()=>0}]).length === 0 &&
      tracePoints(pole, 600).filter(point => point.start).length > 1;
  },
  12: () => parse('1/2') === .5 && calc(2,3,'add') === 5 && calc(.1+.2,.3,'compare') === '=',
  13: () => fmt(calc(frac(3n,4n),frac(1n,3n),'add')) === '13/12',
  14: () => conv(2.5,'m','cm') === 250,
  15: () => fmt(answer([2n,3n,0n,11n].map(x=>R(x))).x) === '4' && fmt(parse('-.5')) === '-1/2',
  16: () => str(solve([[2,1],[1,3]].map(r=>r.map(x=>R(BigInt(x)))),[],'det').out[0][0]) === '5',
  17: () => Math.abs(dist({x:0,y:0},{x:3*s.scale,y:4*s.scale})-5)<1e-9,
  18: () => (arcPath(0,0,10,0,360).match(/ A/g)||[]).length===2,
  19: () => kind(90)==='right'&&kind(270)==='reflex',
  20: () => {
    const triangle=[{x:0,y:0},{x:3,y:0},{x:0,y:4}];
    return area(triangle)===6 && perimeter(triangle)===12 && simplePolygon(triangle) &&
      !simplePolygon([{x:0,y:0},{x:5,y:4},{x:0,y:3},{x:4,y:0}]) &&
      !simplePolygon([{x:0,y:0},{x:2,y:0},{x:4,y:0}]);
  }
};

const setup = {
  9: () => { $('expr').value='2+3';run(); },
  17: () => { s.segments=[{a:{x:100,y:100},b:{x:240,y:200}}];render(); },
  19: () => { $('draw').click(); }
};
const xml = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="60" viewBox="0 0 100 60"><rect width="100" height="60" fill="#2563eb"/></svg>';
const sample = (requestId, svg = xml, toolId = 'QR-010') => ({
  type: 'KAAQURAL_EXPORT_TO_BOARD', version: 1, mimeType: 'image/svg+xml',
  requestId, toolId, width: 100, height: 60, svg
});

async function send(frame, request, response = true) {
  return frame.evaluate(({request, response}) => new Promise(resolve => {
    const listener = event => {
      if (event.origin !== location.origin || event.source !== parent ||
          event.data?.type !== 'KAAQURAL_EXPORT_ACK' || event.data.requestId !== request.requestId) return;
      window.removeEventListener('message', listener);
      clearTimeout(timer);
      resolve(event.data.ok);
    };
    const timer = setTimeout(() => {
      window.removeEventListener('message', listener);
      resolve(undefined);
    }, response ? 1800 : 180);
    window.addEventListener('message', listener);
    parent.postMessage(request, location.origin);
  }), {request, response});
}

export async function runPackage03({ page, origin, check, screenshot, context }) {
  const path = tool => '/modules/kaa-qural/' + folder(tool) + '/' + p(tool) + '.html';
  const url = tool => origin + path(tool);
  const storage = () => page.evaluate(() => JSON.parse(localStorage.getItem('mathkaa.kaadoska')));
  const board = () => page.evaluate(() => EBoard.getState());
  const dock = tool => page.frameLocator('#kaaquralHostPane iframe[src*="' + p(tool) + '.html"]');
  const getFrame = async tool => {
    await page.evaluate(id => KAAQuralHost.open(id), p(tool));
    await dock(tool).locator(button(tool)).waitFor();
    const handle = await page.locator('#kaaquralHostPane iframe[src*="' + p(tool) + '.html"]').elementHandle();
    return handle.contentFrame();
  };
  const openBoard = async () => {
    await page.goto(origin);
    await page.locator('[data-mod-nav="eboard"]').click();
    await page.locator('#eboardMainCanvas').waitFor();
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
  };

  const offline = await context.browser().newContext({offline:true, viewport:{width:1440,height:960}, hasTouch:true});
  try {
    const local = await offline.newPage();
    const { pathToFileURL } = await import('node:url');
    const { resolve } = await import('node:path');
    for(let tool=9;tool<=20;tool++){
      await check(p(tool) + ' offline math, localization, fullscreen, theme and five responsive widths', async () => {
        await local.goto(pathToFileURL(resolve('.'+path(tool))).href);
        assert(await local.evaluate(math[tool]));
        if(setup[tool]) await local.evaluate(setup[tool]);
        for(const lang of ['uz','ru','kaa']){
          await local.locator('[data-lang="'+lang+'"]').tap();
          assert.equal(await local.locator('html').getAttribute('lang'),lang);
        }
        await local.locator('#theme').tap();
        assert.equal(await local.locator('html').getAttribute('data-theme'),'dark');
        await local.locator('#theme').tap();
        await local.locator('#full').tap();
        await local.waitForFunction(()=>!!document.fullscreenElement);
        await local.locator('#full').tap();
        await local.waitForFunction(()=>!document.fullscreenElement);
        for(const width of [360,768,1024,1440,1920]){
          await local.setViewportSize({width,height:960});
          assert(await local.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), 'overflow at '+width);
        }
        await local.locator(button(tool)).tap();
        assert.match(await local.locator('#kaaBoardStatus').textContent(),/ashıq emes/);
        await local.setViewportSize({width:1440,height:960});
        await screenshot(local,p(tool)+'-1440');
      });
    }
  } finally {
    await offline.close();
  }

  await check('QR-011–020 original local exports, hidden answers and stale matrix results', async () => {
    for(let tool=11;tool<=20;tool++){
      await page.goto(url(tool));
      if(setup[tool])await page.evaluate(setup[tool]);
      if(tool===14){
        await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
        await page.locator('#copy').click();
        assert((await page.evaluate(()=>navigator.clipboard.readText())).trim());
        continue;
      }
      for(const ext of ['svg','png']){
        const exportPage=await context.newPage();
        try {
          await exportPage.goto(url(tool));
          if(setup[tool])await exportPage.evaluate(setup[tool]);
          const [download]=await Promise.all([
            exportPage.waitForEvent('download',{timeout:8000}),exportPage.locator('#'+ext).click()
          ]);
          const bytes=await readFile(await download.path());
          if(ext==='png')assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a',p(tool));
          else assert(await exportPage.evaluate(source=>{
            const doc=new DOMParser().parseFromString(source,'image/svg+xml');
            return doc.documentElement.localName==='svg'&&!doc.querySelector('parsererror');
          },bytes.toString()),p(tool));
        } catch (error) {
          const status=await exportPage.locator('#status').textContent({timeout:500}).catch(()=> '');
          throw new Error(p(tool)+' '+ext.toUpperCase()+' download '+status,{cause:error});
        } finally {
          await exportPage.close();
        }
      }
      if(tool===12){
        await page.locator('#new').click();
        await page.locator(button(tool)).click();
        await page.locator('#kaaBoardStatus').filter({hasText:'Tayar nátiyje joq'}).waitFor();
      }
      if(tool===16){
        await page.locator('#inputs input').first().fill('invalid');
        await page.locator(button(tool)).click();
        await page.locator('#kaaBoardStatus').filter({hasText:'Tayar nátiyje joq'}).waitFor();
        assert(await page.locator('#svg').isDisabled());
        await page.locator('#demo').click();
      }
    }
  });

  await check('Bridge inserts a raster image from each of the twelve real senders and ACKs it', async () => {
    await openBoard();
    await page.locator('[data-eb-page="add"]').click();
    const active=(await board()).pageId;
    const count=(await board()).objectCount;
    const failures=[];
    for(let tool=9;tool<=20;tool++){
      try {
        const frame=await getFrame(tool);
        for(const [lang,theme] of [['ru','dark'],['uz','light'],['kaa','light']]){
          await page.evaluate(settings=>KAAQuralHost.configure(settings),{lang,theme});
          await frame.locator('html[lang="'+lang+'"][data-theme="'+theme+'"]').waitFor();
        }
        if(setup[tool])await frame.evaluate(setup[tool]);
        await frame.locator(button(tool)).click();
        await frame.waitForFunction(()=>/qosıldı|qosilmadi|Qabıl|Tayar/i.test(document.getElementById('kaaBoardStatus').textContent));
        assert.match(await frame.locator('#kaaBoardStatus').textContent(),/Doskaǵa qosıldı/);
      } catch(error) {
        failures.push(p(tool)+': '+error.message.split('\n')[0]+' '+await dock(tool).locator('#kaaBoardStatus').textContent().catch(()=>''));
      }
    }
    assert.deepEqual(failures,[]);
    assert.equal((await board()).pageId,active);
    assert.equal((await board()).objectCount,count+12);
    const saved=await storage();
    const pageData=saved.pages.find(item=>item.id===active);
    assert(pageData.objects.every(obj=>obj.type==='image'&&obj.src.startsWith('data:image/png;base64,')));
    assert.equal(saved.pages.find(item=>item.id!==active).objects.length,0);
    await page.evaluate(()=>KAAQuralHost.close());
  });

  await check('Bridge rejects invalid content, checks source and origin, and deduplicates requests', async () => {
    await openBoard();
    const frame=await getFrame(10);
    const before=(await board()).objectCount;
    const first=sample('bridge-repeat');
    assert.equal(await send(frame,first),true);
    assert.equal(await send(frame,first),true);
    assert.equal((await board()).objectCount,before+1);
    for(const [name, data] of [
      ['empty-script',sample('empty-script',xml.replace('</svg>','<script/></svg>'))],
      ['foreign-content',sample('foreign-content',xml.replace('</svg>','<foreignObject/></svg>'))],
      ['remote-reference',sample('remote-reference',xml.replace('</svg>','<image href="https://example.invalid/a.png"/></svg>'))],
      ['doctype',sample('doctype','<!DOCTYPE svg>'+xml)],
      ['invalid-size',{...sample('invalid-size'),width:101}],
      ['oversize',sample('oversize',' '.repeat(2_000_001))],
      ['malformed',sample('malformed','<svg>')],
      ['version',{...sample('version'),version:2}],
      ['missing-marker',sample('missing-marker',xml.replace('<rect','<rect marker-end="url(#missing)"'))],
      ['nonfinite',sample('nonfinite',xml.replace('<rect','<rect x="Infinity"'))]
    ]) assert.equal(await send(frame,data),false,name);
    assert.equal(await send(frame,sample('wrong-tool',xml,'QR-011'),false),undefined);
    assert.equal(await send(frame,sample('x'.repeat(101)),false),undefined);
    const fakeFrame=await page.evaluateHandle(src=>{
      const clone=document.createElement('iframe');clone.src=src;document.body.append(clone);return clone;
    },url(10));
    const other=await fakeFrame.asElement().contentFrame();
    await other.waitForURL(url(10));
    assert.equal(await send(other,sample('unregistered'),false),undefined);
    await page.evaluate(request=>{
      const source=document.querySelector('#kaaquralHostPane iframe[src*="QR-010"]').contentWindow;
      dispatchEvent(new MessageEvent('message',{source,origin:'https://example.invalid',data:request}));
    },sample('wrong-origin'));
    await page.evaluate(()=>KAAQuralHost.close());
    assert.equal(await send(frame,sample('hidden')),false);
    assert.equal((await board()).objectCount,before+1);
  });

  await check('Bridge rejects an unavailable board and a page change during decode', async () => {
    await page.goto(origin);
    const unavailable=await getFrame(10);
    assert.equal(await send(unavailable,sample('unavailable')),false);
    await openBoard();
    await page.locator('[data-eb-page="add"]').click();
    const frame=await getFrame(10);
    const before=(await board()).pageId;
    await page.evaluate(()=>{
      const decode=HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode=function () {
        if (!this.src.startsWith('blob:')) return decode.call(this);
        return new Promise(resolve=>{window.resumeBridgeDecode=()=>resolve(decode.call(this));});
      };
    });
    const pending=send(frame,sample('changed-page'));
    await page.waitForFunction(()=>typeof window.resumeBridgeDecode==='function');
    await page.locator('[data-eb-page="add"]').click();
    await page.evaluate(()=>window.resumeBridgeDecode());
    assert.equal(await pending,false);
    assert.equal((await storage()).pages.find(item=>item.id===before).objects.length,0);
    assert.equal((await board()).objectCount,0);
  });

  await check('Sender ignores a mismatched ACK and restores controls after timeout', async () => {
    const route=route=>route.fulfill({contentType:'text/javascript',body:''});
    await page.route('**/qural-bridge.js',route);
    try {
      await openBoard();
      const frame=await getFrame(10);
      await frame.locator('#kaaBoardSend').click();
      assert(await frame.locator('#kaaBoardSend').isDisabled());
      await page.evaluate(()=>{
        document.querySelector('#kaaquralHostPane iframe[src*="QR-010"]').contentWindow.postMessage({
          type:'KAAQURAL_EXPORT_ACK', requestId:'unmatched',ok:true
        },location.origin);
      });
      await frame.locator('#kaaBoardStatus').filter({hasText:'Qabıl etilmedi'}).waitFor();
      assert(!(await frame.locator('#kaaBoardSend').isDisabled()));
      assert.equal((await board()).objectCount,0);
    } finally {
      await page.unroute('**/qural-bridge.js',route);
    }
  });

  await check('Opaque board-library preview stays local and leaves the board unchanged', async () => {
    await openBoard();
    const before=(await board()).objectCount;
    await page.locator('#eboardLibraryOpen').click();
    await page.locator('#eboardLibrarySearch').fill('QR-010');
    await page.locator('[data-eb-resource="tool:QR-010"]').click();
    const preview=page.frameLocator('#eboardLibraryFrame');
    await preview.locator('#kaaBoardSend').click();
    await preview.locator('#kaaBoardStatus').filter({hasText:'ashıq emes'}).waitFor();
    assert.equal((await board()).objectCount,before);
  });

  await check('Bridge relays the docked catalog and accepts the native site catalog modal', async () => {
    await openBoard();
    const before=(await board()).objectCount;
    await page.evaluate(()=>KAAQuralHost.open());
    const host=await page.locator('#kaaquralHostPane iframe[src*="index.html"]').elementHandle();
    const catalog=await host.contentFrame();
    await catalog.waitForURL(/kaa-qural\/index\.html/);
    await catalog.evaluate(()=>{location.search='tool=QR-010'});
    const preview=catalog.frameLocator('#frame');
    await preview.locator('#kaaBoardSend').click();
    await preview.locator('#kaaBoardStatus').filter({hasText:'Doskaǵa qosıldı'}).waitFor();
    await page.evaluate(()=>KAAQuralHost.close());
    await page.locator('[data-mod-nav="tools"]').click();
    await page.locator('[data-kq-open="QR-010"]').click();
    const modal=page.frameLocator('#kaaquralToolIframe');
    await modal.locator('#kaaBoardSend').click();
    await modal.locator('#kaaBoardStatus').filter({hasText:'Doskaǵa qosıldı'}).waitFor();
    assert.equal((await board()).objectCount,before+2);
    await page.locator('#kaaquralModalCloseBtn').click();
    await page.locator('[data-mod-nav="eboard"]').click();
    await page.locator('#btnToggleTheme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    const darkTool=await getFrame(10);
    await darkTool.locator('html[data-theme="dark"]').waitFor();
    await darkTool.locator('#kaaBoardSend').click();
    await darkTool.locator('#kaaBoardStatus').filter({hasText:'Doskaǵa qosıldı'}).waitFor();
    assert.equal((await board()).objectCount,before+3);
    await page.evaluate(()=>KAAQuralHost.close());
    await screenshot(page,'bridge-formula-dark-board');
  });

  await check('Bridge image moves, rotates, scales, undoes, redoes and reopens', async () => {
    await openBoard();
    await page.locator('[data-eb-page="add"]').click();
    const frame=await getFrame(10);
    assert.equal(await send(frame,sample('editable-image')),true);
    const before=(await board()).pageId;
    await screenshot(page,'bridge-image-insertion');
    await page.evaluate(()=>KAAQuralHost.close());
    const canvas=page.locator('#eboardMainCanvas');
    const box=await canvas.boundingBox();
    const center=[box.x+box.width/2,box.y+box.height/2];
    await page.mouse.move(...center);
    await page.mouse.down();
    await page.mouse.move(center[0]+30,center[1]+20,{steps:5});
    await page.mouse.up();
    await page.locator('#eboardObjectAngle').fill('45');
    await page.locator('#eboardObjectAngle').press('Tab');
    await page.locator('#eboardObjectScale').fill('150');
    await page.locator('#eboardObjectScale').press('Tab');
    const object=async ()=>(await storage()).pages.find(item=>item.id===before).objects[0];
    assert.equal((await object()).pose.angle,Math.PI/4);
    assert.equal((await object()).pose.scale,1.5);
    assert(Math.abs((await object()).pose.x-30)<3 && Math.abs((await object()).pose.y-20)<3);
    await page.locator('#eboardUndoBtn').click();
    assert.equal((await object()).pose.scale,1);
    await page.locator('#eboardRedoBtn').click();
    assert.equal((await object()).pose.scale,1.5);
    for(let i=0;i<4;i++)await page.locator('#eboardUndoBtn').click();
    assert.equal((await board()).objectCount,0);
    for(let i=0;i<4;i++)await page.locator('#eboardRedoBtn').click();
    const expected=await object();
    await openBoard();
    assert.equal((await board()).pageId,before);
    assert.deepEqual(await object(),expected);
    await page.locator('#eboardFileMenu summary').click();
    const exportFile=async kind=>{
      const [file]=await Promise.all([
        page.waitForEvent('download'),page.locator('[data-eb-file="'+kind+'"]').click()
      ]);
      return readFile(await file.path());
    };
    assert.match((await exportFile('svg')).toString(),/<image href="data:image\/png/);
    const project=await exportFile('project');
    await page.locator('#eboardFileMenu summary').click();
    await page.locator('[data-eb-page="add"]').click();
    assert.notEqual((await board()).pageId,before);
    await page.locator('#eboardFileMenu summary').click();
    const [chooser]=await Promise.all([
      page.waitForEvent('filechooser'),page.locator('[data-eb-file="open"]').click()
    ]);
    await chooser.setFiles({name:'bridge.kaadoska.json',mimeType:'application/json',buffer:project});
    await page.waitForFunction(id=>EBoard.getState().pageId===id,before);
    assert.deepEqual(await object(),expected);
  });
}
