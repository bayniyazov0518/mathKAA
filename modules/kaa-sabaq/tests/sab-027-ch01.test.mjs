import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator } from "../engine/validator.mjs";
import { ModelHost } from "../engine/model-host.mjs";
import {
  evaluateAlgebraExpr,
  initBalanceState,
  evalBalancePan,
  solveBalancePan,
  applySymmetricOp,
  buildGuidedBalanceSteps,
  algBalanceSvg,
  wordBarSvg
} from "../models/g6-ch01-algebra-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("SAB-027 Chapter I Package: 4 lessons / 78 slides validate cleanly in KAA/UZ/RU with MOD-ALG-BALANCE and MOD-WORD-BAR", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const validate = createValidator(schema, reg);

  for (const mid of ["MOD-ALG-EXPR-TABLE", "MOD-ALG-BALANCE", "MOD-WORD-BAR"]) {
    const entry = reg.models.find((m) => m.modelId === mid);
    assert.ok(entry, `${mid} missing from registry`);
    assert.equal(entry.implementationStatus, "implemented", `${mid} must be marked implemented`);
  }

  const expected = [
    ["../data/G06_P01_C01_P003.json", "G06-P01-C01-P003", 20],
    ["../data/G06_P01_C01_P010.json", "G06-P01-C01-P010", 16],
    ["../data/G06_P01_C01_P013.json", "G06-P01-C01-P013", 20],
    ["../data/G06_P01_C01_P019.json", "G06-P01-C01-P019", 22]
  ];

  let totalCh1Slides = 0;
  let balanceSlides = 0;
  let barSlides = 0;

  for (const [file, id, count] of expected) {
    const pkg = validate(j(file));
    assert.equal(pkg.grade, 6);
    assert.equal(pkg.part, 1);
    assert.equal(pkg.chapterId, "G06-P01-C01");
    assert.equal(pkg.lessons.length, 1);
    const lesson = pkg.lessons[0];
    assert.equal(lesson.id, id);
    assert.equal(lesson.slides.length, count);
    totalCh1Slides += count;

    for (const [idx, s] of lesson.slides.entries()) {
      assert.equal(s.slideId, `${id}-S${String(idx + 1).padStart(2, "0")}`);
      assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);
      if (s.model?.modelId === "MOD-ALG-BALANCE") balanceSlides++;
      if (s.model?.modelId === "MOD-WORD-BAR") barSlides++;
      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc].trim().length > 0);
        assert.ok(s.teacherGuidance[lc].trim().length > 0);
      }
    }
  }

  assert.equal(totalCh1Slides, 78);
  assert.ok(balanceSlides >= 7, "MOD-ALG-BALANCE must power Chapter I equation slides");
  assert.ok(barSlides >= 6, "MOD-WORD-BAR must power Chapter I word/grouping slides");
});

test("MOD-ALG-BALANCE: preserves solution equality invariant across symmetric ops, zero, negative, and fractional roots", () => {
  const cases = [
    { left: { varCoeff: 3, constant: 15, varName: "x" }, right: { varCoeff: 0, constant: 54 }, expected: "13" },
    { left: { varCoeff: 4, constant: -7, varName: "x" }, right: { varCoeff: 0, constant: 29 }, expected: "9" },
    { left: { varCoeff: 5, constant: 4, varName: "x" }, right: { varCoeff: 2, constant: 22 }, expected: "6" },
    { left: { varCoeff: 2, constant: 5, varName: "x" }, right: { varCoeff: 0, constant: 12 }, expected: "3.5" },
    { left: { varCoeff: 3, constant: 18, varName: "x" }, right: { varCoeff: 0, constant: 18 }, expected: "0" },
    { left: { varCoeff: 2, constant: 15, varName: "x" }, right: { varCoeff: 0, constant: 7 }, expected: "-4" },
    { left: { varCoeff: 6, constant: -4, varName: "x" }, right: { varCoeff: 2, constant: 20 }, expected: "6" }
  ];

  for (const c of cases) {
    const pan = initBalanceState(c);
    const sol = solveBalancePan(pan);
    assert.equal(sol.status, "unique");
    assert.equal(evalBalancePan(pan, c.expected).equal, true);

    // Every guided step MUST keep equality at true root c.expected
    const guided = buildGuidedBalanceSteps(pan);
    assert.ok(guided.length >= 1);
    for (const stepPan of guided) {
      assert.equal(evalBalancePan(stepPan, c.expected).equal, true, "Equality invariant broken in guided step");
    }
    const finalPan = guided.at(-1);
    assert.equal(evalBalancePan(finalPan, c.expected).leftVal[0].toString(), String(finalPan.rc[0]));
  }

  // Manual invalid divide-by-zero rejects safely
  const pan = initBalanceState({ left: { varCoeff: 2, constant: 4 }, right: { varCoeff: 0, constant: 10 } });
  assert.throws(() => applySymmetricOp(pan, { type: "div", divisor: 0 }), /zero/);
});

