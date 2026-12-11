import { checkStorageReliability } from "./storage-reliability.mjs";
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exportAssessment, importAssessment } from "../modules/shared/assessment/storage.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || "playwright");
const root = fileURLToPath(new URL("../", import.meta.url));
const captures = process.env.QA_SINAW_SCREENSHOTS;
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".webp": "image/webp",
  ".jpg": "image/jpeg", ".ttf": "font/ttf", ".wasm": "application/wasm"
};
const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, "http://localhost").pathname;
    const file = path.resolve(root, "." + decodeURIComponent(pathname === "/" ? "/index.html" : pathname));
    const relative = path.relative(root, file);
    const type = mime[path.extname(file)];
    if (!type || path.isAbsolute(relative) || relative.split(path.sep).some(part => part.startsWith("."))) {
      response.writeHead(404).end();
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": type }).end(body);
  } catch (error) {
    response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
});

await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const origin = "http://127.0.0.1:" + server.address().port;
const suiteErrors = [];
let browser;

const workspace = page => page.locator("#sinaw-professional");
const action = (page, name) => workspace(page).locator('[data-action="' + name + '"]');
const field = (page, name) => workspace(page).locator('[name="' + name + '"]');
const row = (page, title) => workspace(page).locator(".sinaw-row").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
const rowAction = (page, title, name) => row(page, title).locator('[data-action="' + name + '"]');
const formSubmit = (page, value = "save") => workspace(page).locator('button[type="submit"][value="' + value + '"]');
const waitForText = (locator, text) => locator.filter({ hasText: text }).first().waitFor();

async function prepare(context, collectErrors = true, load = true) {
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === origin || url.protocol === "file:" || !["http:", "https:"].includes(url.protocol)) return route.continue();
    const types = { stylesheet: "text/css", script: "application/javascript" };
    return route.fulfill({ status: 200, contentType: types[route.request().resourceType()] || "text/plain", body: "" });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("dialog", dialog => dialog.accept());
  if (collectErrors) {
    page.on("pageerror", error => suiteErrors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") suiteErrors.push(message.text());
    });
  }
  if (load) await page.goto(origin);
  return page;
}

async function go(page, id, target = id) {
  const menu = page.locator("#btnMobileMenu");
  if (await menu.isVisible() && !(await page.locator("body").evaluate(body => body.classList.contains("drawer-open")))) {
    await menu.click();
  }
  await page.locator('[data-mod-nav="' + id + '"]').click();
  await page.locator("#section-" + target + ".active").waitFor();
}

async function open(page) {
  await go(page, "constructor");
  await action(page, "new-test").waitFor();
}

async function newTest(page, title, mode = "practice") {
  await action(page, "new-test").click();
  await field(page, "title").fill(title);
  await field(page, "grade").selectOption("7");
  await field(page, "topic").fill("Test topic");
  await field(page, "instructions").fill("Read each question.");
  await field(page, "mode").selectOption(mode);
}

async function question(page, type, prompt, complete) {
  await action(page, "new-question").click();
  await field(page, "type").selectOption(type);
  await field(page, "prompt").fill(prompt);
  await field(page, "points").fill("2");
  await field(page, "difficulty").selectOption("advanced");
  if (complete) await complete();
  await formSubmit(page).click();
  await row(page, prompt).waitFor();
}

