import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LessonState } from "../engine/state.mjs";
import { createValidator } from "../engine/validator.mjs";
import { ModelHost } from "../engine/model-host.mjs";
import {
  AlgEvalError,
  evaluateAlgebraExpr,
  evaluateAlgebraSteps,
  algebraExprSvg,
  createG6AlgebraModel
} from "../models/g6-ch01-algebra-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

function storageEnv(initial = {}) {
  const m = new Map(Object.entries(initial));
  const localStorage = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k)
  };
  const window = { localStorage };
  vm.runInNewContext(read("../../../core/storage.js"), { window, document: { body: null, addEventListener() {} } });
  return { m, api: window.MathKAAStorage };
}

test("SAB-025A: CURRICULUM_MAP & manifest include 6 G6 chapters, 22 planned/available topics, preserving G5 exact counts", () => {
  const cm = j("../data/CURRICULUM_MAP.json");
  const manifest = j("../data/manifest.json");
  const reg = j("../data/MODEL_REGISTRY.json");

  const g5Chapters = cm.chapters.filter((c) => c.chapterId.startsWith("G05-"));
  const g6Chapters = cm.chapters.filter((c) => c.chapterId.startsWith("G06-"));
  const g5Topics = cm.topics.filter((t) => t.grade === 5);
  const g6Topics = cm.topics.filter((t) => t.grade === 6);

  assert.equal(g5Chapters.length, 13);
  assert.equal(g5Topics.length, 65);
  assert.equal(g6Chapters.length, 10);
  assert.equal(g6Topics.length, 36);

  // All G06-P01 Chapter I-VI topics (22) + G06-P02 Chapters VII-X (14) are approved & published in manifest
  const publishedTopics = g6Topics.filter((t) =>
    [
      "G06-P01-C01",
      "G06-P01-C02",
      "G06-P01-C03",
      "G06-P01-C04",
      "G06-P01-C05",
      "G06-P01-C06",
      "G06-P02-C07",
      "G06-P02-C08",
      "G06-P02-C09",
      "G06-P02-C10"
    ].includes(t.chapterId) && t.status.publication === "approved"
  );
  assert.equal(publishedTopics.length, 36);
  for (const tp of publishedTopics) {
    assert.equal(tp.status.publication, "approved");
    assert.ok(manifest.lessons[tp.id], `Approved topic ${tp.id} must be in manifest`);
  }

  const planned = g6Topics.filter((t) => t.status.publication === "coming-soon");
  assert.equal(planned.length, 0);

  // Verify P072, P098, P119, P153, and G06-P02 P057 planned <= 26 slides
  assert.ok(publishedTopics.find((t) => t.id === "G06-P01-C03-P072")?.plannedSlideCount <= 26);
  assert.ok(publishedTopics.find((t) => t.id === "G06-P01-C04-P098")?.plannedSlideCount <= 26);
  assert.ok(publishedTopics.find((t) => t.id === "G06-P01-C05-P119")?.plannedSlideCount <= 26);
  assert.ok(publishedTopics.find((t) => t.id === "G06-P01-C06-P153")?.plannedSlideCount <= 26);
  assert.ok(g6Topics.find((t) => t.id === "G06-P02-C09-P057")?.plannedSlideCount <= 26);

  // Summary counts reflect all 101 completed lessons (1820 slides)
  assert.equal(cm.summaryCounts.interactivePresentations, 101);
  assert.equal(cm.summaryCounts.totalSlides, 1820);

  // MOD-ALG-EXPR-TABLE is registered and implemented
  const modReg = reg.models.find((m) => m.modelId === "MOD-ALG-EXPR-TABLE");
  assert.ok(modReg);
  assert.equal(modReg.implementationStatus, "implemented");
  assert.deepEqual(modReg.grades, [6]);

  // Controller & renderer support Grade 6+ data-driven routing without altering Grade 5
  const ctrl = read("../sabaq-v040.mjs");
  const rdr = read("../engine/renderer.mjs");
  assert.match(ctrl, /partPrefix\s*=\s*`G\$\{String\(grade\)\.padStart\(2,\s*"0"\)\}-P0\$\{part\}-`/);
  assert.match(ctrl, /lesson\.grade\s*>=\s*6/);
  assert.match(rdr, /state\.lesson\.grade\s*>=\s*6\s*\|\|\s*state\.lesson\.part\s*===\s*2/);
});