test("Chapter I Mathematical Consistency & SVG Security: all Lesson formulas, answers, MOD-ALG-BALANCE, and MOD-WORD-BAR", () => {
  // Mathematical expression spot-checks across P010, P013, P019
  assert.equal(evaluateAlgebraExpr("3*q + 2*q", { q: 7 }).exactDot, evaluateAlgebraExpr("5*q", { q: 7 }).exactDot);
  assert.equal(evaluateAlgebraExpr("5*q + 3 - 2*q + 2", { q: 6 }).exactDot, evaluateAlgebraExpr("3*q + 5", { q: 6 }).exactDot);
  assert.equal(evaluateAlgebraExpr("2*(x + 3) + x", { x: 4 }).exactDot, evaluateAlgebraExpr("3*x + 6", { x: 4 }).exactDot);
  assert.notEqual(evaluateAlgebraExpr("4*q + 1", { q: 3 }).exactDot, evaluateAlgebraExpr("5*q", { q: 3 }).exactDot);
  assert.equal(evaluateAlgebraExpr("9*m + 15 - 4*m - 3", { m: 5 }).exactDot, "37");
  assert.equal(evaluateAlgebraExpr("(5*y + 11)/6", { y: 5 }).exactDot, "6");
  assert.equal(evaluateAlgebraExpr("20 - 3*x", { x: -2 }).exactDot, "26");
  assert.equal(evaluateAlgebraExpr("(4*k - 2)/5", { k: 13 }).exactDot, "10");
  assert.equal(evaluateAlgebraExpr("(50 - 3*n)/2", { n: 8 }).exactDot, "13");

  // Validate every MOD-ALG-BALANCE & MOD-WORD-BAR SVG across all 3 lessons in KAA/UZ/RU
  const files = ["../data/G06_P01_C01_P010.json", "../data/G06_P01_C01_P013.json", "../data/G06_P01_C01_P019.json"];
  for (const f of files) {
    const pkg = j(f);
    for (const s of pkg.lessons[0].slides) {
      if (!s.model) continue;
      for (const lc of ["kaa", "uz", "ru"]) {
        let svg = "";
        if (s.model.modelId === "MOD-ALG-BALANCE") {
          svg = algBalanceSvg(s.model.initialParams, initBalanceState(s.model.initialParams), lc);
        } else if (s.model.modelId === "MOD-WORD-BAR") {
          svg = wordBarSvg(s.model.initialParams, { presetIndex: 0, step: 0 }, lc);
        } else {
          continue;
        }
        assert.match(svg, /^<svg[^>]*viewBox="0 0 800 3(?:5|6)0"/, `${s.slideId} invalid viewBox`);
        assert.match(svg, /\brole="img"/, `${s.slideId} missing role=img`);
        assert.match(svg, /<title>[^<]+<\/title>/, `${s.slideId} missing title`);
        const al = svg.match(/\baria-label="([^"]*)"/);
        assert.ok(al && al[1].length > 5 && al[1].length <= 240, `${s.slideId} ${lc} aria-label invalid`);
        assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|\bNaN\b|\bInfinity\b/i);
      }
    }
  }

  // Lifecycle mount/state check for both MOD-ALG-BALANCE and MOD-WORD-BAR
  const makeNode = (tag) => {
    const attrs = new Map();
    const children = [];
    const cls = new Set();
    return {
      tagName: tag.toUpperCase(),
      children,
      classList: { add: (...a) => a.forEach((x) => cls.add(x)), remove: (...a) => a.forEach((x) => cls.delete(x)) },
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
      querySelector(sel) {
        if (sel === "svg") return children.find((c) => c._html?.startsWith("<svg")) ? { outerHTML: children.find((c) => c._html?.startsWith("<svg"))._html } : null;
        return null;
      }
    };
  };
  const ownerDocument = { createElement: (t) => makeNode(t) };
  const root = { ...makeNode("div"), ownerDocument };
  const host = new ModelHost();

  const balPkg = j("../data/G06_P01_C01_P019.json");
  const balInst = host.mount(root, balPkg.lessons[0].slides[1].model, "kaa", () => {});
  assert.ok(balInst);
  assert.equal(balInst.setState({ presetIndex: 0, stepIndex: 2 }), true);
  assert.equal(balInst.getState().stepIndex, 2);
  assert.match(balInst.exportSvg(), /^<svg[^>]*>/);
  balInst.reset();
  assert.equal(balInst.getState().stepIndex, 0);

  const barInst = host.mount(root, balPkg.lessons[0].slides[13].model, "uz", () => {});
  assert.ok(barInst);
  assert.equal(barInst.setState({ presetIndex: 0, step: 1 }), true);
  assert.match(barInst.exportSvg(), /^<svg[^>]*>/);
  barInst.reset();
  assert.equal(barInst.getState().step, 0);
  host.destroy();
  assert.doesNotMatch(read("../models/g6-ch01-algebra-models.mjs"), /\beval\s*\(|new\s+Function\b/);
});