async function makePractice(page) {
  await newTest(page, "Practice Bench");
  await question(page, "single-choice", "Identify a prime", async () => {
    const options = workspace(page).locator('input[name^="option-"]');
    await options.nth(0).fill("2");
    await options.nth(1).fill("4");
    await options.nth(2).fill("9");
    await field(page, "correct").nth(0).check();
    await field(page, "explanation").fill("A prime has two positive divisors.");
    await action(page, "add-option").click();
    await options.nth(3).fill("12");
    await action(page, "remove-option").last().click();
    assert.equal(await options.count(), 3);
  });
  await rowAction(page, "Identify a prime", "edit-question").click();
  await field(page, "prompt").fill("Find a prime");
  await formSubmit(page).click();
  await row(page, "Find a prime").waitFor();
  await rowAction(page, "Find a prime", "duplicate-question").click();
  assert.equal(await row(page, "Find a prime").count(), 2);
  await row(page, "Find a prime").last().locator('[data-action="delete-question"]').click();
  await question(page, "multiple-choice", "Select the primes", async () => {
    const options = workspace(page).locator('input[name^="option-"]');
    await options.nth(0).fill("2");
    await options.nth(1).fill("3");
    await options.nth(2).fill("4");
    await field(page, "correct").nth(0).check();
    await field(page, "correct").nth(1).check();
    await field(page, "partialCredit").check();
  });
  await question(page, "true-false", "Ten is even", async () => await field(page, "answer").selectOption("true"));
  await question(page, "numeric", "Enter a decimal", async () => {
    await field(page, "answer").fill("1,2");
    await field(page, "tolerance").fill("0.1");
  });
  await question(page, "fraction", "Reduce two sixths", async () => await field(page, "answer").fill("1/3"));
  await question(page, "fill-blank", "Complete the word", async () => await field(page, "answer").fill("radius\nRadius"));
  await question(page, "coordinate", "Find point P", async () => {
    await field(page, "x").fill("-2");
    await field(page, "y").fill("4");
  });
  await question(page, "open-response", "Explain a strategy");
  await formSubmit(page, "preview").click();
  assert.equal(await workspace(page).locator(".sinaw-preview > li").count(), 8);
  await action(page, "open-editor").click();
  await formSubmit(page).click();
  await row(page, "Practice Bench").waitFor();
}

async function practice(page) {
  await makePractice(page);
  await page.reload();
  await open(page);
  await rowAction(page, "Practice Bench", "edit-test").click();
  assert.equal(await field(page, "grade").inputValue(), "7");
  assert.equal(await field(page, "title").inputValue(), "Practice Bench");
  assert.equal(await field(page, "topic").inputValue(), "Test topic");
  await field(page, "title").fill("Practice Workshop");
  await page.locator('[data-lang="uz"]').click();
  await workspace(page).getByRole("heading", { name: "Testni tahrirlash" }).waitFor();
  assert.equal(await field(page, "title").inputValue(), "Practice Workshop");
  await page.locator('[data-lang="ru"]').click();
  await workspace(page).getByRole("heading", { name: "Редактировать тест" }).waitFor();
  await page.locator('[data-lang="kaa"]').click();
  await formSubmit(page).click();
  await rowAction(page, "Practice Workshop", "start-test").click();
  await field(page, "response").nth(0).focus();
  await page.keyboard.press("Space");
  await action(page, "check-answer").focus();
  await page.keyboard.press("Enter");
  await waitForText(workspace(page).locator("[data-practice-feedback]"), "A prime has two positive divisors.");
  await action(page, "next").focus();
  await page.keyboard.press("Enter");
  assert.equal(await workspace(page).locator('[aria-current="step"]').textContent(), "2");
  await field(page, "response").nth(0).check();
  await page.reload();
  await open(page);
  await rowAction(page, "Practice Workshop", "resume").click();
  assert.equal(await workspace(page).locator('[aria-current="step"]').textContent(), "3");
  await action(page, "previous").click();
  assert.equal(await field(page, "response").nth(0).isChecked(), true);
  assert.equal(await field(page, "response").nth(1).isChecked(), false);
  await action(page, "next").click();
  await field(page, "response").first().check();
  await action(page, "next").click();
  await field(page, "response").fill("1,3");
  await action(page, "next").click();
  await field(page, "response").fill("2/6");
  await action(page, "next").click();
  await field(page, "response").fill("radius");
  await action(page, "next").click();
  await field(page, "x").fill("-2");
  await field(page, "y").fill("4");
  await action(page, "next").click();
  await field(page, "response").fill("I compared the denominators.");
  await action(page, "submit").click();
  await waitForText(workspace(page).locator("[data-result-score]"), "13 / 16");
  await waitForText(workspace(page).locator(".sinaw-result"), "Muǵallim tekseriwi kerek");
  assert.equal((await workspace(page).locator("[data-result-score]").textContent()).includes("%"), false);
  await action(page, "history").click();
  await rowAction(page, "Practice Workshop", "resume").click();
  await waitForText(workspace(page).locator("[data-result-score]"), "13 / 16");
  console.log("PASS all eight author/answer controls, editing, duplication/deletion, preview, keyboard practice, save/resume, scoring and manual review");

  await action(page, "overview").first().click();
  if (captures) {
    await mkdir(captures, { recursive: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(captures, "asm-001-stage-c-desktop.png") });
  }
}

