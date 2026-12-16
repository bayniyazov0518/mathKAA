import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator, compile } from "../engine/validator.mjs";
import { LessonLoader } from "../engine/loader.mjs";
import { LessonState, bindNavigation } from "../engine/state.mjs";
import { digits, terms, split } from "../models/number-models.mjs";
import { createSyntheticLessonPackage } from "./synthetic-fixture.mjs";

const j = (n) => JSON.parse(fs.readFileSync(new URL("../data/" + n + ".json", import.meta.url), "utf8"));
const schema = j("LESSON_SCHEMA");
const reg = j("MODEL_REGISTRY");
const validate = createValidator(schema, reg);
const pkg = createSyntheticLessonPackage();
const lesson = pkg.lessons[0];

test("synthetic package validates cleanly against schema and registry", () => {
  assert.equal(validate(pkg), pkg);
  assert.equal(lesson.slides.length, 12);
  assert.equal(lesson.status.publication, "draft");
});

for (const [name, mut] of [
  ["version", (x) => (x.schemaVersion = "9")],
  ["missing locale", (x) => delete x.lessons[0].titles.ru],
  ["extra property", (x) => (x.extra = true)],
  ["script", (x) => (x.lessons[0].slides[0].mathData.test = "<SCRIPT>alert(1)</SCRIPT>")],
  ["duplicate slide", (x) => (x.lessons[0].slides[1].slideId = x.lessons[0].slides[0].slideId)],
  ["template", (x) => (x.lessons[0].slides[0].template = "invalid")],
  ["model", (x) => (x.lessons[0].slides[2].model.initialParams.count = 11)],
  ["model version", (x) => (x.lessons[0].slides[2].model.version = "2.0.0")],
  ["PDF mismatch", (x) => (x.lessons[0].pdfPages0Based[0] = 1)],
  ["choice", (x) => (x.lessons[0].slides[10].interactiveItems[0].expectedAnswer = 9)],
  ["array parity", (x) => x.lessons[0].objectives.ru.pop()]
]) {
  test("validator rejects " + name, () => {
    const copy = structuredClone(pkg);
    mut(copy);
    assert.throws(() => validate(copy));
  });
}

test("unknown schema keyword fails closed", () => {
  assert.throws(() => compile({ type: "string", format: "email" }));
});

test("number model place value decomposition bounds", () => {
  assert.deepEqual(digits(123456), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(digits(502040), [5, 0, 2, 0, 4, 0]);
  assert.deepEqual(terms(600040), [600000, 0, 0, 0, 40, 0]);
  assert.deepEqual(split(502040), [502000, 40]);
  for (let n = 0; n < 1000000; n += 1999) {
    assert.equal(
      terms(n).reduce((a, b) => a + b, 0),
      n
    );
  }
  assert.throws(() => digits(1000000));
});

test("storage state persistence, clamping, and reset", () => {
  let raw;
  const storage = { getItem: () => raw, setItem: (_, v) => (raw = v) };
  const s = new LessonState(lesson, storage);
  s.prev();
  assert.equal(s.index, 0);
  s.go(99);
  assert.equal(s.index, 11);
  s.go(4);
  s.reveal();
  s.locale("ru");
  s.theme("dark");
  s.save();
  const restored = new LessonState(lesson, storage);
  assert.equal(restored.index, 4);
  assert.equal(restored.value.locale, "ru");
  assert.equal(restored.value.theme, "dark");
  assert.equal(restored.value.reveal[restored.slide.slideId], 1);
  restored.reset();
  assert.equal(restored.value.reveal[restored.slide.slideId], undefined);
});

test("storage handles denied writes and corrupt JSON gracefully", () => {
  const s = new LessonState(lesson, {
    getItem: () => "{",
    setItem: () => {
      throw new Error("denied");
    }
  });
  assert.equal(s.index, 0);
  assert.equal(s.save(), false);
});

test("navigation bind and unbind across 100 cycles without listener leak", () => {
  const target = new EventTarget();
  const s = new LessonState(lesson);
  let count = 0;
  for (let i = 0; i < 100; i++) bindNavigation(target, s, () => count++)();
  const ev = new Event("keydown", { cancelable: true });
  Object.defineProperty(ev, "key", { value: "ArrowRight" });
  target.dispatchEvent(ev);
  assert.equal(count, 0);
  const off = bindNavigation(target, s, () => count++);
  target.dispatchEvent(ev);
  assert.equal(count, 1);
  off();
});

test("loader deduplicates cache, protects URL traversal, and clones payloads", async () => {
  let n = 0;
  const loader = new LessonLoader({
    base: "https://example.org/mathkaa/",
    fetcher: async () => {
      n++;
      return { ok: true, json: async () => pkg };
    },
    decode: validate
  });
  await Promise.all([loader.load("chapter.json"), loader.load("chapter.json")]);
  const copy = await loader.load("chapter.json");
  copy.lessons.length = 0;
  assert.equal((await loader.load("chapter.json")).lessons.length, 1);
  assert.equal(n, 1);
  for (const path of ["../secret.json", "https://example.org/a.json", "%2e%2e/a.json"]) {
    assert.throws(() => loader.url(path));
  }
});

test("loader retries after HTTP 404 failure", async () => {
  let n = 0;
  const loader = new LessonLoader({
    base: "https://example.org/",
    fetcher: async () => (++n === 1 ? { ok: false, status: 404 } : { ok: true, json: async () => pkg })
  });
  await assert.rejects(loader.load("x.json"), /404/);
  assert.equal((await loader.load("x.json")).lessons.length, 1);
});

test("loader aborts single subscriber without breaking shared inflight fetch", async () => {
  let resolve;
  const loader = new LessonLoader({
    base: "https://example.org/",
    fetcher: () => new Promise((r) => (resolve = r))
  });
  const c = new AbortController();
  const a = loader.load("a.json", { signal: c.signal });
  const b = loader.load("a.json");
  await Promise.resolve();
  c.abort();
  await assert.rejects(a, { name: "AbortError" });
  resolve({ ok: true, json: async () => pkg });
  assert.equal((await b).lessons.length, 1);
});
