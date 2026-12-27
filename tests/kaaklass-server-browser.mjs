// KAAKlass with its server in a real browser: a teacher and students at the same time.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { startLocalServer } from "../klass-server/dev.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const only = new RegExp(process.env.ONLY ?? "");
const widths = (process.env.WIDTHS ?? "360,768,1366").split(",").map(Number);
const server = await startLocalServer({ port: 0, database: ":memory:", settings: { PEPPER: "browser-test-pepper-0123456789abcdef" } });
const browser = await chromium.launch();
const errors = [];

async function open(width, { lang = "kaa", theme = "light", hash = "" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, acceptDownloads: true });
  await context.addInitScript(([l, th]) => {
    if (window !== window.top) return;
    if (!localStorage.getItem("vm_lang")) localStorage.setItem("vm_lang", l);
    localStorage.setItem("vm_theme", th);
  }, [lang, theme]);
  context.setDefaultTimeout(10000);
  const page = await context.newPage();
  page.on("dialog", dialog => void dialog.accept());
  page.on("pageerror", error => errors.push(error.message));
  // An expected refusal from the server is written to the console by the browser itself.
  page.on("console", message => { if (message.type() === "error" && !/Failed to load resource.*(401|403|404|409|ERR_FAILED)/.test(message.text())) errors.push(message.text()); });
  await page.goto(`${server.url}/${hash}`);
  await page.waitForFunction(() => window.MathKAAShell && window.KAAKlass);
  if (!hash) await page.evaluate(() => window.MathKAAShell.switchSection("live"));
  return page;
}
const act = (page, name, id) => page.locator(`#kaaklass [data-act="${name}"]${id ? `[data-id="${id}"]` : ""}`).first();
const fits = async (page, name) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${page.viewportSize().width}-${name.replace(/\W+/g, "-")}.png`, fullPage: true });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(wide <= 0, `${name}: ${wide}px too wide`);
};
async function devTeacher(page, account, name) {
  await act(page, "teacher-sign-in").click();
  await page.fill('[name="acc-account"]', account);
  await page.click('[data-form="acc-dev"] button');
  await page.fill('[name="acc-name"]', name);
  await page.locator('[name="acc-icon"][value="cube"]').check({ force: true });
  await page.click('[data-form="acc-profile"] button[type="submit"]');
}
async function studentSignUp(page, name) {
  await act(page, "acc-mode", "up").click();
  await page.fill('[name="acc-name"]', name);
  await page.locator('[name="acc-icon"][value="star"]').check({ force: true });
  await page.fill('[name="acc-password"]', "tawlı-kún-2015");
  await page.fill('[name="acc-hint"]', "mıshıǵım");
  await page.click('[data-form="acc-up"] button[type="submit"]');
  const login = await page.locator(".klass-login").textContent();
  await act(page, "acc-done").click();
  return login;
}
const putTest = page => page.evaluate(() => localStorage.setItem("mathkaa.assessment.v1", JSON.stringify({ kind: "mathkaa-assessment-backup", version: 1, data: {
  version: 1, attempts: [], questions: [], gradingScales: [], rubrics: [], preferences: { questionLayout: "single" }, assessments: [{
  version: 1, id: "test-1", title: "Bólshekler", grade: 6, subject: "mathematics", topic: "bólshek", mode: "practice", shuffle: false, timeLimitSeconds: null,
  questions: [
    { version: 1, id: "q-a", type: "single-choice", prompt: "$\\frac{1}{2}+\\frac{1}{2}$", points: 1, options: ["x", "y"], labels: { x: "2", y: "1" }, answer: "y" },
    { version: 1, id: "q-b", type: "numeric", prompt: "2 + 3 = ?", points: 1, answer: 5, tolerance: 0 }]
}] } })));

const run = async width => {
  const teacher = await open(width);
  const saved = await teacher.evaluate(() => localStorage.getItem("mathkaa.assessment.v1"));
  assert.equal(saved, null);
  await putTest(teacher);
  await fits(teacher, "offer");
  await devTeacher(teacher, `ustaz${width}`, "Aygúl");
  await act(teacher, "new-class").click();
  await teacher.fill('[name="className"]', "6-A <b>");
  await teacher.click('[data-form="create-class"] button[type="submit"]');
  const classCode = (await teacher.locator(".klass-code").textContent()).trim();
  assert.match(classCode, /^\w{3}-\w{3}$/);
  // The code, the link and the QR code are the class's.
  const classLink = await teacher.inputValue('[name="link"]');
  assert.ok(classLink.endsWith(`#klass=${classCode.replace("-", "")}`), classLink);
  await act(teacher, "board").click();
  await teacher.waitForSelector(".klass-board .klass-qr svg");
  assert.equal(await teacher.locator(".klass-board .klass-board-code").textContent(), classCode);
  if (process.env.SHOTS) await teacher.screenshot({ path: `${process.env.SHOTS}/${width}-class-board.png` });
  await teacher.click('.klass-board [data-board="close"]');

  // A student types the class code once, signs up and asks to join.
  const student = await open(width, { hash: "#kod" });
  await student.fill('[name="code"]', classCode.toLowerCase());
  await fits(student, "join");
  await student.click('[data-form="enter"] button[type="submit"]');
  await act(student, "join-sign-in").click();
  const login = await studentSignUp(student, "Aybek");
  assert.match(login, /^Aybek\d+$/);
  await act(student, "join").click();
  await student.waitForSelector("#kaaklass .klass-warning");
  await fits(student, "my class");

  // The request appears without reloading the teacher's page.
  await act(teacher, "accept").waitFor({ timeout: 25000 });
  await fits(teacher, "members");
  await act(teacher, "accept").click();
  await student.waitForSelector("#kaaklass .klass-warning", { state: "detached", timeout: 25000 });
  await teacher.fill('[name="realName"]', "Bayniyazov A.");
  await teacher.keyboard.press("Tab");
  assert.match(await teacher.evaluate(() => localStorage.getItem("mathkaa.kaaklass.names.v1")), /Bayniyazov/);

  // A test task: the class sees it by itself, and the student's copy has no answers.
  await act(teacher, "wizard").click();
  await act(teacher, "material-type", "test").click();
  await act(teacher, "choose", "test-1").click();
  await teacher.selectOption('[name="attempts"]', "2");
  await teacher.click('[data-form="create-task"] button[type="submit"]');
  await act(teacher, "try-task").waitFor();
  assert.equal(await teacher.locator('.klass-code, [name="link"]').count(), 0);
  await act(teacher, "board").click();
  assert.equal(await teacher.locator(".klass-board .klass-board-code, .klass-board .klass-qr").count(), 0);
  if (process.env.SHOTS) await teacher.screenshot({ path: `${process.env.SHOTS}/${width}-task-board.png` });
  await teacher.click('.klass-board [data-board="close"]');
  await fits(teacher, "ready");
  await act(teacher, "try-task").click();
  await act(teacher, "start-task").waitFor();
  await act(teacher, "class-page").click();
  await fits(teacher, "tasks");

  await act(student, "nav", "my").click();
  await act(student, "open-mine").waitFor();
  await fits(student, "my tasks");
  await act(student, "open-mine").click();
  const solve = async (page, option, number) => {
    await act(page, "start-task").click();
    await page.locator(`#sinaw-professional [data-response][value="${option}"]`).check();
    await page.click('#sinaw-professional [data-action="next"]');
    await page.fill('#sinaw-professional input[name="response"]', number);
    await page.click('#sinaw-professional [data-action="submit"]');
    await page.waitForSelector("#kaaklass .klass-marks");
  };
  await solve(student, "o2", "7");
  assert.equal(await student.locator(".klass-result b").textContent(), "50%");
  assert.ok(!/"submittedAt":\d/.test(await student.evaluate(() => localStorage.getItem("mathkaa.assessment.v1") ?? "")), "no false result in KAASınaw");
  await fits(student, "result");

  // The second one joins by the class link and loses the internet at the end.
  const second = await open(width, { hash: classLink.slice(classLink.indexOf("#")) });
  await act(second, "join-sign-in").click();
  await studentSignUp(second, "Dana");
  await act(second, "join").click();
  await act(teacher, "tab", "students").click();
  await act(teacher, "accept").click({ timeout: 25000 });
  await act(second, "nav", "my").click();
  await act(second, "open-mine").click();
  await act(second, "start-task").click();
  await second.locator('#sinaw-professional [data-response][value="o2"]').check();
  await second.click('#sinaw-professional [data-action="next"]');
  await second.fill('#sinaw-professional input[name="response"]', "5");
  await second.route("**/api/**", route => route.abort());
  await second.click('#sinaw-professional [data-action="submit"]');
  await act(second, "send-again").waitFor();
  await second.unroute("**/api/**");
  await act(second, "send-again").click();
  await second.waitForSelector("#kaaklass .klass-marks");
  assert.equal(await second.locator(".klass-result b").textContent(), "100%");
  // The next pupil on the same computer finds nothing of this one's.
  await act(second, "nav", "account").click();
  await act(second, "acc-out").click();
  await act(second, "nav", "enter").click();
  assert.equal(await second.locator('[data-act="open-recent"]').count(), 0);

  // Results arrive by themselves.
  await act(teacher, "tab", "results").click();
  await teacher.waitForSelector(".klass-sheet tbody tr:nth-child(2)");
  const table = await teacher.locator(".klass-sheet tbody").innerText();
  assert.ok(/Aybek/.test(table) && /Bayniyazov A\./.test(table) && /Dana/.test(table), table);
  assert.deepEqual(await teacher.locator("[data-sheet]").evaluateAll(items => items.map(item => item.value)), ["50", "100"]);
  await fits(teacher, "results");
  await act(teacher, "answers").click();
  await teacher.waitForSelector("[data-answers] li:nth-child(2)");
  assert.match(await teacher.locator("[data-answers] li:nth-child(2)").innerText(), /✗ 7[\s\S]*5/);
  await fits(teacher, "answers");
  await teacher.locator("[data-sheet]").first().fill("65");
  await teacher.keyboard.press("Tab");
  await teacher.waitForFunction(() => /83%/.test(document.querySelector("[data-summary]").textContent));
  const [download] = await Promise.all([teacher.waitForEvent("download"), act(teacher, "export-sheet").click()]);
  const csv = await readFile(await download.path(), "utf8");
  assert.ok(csv.startsWith("\ufeff") && csv.includes('"Aybek";"Bayniyazov A.";"+";"65"') && csv.includes('"Dana"'), csv);

  // The mark journal has this class and its members, with the real name the teacher wrote down.
  await act(teacher, "class-journal").click();
  await teacher.waitForSelector(".baha-nav");
  await teacher.click('.baha-nav [data-id="class"]');
  const classId = await teacher.locator('#klass-journal [name="groupId"] option').nth(1).getAttribute("value");
  await teacher.selectOption('#klass-journal [name="groupId"]', classId);
  await teacher.waitForSelector(".baha-people");
  assert.match(await teacher.locator(".baha-people").innerText(), /Bayniyazov A\./);
  await teacher.fill('#klass-journal [name="title"]', "Oral");
  await teacher.fill('#klass-journal [name="maximum"]', "10");
  await teacher.fill('#klass-journal [name="rows.0.earned"]', "9");
  await teacher.click('#klass-journal [data-form="class"] button[type="submit"]');
  await teacher.waitForSelector('.baha-sheet td:has-text("90%")');
  await fits(teacher, "journal");
  await act(teacher, "nav", "classes").click();
  await act(teacher, "open-class").first().click();
  await teacher.click('.klass-tabs [data-id="results"]');
  await act(teacher, "to-journal").click();
  await teacher.waitForSelector('.baha-sheet td:has-text("65%")');
  assert.match(await teacher.locator(".baha-sheet tbody").innerText(), /Bayniyazov A\./);
  await act(teacher, "nav", "classes").click();
  await act(teacher, "open-class").first().click();
  await teacher.click('.klass-tabs [data-id="results"]');
  await teacher.waitForSelector(".klass-sheet");

  // Every language and the dark theme, with the open page kept.
  for (const lang of ["uz", "ru", "kaa"]) {
    await teacher.evaluate(value => { document.documentElement.lang = value; }, lang);
    await teacher.waitForSelector(".klass-sheet");
    await fits(teacher, `results ${lang}`);
  }

  // Signing in again with the login, after a wrong password.
  await act(student, "nav", "account").click();
  await fits(student, "account");
  await act(student, "acc-out").click();
  await act(student, "acc-role", "student").click();
  await student.fill('[name="acc-login"]', login);
  await student.fill('[name="acc-password"]', "nadurıs-parol");
  await student.click('[data-form="acc-in"] button[type="submit"]');
  await student.waitForSelector("#kaaklass .klass-notice.is-error:not([hidden])");
  await student.fill('[name="acc-password"]', "tawlı-kún-2015");
  await student.click('[data-form="acc-in"] button[type="submit"]');
  await student.waitForSelector("#kaaklass .klass-score");
  assert.equal(await student.locator(".klass-score").first().textContent(), "65%");

  // KAASat questions go out as a test too, and their result arrives by itself.
  await act(teacher, "wizard").click();
  await act(teacher, "material-type", "sat").click();
  await act(teacher, "choose", "kaasat_practice_1-module1").click();
  await act(teacher, "sat-none").click();
  for (const id of ["t1_m1_q1", "t1_m1_q4"]) await teacher.check(`[name="satQuestion"][value="${id}"]`);
  await fits(teacher, "kaasat questions");
  await teacher.click('[data-form="sat-pick"] button[type="submit"]');
  await teacher.click('[data-form="create-task"] button[type="submit"]');
  await act(teacher, "try-task").waitFor();
  await act(student, "nav", "my").click();
  await student.locator("#kaaklass .klass-row", { hasText: "KAASat" }).locator('[data-act="open-mine"]').click();
  await solve(student, "o2", "121");
  assert.equal(await student.locator(".klass-result b").textContent(), "50%");
  await act(teacher, "class-page").click();
  await act(teacher, "tab", "results").click();
  // The page still shows the task looked at last; the newest one is first in the list.
  await teacher.selectOption('[name="resultTask"]', { index: 0 });
  await teacher.waitForFunction(() => document.querySelector("#kaaklass [data-sheet]")?.value === "50");
  await act(teacher, "answers").click();
  assert.match(await teacher.locator("[data-answers] li:nth-child(2)").innerText(), /✗ 121[\s\S]*122/);
  await fits(teacher, "kaasat answers");
  for (const page of [teacher, student, second]) await page.context().close();
};