async function bank(page) {
  await action(page, "bank").click();
  assert.equal(await action(page, "copy-bank").count(), 6);
  await action(page, "copy-bank").first().click();
  const copied = workspace(page).locator('.sinaw-row:has([data-action="edit-question"])').first();
  await copied.locator('[data-action="edit-question"]').click();
  await field(page, "prompt").fill("Bank question");
  await formSubmit(page).click();
  await rowAction(page, "Bank question", "duplicate-question").click();
  assert.equal(await row(page, "Bank question").count(), 2);
  await row(page, "Bank question").last().locator('[data-action="delete-question"]').click();
  await page.reload();
  await open(page);
  await action(page, "bank").click();
  assert.equal(await row(page, "Bank question").count(), 1);
  await action(page, "overview").click();
  await newTest(page, "Timed Check", "examination");
  await field(page, "time").fill("0.5");
  await field(page, "bankQuestion").selectOption({ label: "Bank question" });
  await action(page, "add-bank").click();
  await row(page, "Bank question").waitFor();
  await formSubmit(page).click();
  console.log("PASS six read-only diagnostics, copy/edit/duplicate/delete in the question bank, and adding saved bank questions to a test");
}

async function exam(page, context) {
  await page.clock.install();
  await rowAction(page, "Timed Check", "start-test").click();
  assert.equal(await action(page, "check-answer").count(), 0);
  assert.match(await workspace(page).locator("[data-timer]").textContent(), /^0:(30|29)$/);
  await field(page, "response").nth(1).check();
  await page.reload();
  await open(page);
  await rowAction(page, "Timed Check", "resume").click();
  assert.equal(await field(page, "response").nth(1).isChecked(), true);
  await page.clock.runFor(32000);
  await waitForText(workspace(page).locator("[data-feedback]"), "Waqıt tamamlandı");
  await waitForText(workspace(page).locator("[data-result-score]"), "1 / 1");
  console.log("PASS timed examination, hidden practice feedback, countdown preserved on reload and automatic submission");
  if (captures) {
    const mobile = await context.newPage();
    await mobile.setViewportSize({ width: 360, height: 820 });
    await mobile.goto(origin);
    await open(mobile);
    await rowAction(mobile, "Practice Workshop", "start-test").click();
    await mobile.evaluate(() => window.scrollTo(0, 0));
    await mobile.screenshot({ path: path.join(captures, "asm-001-stage-c-mobile.png"), fullPage: true });
    await mobile.close();
  }
}