test("SAB-026 Pilot: G06-P01-C01-P003 has 20 valid KAA/UZ/RU slides, original MathKAA content, and valid model bindings", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const validate = createValidator(schema, reg);
  const pkg = validate(j("../data/G06_P01_C01_P003.json"));

  assert.equal(pkg.grade, 6);
  assert.equal(pkg.part, 1);
  assert.equal(pkg.chapterId, "G06-P01-C01");
  assert.equal(pkg.lessons.length, 1);

  const lesson = pkg.lessons[0];
  assert.equal(lesson.id, "G06-P01-C01-P003");
  assert.equal(lesson.slides.length, 20);
  assert.equal(lesson.titles.kaa, "Algebralıq ańlatpalar");
  assert.equal(lesson.titles.uz, "Algebraik ifodalar");
  assert.equal(lesson.titles.ru, "Алгебраические выражения");

  // All 20 slides match canonical IDs S01..S20 and have localized strings in all 3 locales
  for (const [idx, s] of lesson.slides.entries()) {
    assert.equal(s.slideId, `G06-P01-C01-P003-S${String(idx + 1).padStart(2, "0")}`);
    assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
    assert.equal(s.sourceTrace.workbookRef, null);
    assert.equal(s.sourceTrace.exerciseRef, null);
    for (const lc of ["kaa", "uz", "ru"]) {
      assert.ok(s.i18n.heading[lc].trim().length > 0);
      assert.ok(s.teacherGuidance[lc].trim().length > 0);
      assert.ok(s.expectedStudentAction[lc].trim().length > 0);
    }
  }

  // Interactive slide count using MOD-ALG-EXPR-TABLE
  const modelSlides = lesson.slides.filter((s) => s.model?.modelId === "MOD-ALG-EXPR-TABLE");
  assert.ok(modelSlides.length >= 9);

  // Verify S19 bridge actions point to real MathKAA resources
  const s19 = lesson.slides[18];
  assert.equal(s19.bridgeActions.length, 3);
  assert.deepEqual(
    s19.bridgeActions.map((b) => [b.targetModule, b.resourceId]),
    [
      ["KAALab", "LAB-021"],
      ["KAAQural", "QR-015"],
      ["KAADoska", "MOD-ALG-EXPR-TABLE"]
    ]
  );
});

