import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";

const root = new URL("../modules/shared/assessment/", import.meta.url);
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.QA_PLAYWRIGHT_PATH || "playwright");
const server = createServer(async (request, response) => {
  try {
    if (request.url === "/") {
      response.writeHead(200, { "Content-Type": "text/html" }).end("<!doctype html><title>Assessment browser tests</title>");
      return;
    }
    const file = /^\/(answers|attempt|grading|model|storage)\.mjs$/.exec(request.url);
    if (!file) {
      response.writeHead(404).end();
      return;
    }
    const moduleBytes = await readFile(new URL(file[1] + ".mjs", root));
    response.writeHead(200, {
      "Content-Type": "text/javascript",
      "Access-Control-Allow-Origin": "*"
    }).end(moduleBytes);
  } catch {
    response.writeHead(500).end();
  }
});

await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const origin = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.QA_BROWSER_EXECUTABLE, headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin);
  const saved = await page.evaluate(async () => {
    const storage = await import("/storage.mjs");
    const engine = await import("/attempt.mjs");
    const store = storage.assessmentStore(() => localStorage);
    const question = { version: 1, id: "q1", type: "fraction", points: 2, prompt: "Simplify", answer: "2/3" };
    const draft = {
      version: 1, id: "practice", title: "Fractions", grade: 6, subject: "Math", topic: "Fractions",
      mode: "practice", shuffle: false, timeLimitSeconds: 10, questions: [question]
    };
    const attempt = engine.saveAnswer(engine.startAttempt(draft, { id: "try-1", now: 1000 }), "q1", "4/6", 2000);
    localStorage.setItem("vm_diag_history", '[{"score":"1/2"}]');
    const original = store.read();
    return store.save({ ...original.data, assessments: [draft], attempts: [attempt] }, original.revision).status;
  });
  assert.equal(saved, "ok");
  await page.reload();
  const result = await page.evaluate(async () => {
    const storage = await import("/storage.mjs");
    const engine = await import("/attempt.mjs");
    const { data } = storage.assessmentStore(() => localStorage).read();
    const [attempt] = storage.importBackup(storage.exportBackup(data)).attempts;
    return {
      remaining: engine.remainingSeconds(attempt, 3000),
      percent: engine.resultFor(engine.submitAttempt(attempt, 3000)).percent,
      legacy: localStorage.getItem("vm_diag_history")
    };
  });
  assert.deepEqual(result, { remaining: 8, percent: 100, legacy: '[{"score":"1/2"}]' });
  console.log("PASS assessment modules load in Chromium, save and resume across reload, and preserve the legacy key");

  await page.evaluate(() => {
    const frame = document.createElement("iframe");
    frame.id = "denied";
    frame.setAttribute("sandbox", "allow-scripts");
    frame.srcdoc = "<!doctype html><title>Storage denied</title>";
    document.body.append(frame);
  });
  const iframe = await page.locator("#denied").elementHandle();
  const denied = await (await iframe.contentFrame()).evaluate(async url => {
    const storage = await import(url + "/storage.mjs");
    const store = storage.assessmentStore(() => localStorage);
    return [store.read().status, store.save(storage.emptyAssessmentData(), null).status];
  }, origin);
  assert.deepEqual(denied, ["unavailable", "unavailable"]);
  assert.deepEqual(errors, []);
  console.log("PASS denied storage in a real opaque-origin frame returns recoverable statuses without page errors");
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