async function files(page) {
  await action(page, "overview").first().click();
  const input = workspace(page).locator("[data-import]");
  const buffer = Buffer.from('{"kind":"mathkaa-assessment","version":999}');
  await input.setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer });
  await waitForText(workspace(page).locator("[data-feedback]"), "jaramsız");
  const title = '<img src=x onerror="window.badMarkup=1">';
  const assessment = {
    version: 1, id: "fixture", title, grade: 7, topic: "Fractions", subject: "math",
    mode: "practice", shuffle: false, timeLimitSeconds: null,
    questions: [{ version: 1, id: "q1", type: "fraction", prompt: title, points: 1, answer: "1/3" }]
  };
  await input.setInputFiles({ name: "valid.json", mimeType: "application/json", buffer: Buffer.from(exportAssessment(assessment)) });
  await row(page, title).waitFor();
  await rowAction(page, title, "preview-test").click();
  assert.equal(await workspace(page).locator("img").count(), 0);
  assert.equal(await page.evaluate(() => window.badMarkup), undefined);
  await action(page, "overview").first().click();
  const downloaded = page.waitForEvent("download");
  await rowAction(page, title, "export-test").click();
  assert.equal((await downloaded).suggestedFilename(), "kaasinaw-fixture.json");
  const beforeRepeat = await page.evaluate(() => localStorage.getItem("mathkaa.assessment.v1"));
  await input.setInputFiles({ name: "same-test.json", mimeType: "application/json", buffer: Buffer.from(exportAssessment(assessment)) });
  await waitForText(workspace(page).locator("[data-feedback]"), "Qayta qosılmadı");
  assert.equal(await row(page, title).count(), 1);
  assert.equal(await page.evaluate(() => localStorage.getItem("mathkaa.assessment.v1")), beforeRepeat);
  const ordering = { ...assessment, title: "Unsupported ordering", questions: [{
    version: 1, id: "order", type: "ordering", prompt: "Order", points: 1,
    options: ["a", "b"], labels: { a: "A", b: "B" }, answer: ["b", "a"]
  }] };
  await input.setInputFiles({ name: "unsupported.json", mimeType: "application/json", buffer: Buffer.from(exportAssessment(ordering)) });
  await waitForText(workspace(page).locator("[data-feedback]"), "jaramsız");
  assert.equal(await row(page, ordering.title).count(), 0);
  await page.evaluate(() => {
    const read = File.prototype.text;
    const ready = new Promise(resolve => { window.finishSinawImport = resolve; });
    File.prototype.text = async function () {
      const content = await read.call(this);
      if (this.name === "delayed.json") {
        window.sinawImportReady = true;
        await ready;
      }
      return content;
    };
  });
  const revised = { ...assessment, title: "Delayed valid test" };
  await input.setInputFiles({ name: "delayed.json", mimeType: "application/json", buffer: Buffer.from(exportAssessment(revised)) });
  await page.waitForFunction(() => window.sinawImportReady === true);
  await newTest(page, "Authoring in progress");
  await page.evaluate(() => window.finishSinawImport());
  await waitForText(workspace(page).locator("[data-feedback]"), "Test kirgizildi");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("mathkaa.assessment.v1")).data.assessments);
  assert.equal(saved.find(item => item.title === title).id, assessment.id);
  assert.notEqual(saved.find(item => item.title === revised.title).id, assessment.id);
  assert.equal(await field(page, "title").inputValue(), "Authoring in progress");
  await action(page, "overview").first().click();
  console.log("PASS validated package import/export, identical-file deduplication, distinct ID collision, unsupported packages, and import during authoring");
}

