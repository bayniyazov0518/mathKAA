import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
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
    const relative = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(1) || 'index.html';
    if (relative.split('/').some(part => part.startsWith('.') || part.includes('\\'))) return response.writeHead(400).end();
    const file = path.join(root, relative);
    const bytes = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    response.end(bytes);
  } catch {
    if (!response.headersSent) response.writeHead(404);
    response.end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
if (screenshots) await mkdir(screenshots, { recursive: true });

const pageErrors = [];
let browser;
let failures = 0;
let passes = 0;

async function check(name, test, init) {
  if (process.env.QA_CRE_FILTER && !name.includes(process.env.QA_CRE_FILTER)) return;
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  context.on('page', page => {
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
  });
  await context.route(/^https?:/, route => {
    const url = new URL(route.request().url());
    return url.origin === origin ? route.continue() : route.fulfill({ status: 200, body: '' });
  });
  if (init) await context.addInitScript(init);
  try {
    await test(await context.newPage());
    passes++;
    console.log('PASS ' + name);
  } catch (error) {
    failures++;
    console.error('FAIL ' + name, error);
  } finally {
    await context.close();
  }
}

const catalog = '/modules/kaa-qural/';
const expectedNumbers = [...Array.from({length:25}, (_, i) => i+1), 29,30,31,32,33,38,39,41,42,43,44,45,46,47,48];
const expectedIds = expectedNumbers.map(number => 'QR-' + String(number).padStart(3, '0'));
const routeName = { balance: 'QR-046-balance.html', ornament: 'QR-047-ornament.html' };
const url = name => origin + catalog + '06/' + routeName[name];
const shot = (page, name) => screenshots && page.screenshot({ path:path.join(screenshots,name+'.png') });
const local = lang => ({kaa:'Til',uz:'Til',ru:'Язык'})[lang];
const audit = [];
const auditFile = process.env.QA_QURAL_AUDIT_REPORT;
const viewports = [360,768,1024,1440,1920];
let tools;

async function navigate(page, id) {
  await page.locator('[data-mod-nav="' + id + '"]').click();
}
async function file(page, button) {
  const [download] = await Promise.all([page.waitForEvent('download'),page.locator(button).click()]);
  return readFile(await download.path());
}
async function loaded(page, frame, tool) {
  const ref = page.locator(frame);
  await ref.waitFor();
  const name = '/modules/kaa-qural/' + tool.file;
  await page.waitForFunction(({frame,name,mode}) => {
    const doc = document.querySelector(frame)?.contentDocument;
    return doc?.location?.pathname === name && (!mode || new URLSearchParams(doc.location.search).get('mode') === mode)
      && doc.readyState === 'complete' && !!doc.body?.innerText.trim();
  }, {frame,name,mode:tool.initialMode});
}

try {
  browser=await chromium.launch({executablePath:process.env.QA_BROWSER_EXECUTABLE});
  const setup=await browser.newPage();
  await setup.goto(origin+catalog+'index.html');
  tools=await setup.evaluate(() => KAA_TOOLS.map(tool => ({...tool, display: KAAQuralSearch.displayNumber(tool.id)})));
  await setup.close();
  assert.deepEqual(tools.map(tool => tool.id), expectedIds);
  assert(tools.every((tool,i) => tool.display === String(i+1).padStart(2,'0') && tool.status === 'active'));
  assert.equal(new Set(tools.map(tool => tool.category)).size, 6);

  await check('Balance rational operations, limits, trial, undo and keyboard', async page => {
    await page.goto(url('balance'));
    assert.equal(await page.locator('#eq').textContent(),'2x + 3 = 11');
    await page.locator('#amount').fill('1/2');
    await page.locator('[data-op=add]').press('Enter');
    assert.equal(await page.locator('#eq').textContent(),'2x + 7/2 = 23/2');
    for (const [amount,operation] of [['1/0','add'],['0','mul'],['0','div'],['1000001','add']]) {
      await page.locator('#amount').fill(amount);
      await page.locator('[data-op='+operation+']').click();
      assert(await page.locator('#message').textContent());
      assert.equal(await page.locator('#eq').textContent(),'2x + 7/2 = 23/2');
    }
    await page.locator('#undo').click();
    assert.equal(await page.locator('#eq').textContent(),'2x + 3 = 11');
    await page.locator('#amount').fill('-1/2');
    await page.locator('[data-op=mul]').click();
    assert.equal(await page.locator('#eq').textContent(),'−x − 3/2 = −11/2');
    await page.locator('#trySolution').click();
    assert.equal(await page.locator('#trialValue').textContent(),'x = 4');
    assert.equal(await page.locator('#beam').evaluate(node=>node.style.transform),'rotate(0deg)');
    assert.match(await page.locator('#caption').textContent(),/−|-5.5/);
    for (const [coeff, expected] of [[[0,1,0,1],'Sheksiz kóp sheshim'],[[0,1,0,2],'Sheshimi joq'],[[1,99,0,-99],'x = -198']]) {
      for (const [i,id] of [...'abcd'].entries()) await page.locator('#'+id).fill(String(coeff[i]));
      await page.locator('#load').click();
      await page.locator('#reveal').click();
      assert.equal(await page.locator('#solution').textContent(), expected);
    }
    await shot(page,'balance-rational-and-bounds');
  });

  await check('Ornament four motifs, rotational and reflection geometry, SVG and PNG', async page => {
    await page.goto(url('ornament'));
    for (const motif of ['flower','diamond','star','ellipse']) {
      await page.locator('#preset').selectOption(motif);
      for (const symmetry of ['mirror','rotate']) {
        await page.locator('#sym').selectOption(symmetry);
        assert(await page.evaluate(({symmetry,motif})=>{
          const groups = [...document.querySelectorAll('[data-sector]')];
          const n=groups.length;
          const sample = new DOMPoint(5,-65);
          const gt = groups[0].parentNode.getCTM().inverse();
          const their = group => sample.matrixTransform(group.getCTM()).matrixTransform(gt);
          const first=their(groups[0].firstElementChild);
          const step=2*Math.PI/n, next=their(groups[1].firstElementChild);
          if(Math.hypot(next.x-first.x*Math.cos(step)+first.y*Math.sin(step), next.y-first.x*Math.sin(step)-first.y*Math.cos(step))>1e-5) return false;
          if(symmetry==='mirror'){
            const mirrored=their(groups[0].children[1]);
            if(Math.hypot(first.x+mirrored.x,first.y-mirrored.y)>1e-5) return false;
          }
          const guides=[...document.querySelectorAll('[data-guides] line')];
          return guides.length===n && guides.every((line,i)=>line.getAttribute('transform')==='rotate('+((symmetry==='mirror')?i*180/n:i*360/n)+')') &&
            document.getElementById('angleStat').textContent===Number((360/n).toFixed(3))+'°' &&
            !!groups[0].querySelector(motif==='ellipse'?'ellipse':'path');
        },{symmetry,motif}));
      }
    }
    await page.locator('#sym').selectOption('mirror');
    const svg=await file(page,'#svg'), png=await file(page,'#png');
    assert.equal(png.readUInt32BE(16),1200);
    assert.equal(png.readUInt32BE(20),1200);
    const fidelity=await page.evaluate(async ({svg,png})=>{
      const render=async(type, bytes) => {
        const blob=new Blob([Uint8Array.from(atob(bytes), ch=>ch.charCodeAt(0))],{type});
        const objectURL=URL.createObjectURL(blob);
        try{
          const img=new Image();
          img.src=objectURL;
          await img.decode();
          const canvas=document.createElement('canvas');
          canvas.width=1200;
          canvas.height=1200;
          const context=canvas.getContext('2d');
          context.drawImage(img,0,0);
          return context.getImageData(0,0,1200,1200).data;
        }finally{URL.revokeObjectURL(objectURL)}
      };
      const [a,b]=await Promise.all([render('image/svg+xml',svg),render('image/png',png)]);
      let differences=0, teal=0;
      for(let i=0;i<a.length;i+=4){
        if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]) differences++;
        if(a[i+1]>150 && a[i]<50) teal++;
      }
      return {differences,teal};
    },{svg:svg.toString('base64'),png:png.toString('base64')});
    assert(fidelity.differences<=120 && fidelity.teal>300,JSON.stringify(fidelity));
    await shot(page,'ornament-ellipse-export');
    await page.goto(origin);
    await navigate(page,'eboard');
    await page.locator('#eboardMainCanvas[data-tool]').waitFor();
    await page.locator('[data-eb-page=add]').click();
    await page.locator('#eboardFileMenu summary').click();
    const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.locator('[data-eb-file=image]').click()]);
    await chooser.setFiles({name:'KAAOrnament.png',mimeType:'image/png',buffer:png});
    await page.waitForFunction(()=>EBoard.getState().objectCount===1);
    await shot(page,'ornament-manual-board-import');
    await page.locator('#eboardUndoBtn').click();
    await page.waitForFunction(()=>EBoard.getState().objectCount===0);
  });

  for(const [name,selector] of [['balance','#eq'],['ornament','#art']]) await check(name+' real file, keyboard and fullscreen',async page=>{
    await page.context().setOffline(true);
    await page.goto(pathToFileURL(path.join(root,catalog,'06',routeName[name])).href+'?lang=uz&theme=dark');
    await page.locator(selector).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),'uz');
    assert(await page.locator('body.dark').count());
    for(const lang of ['ru','kaa']){
      await page.locator('#lang').selectOption(lang);
      assert.equal(await page.locator('#lang').getAttribute('aria-label'),local(lang));
    }
    await page.locator('#full').press('Enter');
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.locator('#full').press('Enter');
    await page.waitForFunction(()=>!document.fullscreenElement);
    await page.setViewportSize({width:360,height:900});
    await shot(page,name+'-offline-dark-mobile');
  });

  for(const platform of [true,false]) await check((platform?'Platform':'Standalone')+' catalog numbering, legacy links and all 40 launches',async page=>{
    await page.goto(origin + (platform?'':catalog+'index.html'));
    await page.evaluate(()=>localStorage.setItem('kaaqural-favorites',JSON.stringify(['QR-046','QR-047','QR-029'])));
    await page.reload();
    if(platform) await navigate(page,'tools');
    const cards=page.locator(platform?'.kq-tool-card':'#catalog .tile');
    const input=page.locator(platform?'#kqSearchInput':'#search');
    const modal=platform?'#kaaquralToolIframe':'#frame';
    const open=platform?'[data-kq-open]':'.primary';
    await cards.first().waitFor();
    const collect=()=>cards.evaluateAll(xs=>xs.map(card=>[card.dataset.toolId,card.querySelector('.kq-display-number').textContent,card.querySelector('.kq-id-badge').textContent]));
    assert.deepEqual(await collect(),tools.map(tool=>[tool.id,tool.display,tool.id]));
    await shot(page,platform?'platform-catalog-01-40':'standalone-catalog-01-40');
    for(const tool of tools){
      await input.fill('#'+tool.display);
      const card=cards.filter({has:page.getByText(tool.id,{exact:true})});
      assert.equal(await card.count(),1,tool.id);
      await card.locator(open).click();
      await loaded(page,modal,tool);
      if(platform) await page.evaluate(()=>KAAQuralCatalog.closeModal());
      else await page.locator('#close').click();
    }
    for(const [query,id] of [['qr029','QR-029'],['#26','QR-029'],['KAATarazı','QR-046'],['орнамент','QR-047']]){
      await input.fill(query);
      assert.equal(await cards.first().getAttribute('data-tool-id'),id);
    }
    await input.fill('#41');
    assert.equal(await cards.count(),0);
    await page.locator(platform?'#kqReset':'#reset').click();
    assert.equal(await cards.count(),40);
    await page.locator(platform?'#kqFavToggleBtn':'#fav').click();
    assert.deepEqual(await collect(),[['QR-029','26','QR-029']]);
    for(const id of ['046','047']) assert.equal(await page.locator('a[href*="06/QR-'+id+'.html"]').count(),1);
    if(platform) {
      await page.locator('#btnToggleTheme').click();
      await page.locator('[data-lang=ru]').click();
    } else {
      await page.locator('#theme').click();
      await page.locator('#lang').selectOption('ru');
    }
    assert.deepEqual(await collect(),[['QR-029','26','QR-029']]);
    await page.locator(platform?'#kqReset':'#reset').click();
    // Category filtering must retain canonical positions rather than number the result set.
    const creative=page.locator('.kq-cat-pills button, #categoryChips button').last();
    await creative.click();
    assert.deepEqual((await collect()).map(x=>x[1]),tools.filter(x=>x.category===5).map(x=>x.display));
    const setStatus = async value => {
      if(platform) await page.locator('[data-kq-status="'+value+'"]').click();
      else await page.locator('#status').selectOption(value);
    };
    await setStatus('coming-soon');
    assert.equal(await cards.count(),0);
    await setStatus('active');
    assert.deepEqual((await collect()).map(x=>x[1]),tools.filter(x=>x.category===5).map(x=>x.display));
  });

  await check('Global search, direct and bare historical links, edition-specific favorites',async page=>{
    await page.goto(origin);
    const input=page.locator('#globalSearchInput');
    for(const [query,id] of [['#38','046'],['qr047','047'],['KAATaraZI','046']]){
      await input.fill(query);
      await page.locator('#globalSearchDropdown').getByText(new RegExp('QR-'+id)).waitFor();
    }
    for(const [id,name] of [['046','KAATarazı'],['047','KAAOrnament']]){
      await page.goto(origin+catalog+'06/QR-'+id+'.html');
      assert.match(await page.locator('.brand').textContent(),new RegExp(name));
      await page.goto(origin+catalog+'index.html?tool=QR-'+id);
      assert.match(await page.frameLocator('#frame').locator('.brand').textContent(),new RegExp(name));
      await page.goto(origin+catalog+'index.html?tool=QR-'+id+'&edition=professional');
      await page.frameLocator('#frame').locator(id==='046'?'#eq':'#art').waitFor();
    }
    await page.goto(origin+catalog+'index.html');
    await page.evaluate(()=>localStorage.setItem('kaaqural-favorites','["QR-046","QR-047"]'));
    await page.reload();
    for(const id of ['046','047']){
      const star=page.locator('#favorite-QR-'+id);
      assert.equal(await star.getAttribute('aria-pressed'),'false');
      await star.click();
    }
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaaqural-favorites'))),['QR-046','QR-047','QR-046@KAATárezı','QR-047@KAAOrnament']);
  });

  await check('KAASabaq all 40 routes, language/theme and inactivity; KAADoska two sandbox previews',async page=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(origin);
    assert.equal(await page.locator('[data-mod-nav]').evaluateAll(nodes=>new Set(nodes.map(n=>n.dataset.modNav)).size),17);
    await navigate(page,'lessons');
    await page.locator('[data-cview=all]').click();
    await page.locator('button[data-open-iframe]').first().click();
    const lesson=page.locator('#lessonIframe'), src=await lesson.getAttribute('src');
    await page.locator('#btnIframeOpenQural').click();
    const pane=page.locator('#kaaquralHostPane'), select=pane.locator('select');
    assert.equal(await select.locator('option:not([value=""])').count(),40);
    for(const tool of tools){
      await select.selectOption(tool.id);
      const visible='#kaaquralHostPane iframe:not([style*="display: none"])';
      await loaded(page,visible,tool);
    }
    await select.selectOption('QR-047');
    const ornament=page.frameLocator('#kaaquralHostPane iframe[src*="QR-047-ornament"]');
    await page.evaluate(()=>KAAQuralHost.configure({lang:'ru',theme:'dark'}));
    await ornament.locator('html[lang=ru] body.dark').waitFor();
    const play=ornament.locator('#play');
    await play.click();
    assert.equal(await play.getAttribute('aria-pressed'),'true');
    await shot(page,'kaasabaq-ornament-dock');
    await pane.locator('button[aria-expanded=true]').click();
    await page.waitForFunction(()=>document.querySelector('iframe[src*="QR-047-ornament"]').contentDocument.querySelector('#play').disabled);
    assert.equal(await play.getAttribute('aria-pressed'),'false');
    const frozen=await ornament.locator('#pv').inputValue();
    await page.waitForTimeout(150);
    assert.equal(await ornament.locator('#pv').inputValue(),frozen);
    await pane.locator('button[aria-expanded=false]').click();
    await play.click();
    await select.selectOption('QR-046');
    await page.waitForFunction(()=>document.querySelector('iframe[src*="QR-047-ornament"]').contentDocument.querySelector('#play').getAttribute('aria-pressed')==='false');
    const balance=page.frameLocator('#kaaquralHostPane iframe[src*="QR-046-balance"]');
    await balance.locator('html[lang=ru] body.dark #eq').waitFor();
    await page.evaluate(()=>KAAQuralHost.close());
    assert.equal(await lesson.getAttribute('src'),src);
    assert(await lesson.isVisible());
    await page.locator('#btnCloseIframeLesson').click();
    await navigate(page,'eboard');
    await page.locator('#eboardLibraryOpen').click();
    assert.equal(await page.locator('#eboardLibraryFrame').getAttribute('sandbox'),'allow-scripts');
    for(const [id,selector] of [['046','#eq'],['047','#art']]){
      await page.locator('#eboardLibrarySearch').fill('QR-'+id);
      await page.locator('#eboardLibraryResults button').click();
      await page.frameLocator('#eboardLibraryFrame').locator(selector).waitFor();
    }
  });

  for(const tool of (process.env.QA_CRE_SKIP_AUDIT ? [] : tools)){
    await check('Inventory '+tool.id,async page=>{
      const info={id:tool.id,display:tool.display,category:tool.category,route:tool.file,name:tool.name,
        locale:[],theme:[],widths:[],requests:[],loaded:false,offline:false,keyboard:false,unnamed:[],errors:[],httpErrors:[],consoleErrors:[]};
      audit.push(info);
      page.on('pageerror',error=>info.errors.push(error.message));
      page.on('response',response=>{
        if(response.status()>=400) info.httpErrors.push(new URL(response.url()).pathname+' '+response.status());
      });
      page.on('console',message=>{if(message.type()==='error') info.consoleErrors.push(message.text());});
      page.on('request',request=>{
        if(/^https?:/.test(request.url())&&!request.url().startsWith(origin+'/')) info.requests.push(new URL(request.url()).hostname);
      });
      const target=origin+catalog+tool.file;
      const params=new URLSearchParams({lang:'kaa',theme:'light',...(tool.initialMode?{mode:tool.initialMode}:{})});
      await page.goto(target+'?'+params);
      info.loaded=await page.locator('body').evaluate(body=>!!body.innerText.trim());
      info.version=await page.locator('body').evaluate(body=>body.innerText.match(/\bv?(\d+\.\d+\.\d+)\b/i)?.[1]??null);
      await page.keyboard.press('Tab');
      info.keyboard=await page.evaluate(()=>document.activeElement!==document.body);
      info.unnamed=await page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length &&
        !(b.getAttribute('aria-label')||b.getAttribute('aria-labelledby')||b.getAttribute('title')||b.innerText.trim()||b.querySelector('title')))
        .map(b=>b.id||b.className||'(anonymous)'));
      for(const width of viewports){
        await page.setViewportSize({width,height:900});
        if(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)) info.widths.push(width);
      }
      for(const [lang,theme] of [['kaa','light'],['uz','dark'],['ru','light']]){
        params.set('lang',lang);
        params.set('theme',theme);
        await page.goto(target+'?'+params);
        if(await page.locator('html').getAttribute('lang')===lang) info.locale.push(lang);
        if(await page.evaluate(theme=>{
          const html=document.documentElement,body=document.body;
          const marker=html.dataset.theme||body.dataset.theme||(html.classList.contains('dark')||body.classList.contains('dark')?'dark':'light');
          return marker===theme;
        },theme)) info.theme.push(theme);
      }
      await page.context().setOffline(true);
      const offline=pathToFileURL(path.join(root,catalog,tool.file)).href;
      try{
        await page.goto(offline+'?'+params);
        info.offline=await page.locator('body').evaluate(body=>!!body.innerText.trim()&&
          [...body.querySelectorAll('button,input,select,textarea,canvas,svg')].some(node=>node.getClientRects().length));
      }catch(e){info.offlineError=e.message.split('\n')[0]}
    });
  }
  if(auditFile) await writeFile(auditFile,JSON.stringify(audit,null,2)+'\n','utf8');
  assert.deepEqual(pageErrors.filter(error=>!error.includes('Failed to load resource')),[]);
  console.log(passes+' CRE-004EF audit groups passed.'); if (failures) process.exitCode=1;
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