// A lab, a forgotten password, a temporary one from the administrator, dark theme.
const runAccounts = async width => {
  const admin = await open(width, { theme: "dark", lang: "ru" });
  await devTeacher(admin, "admin", "Админ");
  await act(admin, "new-class").click();
  await admin.fill('[name="className"]', "7-Б");
  await admin.click('[data-form="create-class"] button[type="submit"]');
  const link = await admin.inputValue('[name="link"]');
  await act(admin, "wizard").click();
  await act(admin, "material-type", "lab").click();
  await act(admin, "choose", "LAB-001").click();
  await act(admin, "add-file").click();
  await admin.fill('[name="fileUrl"]', "https://drive.google.com/file/d/abc");
  await admin.click('[data-form="create-task"] button[type="submit"]');

  const pupil = await open(width, { theme: "dark", hash: link.slice(link.indexOf("#")) });
  await act(pupil, "join-sign-in").click();
  await act(pupil, "acc-mode", "up").click();
  // A reminder that gives the password away is refused.
  await pupil.fill('[name="acc-name"]', "Dana");
  await pupil.fill('[name="acc-password"]', "qarlıǵash77");
  await pupil.fill('[name="acc-hint"]', "qarlıǵash quslar");
  await pupil.click('[data-form="acc-up"] button[type="submit"]');
  await pupil.waitForSelector("#kaaklass .klass-notice.is-error:not([hidden])");
  await fits(pupil, "dark sign up");
  await pupil.fill('[name="acc-hint"]', "qus");
  await pupil.click('[data-form="acc-up"] button[type="submit"]');
  const login = await pupil.locator(".klass-login").textContent();
  await act(pupil, "acc-done").click();
  await act(pupil, "join").click();
  await act(admin, "class-page").click();
  await act(admin, "tab", "students").click();
  await act(admin, "accept").click({ timeout: 25000 });
  await act(pupil, "nav", "my").click();
  await act(pupil, "open-mine").click();
  assert.equal(await pupil.locator(".klass-files a").getAttribute("href"), "https://drive.google.com/file/d/abc");
  await act(pupil, "start-task").click();
  await pupil.click("#kaalabViewerCloseBtn");
  await pupil.click('#klassReturnBar [data-return="open"]');
  await act(pupil, "finish-task").click();
  await pupil.waitForFunction(() => !document.querySelector('[data-act="send-again"]') && document.querySelector("#kaaklass .klass-result b"));
  await fits(pupil, "dark lab");
  await act(pupil, "nav", "account").click();
  await act(pupil, "acc-out").click();
  await act(pupil, "acc-role", "student").click();
  await act(pupil, "acc-mode", "forgot").click();
  await pupil.fill('[name="acc-login"]', login);
  await pupil.click('[data-form="acc-hint"] button[type="submit"]');
  assert.equal(await pupil.locator(".klass-result strong").textContent(), "qus");
  await fits(pupil, "dark forgot");

  await act(admin, "nav", "account").click();
  await admin.fill('[name="acc-resetLogin"]', login);
  await admin.click('[data-form="acc-reset"] button[type="submit"]');
  const temporary = await admin.locator('[data-form="acc-reset"] .klass-login').textContent();
  await fits(admin, "dark admin");
  await act(pupil, "acc-mode", "in").click();
  await pupil.fill('[name="acc-login"]', login);
  await pupil.fill('[name="acc-password"]', temporary);
  await pupil.click('[data-form="acc-in"] button[type="submit"]');
  await pupil.fill('[data-form="acc-password"] [name="acc-password"]', temporary);
  await pupil.fill('[name="acc-newPassword"]', "jańa-parol-9");
  await pupil.fill('[name="acc-hint"]', "bulaq");
  await pupil.click('[data-form="acc-password"] button[type="submit"]');
  await pupil.waitForFunction(() => document.querySelector('.klass-nav [data-id="my"][aria-current="page"]'));

  // The session ends with the tab unless the person asks to stay, and never goes into a saved file.
  assert.equal(await pupil.evaluate(() => localStorage.getItem("mathkaa.session.v1")), null);
  await pupil.reload();
  await pupil.waitForFunction(() => document.querySelector("#kaaklass .klass-nav-account")?.textContent.includes("Dana"));

  // Every width uses the one administrator account, so deleting it also makes room for the next.
  await act(admin, "acc-delete").click();
  await act(admin, "acc-role", "teacher").waitFor();
  for (const page of [admin, pupil]) await page.context().close();
};

