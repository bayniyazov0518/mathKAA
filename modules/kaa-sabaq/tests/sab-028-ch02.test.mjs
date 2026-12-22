import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator } from "../engine/validator.mjs";
import {
  FracDivError,
  toImproperBig,
  normalizeRat,
  formatExactFraction,
  formatMixedFraction,
  formatDecimalStatus,
  divideFractionsExact,
  fracDivideSvg
} from "../models/g6-ch02-fraction-models.mjs";

const FRAC_DIV_MODES = ["measure", "share", "bar", "common_denom", "reciprocal", "mixed", "simplify", "scenario"];

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("SAB-028 Chapter II Package: 4 lessons / 78 slides validate cleanly in KAA/UZ/RU with MOD-FRAC-DIVIDE & prerequisite bridges", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const manifest = j("../data/manifest.json");
  const cm = j("../data/CURRICULUM_MAP.json");
  const validate = createValidator(schema, reg);

  const divEntry = reg.models.find((m) => m.modelId === "MOD-FRAC-DIVIDE");
  assert.ok(divEntry, "MOD-FRAC-DIVIDE missing from MODEL_REGISTRY.json");
  assert.equal(divEntry.implementationStatus, "implemented");
  assert.deepEqual(divEntry.grades, [6]);

  const expected = [
    ["../data/G06_P01_C02_P028.json", "G06-P01-C02-P028", 18],
    ["../data/G06_P01_C02_P033.json", "G06-P01-C02-P033", 16],
    ["../data/G06_P01_C02_P036.json", "G06-P01-C02-P036", 20],
    ["../data/G06_P01_C02_P041.json", "G06-P01-C02-P041", 24]
  ];

  let totalCh2Slides = 0;
  let divSlides = 0;
  let hasCirclePrereq = false;
  let hasAreaReuse = false;
  let hasBarReuse = false;
  let hasWordBarReuse = false;

  for (const [file, id, count] of expected) {
    const pkg = validate(j(file));
    assert.equal(pkg.grade, 6);
    assert.equal(pkg.part, 1);
    assert.equal(pkg.chapterId, "G06-P01-C02");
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
    totalCh2Slides += count;

    for (const [idx, s] of lesson.slides.entries()) {
      assert.equal(s.slideId, `${id}-S${String(idx + 1).padStart(2, "0")}`);
      assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);

      const mid = s.model?.modelId;
      if (mid === "MOD-FRAC-DIVIDE") divSlides++;
      if (id === "G06-P01-C02-P028" && idx === 2 && mid === "MOD-FRAC-CIRCLES") hasCirclePrereq = true;
      if (id === "G06-P01-C02-P028" && mid === "MOD-FRAC-AREA") hasAreaReuse = true;
      if (id === "G06-P01-C02-P041" && mid === "MOD-FRAC-BARS") hasBarReuse = true;
      if (id === "G06-P01-C02-P041" && mid === "MOD-WORD-BAR") hasWordBarReuse = true;

      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc].trim().length > 0);
        assert.ok(s.i18n.prompt[lc].trim().length > 0);
        assert.ok(s.teacherGuidance[lc].trim().length > 0);
      }

      if (s.bridges) {
        for (const b of s.bridges) {
          assert.notEqual(b.targetId, "LAB-031");
          assert.notEqual(b.targetId, "LAB-032");
        }
      }
    }
  }

  assert.equal(totalCh2Slides, 78);
  assert.ok(divSlides >= 12, "MOD-FRAC-DIVIDE must power multiple Chapter II interactive slides");
  assert.ok(hasCirclePrereq, "P028 S03 must integrate p.27 prerequisite via MOD-FRAC-CIRCLES");
  assert.ok(hasAreaReuse, "P028 must reuse MOD-FRAC-AREA");
  assert.ok(hasBarReuse, "P041 must reuse MOD-FRAC-BARS remainder mode");
  assert.ok(hasWordBarReuse, "P041 must reuse MOD-WORD-BAR");

  // model-host.mjs must dispatch MOD-FRAC-DIVIDE without eval or Function
  const hostCode = read("../engine/model-host.mjs");
  assert.match(hostCode, /binding\.modelId\s*===\s*["']MOD-FRAC-DIVIDE["']\s*\?\s*createFractionDivideModel/);
  const modCode = read("../models/g6-ch02-fraction-models.mjs");
  assert.doesNotMatch(modCode, /\beval\s*\(|new\s+Function\b/);
});

test("MOD-FRAC-DIVIDE: exact BigInt rational division core scenarios and boundary errors", () => {
  // 1. 3/4 ÷ 1/4 = 3
  const c1 = divideFractionsExact({ whole: 0, num: 3, den: 4 }, { whole: 0, num: 1, den: 4 });
  assert.deepEqual(c1.quotient, [3n, 1n]);
  assert.equal(c1.exactStr, "3");
  assert.equal(c1.wholeGroups, 3n);
  assert.deepEqual(c1.remGroup, [0n, 1n]);
  assert.deepEqual(c1.leftoverMass, [0n, 1n]);

  // 2. 2/3 ÷ 4/5 = 5/6
  const c2 = divideFractionsExact({ whole: 0, num: 2, den: 3 }, { whole: 0, num: 4, den: 5 });
  assert.deepEqual(c2.unreduced, [10n, 12n]);
  assert.deepEqual(c2.quotient, [5n, 6n]);
  assert.equal(c2.exactStr, "5/6");
  assert.equal(c2.mixedStr, "5/6");
  assert.equal(c2.diagCancelAC, 2n);
  assert.equal(c2.decimal.isExact, false);

  // 3. 3/4 ÷ 2 = 3/8
  const c3 = divideFractionsExact({ whole: 0, num: 3, den: 4 }, { whole: 2, num: 0, den: 1 });
  assert.deepEqual(c3.reciprocal, [1n, 2n]);
  assert.deepEqual(c3.quotient, [3n, 8n]);
  assert.equal(c3.exactStr, "3/8");
  assert.equal(c3.decimal.isExact, true);
  assert.equal(c3.decimal.text, "0,375");

  // 4. 2 ÷ 3/5 = 10/3 = 3 1/3
  const c4 = divideFractionsExact({ whole: 2, num: 0, den: 1 }, { whole: 0, num: 3, den: 5 });
  assert.deepEqual(c4.quotient, [10n, 3n]);
  assert.equal(c4.exactStr, "10/3");
  assert.equal(c4.mixedStr, "3 1/3");
  assert.equal(c4.wholeGroups, 3n);
  assert.deepEqual(c4.remGroup, [1n, 3n]);
  assert.deepEqual(c4.leftoverMass, [1n, 5n]);

  // 5. 1 1/2 ÷ 3/4 = 2
  const c5 = divideFractionsExact({ whole: 1, num: 1, den: 2 }, { whole: 0, num: 3, den: 4 });
  assert.deepEqual(c5.dividend, [3n, 2n]);
  assert.deepEqual(c5.quotient, [2n, 1n]);
  assert.equal(c5.exactStr, "2");

  // 6. 0 ÷ 3/5 = 0
  const c6 = divideFractionsExact({ whole: 0, num: 0, den: 7 }, { whole: 0, num: 3, den: 5 });
  assert.deepEqual(c6.quotient, [0n, 1n]);
  assert.equal(c6.exactStr, "0");
  assert.equal(c6.wholeGroups, 0n);
  assert.equal(c6.decimal.isExact, true);
  assert.equal(c6.decimal.text, "0");

  // 7. 7/8 ÷ 1/4 = 3 1/2 with 1/8 kg leftover
  const c7 = divideFractionsExact({ whole: 0, num: 7, den: 8 }, { whole: 0, num: 1, den: 4 });
  assert.deepEqual(c7.quotient, [7n, 2n]);
  assert.equal(c7.mixedStr, "3 1/2");
  assert.equal(c7.wholeGroups, 3n);
  assert.deepEqual(c7.remGroup, [1n, 2n]);
  assert.deepEqual(c7.leftoverMass, [1n, 8n]);

  // 8. Sign normalization
  const cNeg = divideFractionsExact({ whole: -1, num: 1, den: 2 }, { whole: 0, num: -3, den: 4 });
  assert.deepEqual(cNeg.dividend, [-3n, 2n]);
  assert.deepEqual(cNeg.quotient, [2n, 1n]);

  // 9. Boundary error cases: division by zero & zero denominator
  assert.throws(
    () => divideFractionsExact({ whole: 0, num: 3, den: 4 }, { whole: 0, num: 0, den: 5 }),
    (err) => err instanceof FracDivError && err.code === "errDivZero"
  );
  assert.throws(
    () => divideFractionsExact({ whole: 0, num: 3, den: 0 }, { whole: 0, num: 1, den: 2 }),
    (err) => err instanceof FracDivError && err.code === "errZeroDen"
  );
  assert.throws(
    () => divideFractionsExact({ whole: 0, num: 3, den: 4 }, { whole: 0, num: 1, den: 0 }),
    (err) => err instanceof FracDivError && err.code === "errZeroDen"
  );
});

test("MOD-FRAC-DIVIDE: deterministic rational property tests (inverse identity, equivalence scaling, mass conservation)", () => {
  const nums = [0, 1, 2, 3, 5, 7, 11, -3];
  const dens = [1, 2, 3, 4, 5, 6, 8];
  const divNums = [1, 2, 3, 4, 5, 7, -2];
  const divDens = [1, 2, 3, 4, 5, 6];

  let checked = 0;
  for (const a of nums) {
    for (const b of dens) {
      for (const c of divNums) {
        for (const d of divDens) {
          const res = divideFractionsExact({ whole: 0, num: a, den: b }, { whole: 0, num: c, den: d });
          const [qn, qd] = res.quotient;
          assert.ok(qd > 0n, "Reduced quotient denominator must be positive");

          // Inverse identity: quotient * divisor == dividend
          const [chkN, chkD] = normalizeRat(qn * BigInt(c), qd * BigInt(d));
          const [expN, expD] = normalizeRat(BigInt(a), BigInt(b));
          assert.equal(chkN, expN);
          assert.equal(chkD, expD);

          // Equivalence invariance under fraction scaling
          const scaled = divideFractionsExact(
            { whole: 0, num: a * 3, den: b * 3 },
            { whole: 0, num: c * 2, den: d * 2 }
          );
          assert.deepEqual(scaled.quotient, res.quotient);

          // Mass conservation when both dividend and divisor are positive
          if (a >= 0 && c > 0) {
            const [wgMassN, wgMassD] = normalizeRat(res.wholeGroups * BigInt(c), BigInt(d));
            const [leftN, leftD] = res.leftoverMass;
            const [recompN, recompD] = normalizeRat(wgMassN * leftD + leftN * wgMassD, wgMassD * leftD);
            assert.equal(recompN, expN);
            assert.equal(recompD, expD);
          }

          checked++;
        }
      }
    }
  }
  assert.equal(checked, nums.length * dens.length * divNums.length * divDens.length);
  assert.equal(formatExactFraction(12n, 4n), "3");
  assert.equal(formatMixedFraction(7n, 4n), "1 3/4");
  assert.equal(formatDecimalStatus(3n, 4n).text, "0,75");
  assert.equal(toImproperBig({ whole: -2, num: 1, den: 3 })[0], -7n);
});

test("MOD-FRAC-DIVIDE: SVG accessibility & KAADoska sanitization across all 8 modes and KAA/UZ/RU", () => {
  const presets = [
    { aWhole: 0, aNum: 3, aDen: 4, bWhole: 0, bNum: 1, bDen: 4 },
    { aWhole: 0, aNum: 3, aDen: 4, bWhole: 2, bNum: 0, bDen: 1 },
    { aWhole: 2, aNum: 0, aDen: 1, bWhole: 0, bNum: 3, bDen: 5 },
    { aWhole: 1, aNum: 1, aDen: 2, bWhole: 0, bNum: 3, bDen: 4 }
  ];

  for (const mode of FRAC_DIV_MODES) {
    for (const locale of ["kaa", "uz", "ru"]) {
      for (const p of presets) {
        const svg = fracDivideSvg(p, { ...p, mode, scenarioId: "ribbon", step: 2 }, locale);
        assert.match(svg, /^<svg\b[^>]*viewBox="0 0 800 360"/);
        assert.match(svg, /role="img"/);
        assert.match(svg, /aria-label="/);
        assert.match(svg, /<title>[^<]+<\/title>/);
        assert.doesNotMatch(svg, /\bNaN\b|\bInfinity\b|\bundefined\b/i);
        assert.doesNotMatch(svg, /<script|<foreignObject|javascript:|on[a-z]+\s*=/i);
      }
    }
  }
});

test("SAB-028 Interactive Items: all authored Chapter II quizzes and math expressions stay valid and match expected answers", () => {
  const files = [
    "../data/G06_P01_C02_P028.json",
    "../data/G06_P01_C02_P033.json",
    "../data/G06_P01_C02_P036.json",
    "../data/G06_P01_C02_P041.json"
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
          assert.ok(Number.isFinite(item.expectedAnswer));
        } else if (item.kind === "multiple_choice") {
          assert.ok(Array.isArray(item.options) && item.options.length >= 3);
          assert.ok(
            Number.isInteger(item.expectedAnswer) &&
              item.expectedAnswer >= 0 &&
              item.expectedAnswer < item.options.length,
            `Invalid expectedAnswer index for ${s.slideId}:${item.itemId}`
          );
          for (const opt of item.options) {
            assert.ok(opt.kaa && opt.uz && opt.ru, `Option must localize kaa/uz/ru for ${s.slideId}:${item.itemId}`);
          }
          // No NaN/Infinity in options
          assert.doesNotMatch(JSON.stringify(item.options), /\bNaN\b|\bInfinity\b/);
        } else if (item.kind === "true_false") {
          assert.ok(item.expectedAnswer === true || item.expectedAnswer === false);
        } else if (item.kind === "matching") {
          assert.ok(Array.isArray(item.pairs) && item.pairs.length >= 2);
          for (const pair of item.pairs) {
            assert.ok(pair.id && pair.left?.kaa && pair.right?.kaa);
          }
        }
      }
    }
  }

  assert.equal(itemCount, 52, `Expected 52 interactive items across Chapter II, got ${itemCount}`);
});
