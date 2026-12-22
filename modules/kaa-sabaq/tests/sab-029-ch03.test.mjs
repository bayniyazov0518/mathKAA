import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator } from "../engine/validator.mjs";
import {
  RatioError,
  RATIO_MODES,
  simplifyRatio,
  ratiosEquivalent,
  ratioPartToWhole,
  divideTotalInRatio,
  convertAndSimplifyUnitRatio,
  solveBeforeAfterInvariant,
  ratioInvariantSvg
} from "../models/g6-ch03-ratio-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("SAB-029 Chapter III Package: 4 lessons / 84 slides validate cleanly in KAA/UZ/RU with MOD-RATIO-INVARIANT and reused models", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const manifest = j("../data/manifest.json");
  const cm = j("../data/CURRICULUM_MAP.json");
  const validate = createValidator(schema, reg);

  const invEntry = reg.models.find((m) => m.modelId === "MOD-RATIO-INVARIANT");
  assert.ok(invEntry, "MOD-RATIO-INVARIANT missing from MODEL_REGISTRY.json");
  assert.equal(invEntry.implementationStatus, "implemented");
  assert.deepEqual(invEntry.grades, [6]);

  const expected = [
    ["../data/G06_P01_C03_P055.json", "G06-P01-C03-P055", 20],
    ["../data/G06_P01_C03_P063.json", "G06-P01-C03-P063", 18],
    ["../data/G06_P01_C03_P067.json", "G06-P01-C03-P067", 20],
    ["../data/G06_P01_C03_P072.json", "G06-P01-C03-P072", 26]
  ];

  let totalCh3Slides = 0;
  let invSlides = 0;
  let ratioBarSlides = 0;
  let wordBarSlides = 0;
  let fracBarSlides = 0;
  let areaSlides = 0;

  for (const [file, id, count] of expected) {
    const pkg = validate(j(file));
    assert.equal(pkg.grade, 6);
    assert.equal(pkg.part, 1);
    assert.equal(pkg.chapterId, "G06-P01-C03");
    assert.equal(pkg.lessons.length, 1);

    const lesson = pkg.lessons[0];
    assert.equal(lesson.id, id);
    assert.equal(lesson.slides.length, count);
    assert.equal(lesson.status.publication, "approved");
    assert.equal(lesson.workbookRef, null);
    assert.equal(manifest.lessons[id]?.publication, "approved");

    const topic = cm.topics.find((t) => t.id === id);
    assert.ok(topic);
    assert.equal(topic.status.publication, "approved");
    assert.equal(topic.plannedSlideCount, count);
    totalCh3Slides += count;

    for (const [idx, s] of lesson.slides.entries()) {
      assert.equal(s.slideId, `${id}-S${String(idx + 1).padStart(2, "0")}`);
      assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);
      const mid = s.model?.modelId;
      if (mid === "MOD-RATIO-INVARIANT") invSlides++;
      if (mid === "MOD-RATIO-BARS") ratioBarSlides++;
      if (mid === "MOD-WORD-BAR") wordBarSlides++;
      if (mid === "MOD-FRAC-BARS") fracBarSlides++;
      if (mid === "MOD-FRAC-AREA") areaSlides++;

      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc].trim().length > 0);
        assert.ok(s.i18n.prompt[lc].trim().length > 0);
        assert.ok(s.teacherGuidance[lc].trim().length > 0);
      }

      if (s.bridgeActions) {
        for (const b of s.bridgeActions) {
          assert.ok(["KAALab", "KAAQural", "KAADoska"].includes(b.targetModule));
          assert.equal(b.availability, "active");
        }
      }
    }
  }

  assert.equal(totalCh3Slides, 84);
  assert.ok(invSlides >= 6);
  assert.ok(ratioBarSlides >= 5);
  assert.ok(wordBarSlides >= 4);
  assert.ok(fracBarSlides >= 1);
  assert.ok(areaSlides >= 1);

  const hostCode = read("../engine/model-host.mjs");
  assert.match(hostCode, /binding\.modelId\s*===\s*["']MOD-RATIO-INVARIANT["']\s*\?\s*createRatioInvariantModel/);
  const modCode = read("../models/g6-ch03-ratio-models.mjs");
  assert.doesNotMatch(modCode, /\beval\s*\(|new\s+Function\b/);
});

test("MOD-RATIO-INVARIANT: core ratio, simplification, equivalence, unit conversion, and division cases", () => {
  // 2:3 = 4:6 = 10:15
  assert.equal(ratiosEquivalent(2, 3, 4, 6), true);
  assert.equal(ratiosEquivalent(2, 3, 10, 15), true);
  assert.equal(ratiosEquivalent(4, 6, 10, 15), true);

  // 12:18 -> 2:3
  assert.deepEqual(simplifyRatio([12, 18]), [2, 3]);
  assert.deepEqual(simplifyRatio([12, 18, 24]), [2, 3, 4]);

  // 3:5 and 6:11 not equivalent
  assert.equal(ratiosEquivalent(3, 5, 6, 11), false);

  // Dividing 40 in ratio 3:5 gives 15 and 25
  const d40 = divideTotalInRatio(40, [3, 5]);
  assert.deepEqual(d40.sharesNum, [15, 25]);
  assert.equal(d40.unitStr, "5");

  // Part-to-part 2:3 -> part-to-whole 2/5 and 3/5
  const p2w = ratioPartToWhole(2, 3);
  assert.equal(p2w.partAStr, "2/5");
  assert.equal(p2w.partBStr, "3/5");
  assert.equal(p2w.totalParts, 5);

  // Valid unit conversion before ratio comparison
  const uCmM = convertAndSimplifyUnitRatio(150, 1, 2, 100);
  assert.deepEqual(uCmM.simplified, [3, 4]);
  const uMinH = convertAndSimplifyUnitRatio(45, 1, 1.5, 60);
  assert.deepEqual(uMinH.simplified, [1, 2]);
  const uGKg = convertAndSimplifyUnitRatio(900, 1, 1.2, 1000);
  assert.deepEqual(uGKg.simplified, [3, 4]);

  // Zero denominator and invalid input rejection
  assert.throws(() => ratiosEquivalent(2, 0, 4, 6), (e) => e instanceof RatioError && e.code === "errZeroDenom");
  assert.throws(() => ratiosEquivalent(2, 3, 4, 0), (e) => e instanceof RatioError && e.code === "errZeroDenom");
  assert.throws(() => simplifyRatio([12, 0]), (e) => e instanceof RatioError && e.code === "errZeroDenom");
  assert.throws(() => simplifyRatio([-4, 8]), (e) => e instanceof RatioError && e.code === "errInvalidTerm");
  assert.throws(() => divideTotalInRatio(0, [3, 5]), (e) => e instanceof RatioError && e.code === "errInvalidTerm");
  assert.throws(() => convertAndSimplifyUnitRatio(150, 1, 2, 0), (e) => e instanceof RatioError && e.code === "errUnitZero");
});

test("MOD-RATIO-INVARIANT: all three Before/After invariant types + invariant mismatch rejection", () => {
  // 1. Single constant (B stays fixed: 3:4 -> 5:2, A increases by 14 => 6 & 8 -> 20 & 8)
  const sc = solveBeforeAfterInvariant({ mode: "single_constant", a1: 3, b1: 4, a2: 5, b2: 2, delta: 14, keepSide: "B" });
  assert.equal(sc.beforeAStr, "6");
  assert.equal(sc.beforeBStr, "8");
  assert.equal(sc.afterAStr, "20");
  assert.equal(sc.afterBStr, "8");

  // 2. Constant sum / internal transfer (3:2 -> 4:5, A transfers 14 to B => 54 & 36 -> 40 & 50)
  const cs = solveBeforeAfterInvariant({ mode: "constant_sum", a1: 3, b1: 2, a2: 4, b2: 5, delta: -14 });
  assert.equal(cs.beforeAStr, "54");
  assert.equal(cs.beforeBStr, "36");
  assert.equal(cs.afterAStr, "40");
  assert.equal(cs.afterBStr, "50");
  assert.equal(cs.totalBeforeStr, "90");
  assert.equal(cs.totalAfterStr, "90");

  // 3. Constant difference / equal shift ±k (5:2 -> 5:3, both +15 => 30 & 12 -> 45 & 27)
  const cd = solveBeforeAfterInvariant({ mode: "constant_difference", a1: 5, b1: 2, a2: 5, b2: 3, delta: 15 });
  assert.equal(cd.beforeAStr, "30");
  assert.equal(cd.beforeBStr, "12");
  assert.equal(cd.afterAStr, "45");
  assert.equal(cd.afterBStr, "27");

  // Reject impossible invariant combinations: equal terms (diff=0), order flip (5:2 -> 2:5), wrong shift sign
  assert.throws(
    () => solveBeforeAfterInvariant({ mode: "constant_difference", a1: 3, b1: 3, a2: 5, b2: 4, delta: 10 }),
    (e) => e instanceof RatioError && e.code === "errNoSolution"
  );
  assert.throws(
    () => solveBeforeAfterInvariant({ mode: "constant_difference", a1: 5, b1: 2, a2: 2, b2: 5, delta: 10 }),
    (e) => e instanceof RatioError && e.code === "errNoSolution"
  );
  assert.throws(
    () => solveBeforeAfterInvariant({ mode: "single_constant", a1: 3, b1: 4, a2: 5, b2: 2, delta: -14, keepSide: "B" }),
    (e) => e instanceof RatioError && e.code === "errNoSolution"
  );
});

test("MOD-RATIO-INVARIANT: deterministic bounded property tests across scaling and all 3 invariants", () => {
  let checked = 0;
  for (let a = 1; a <= 7; a++) {
    for (let b = 1; b <= 7; b++) {
      for (const k of [1, 2, 3, 5]) {
        assert.equal(ratiosEquivalent(a, b, a * k, b * k), true);
        checked++;
      }
      if (a !== b) {
        for (const shift of [4, 8, 12]) {
          // Synthesize exact Before/After for constant difference
          const A0 = a * 6, B0 = b * 6;
          const A1 = A0 + shift, B1 = B0 + shift;
          const [sa1, sb1] = simplifyRatio([A0, B0]);
          const [sa2, sb2] = simplifyRatio([A1, B1]);
          const sol = solveBeforeAfterInvariant({ mode: "constant_difference", a1: sa1, b1: sb1, a2: sa2, b2: sb2, delta: shift });
          assert.equal(sol.beforeAStr, String(A0));
          assert.equal(sol.beforeBStr, String(B0));
          assert.equal(Number(sol.afterAStr) - Number(sol.afterBStr), A0 - B0);
          checked++;
        }
      }
    }
  }
  assert.ok(checked >= 300);
});

test("MOD-RATIO-INVARIANT: SVG proportional geometry, accessibility, and KAADoska sanitization across 6 modes & KAA/UZ/RU", () => {
  const presets = [
    { mode: "single_constant", a1: 3, b1: 4, a2: 5, b2: 2, delta: 14, keepSide: "B" },
    { mode: "constant_sum", a1: 3, b1: 2, a2: 4, b2: 5, delta: -14 },
    { mode: "constant_difference", a1: 5, b1: 2, a2: 5, b2: 3, delta: 15 },
    { mode: "table_scale", a1: 2, b1: 3, a2: 10, b2: 15, factor: 3 },
    { mode: "divide_ratio", a1: 3, b1: 5, delta: 40 },
    { mode: "unit_convert", a1: 150, b1: 2, scale1: 1, scale2: 100 }
  ];

  for (const cfg of presets) {
    assert.ok(RATIO_MODES.includes(cfg.mode));
    for (const locale of ["kaa", "uz", "ru"]) {
      const svg = ratioInvariantSvg(cfg, { ...cfg, presetIndex: 0, step: 3 }, locale);
      assert.match(svg, /^<svg\b[^>]*viewBox="0 0 800 360"/);
      assert.match(svg, /role="img"/);
      assert.match(svg, /aria-label="/);
      assert.match(svg, /<title>[^<]+<\/title>/);
      assert.doesNotMatch(svg, /\bNaN\b|\bInfinity\b|\bundefined\b/i);
      assert.doesNotMatch(svg, /<script|<foreignObject|javascript:|on[a-z]+\s*=/i);
    }
  }
});

test("SAB-029 Interactive Items: all authored Chapter III exercises validate and match finite answers", () => {
  const files = [
    "../data/G06_P01_C03_P055.json",
    "../data/G06_P01_C03_P063.json",
    "../data/G06_P01_C03_P067.json",
    "../data/G06_P01_C03_P072.json"
  ];
  let itemCount = 0;

  for (const file of files) {
    const pkg = j(file);
    for (const s of pkg.lessons[0].slides) {
      if (!s.interactiveItems) continue;
      for (const item of s.interactiveItems) {
        itemCount++;
        if (item.kind === "numeric_exact") {
          assert.equal(typeof item.expectedAnswer, "number");
          assert.ok(Number.isFinite(item.expectedAnswer) && item.expectedAnswer > 0);
        } else if (item.kind === "multiple_choice") {
          assert.ok(Array.isArray(item.options) && item.options.length >= 3);
          assert.ok(Number.isInteger(item.expectedAnswer) && item.expectedAnswer >= 0 && item.expectedAnswer < item.options.length);
          for (const opt of item.options) {
            assert.ok(opt.kaa && opt.uz && opt.ru);
          }
          assert.doesNotMatch(JSON.stringify(item.options), /\bNaN\b|\bInfinity\b/);
        }
      }
    }
  }

  assert.ok(itemCount >= 40, `Expected >=40 interactive items across Chapter III, got ${itemCount}`);
});