async function legacyRoutes(page) {
  const entries = await page.evaluate(() => ModuleRegistry.getAll().map(({ id, status }) => ({ id, status })));
  assert.equal(entries.length, 17);
  for (const entry of entries) await go(page, entry.id, entry.status === "soon" ? "soon" : entry.id);
  await go(page, "diagnostics");
  await page.locator("#quizTopicSelect").selectOption("functions");
  await page.locator("#quizContainer [data-opt-idx]").first().click();
  await page.locator("#btnCheckQuiz").click();
  await page.locator("#btnNextQuiz").click();
  await page.locator("#quizContainer [data-opt-idx]").first().click();
  await page.locator("#btnCheckQuiz").click();
  await page.locator("#btnNextQuiz").click();
  assert.equal(await page.locator("#diagSidebar .bloom-row").count(), 3);
  await page.locator("#diagSidebar .history-item").first().waitFor();
  const history = await page.evaluate(() => localStorage.getItem("vm_diag_history"));
  await go(page, "constructor");
  assert.equal(await page.locator("#section-constructor #practiceGamesGrid").count(), 0);
  assert.equal(await action(page, "games").count(), 0);
  await go(page, "play");
  const launch = page.locator("#section-play [data-play-game]");
  const bundled = await page.evaluate(() => APP_DATA.games.map(({ id, filePath, i18n }) => ({ id, filePath, i18n })));
  assert.equal(bundled.length, 4);
  assert.deepEqual(await launch.evaluateAll(items => items.map(item => item.dataset.playGame)), bundled.map(game => game.id));
  for (const lang of ["uz", "ru", "kaa"]) {
    await page.locator('.lang-btn[data-lang="' + lang + '"]').click();
    assert.equal(await page.locator("#section-play h1").textContent(),
      await page.evaluate(lang => TRANSLATIONS[lang].constructor.games.heading, lang));
    assert.deepEqual(await page.locator("#section-play .game-card-title").allTextContents(),
      bundled.map(game => game.i18n[lang].title));
    assert.equal(await launch.count(), 4);
  }
  for (const [i, game] of bundled.entries()) {
    const ready = page.waitForResponse(response => new URL(response.url()).pathname === new URL(game.filePath, origin).pathname);
    await launch.nth(i).click();
    assert((await ready).ok());
    await page.locator('#iframeLessonOverlay[aria-hidden="false"]').waitFor();
    const url = new URL(await page.locator("#lessonIframe").getAttribute("src"), origin);
    assert.equal(url.pathname, new URL(game.filePath, origin).pathname);
    assert.equal(url.searchParams.get("lang"), "kaa");
    await page.locator("#btnCloseIframeLesson").click();
    await page.locator("#section-play.active").waitFor();
  }
  await page.locator("#globalSearchInput").fill("Ekspediciyası");
  const gameHit = page.locator("#globalSearchDropdown .mk-search-hit").filter({ hasText: "KAAOyın •" });
  assert.equal(await gameHit.count(), 1);
  await gameHit.click();
  await page.locator('#iframeLessonOverlay[aria-hidden="false"]').waitFor();
  await page.locator("#btnCloseIframeLesson").click();
  assert.equal(await page.evaluate(() => localStorage.getItem("vm_diag_history")), history);
  assert.equal(await page.evaluate(() => localStorage.getItem("vm_practice_games_v1")), null);
  const savedCatalog = JSON.stringify(bundled.map(game => ({ ...game, filePath: game.filePath.split("/").slice(-2).join("/") })));
  await page.evaluate(value => localStorage.setItem("vm_practice_games_v1", value), savedCatalog);
  await page.reload();
  await go(page, "play");
  assert.deepEqual(await launch.evaluateAll(items => items.map(item => item.dataset.playGame)), bundled.map(game => game.id));
  assert.equal(await page.evaluate(() => localStorage.getItem("vm_practice_games_v1")), savedCatalog);
  const add = page.locator("#section-play #btnAdminAddGameSection");
  assert.equal(await add.isVisible(), false);
  await page.locator("#btnToggleAdmin").click();
  await page.locator("#adminPinInput").fill("2026");
  await page.locator("#adminPinInput").press("Enter");
  await go(page, "play");
  await add.click();
  await page.locator("#adminFilePathInput").waitFor();
  await page.locator("#adminFormCancelBtn").click();

  await go(page, "constructor");
  assert.equal(await page.locator("#section-constructor #btnAdminAddGameSection").count(), 0);
  await go(page, "lessons");
  await page.locator("#btnAdminAddGameGlobal").click();
  for (const lang of ["Kaa", "Uz", "Ru"]) {
    await page.locator("#adminTitle" + lang).fill("Temporary ASM-003 game");
  }
  await page.locator("#adminFilePathInput").fill("games/gemini-code-1796388606647.html");
  await page.locator("#adminNodeForm button[type=submit]").click();
  await page.locator("#section-play.active").waitFor();
  const temporary = page.locator("#section-play .game-card").filter({ hasText: "Temporary ASM-003 game" });
  await temporary.locator("[data-del-game]").click();
  assert.deepEqual(await launch.evaluateAll(items => items.map(item => item.dataset.playGame)), bundled.map(game => game.id));
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("vm_practice_games_v1")).length), 4);
  console.log("PASS all 17 routes, legacy diagnostics, four unique localized games, original launch paths, saved catalog, and KAAOyın Admin add/delete");
}