// A worksheet: written once, answered by the student in an own copy, given back, marked.
const runSheets = async width => {
  const teacher = await open(width);
  await devTeacher(teacher, `jumis${width}`, "Aygúl");
  await act(teacher, "new-class").click();
  await teacher.fill('[name="className"]', "7-A");
  await teacher.click('[data-form="create-class"] button[type="submit"]');
  const link = await teacher.inputValue('[name="link"]');
  const student = await open(width, { hash: link.slice(link.indexOf("#")), theme: "dark" });
  await act(student, "join-sign-in").click();
  await studentSignUp(student, "Aybek");
  await act(student, "join").click();
  // On a slow connection the teacher moves on before the answer comes, and must stay on the new page.
  let accepted;
  const slow = new Promise(resolve => { accepted = resolve; });
  await teacher.route(/\/members\//, async route => { await slow; await route.continue(); });
  await act(teacher, "accept").click({ timeout: 25000 });

  await act(teacher, "wizard").click();
  const answered = teacher.waitForResponse(/\/members\//);
  accepted();
  await (await answered).finished();
  await teacher.waitForTimeout(300);
  await teacher.unroute(/\/members\//);
  await act(teacher, "material-type", "sheet").click();
  await act(teacher, "sheet-new").click();
  await teacher.fill('[name="sheet-title"]', "Teńlemeler <i>");
  await teacher.fill('[name="sheet-intro"]', "Hár bir teńlemeni sheshiń.");
  await teacher.locator('[name="sheet-prompt"]').first().fill("$\\frac{x}{2} = 3$, x = ?");
  await teacher.waitForSelector(".klass-sheet-preview .katex");
  await act(teacher, "sheet-add-item").click();
  await teacher.locator('[name="sheet-prompt"]').nth(1).fill("$x^2 = 9$ teńlemesin sheshiw jolın jazıń");
  await teacher.locator('[name="sheet-long"]').nth(1).check();
  await fits(teacher, "sheet editor");
  await teacher.click('[data-form="sheet-save"] button[type="submit"]');
  await teacher.click('[data-form="create-task"] button[type="submit"]');
  await act(teacher, "try-task").click();
  await teacher.waitForSelector('#kaaklass [name="sheet-answer"]');
  await act(teacher, "class-page").click();

  await act(student, "nav", "my").click();
  await act(student, "open-mine").click();
  const answer = student.locator('#kaaklass [name="sheet-answer"]');
  // A slow connection: an earlier copy must not show, or be typed into, while the new one is on its way.
  await student.route("**/copy", async route => {
    await new Promise(resolve => setTimeout(resolve, 400));
    await route.continue();
  });
  await answer.first().fill("6");
  await answer.nth(1).fill("x = 3 ");
  await act(student, "sheet-symbol", "√").click();
  assert.equal(await answer.nth(1).inputValue(), "x = 3 √");
  await student.evaluate(() => { document.documentElement.lang = "ru"; });
  assert.equal(await answer.first().inputValue(), "6", "the language switch keeps the answers");
  await fits(student, "sheet dark");
  // Leaving the page saves the copy on the server and clears the local one.
  await act(student, "nav", "my").click();
  await student.waitForFunction(() => localStorage.getItem("mathkaa.kaaklass.drafts.v1") === "{}");

  await act(teacher, "tab", "results").click();
  await act(teacher, "copy-open").click();
  assert.match(await teacher.locator("[data-copy]").innerText(), /x = 3 √/);
  assert.equal(await teacher.locator('[name="copy-mark"]').count(), 0, "unfinished work gets no mark");
  await act(teacher, "copy-close").click();

  // Answers typed without the internet are not lost, and the work goes out later.
  await act(student, "nav", "my").click();
  await act(student, "open-mine").click();
  assert.equal(await answer.count(), 0, "the copy is loading");
  await answer.nth(1).fill("x = 4");
  // Opened again before the last save has finished: what was typed is still there.
  await act(student, "nav", "my").click();
  await act(student, "open-mine").click();
  await answer.nth(1).waitFor();
  assert.equal(await answer.nth(1).inputValue(), "x = 4");
  await student.route("**/api/**", route => route.abort());
  await answer.nth(1).fill("x = 3");
  await act(student, "sheet-hand-in").click();
  await act(student, "send-again").waitFor();
  assert.equal(await answer.count(), 0);
  await student.unroute("**/api/**");
  await act(student, "send-again").click();
  await act(student, "send-again").waitFor({ state: "detached" });
  await fits(student, "sheet sent");

  await act(teacher, "copy-open").waitFor();
  await act(teacher, "tab", "results").click();
  await teacher.waitForSelector(".klass-sheet .klass-review");
  await act(teacher, "copy-open").click();
  await teacher.fill('[name="copy-comment"]', "Ekinshi sheshim de bar <b>");
  await fits(teacher, "sheet review");
  await act(teacher, "copy-back").click();
  await teacher.waitForFunction(() => !document.querySelector('[name="copy-mark"]'));

  await act(student, "nav", "my").click();
  await act(student, "open-mine").click();
  await student.waitForSelector("#kaaklass .klass-comment");
  assert.match(await student.locator(".klass-comment").innerText(), /Ekinshi sheshim de bar <b>/);
  assert.equal(await answer.nth(1).inputValue(), "x = 3");
  await answer.nth(1).fill("x = 3, x = -3");
  await act(student, "sheet-hand-in").click();
  await student.waitForSelector("#kaaklass .klass-result");

  await act(teacher, "tab", "results").click();
  await teacher.waitForSelector(".klass-sheet .klass-review");
  await act(teacher, "copy-open").click();
  await teacher.fill('[name="copy-mark"]', "95");
  await teacher.fill('[name="copy-comment"]', "Jaqsı!");
  await teacher.click('[data-form="copy-save"] button[type="submit"]');
  await teacher.waitForFunction(() => document.querySelector("[data-sheet]").value === "95");
  for (const lang of ["uz", "ru", "kaa"]) {
    await teacher.evaluate(value => { document.documentElement.lang = value; }, lang);
    await teacher.waitForSelector("[data-copy]");
    await fits(teacher, `sheet results ${lang}`);
  }
  await act(student, "nav", "my").click();
  await student.waitForFunction(() => document.querySelector("#kaaklass .klass-score")?.textContent === "95%");
  await act(student, "open-mine").click();
  await student.waitForFunction(() => /95%[\s\S]*Jaqsı!/.test(document.querySelector("#kaaklass").innerText));
  for (const page of [teacher, student]) await page.context().close();
};

let failed = 0;
for (const [name, scenario] of [["classes and results", run], ["accounts and passwords", runAccounts], ["worksheets", runSheets]]) if (only.test(name)) for (const width of widths) {
  try {
    await scenario(width);
    assert.deepEqual(errors.splice(0), []);
    console.log(`PASS ${width}px KAAKlass server: ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL ${width}px ${name}\n${error.stack}\n${errors.splice(0).join("\n")}`);
  }
}
await browser.close();
await server.close();
process.exit(failed ? 1 : 0);