test("MOD-ALG-EXPR-TABLE Evaluator: recursive-descent AST obeys order of operations, implicit mul, zero/negative, fractions, no eval", () => {
  const src = read("../models/g6-ch01-algebra-models.mjs");
  assert.doesNotMatch(src, /\beval\s*\(|new\s+Function\b/);

  // Precedence & parentheses
  assert.equal(evaluateAlgebraExpr("2 + 3*x", { x: 4 }).exactComma, "14");
  assert.equal(evaluateAlgebraExpr("(2 + 3)*x", { x: 4 }).exactComma, "20");
  assert.equal(evaluateAlgebraExpr("3x + 4", { x: 6 }).exactComma, "22");

  // Division & exact decimal/fraction outputs
  assert.equal(evaluateAlgebraExpr("p/3", { p: 10 }).exactComma, "10/3");
  assert.equal(evaluateAlgebraExpr("(3*x + 5)/2", { x: 5 }).exactComma, "10");
  assert.equal(evaluateAlgebraExpr("(3*x + 5)/2", { x: 4 }).exactComma, "8,5");

  // Zero and negative inputs
  assert.equal(evaluateAlgebraExpr("3*x - 2", { x: 0 }).exactComma, "-2");
  assert.equal(evaluateAlgebraExpr("4*x + 5", { x: -2 }).exactComma, "-3");
  assert.equal(evaluateAlgebraExpr("50 - 4*y", { y: 8 }).exactComma, "18");

  // Algebraic equivalence vs counterexamples
  for (const q of [-2, 0, 3, 7]) {
    assert.equal(evaluateAlgebraExpr("5 + q", { q }).exactComma, evaluateAlgebraExpr("q + 5", { q }).exactComma);
  }
  assert.notEqual(evaluateAlgebraExpr("5 - q", { q: 2 }).exactComma, evaluateAlgebraExpr("q - 5", { q: 2 }).exactComma);
  assert.notEqual(evaluateAlgebraExpr("q/5", { q: 5 }).exactComma, evaluateAlgebraExpr("5*q", { q: 5 }).exactComma);
  assert.notEqual(evaluateAlgebraExpr("4*q + 3", { q: 2 }).exactComma, evaluateAlgebraExpr("7*q", { q: 2 }).exactComma);

  // Step trace
  const st = evaluateAlgebraSteps("(3*x + 5)/2", { x: 5 });
  assert.equal(st.steps.at(-1), "10");
  assert.ok(st.steps.length >= 3);

  // Error handling
  assert.throws(() => evaluateAlgebraExpr("12/x", { x: 0 }), (e) => e instanceof AlgEvalError && e.code === "errDivZero");
  assert.throws(() => evaluateAlgebraExpr("(x + 1", { x: 2 }), (e) => e instanceof AlgEvalError && e.code === "errParen");
  assert.throws(() => evaluateAlgebraExpr("x + * 2", { x: 2 }), (e) => e instanceof AlgEvalError && e.code === "errSyntax");
  assert.throws(() => evaluateAlgebraExpr("z + 1", { x: 2 }, { allowedVars: ["x"] }), (e) => e instanceof AlgEvalError && e.code === "errVar");
  assert.throws(() => evaluateAlgebraExpr("x+".repeat(70) + "1", { x: 1 }), (e) => e instanceof AlgEvalError && e.code === "errLength");
});

test("MOD-ALG-EXPR-TABLE SVG & Lifecycle: accessible localized diagrams across all modes, KAADoska sanitizer safe, state validation", () => {
  const pkg = j("../data/G06_P01_C01_P003.json");
  const modelSlides = pkg.lessons[0].slides.filter((s) => s.model);

  for (const s of modelSlides) {
    for (const lc of ["kaa", "uz", "ru"]) {
      const svg = algebraExprSvg(
        s.model.initialParams,
        { value: s.model.initialParams.initialValue ?? 1, step: 1, presetIndex: 0, customExpr: null },
        lc
      );
      assert.match(svg, /^<svg[^>]*viewBox="0 0 800 350"/);
      assert.match(svg, /\brole="img"/);
      assert.match(svg, /<title>[^<]+<\/title>/);
      const al = svg.match(/\baria-label="([^"]*)"/);
      assert.ok(al && al[1].length > 5 && al[1].length <= 240);
      // Strict KAADoska SVG sanitizer checks: no script, no foreignObject, no inline CSS class/style, no on*, no NaN/Infinity
      assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:|href\s*=\s*["']https?:/i);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
    }
  }

  // Minimal DOM mock to test createG6AlgebraModel state & ModelHost registration
  const makeNode = (tag) => {
    const attrs = new Map();
    const children = [];
    const cls = new Set();
    return {
      tagName: tag.toUpperCase(),
      children,
      classList: {
        add: (...a) => a.forEach((x) => cls.add(x)),
        remove: (...a) => a.forEach((x) => cls.delete(x)),
        contains: (x) => cls.has(x)
      },
      className: "",
      textContent: "",
      value: "",
      disabled: false,
      _html: "",
      set innerHTML(v) { this._html = v; },
      get innerHTML() { return this._html; },
      append(...nodes) { children.push(...nodes); },
      replaceChildren(...nodes) { children.length = 0; children.push(...nodes); },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k); },
      querySelector(sel) {
        if (sel === "svg") {
          for (const c of children) {
            if (c._html && c._html.startsWith("<svg")) return { outerHTML: c._html };
          }
        }
        return null;
      }
    };
  };
  const ownerDocument = { createElement: (t) => makeNode(t) };
  const root = { ...makeNode("div"), ownerDocument };

  const host = new ModelHost();
  const binding = pkg.lessons[0].slides[9].model;
  const inst = host.mount(root, binding, "kaa", () => {});
  assert.ok(inst);
  assert.equal(inst.getState().value, 3);
  assert.equal(inst.setState({ value: 5, step: 2, presetIndex: 1, customExpr: "2*x + 1" }), true);
  assert.equal(inst.getState().value, 5);
  assert.equal(inst.setState({ value: 9999, step: 0 }), false);
  assert.equal(inst.setState({ value: 2, step: 0, customExpr: "eval(1)" }), false);
  assert.match(inst.exportSvg(), /^<svg[^>]*>/);
  inst.reset();
  assert.equal(inst.getState().value, 3);
  host.destroy();
});

test("SAB-026 Multi-item LessonState Persistence: saves/restores S17 q1 & q2 answers on reload and rejects tampered keys", () => {
  const pkg = j("../data/G06_P01_C01_P003.json");
  const lesson = pkg.lessons[0];
  const s17 = lesson.slides[16];
  const k1 = `${s17.slideId}:q1`;
  const k2 = `${s17.slideId}:q2`;
  const env = storageEnv({
    ["mathkaa.sab002.preview.v1." + lesson.id]: JSON.stringify({
      version: 1,
      lessonId: lesson.id,
      slideId: s17.slideId,
      locale: "ru",
      theme: "dark",
      reveal: {},
      models: { [s17.slideId]: { value: 5, step: 1, presetIndex: 0, customExpr: null } },
      answers: {
        [k1]: "10",
        [k2]: "18",
        [`${s17.slideId}:bad`]: "0"
      }
    })
  });

  const state = new LessonState(lesson, env.api);
  assert.equal(state.slide.slideId, s17.slideId);
  assert.equal(state.value.locale, "ru");
  assert.equal(state.value.theme, "dark");
  assert.equal(state.value.answers[k1], "10");
  assert.equal(state.value.answers[k2], "18");
  assert.equal(state.value.answers[`${s17.slideId}:bad`], undefined);
});
