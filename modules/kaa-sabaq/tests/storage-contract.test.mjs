import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LessonState } from "../engine/state.mjs";
import { createSyntheticLessonPackage } from "./synthetic-fixture.mjs";

const lesson = createSyntheticLessonPackage().lessons[0];
const source = fs.readFileSync(new URL("../../../core/storage.js", import.meta.url), "utf8");

function env(initial = {}) {
  const m = new Map(Object.entries(initial));
  let denial = false;
  let quota = false;
  const localStorage = {
    getItem(k) {
      if (denial) throw new Error("blocked");
      return m.get(k) ?? null;
    },
    setItem(k, v) {
      if (quota) {
        const e = new Error("quota");
        e.name = "QuotaExceededError";
        throw e;
      }
      m.set(k, String(v));
    },
    removeItem: (k) => m.delete(k)
  };
  const document = { body: null, addEventListener() {} };
  const window = { localStorage };
  vm.runInNewContext(source, { window, document });
  return {
    m,
    api: window.MathKAAStorage,
    deny: () => (denial = true),
    quota: () => (quota = true)
  };
}

const key = "mathkaa.sab002.preview.v1." + lesson.id;

test("real core API persists and restores", () => {
  const e = env({ unrelated: "keep" });
  const s = new LessonState(lesson, e.api);
  s.go(4);
  s.locale("ru");
  s.theme("dark");
  s.reveal();
  assert.equal(s.save(), true);
  const r = new LessonState(lesson, e.api);
  assert.equal(r.index, 4);
  assert.equal(r.value.locale, "ru");
  assert.equal(r.value.theme, "dark");
  assert.equal(r.value.reveal[r.slide.slideId], 1);
  assert.equal(e.m.get("unrelated"), "keep");
});

test("invalid bytes preserved, fallback save is false", () => {
  const e = env({ [key]: "{broken" });
  const s = new LessonState(lesson, e.api);
  assert.equal(s.index, 0);
  assert.equal(e.api.status(key), "invalid");
  assert.equal(s.save(), false);
  assert.equal(e.m.get(key), "{broken");
});

test("invalid version preserved", () => {
  const raw = JSON.stringify({ version: 99, lessonId: lesson.id });
  const e = env({ [key]: raw });
  const s = new LessonState(lesson, e.api);
  assert.equal(s.save(), false);
  assert.equal(e.m.get(key), raw);
});

test("storage denial stays in memory", () => {
  const e = env();
  e.deny();
  const s = new LessonState(lesson, e.api);
  s.go(2);
  assert.equal(s.save(), false);
  assert.equal(e.api.status(key), "unavailable");
  assert.equal(new LessonState(lesson, e.api).index, 2);
  assert.equal(e.m.has(key), false);
});

test("quota is reported", () => {
  const e = env();
  const s = new LessonState(lesson, e.api);
  e.quota();
  assert.equal(s.save(), false);
  assert.equal(e.api.status(key), "quota");
});

test("concurrent external change remains intact", () => {
  const e = env();
  const s = new LessonState(lesson, e.api);
  assert.equal(s.save(), true);
  e.m.set(key, "external bytes");
  s.go(3);
  assert.equal(s.save(), false);
  assert.equal(e.api.status(key), "conflict");
  assert.equal(e.m.get(key), "external bytes");
});
