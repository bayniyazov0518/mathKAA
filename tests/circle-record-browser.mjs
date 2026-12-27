// The record of the Circle Board in a real browser with the local server.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { startLocalServer } from "../klass-server/dev.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const errors = [];

async function open(server, width, { lang = "kaa", theme = "light" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  await context.route(url => url.origin !== server.url, route => route.abort());
  await context.addInitScript(([l, th]) => {
    if (window !== window.top) return;
    localStorage.setItem("vm_lang", l);
    localStorage.setItem("vm_theme", th);
  }, [lang, theme]);
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  page.on("dialog", dialog => void dialog.accept());
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(server.url, { waitUntil: "domcontentloaded" });
  await page.locator("#orayCircleRecord").waitFor();
  return page;
}
async function draw(page, rough) {
  const board = page.locator("#orayCircleSvg");
  await board.scrollIntoViewIfNeeded();
  const box = await board.boundingBox();
  const radius = Math.min(box.width, box.height) * 0.35;
  const at = i => {
    const angle = 2 * Math.PI * i / 60;
    const r = radius * (1 + rough * Math.sin(3 * angle));
    return [box.x + box.width / 2 + r * Math.cos(angle), box.y + box.height / 2 + r * Math.sin(angle)];
  };
  await page.mouse.move(...at(0));
  await page.mouse.down();
  for (let i = 1; i <= 60; i++) await page.mouse.move(...at(i));
  const answered = page.waitForResponse(answer => answer.url().endsWith("/records/circle") && answer.request().method() === "GET");
  await page.mouse.up();
  await answered;
}
const shot = async (page, name) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/record-${name}.png` });
};
const fits = async (page, name) => {
  await shot(page, name);
  const { wide, cut } = await page.evaluate(() => {
    const form = document.querySelector("#orayCircleForm");
    return { wide: document.documentElement.scrollWidth - innerWidth, cut: form.scrollHeight - form.clientHeight };
  });
  assert.ok(wide <= 0 && cut <= 0, `${name}: ${wide}px too wide, ${cut}px cut off`);
};

async function run(width) {
  const server = await startLocalServer({ port: 0, database: ":memory:", settings: { PEPPER: "browser-test-pepper-0123456789abcdef" } });
  const form = page => page.locator("#orayCircleForm");
  const value = page => page.locator("#orayCircleRecordValue").textContent();
  const name = page => page.locator("#orayCircleRecordName");
  try {
    const page = await open(server, width);
    assert.equal(await value(page), "–");
    await draw(page, 0.05);
    await form(page).waitFor();
    assert.match(await page.locator("#orayCircleFormTitle").textContent(), /^Jańa rekord! \d+(,\d)?%$/);
    assert.equal(await page.evaluate(() => document.activeElement.id), "orayCircleName");
    await fits(page, `${width}-form`);
    await page.fill("#orayCircleName", "<b>");
    await page.click("#orayCircleSave");
    await page.waitForFunction(() => document.querySelector("#orayCircleFormError").textContent);
    await fits(page, `${width}-error`);
    await page.fill("#orayCircleName", "Aybek");
    await page.click("#orayCircleSave");
    await form(page).waitFor({ state: "hidden" });
    assert.equal(await name(page).textContent(), "Aybek");
    await fits(page, `${width}-saved`);

    // Another visitor sees it. A worse circle asks nothing.
    const other = await open(server, width, { lang: "ru", theme: "dark" });
    await other.waitForFunction(() => document.querySelector("#orayCircleRecordName").textContent === "Aybek");
    await draw(other, 0.1);
    assert.equal(await form(other).isVisible(), false);
    await draw(other, 0.02);
    await form(other).waitFor();
    await fits(other, `${width}-ru-dark`);
    // Meanwhile the first visitor beats that too.
    await draw(page, 0.01);
    await form(page).waitFor();
    await page.fill("#orayCircleName", "Gúlnara Berdimuratova".slice(0, 20));
    await page.keyboard.press("Enter");
    await form(page).waitFor({ state: "hidden" });
    await fits(page, `${width}-long-name`);
    await other.fill("#orayCircleName", "Timur");
    await other.click("#orayCircleSave");
    await other.waitForFunction(() => /рекорд раньше/.test(document.querySelector("#orayCircleFormError").textContent));
    await other.keyboard.press("Escape");
    await form(other).waitFor({ state: "hidden" });
    assert.match(await name(other).textContent(), /^Gúlnara/);

    // In fullscreen the question is on top of the board; Escape in it closes only the question.
    assert.equal(await other.locator("#orayCircleRecordDelete").isVisible(), false);
    await other.click("#orayCircleFsBtn");
    await other.waitForFunction(() => document.fullscreenElement?.id === "orayCircleCard");
    await draw(other, 0);
    await form(other).waitFor();
    await fits(other, `${width}-fullscreen`);
    await other.click("#orayCircleFormClose");
    assert.equal(await form(other).isVisible(), false);

    // The administrator deletes a record, and the one before comes back.
    await page.evaluate(() => window.KAAKlassServer.signInWith({ account: "admin" }, { profile: { role: "teacher", name: "Admin", icon: "cube" } }));
    await fits(page, `${width}-admin`);
    await page.click("#orayCircleRecordDelete");
    await page.waitForFunction(() => document.querySelector("#orayCircleRecordName").textContent === "Aybek");

    // Without the internet the card goes back to the visitor's own best.
    await page.context().setOffline(true);
    const best = page.locator("#orayCircleOwn");
    await page.locator('[data-lang="uz"]').click();
    await best.waitFor();
    assert.match(await page.locator("#orayCircleBest").textContent(), /^\d+%$/);
    await Promise.all([page.context().close(), other.context().close()]);
    console.log(`PASS circle record at ${width}px`);
  } finally {
    await server.close();
  }
}

const widths = (process.env.WIDTHS ?? "360,1440").split(",").map(Number);
const results = await Promise.allSettled(widths.map(run));
await browser.close();
for (const { reason } of results) if (reason) console.error(`FAIL ${reason.stack}`);
if (errors.length) console.error(`FAIL page errors\n${errors.join("\n")}`);
process.exit(errors.length || results.some(result => result.status === "rejected") ? 1 : 0);