async function layouts() {
  const headings = ["Sorawlar banki", "Savollar banki", "Банк вопросов"];
  const languages = ["kaa", "uz", "ru"];
  for (const width of [360, 768, 1024, 1440, 1920]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    try {
      const page = await prepare(context);
      await open(page);
      await action(page, "bank").click();
      for (const [index, lang] of languages.entries()) {
        await page.locator('[data-lang="' + lang + '"]').click();
        await workspace(page).getByRole("heading", { name: headings[index], exact: true }).waitFor();
        for (const theme of ["dark", "light"]) {
          await page.locator("#btnToggleTheme").click();
          assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
          assert(await workspace(page).evaluate(node => node.scrollWidth <= node.clientWidth + 1));
        }
      }
      await action(page, "overview").click();
      await action(page, "new-test").click();
      assert(await workspace(page).evaluate(node => node.scrollWidth <= node.clientWidth + 1));
      await action(page, "new-question").click();
      await field(page, "type").selectOption("multiple-choice");
      assert(await workspace(page).evaluate(node => node.scrollWidth <= node.clientWidth + 1));
      console.log("PASS " + width + "px KAASınaw layout in KAA/UZ/RU and light/dark, including constructor and question editor");
    } finally {
      await context.close();
    }
  }
}

async function storageDenial() {
  const context = await browser.newContext();
  try {
    await context.addInitScript(() => {
      const { getItem, setItem } = Storage.prototype;
      Storage.prototype.getItem = function (key) {
        if (key === "mathkaa.assessment.v1") throw new DOMException("Assessment read denied", "SecurityError");
        return getItem.call(this, key);
      };
      Storage.prototype.setItem = function (key, value) {
        if (key === "mathkaa.assessment.v1") throw new DOMException("Assessment write denied", "SecurityError");
        return setItem.call(this, key, value);
      };
    });
    const page = await prepare(context);
    await open(page);
    await waitForText(workspace(page).locator("[data-storage-warning]"), "ózgerisler joǵalıwı múmkin");
    await newTest(page, "Session only");
    await question(page, "true-false", "In memory");
    await formSubmit(page).click();
    await waitForText(workspace(page).locator("[data-feedback]"), "házirgi seansqa");
    await rowAction(page, "Session only", "start-test").click();
    await field(page, "response").first().check();
    await action(page, "submit").click();
    await waitForText(workspace(page).locator("[data-result-score]"), "2 / 2");
    await go(page, "diagnostics");
    const gradebook = page.locator("#baha-professional");
    await gradebook.locator('[data-action="nav"][data-id="attempts"]').click();
    await gradebook.getByText("Session only", { exact: true }).first().waitFor();
    await page.reload();
    await open(page);
    assert.equal(await row(page, "Session only").count(), 0);
    console.log("PASS new module with its storage denied: visible warning, in-memory test and scoring, and no crash");
  } finally {
    await context.close();
  }
  const baseline = await browser.newContext();
  try {
    await baseline.addInitScript(() => {
      Object.defineProperty(window, "localStorage", { get() {
        throw new DOMException("Storage denied before shell startup", "SecurityError");
      } });
    });
    const page = await prepare(baseline, false, false);
    const errors = [];
    page.on("pageerror", error => errors.push(error.name + ": " + error.message));
    await page.goto(origin);
    await page.locator("#storage-warning").waitFor();
    assert.equal(await page.locator("#mkSidebarNav [data-mod-nav]").count(), 17);
    assert.deepEqual(errors, []);
    console.log("PASS shell startup and navigation with storage denied");
  } finally {
    await baseline.close();
  }
}

