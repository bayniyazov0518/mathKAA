import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exportAssessment } from "../modules/shared/assessment/storage.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || "playwright");
const captures = process.env.QA_BAHA_SCREENSHOTS;
const root = fileURLToPath(new URL("../", import.meta.url));
const mime = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".mjs":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8", ".svg":"image/svg+xml", ".woff2":"font/woff2", ".json":"application/json",
  ".png":"image/png", ".webp":"image/webp", ".jpg":"image/jpeg", ".ttf":"font/ttf", ".wasm":"application/wasm"
};
const server = createServer(async (request,response) => {
  try {
    const pathname = new URL(request.url,"http://localhost").pathname;
    const file = path.resolve(root,"." + decodeURIComponent(pathname === "/" ? "/index.html" : pathname));
    const relative = path.relative(root,file);
    const type = mime[path.extname(file)];
    if (!type || path.isAbsolute(relative) || relative.split(path.sep).some(part => part.startsWith("."))) {
      response.writeHead(404).end();
      return;
    }
    const bytes = await readFile(file);
    response.writeHead(200,{"Content-Type":type}).end(bytes);
  } catch (error) {
    response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
});
await new Promise((resolve,reject) => {
  server.once("error",reject);
  server.listen(0,"127.0.0.1",resolve);
});
const origin = "http://127.0.0.1:" + server.address().port;
const legacyFixture = JSON.stringify([{score:"1/6",pct:17,date:"08:00"}]);
const errors = [];
let browser;
const workspace = page => page.locator(".view-section.active .baha-workspace");
const action = (page,name) => workspace(page).locator('[data-action="' + name + '"]');
const nav = (page,id) => workspace(page).locator('.baha-nav [data-id="' + id + '"]');
const field = (page,name) => workspace(page).locator('[name="' + name + '"]');
const form = (page,name) => workspace(page).locator('form[data-form="' + name + '"]');
const submit = (page,name,value = "save") => form(page,name).locator('button[type="submit"][value="' + value + '"]');
const row = (page,title) => workspace(page).locator(".baha-row").filter({ has: page.getByRole("heading",{ name:title,exact:true }) });
const has = (locator,text) => locator.filter({ hasText:text }).first().waitFor();

async function prepare(context,{ load = true, collect = true } = {}) {
  await context.route("**/*",route => {
    const url = new URL(route.request().url());
    if (url.origin === origin || !["http:","https:"].includes(url.protocol)) return route.continue();
    const types = { stylesheet:"text/css",script:"application/javascript" };
    return route.fulfill({ status:200,contentType:types[route.request().resourceType()] || "text/plain",body:"" });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  page.on("dialog", dialog => dialog.accept());
  if (collect) {
    page.on("pageerror",error => errors.push(error.message));
    page.on("console",message => { if (message.type() === "error") errors.push(message.text()); });
  }
  if (load) await page.goto(origin);
  return page;
}

async function go(page,id,target = id) {
  const menu = page.locator("#btnMobileMenu");
  if (await menu.isVisible() && !(await page.locator("body").evaluate(body => body.classList.contains("drawer-open")))) {
    await menu.click();
  }
  await page.locator('[data-mod-nav="' + id + '"]').click();
  await page.locator("#section-" + target + ".active").waitFor();
}

// Marks and the journal are in KAAKlass; submitted tests are checked in KAASınaw.
async function open(page,tab = "quick") {
  await go(page,"live");
  await page.locator('#kaaklass [data-act="nav"][data-id="journal"]').click();
  await nav(page,tab).click();
}
async function openAttempts(page) {
  await go(page,"constructor");
  await page.locator('#sinaw-professional [data-action="grading"]').click();
  await workspace(page).waitFor({ state:"visible" });
}

async function quickAndScales(page) {
  await open(page);
  await field(page,"maximum").fill("0");
  await field(page,"earned").fill("0");
  await submit(page,"quick","calculate").click();
  await has(workspace(page).locator("[data-message]"),"0 den úlken");
  await field(page,"maximum").fill("100");
  for (const value of ["-1","100.01","invalid"]) {
    await field(page,"earned").fill(value);
    await submit(page,"quick","calculate").click();
    await has(workspace(page).locator("[data-message]"),"0 den úlken");
  }
  await field(page,"earned").fill("89,5");
  await submit(page,"quick","calculate").focus();
  await page.keyboard.press("Enter");
  await has(workspace(page).locator(".baha-totals"),/89[,.]5/);
  assert.equal(await workspace(page).locator(".baha-totals dt",{ hasText:/^Baha$/ }).locator("xpath=following-sibling::dd").textContent(),"5");

  await nav(page,"scales").click();
  await action(page,"new-scale").click();
  await field(page,"title").fill("Teacher scale");
  await field(page,"rounding").selectOption("nearest");
  await field(page,"thresholds.0.min").fill("70");
  await submit(page,"scale").click();
  await has(workspace(page).locator("[data-message]"),"kemeyiwi");
  await field(page,"thresholds.0.min").fill("90");
  await field(page,"thresholds.0.grade").fill("A+");
  await action(page,"add-threshold").click();
  await field(page,"thresholds.3.min").fill("45");
  await field(page,"thresholds.3.grade").fill("E");
  await action(page,"remove-threshold").nth(3).click();
  await submit(page,"scale").click();
  await row(page,"Teacher scale").locator('[data-action="edit-scale"]').click();
  await field(page,"title").fill("Classroom scale");
  await submit(page,"scale").click();
  await row(page,"Classroom scale").locator('[data-action="duplicate-scale"]').click();
  assert.equal(await field(page,"rounding").inputValue(),"nearest");
  await field(page,"title").fill("Temporary scale");
  await submit(page,"scale").click();
  await row(page,"Temporary scale").locator('[data-action="delete-scale"]').click();
  assert.equal(await row(page,"Temporary scale").count(),0);
  await row(page,"Classroom scale").locator('[data-action="default-scale"]').click();
  await nav(page,"quick").click();
  await submit(page,"quick","calculate").click();
  await has(workspace(page).locator(".baha-totals"),"A+");
  await submit(page,"quick").click();
  await has(workspace(page).locator(".baha-totals"),"A+");
  console.log("PASS quick decimals and invalid scores, threshold order, rounding, create/edit/duplicate/delete scale and save a grade");
}

async function fillCriterion(page,i,title,maximum,weight,levels) {
  const base = "criteria." + i + ".";
  await field(page,base + "title").fill(title);
  await field(page,base + "description").fill("Observe the student's " + title.toLowerCase());
  await field(page,base + "maximum").fill(maximum);
  await field(page,base + "weight").fill(weight);
  for (const [j,[name,score,feedback]] of levels.entries()) {
    const level = base + "levels." + j + ".";
    await field(page,level + "title").fill(name);
    await field(page,level + "points").fill(score);
    await field(page,level + "feedback").fill(feedback);
  }
}

async function rubricWorkflow(page) {
  await nav(page,"rubrics").click();
  await action(page,"new-rubric").click();
  await field(page,"title").fill("Worked solutions");
  await field(page,"description").fill("Check the reasoning and final result.");
  await fillCriterion(page,0,"Reasoning","4","2",[["Complete","4","Clear reasoning"],["Partial","2","Explain step two"]]);
  await action(page,"add-criterion").click();
  await fillCriterion(page,1,"Result","2","",[["Correct","2","Right result"],["Missing","0","Add a final result"]]);
  await field(page,"criteria.1.levels.0.points").fill("3");
  await submit(page,"rubric-editor").click();
  await has(workspace(page).locator("[data-message]"),"maksimumınan");
  await field(page,"criteria.1.levels.0.points").fill("2");
  await submit(page,"rubric-editor").click();
  await row(page,"Worked solutions").locator('[data-action="evaluate-rubric"]').click();
  await field(page,"title").fill("Rubric evaluation");
  await field(page,"selections.0").selectOption({ index:2 });
  await submit(page,"evaluate","calculate").click();
  await has(workspace(page).locator("[data-message]"),"bir dáreje");
  await field(page,"selections.1").selectOption({ index:1 });
  await submit(page,"evaluate","calculate").click();
  await has(workspace(page).locator(".baha-totals"),"6 / 10");
  await has(workspace(page).locator(".baha-result-items"),"2 / 4 ball × 2");
  await has(workspace(page).locator(".baha-feedback"),"Explain step two");
  await submit(page,"evaluate").click();
  await page.reload();
  await open(page);
  await nav(page,"history").click();
  await row(page,"Rubric evaluation").locator('[data-action="view-entry"]').click();
  await has(workspace(page).locator(".baha-totals"),"6 / 10");
  await has(workspace(page).locator(".baha-result-items"),"2 / 4 ball × 2");
  await has(workspace(page).locator(".baha-feedback"),"Explain step two");
  if (captures) {
    await page.evaluate(() => window.scrollTo(0,0));
    await page.screenshot({ path:path.join(captures,"asm-001-stage-d-desktop.png") });
  }
  console.log("PASS requested scale → rubric → evaluation → save → reload → review, including weights, partial credit and feedback");
}

async function writtenWorkflow(page) {
  await nav(page,"written").click();
  await field(page,"title").fill("Written assessment");
  await field(page,"rows.0.title").fill("Proof");
  await field(page,"rows.0.maximum").fill("2.5");
  await field(page,"rows.0.earned").fill("1.5");
  await field(page,"rows.0.feedback").fill("Explain the last step.");
  await action(page,"add-task").click();
  await field(page,"rows.1.title").fill("Answer");
  await field(page,"rows.1.maximum").fill("3.5");
  await field(page,"rows.1.earned").fill("3");
  await submit(page,"written","calculate").click();
  await has(workspace(page).locator(".baha-totals"),/4[,.]5 \/ 6/);
  await submit(page,"written").click();
  await page.reload();
  await open(page);
  await nav(page,"history").click();
  await row(page,"Written assessment").locator('[data-action="edit-written"]').click();
  assert.equal(await field(page,"rows.0.maximum").inputValue(),"2.5");
  assert.equal(await field(page,"rows.0.earned").inputValue(),"1.5");
  assert.equal(await field(page,"rows.0.feedback").inputValue(),"Explain the last step.");
  await field(page,"rows.0.earned").fill("2");
  await submit(page,"written").click();
  await has(workspace(page).locator(".baha-totals"),"5 / 6");
  console.log("PASS written task scores and feedback persist across reload and reopen without silently changing scores");
}

async function sinawToBaha(page,context) {
  const assessment = {
    version:1,id:"review-test",title:"Open response check",grade:7,subject:"Math",topic:"Numbers",
    mode:"practice",shuffle:false,timeLimitSeconds:null,questions:[
      {version:1,id:"auto",type:"numeric",prompt:"1 + 2",points:2,answer:3},
      {version:1,id:"open",type:"open-response",prompt:"Explain your method",points:4}
    ]
  };
  await go(page,"constructor");
  const sinaw = page.locator("#sinaw-professional");
  await sinaw.locator("[data-import]").setInputFiles({
    name:"assessment.json",mimeType:"application/json",buffer:Buffer.from(exportAssessment(assessment))
  });
  await sinaw.locator('[data-action="start-test"]').click();
  await sinaw.locator('[name="response"]').fill("3");
  await sinaw.locator('[data-action="next"]').click();
  await sinaw.locator('[name="response"]').fill("I added two to one.");
  await sinaw.locator('[data-action="submit"]').click();
  await has(sinaw.locator(".sinaw-result"),"Muǵallim tekseriwi kerek");
  assert(!((await sinaw.locator("[data-result-score]").textContent()).includes("%")));

  await openAttempts(page);
  const attemptRow = row(page,"Open response check");
  await has(attemptRow,"Muǵallim tekseriwi kerek");
  await has(attemptRow,"Avtomat bahalanatuǵın sorawlar: 1");
  assert(!((await attemptRow.textContent()).includes("%")));
  await attemptRow.locator('[data-action="open-attempt"]').click();
  assert.equal(await form(page,"attempt-grade").count(),0);
  await has(workspace(page).locator(".baha-answer"),"I added two to one.");
  const stale = await prepare(context);
  await stale.setViewportSize({ width:360,height:900 });
  await openAttempts(stale);
  await row(stale,"Open response check").locator('[data-action="open-attempt"]').click();
  if (captures) {
    await stale.evaluate(() => window.scrollTo(0,0));
    await stale.screenshot({ path:path.join(captures,"asm-001-stage-d-mobile.png"),fullPage:true });
  }
  await field(page,"fields.0.earned").fill("5");
  await submit(page,"review").click();
  await has(workspace(page).locator("[data-message]"),"maksimal ball");
  assert.equal(await form(page,"attempt-grade").count(),0);
  await field(page,"fields.0.earned").fill("3");
  await field(page,"fields.0.feedback").fill("Correct method, explain the final step.");
  await submit(page,"review").click();
  await form(page,"attempt-grade").waitFor();
  await has(workspace(page).locator(".baha-totals"),"5 / 6");
  await field(stale,"fields.0.earned").fill("4");
  await submit(stale,"review").click();
  await has(workspace(stale).locator("[data-message]"),"Test nátiyjesi ózgerdi");
  await stale.close();
  await submit(page,"attempt-grade").click();
  assert.equal(await workspace(page).locator(".baha-totals dd").last().textContent(),"B");
  await submit(page,"attempt-grade").click();
  const gradeCount = await page.evaluate(() => JSON.parse(localStorage.getItem("mathkaa.kaabaha.v1")).data.history
    .filter(item => item.method === "attempt").length);
  assert.equal(gradeCount,1);
  // The grade is in the journal at once, and both sections go on saving without a conflict.
  await open(page,"history");
  await has(row(page,"Open response check"),"5 / 6");
  await nav(page,"quick").click();
  await field(page,"maximum").fill("10");
  await field(page,"earned").fill("9");
  await submit(page,"quick").click();
  await has(workspace(page).locator("[data-message]"),"Saqlandı");
  await openAttempts(page);
  await row(page,"Open response check").locator('[data-action="open-attempt"]').click();
  await submit(page,"attempt-grade").click();
  await has(workspace(page).locator("[data-message]"),"Saqlandı");
  assert.equal(await workspace(page).locator("[data-warning]").isVisible(),false);
  await sinaw.locator('[data-action="bank"]').click();
  await sinaw.locator('[data-action="copy-bank"]').first().click();
  assert.equal(await sinaw.locator("[data-storage-warning]").isVisible(),false);
  await sinaw.locator('[data-action="history"]').click();
  await sinaw.locator('[data-action="resume"]').click();
  await has(sinaw.locator("[data-result-score]"),"5 / 6");
  await has(sinaw.locator("[data-result-score]"),"%");
  await page.reload();
  await openAttempts(page);
  await has(row(page,"Open response check"),"Muǵallim tekserdi");
  await has(row(page,"Open response check"),"5 / 6");
  await row(page,"Open response check").locator('[data-action="open-attempt"]').click();
  assert.equal(await field(page,"fields.0.feedback").inputValue(),"Correct method, explain the final step.");
  await go(page,"constructor");
  await sinaw.locator('[data-action="history"]').click();
  await sinaw.locator('[data-action="resume"]').click();
  await has(sinaw.locator("[data-result-score]"),"5 / 6");
  await has(sinaw.locator("[data-result-score]"),"%");
  console.log("PASS KAASınaw submission, pending review, stale-tab rejection, one final grade and shared score with or without reload");
}

async function backups(page) {
  await open(page);
  await nav(page,"history").click();
  const downloadEvent = page.waitForEvent("download");
  await action(page,"export").click();
  const download = await downloadEvent;
  const bytes = await readFile(await download.path());
  assert.equal(JSON.parse(bytes).kind,"mathkaa-kaabaha");
  const damaged = await browser.newContext();
  try {
    await damaged.addInitScript(() => { if (window.top === window) localStorage.setItem("mathkaa.kaabaha.v1","unreadable-fixture"); });
    const copy = await prepare(damaged);
    await open(copy);
    await has(workspace(copy).locator("[data-warning]"),"oqılmadı");
    await nav(copy,"history").click();
    await workspace(copy).locator("[data-import]").setInputFiles({
      name:"kaabaha.json",mimeType:"application/json",buffer:bytes
    });
    await row(copy,"Rubric evaluation").waitFor();
    assert.equal(await copy.evaluate(() => localStorage.getItem("mathkaa.kaabaha.v1")),"unreadable-fixture");
  } finally {
    await damaged.close();
  }

  const restored = await browser.newContext();
  try {
    const copy = await prepare(restored);
    await open(copy);
    await nav(copy,"history").click();
    const input = workspace(copy).locator("[data-import]");
    await input.setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from('{"kind":"wrong"}')});
    await has(workspace(copy).locator("[data-message]"),"jaramsız");
    await input.setInputFiles({name:"kaabaha.json",mimeType:"application/json",buffer:bytes});
    await row(copy,"Rubric evaluation").waitFor();
    const beforeRepeat = await copy.evaluate(() => localStorage.getItem("mathkaa.kaabaha.v1"));
    await input.setInputFiles({name:"kaabaha-repeat.json",mimeType:"application/json",buffer:bytes});
    await has(workspace(copy).locator("[data-message]"),"Jańa jazba tabılmadı");
    assert.equal(await copy.evaluate(() => localStorage.getItem("mathkaa.kaabaha.v1")),beforeRepeat);
    const duplicate = JSON.parse(bytes);
    duplicate.data.history = duplicate.data.history.filter(item => item.method === "attempt")
      .map(item => ({...item,id:"duplicate-attempt-grade"}));
    assert.equal(duplicate.data.history.length,1);
    await nav(copy,"scales").click();
    await nav(copy,"history").click();
    await input.setInputFiles({name:"duplicate-grade.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(duplicate))});
    await has(workspace(copy).locator("[data-message]"),"Jańa jazba tabılmadı");
    assert.equal(await copy.evaluate(() => localStorage.getItem("mathkaa.kaabaha.v1")),beforeRepeat);
    await nav(copy,"scales").click();
    await has(row(copy,"Classroom scale"),"Tiykarǵı");
    await nav(copy,"rubrics").click();
    await row(copy,"Worked solutions").waitFor();
    assert.equal(await copy.evaluate(() => localStorage.getItem("mathkaa.assessment.v1")),null);
  } finally {
    await restored.close();
  }
  console.log("PASS validated backup recovery, preservation of corrupt data, default scale restoration and duplicate grades skipped");
}

async function classJournal() {
  const people = (names,prefix) => names.map((name,i) => ({ id:prefix + (i + 1),name }));
  const klass = (id,name,students) => ({ id,name,grade:7,archived:false,createdAt:1,students,tasks:[] });
  for (const width of [360,1366]) {
    const context = await browser.newContext({ viewport:{width,height:900},reducedMotion:"reduce",acceptDownloads:true });
    try {
      const page = await prepare(context);
      await page.evaluate(data => localStorage.setItem("mathkaa.kaaklass.v1",JSON.stringify(data)),{ version:1,classes:[
        klass("class-a","7-A",people(["Aybek","=Dina","<b>Ziyada</b>"],"s")),klass("class-b","8-B",people(["Marat"],"m"))
      ]});
      await page.reload();
      // From the class page to its empty journal.
      await go(page,"live");
      await page.locator('#kaaklass [data-act="open-class"][data-id="class-a"]').click();
      await page.locator('#kaaklass [data-act="class-journal"]').click();
      await workspace(page).locator('[name="journalGroup"]').waitFor();
      assert.equal(await workspace(page).locator('[name="journalGroup"]').inputValue(),"class-a");

      // One work for the whole class. Changing the language keeps what was typed.
      await nav(page,"class").click();
      await field(page,"groupId").selectOption("class-a");
      await field(page,"title").fill("Linear functions");
      await field(page,"maximum").fill("20");
      await field(page,"rows.0.earned").fill("18");
      await field(page,"rows.1.earned").fill("21");
      await submit(page,"class").click();
      await has(workspace(page).locator("[data-message]"),"Keminde bir");
      await field(page,"rows.1.earned").fill("10");
      await page.locator('[data-lang="ru"]').click();
      assert.equal(await field(page,"rows.0.earned").inputValue(),"18");
      await page.locator('[data-lang="kaa"]').click();
      await submit(page,"class").click();
      const sheet = workspace(page).locator(".baha-sheet");
      const line = name => sheet.locator("tbody tr").filter({ has:page.getByRole("rowheader",{ name,exact:true }) });
      await has(line("Aybek"),"90%");
      await has(line("=Dina"),"50%");
      await has(line("<b>Ziyada</b>"),"—");

      // A single mark needs the student once a class is chosen.
      await nav(page,"quick").click();
      await field(page,"groupId").selectOption("class-a");
      await field(page,"title").fill("Oral answer");
      await field(page,"maximum").fill("5");
      await field(page,"earned").fill("4");
      await submit(page,"quick").click();
      await has(workspace(page).locator("[data-message]"),"Oqıwshını da");
      await field(page,"studentId").selectOption("s1");
      await submit(page,"quick").click();
      await has(workspace(page).locator(".baha-meta"),"7-A · Aybek");
      await nav(page,"history").click();
      await has(line("Aybek"),"85%");
      assert(await workspace(page).evaluate(node => node.scrollWidth <= node.clientWidth + 1));
      if (captures) await page.screenshot({ path:path.join(captures,"journal-" + width + ".png") });
      const downloading = page.waitForEvent("download");
      await action(page,"export-sheet").click();
      const table = await readFile(await (await downloading).path(),"utf8");
      assert.match(table,/"Aybek";"90";"5";"80";"4";"85"/);
      assert.match(table,/"'=Dina"/);

      // Editing the work changes one mark and keeps the rest; another class stays apart.
      await line("Aybek").locator("button").first().click();
      await action(page,"edit-class-work").click();
      await field(page,"rows.2.earned").fill("12");
      await submit(page,"class").click();
      await has(line("<b>Ziyada</b>"),"60%");
      assert.equal(await sheet.locator("thead th").count(),4);
      await workspace(page).locator('[name="journalGroup"]').selectOption("class-b");
      await has(workspace(page),"Ele bahalaw");

      // Scores given for a task go to the journal, and again when they change.
      await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathkaa.kaaklass.v1"));
        data.classes[1].tasks.push({ id:"t1",type:"lab",ref:"LAB-001",title:"Lab",day:null,attempts:0,createdAt:1,data:null,marks:{} });
        localStorage.setItem("mathkaa.kaaklass.v1",JSON.stringify(data));
      });
      const klassPage = page.locator("#kaaklass");
      for (const [score,mark] of [["70","4"],["92","5"]]) {
        await klassPage.locator('[data-act="nav"][data-id="classes"]').click();
        await klassPage.locator('[data-act="open-class"][data-id="class-b"]').click();
        await klassPage.locator('[data-act="tab"][data-id="results"]').click();
        if (score === "70") {
          await klassPage.locator('[data-act="to-journal"]').click();
          await has(klassPage.locator("[data-notice]"),"keminde bir");
        }
        await klassPage.locator('[data-mark="score"]').fill(score);
        await klassPage.locator('[data-act="to-journal"]').click();
        await has(line("Marat"),score + "%");
        await has(line("Marat").locator("button"),mark);
        assert.equal(await sheet.locator("thead th").count(),3);
      }

      // The quarter mark: a task's scores are marked as BSB, the rest is entered as class work.
      await line("Marat").locator("button").click();
      await field(page,"part").selectOption("bsb");
      await field(page,"term").selectOption("2");
      await submit(page,"quarter").click();
      await has(workspace(page).locator("[data-message]"),"Saqlandı");
      const classMark = async (title,part,maximum,earned) => {
        await nav(page,"class").click();
        await field(page,"groupId").selectOption("class-b");
        await field(page,"title").fill(title);
        await field(page,"maximum").fill(maximum);
        await field(page,"part").selectOption(part);
        await field(page,"term").selectOption("2");
        await field(page,"rows.0.earned").fill(earned);
        await submit(page,"class").click();
        await has(line("Marat"),"%");
      };
      await classMark("Homework","formative","10","8");
      await has(sheet.locator("thead"),"BSB · 2-sherek");
      await field(page,"journalTerm").selectOption("2");
      await has(line("Marat"),"jetispeydi: CHSB");
      await field(page,"journalTerm").selectOption("1");
      await has(workspace(page),"ele baha belgilenbegen");
      await classMark("Final","chsb","40","33");
      await field(page,"journalTerm").selectOption("2");
      // 8 + 46 + 33 = 87, mark 5.
      assert.deepEqual((await line("Marat").locator("td").allTextContents()).map(value => value.trim()),["81 baha","4692 / 100","3333 / 40","87","5"]);
      for (const lang of ["uz","ru","kaa"]) {
        await page.locator('[data-lang="' + lang + '"]').click();
        await has(line("Marat"),"87");
        assert.equal(await field(page,"journalTerm").inputValue(),"2");
        assert(await workspace(page).evaluate(node => node.scrollWidth <= node.clientWidth + 1));
      }
      if (captures) await page.screenshot({ path:path.join(captures,"quarter-" + width + ".png"),fullPage:true });
      const quarterFile = page.waitForEvent("download");
      await action(page,"export-sheet").click();
      const saved = await quarterFile;
      assert.equal(saved.suggestedFilename(),"8-B 2-sherek.csv");
      assert.match(await readFile(await saved.path(),"utf8"),/"Marat";"8";"46";"33";"87";"5"/);
      // Moving the task's scores again keeps what they count towards.
      await klassPage.locator('[data-act="nav"][data-id="classes"]').click();
      await klassPage.locator('[data-act="open-class"][data-id="class-b"]').click();
      await klassPage.locator('[data-act="tab"][data-id="results"]').click();
      await klassPage.locator('[data-mark="score"]').fill("50");
      await klassPage.locator('[data-act="to-journal"]').click();
      await has(line("Marat"),"50%");
      await field(page,"journalTerm").selectOption("2");
      await has(line("Marat"),"66");

      // Marks outlive the class, and one can be removed.
      await page.evaluate(() => localStorage.setItem("mathkaa.kaaklass.v1",'{"version":1,"classes":[]}'));
      await page.reload();
      await open(page,"history");
      await workspace(page).locator('[name="journalGroup"]').selectOption("class-a");
      await line("Aybek").locator("button").nth(1).click();
      await action(page,"delete-entry").click();
      await has(line("Aybek"),"90%");
      assert.equal(await sheet.locator("thead th").count(),3);
      await nav(page,"class").click();
      await has(workspace(page),"Ele klass joq");
      console.log("PASS " + width + "px class journal: class work, single marks, averages, quarter mark, table for Excel, editing, removed class");
    } finally { await context.close(); }
  }
}

async function closedSection(page) {
  // The old diagnostics are gone, the visitor's old record is not touched, and old links still lead somewhere.
  assert.equal(await page.evaluate(() => localStorage.getItem("vm_diag_history")),legacyFixture);
  const entries = await page.evaluate(() => ModuleRegistry.getAll().map(({id,status}) => ({id,status})));
  assert.equal(entries.length,17);
  assert(!entries.some(item => item.id === "diagnostics"));
  assert.equal(await page.evaluate(() => APP_DATA.questions.length),6);
  for (const {id,status} of entries) await go(page,id,status === "soon" ? "soon" : id);
  await go(page,"sat","soon");
  await has(page.locator("#soonModuleTitle"),"KAASat");
  assert.equal(await page.locator("#section-diagnostics").count(),0);
  console.log("PASS all 17 navigation entries, KAASat as a planned section, and no diagnostics section");
}

async function layouts() {
  const titles = ["Tez bahalaw","Tez baholash","Быстрая оценка"];
  for (const width of [360,768,1024,1440,1920]) {
    const context = await browser.newContext({ viewport:{width,height:900},reducedMotion:"reduce" });
    try {
      const page = await prepare(context);
      await open(page);
      for (const [i,lang] of ["kaa","uz","ru"].entries()) {
        await page.locator('[data-lang="' + lang + '"]').click();
        await workspace(page).getByRole("heading",{ name:titles[i],exact:true }).waitFor();
        for (const theme of ["dark","light"]) {
          await page.locator("#btnToggleTheme").click();
          assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
          assert(await workspace(page).evaluate(node => node.scrollWidth <= node.clientWidth + 1));
        }
      }
      await nav(page,"rubrics").click();
      await action(page,"new-rubric").click();
      assert(await workspace(page).evaluate(node => node.scrollWidth <= node.clientWidth + 1));
      console.log("PASS " + width + "px mark journal in KAA/UZ/RU and light/dark with rubric editor layout");
    } finally { await context.close(); }
  }
}

async function denied() {
  for (const mode of ["denied","quota"]) {
    const context = await browser.newContext();
    try {
      await context.addInitScript(mode => {
        const get = Storage.prototype.getItem;
        const set = Storage.prototype.setItem;
        Storage.prototype.getItem = function (key) {
          if (key === "mathkaa.kaabaha.v1" && mode === "denied") throw new DOMException("Denied","SecurityError");
          return get.call(this,key);
        };
        Storage.prototype.setItem = function (key,value) {
          if (key === "mathkaa.kaabaha.v1") throw new DOMException("Quota","QuotaExceededError");
          return set.call(this,key,value);
        };
      },mode);
      const page = await prepare(context);
      await open(page);
      await field(page,"maximum").fill("10");
      await field(page,"earned").fill("7");
      await submit(page,"quick").click();
      await has(workspace(page).locator("[data-warning]"),"qoljetimsiz");
      await has(workspace(page).locator(".baha-totals"),"7 / 10");
      await page.reload();
      await open(page);
      await nav(page,"history").click();
      await has(workspace(page).locator(".baha-note"),"Ele bahalaw");
    } finally { await context.close(); }
  }
  console.log("PASS gradebook-only storage denial and quota failure show warning and keep current work in memory");

  const context = await browser.newContext();
  try {
    await context.addInitScript(() => {
      Object.defineProperty(window,"localStorage",{get() {
        throw new DOMException("Storage denied before shell startup","SecurityError");
      }});
    });
    const page = await prepare(context,{collect:false,load:false});
    const baseline = [];
    page.on("pageerror",error => baseline.push(error.name + ": " + error.message));
    await page.goto(origin);
    await page.locator("#storage-warning").waitFor();
    assert.equal(await page.locator("#mkSidebarNav [data-mod-nav]").count(), 17);
    assert.deepEqual(baseline, []);
    console.log("PASS shell startup and navigation with storage denied");
  } finally { await context.close(); }
}

try {
  browser = await chromium.launch({ executablePath:process.env.QA_BROWSER_EXECUTABLE,headless:true });
  if (captures) await mkdir(captures,{recursive:true});
  const context = await browser.newContext({ viewport:{width:1440,height:960},reducedMotion:"reduce" });
  try {
    await context.addInitScript(value => {
      if (window.top === window && !localStorage.getItem("vm_diag_history")) localStorage.setItem("vm_diag_history",value);
    },legacyFixture);
    const page = await prepare(context);
    await quickAndScales(page);
    await rubricWorkflow(page);
    await writtenWorkflow(page);
    await sinawToBaha(page,context);
    await backups(page);
    await closedSection(page);
  } finally { await context.close(); }
  await Promise.all([classJournal(),layouts()]);
  await denied();
  const direct = await browser.newContext();
  try {
    const page = await prepare(direct,{load:false});
    await page.goto(pathToFileURL(path.join(root,"index.html")).href);
    await go(page,"live");
    await page.locator('#kaaklass [data-act="nav"][data-id="journal"]').click();
    await has(page.locator("#klass-journal"),"HTTP server");
    console.log("PASS direct-file preview explains that the journal needs local HTTP");
  } finally { await direct.close(); }
  assert.deepEqual(errors,[]);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