async function recoverPackage() {
  const title = "Recovered fractions";
  const assessment = {
    version: 1, id: "recovery-test", title, grade: 7, topic: "Fractions", subject: "math",
    mode: "practice", shuffle: false, timeLimitSeconds: null,
    questions: [{ version: 1, id: "q1", type: "fraction", prompt: "One half", points: 1, answer: "1/2" }]
  };
  const damaged = await browser.newContext();
  let recovery;
  try {
    await damaged.addInitScript(() => { if (window.top === window) localStorage.setItem("mathkaa.assessment.v1", "unreadable-fixture"); });
    const page = await prepare(damaged);
    await open(page);
    await waitForText(workspace(page).locator("[data-storage-warning]"), "oqılmadı");
    await workspace(page).locator("[data-import]").setInputFiles({
      name: "valid-recovery.json", mimeType: "application/json", buffer: Buffer.from(exportAssessment(assessment))
    });
    await row(page, title).waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem("mathkaa.assessment.v1")), "unreadable-fixture");
    const download = page.waitForEvent("download");
    await rowAction(page, title, "export-test").click();
    const saved = await download;
    recovery = await readFile(await saved.path());
  } finally {
    await damaged.close();
  }
  const clean = await browser.newContext();
  try {
    const page = await prepare(clean);
    await open(page);
    await workspace(page).locator("[data-import]").setInputFiles({
      name: "recovered.json", mimeType: "application/json", buffer: recovery
    });
    await row(page, title).waitFor();
    await page.reload();
    await open(page);
    await row(page, title).waitFor();
    assert.equal(await row(page, title).count(), 1);
  } finally {
    await clean.close();
  }
  console.log("PASS unreadable assessment bytes preserved and a validated test exported from the session and recovered in a clean profile");
}


async function directFile() {
  const context = await browser.newContext();
  try {
    const page = await prepare(context, true, false);
    await page.goto(pathToFileURL(path.join(root, "index.html")).href);
    await go(page, "constructor");
    await page.locator("#sinaw-launch-notice").waitFor({ state: "visible" });
    assert.equal(await page.locator("#section-constructor #practiceGamesGrid").count(), 0);
    await go(page, "play");
    assert.equal(await page.locator("#section-play [data-play-game]").count(), 4);
    console.log("PASS direct file preview provides KAAOyın games and KAASınaw HTTP guidance");
  } finally {
    await context.close();
  }
}

async function authorMedia() {
  const context = await browser.newContext();
  try {
    const page = await prepare(context);
    await open(page);
    await newTest(page, "Illustrated assessment");
    await action(page, "new-question").click();
    await field(page, "prompt").fill("Choose the equivalent expression: ");
    const promptTools = workspace(page).locator("details").first();
    await promptTools.locator("summary").click();
    await promptTools.locator("[data-action=insert-math]").first().click();
    assert((await field(page, "prompt").inputValue()).includes(String.raw`$\frac{a}{b}$`));
    await field(page, "points").fill("2");
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=", "base64");
    const file = { name: "diagram.png", mimeType: "image/png", buffer: png };
    await promptTools.locator("[data-image]").setInputFiles({ ...file, buffer: Buffer.from("<svg/>") });
    await workspace(page).locator("[data-feedback]").waitFor();
    assert.equal(await promptTools.locator("img").count(), 0);
    await promptTools.locator("[data-image]").setInputFiles(file);
    await field(page, "alt-prompt").fill("A diagram of two equal parts");
    const options = workspace(page).locator(".sinaw-option-row");
    for (const [i, label] of ["Half", "One", "Two"].entries()) {
      await options.nth(i).locator('input[name^="option-"]').fill(label);
    }
    const first = options.first();
    const optionId = await first.locator('[name="correct"]').inputValue();
    await first.locator('[name="correct"]').check();
    await first.locator("summary").click();
    await first.locator("[data-action=insert-math]").nth(1).click();
    await first.locator("[data-image]").setInputFiles(file);
    await field(page, "alt-option-" + optionId).fill("One shaded part");
    await formSubmit(page, "save-add").click();
    await field(page, "type").selectOption("open-response");
    await field(page, "prompt").fill("Explain your reasoning");
    await formSubmit(page).click();
    await rowAction(page, /Choose the equivalent expression/, "edit-question").click();
    await action(page, "remove-image").first().click();
    assert.equal(await promptTools.locator("img").count(), 0);
    await promptTools.locator("[data-image]").setInputFiles(file);
    await field(page, "alt-prompt").fill("A diagram of two equal parts");
    await formSubmit(page, "save-next").click();
    assert.equal(await field(page, "prompt").inputValue(), "Explain your reasoning");
    await formSubmit(page, "save-previous").click();
    await formSubmit(page).click();
    await formSubmit(page, "preview").click();
    for (const name of ["A diagram of two equal parts", "One shaded part"]) {
      await workspace(page).getByRole("img", { name }).waitFor();
    }
    await action(page, "open-editor").click();
    await formSubmit(page).click();
    const download = page.waitForEvent("download");
    await rowAction(page, "Illustrated assessment", "export-test").click();
    const raw = await readFile(await (await download).path(), "utf8");
    const exported = importAssessment(raw);
    assert.equal(exported.questions[0].optionImages[optionId].alt, "One shaded part");
    await page.reload();
    await open(page);
    exported.questions[0].weight = 2;
    exported.title = "Imported illustrated assessment";
    await workspace(page).locator("[data-import]").setInputFiles({
      name: "illustrated.json", mimeType: "application/json", buffer: Buffer.from(exportAssessment(exported))
    });
    await rowAction(page, exported.title, "start-test").click();
    await workspace(page).getByRole("img", { name: "One shaded part" }).waitFor();
    await field(page, "response").first().check();
    await action(page, "next").click();
    await field(page, "response").fill("Two parts make one whole.");
    await action(page, "submit").click();
    await waitForText(workspace(page).locator("[data-result-score]"), "4 / 5");
    await go(page, "diagnostics");
    const gradebook = page.locator("#baha-professional");
    await gradebook.locator('[data-action="nav"][data-id="attempts"]').click();
    await gradebook.locator('[data-action="open-attempt"]').click();
    await gradebook.getByRole("img", { name: "One shaded part" }).waitFor();
    await gradebook.locator('[name="fields.0.earned"]').fill("0.5");
    await gradebook.locator('[data-form="review"] button[type="submit"]').click();
    await gradebook.locator('[data-form="attempt-grade"]').waitFor();
    assert.match(await gradebook.locator(".baha-totals").textContent(), /4[.,]5\s*\/\s*5/);
    console.log("PASS multi-question editing, visual math, image upload/removal, package round-trip and weighted teacher review");
  } finally {
    await context.close();
  }
}

try {
  browser = await chromium.launch({ executablePath: process.env.QA_BROWSER_EXECUTABLE, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
  const gameSmoke = process.argv.includes("--games-move-smoke");
  try {
    const page = await prepare(context);
    if (gameSmoke) await legacyRoutes(page);
    else {
      await open(page);
      await practice(page);
      await bank(page);
      await files(page);
      await exam(page, context);
      await legacyRoutes(page);
    }
  } finally {
    await context.close();
  }
  await authorMedia();
  if (!gameSmoke) {
    await layouts();
    await storageDenial();
    await checkStorageReliability({ browser, prepare, go, origin });
    await recoverPackage();
  }
  await directFile();
  assert.deepEqual(suiteErrors, []);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
