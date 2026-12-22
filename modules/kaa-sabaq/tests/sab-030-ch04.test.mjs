import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator } from "../engine/validator.mjs";
import { ModelHost } from "../engine/model-host.mjs";
import {
  PercentError,
  PERC_MODES,
  parseDecimalRat,
  percentOf,
  whatPercent,
  applyPercentChange,
  computePercentChange,
  reversePercentChange,
  successivePercentChanges,
  percentChangeSvg
} from "../models/g6-ch04-percent-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));

test("SAB-030 Chapter IV Package: 3 lessons / 66 slides validate cleanly in KAA/UZ/RU with MOD-PERC-CHANGE, reused models, and active bridges only", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const manifest = j("../data/manifest.json");
  const cm = j("../data/CURRICULUM_MAP.json");
  const validate = createValidator(schema, reg);

  const percEntry = reg.models.find((m) => m.modelId === "MOD-PERC-CHANGE");
  assert.ok(percEntry, "MOD-PERC-CHANGE missing from MODEL_REGISTRY.json");
  assert.equal(percEntry.implementationStatus, "implemented");
  assert.deepEqual(percEntry.grades, [6]);
  const mhSource = fs.readFileSync(new URL("../engine/model-host.mjs", import.meta.url), "utf8");
  assert.match(mhSource, /'MOD-PERC-CHANGE'/);

  // Coming-soon labs in Chapter IV CURRICULUM_MAP must not pretend to be active
  const p091Meta = cm.topics.find((t) => t.id === "G06-P01-C04-P091");
  const p098Meta = cm.topics.find((t) => t.id === "G06-P01-C04-P098");
  assert.equal(p091Meta.linkedLabs.find((x) => x.id === "LAB-124")?.currentStatus, "coming-soon");
  assert.equal(p098Meta.linkedLabs.find((x) => x.id === "LAB-148")?.currentStatus, "coming-soon");

  const expected = [
    ["../data/G06_P01_C04_P087.json", "G06-P01-C04-P087", 18],
    ["../data/G06_P01_C04_P091.json", "G06-P01-C04-P091", 22],
    ["../data/G06_P01_C04_P098.json", "G06-P01-C04-P098", 26]
  ];

  let totalCh4Slides = 0;
  let percChangeSlides = 0;
  let reusedGridSlides = 0;
  let reusedAmountSlides = 0;
  let reusedFinanceSlides = 0;
  let reusedWordBarSlides = 0;
  const activeBridges = new Set();

  for (const [file, id, count] of expected) {
    const pkg = validate(j(file));
    assert.equal(pkg.grade, 6);
    assert.equal(pkg.part, 1);
    assert.equal(pkg.chapterId, "G06-P01-C04");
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
    totalCh4Slides += count;

    for (const [idx, s] of lesson.slides.entries()) {
      assert.equal(s.slideId, `${id}-S${String(idx + 1).padStart(2, "0")}`);
      assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);

      const mid = s.model?.modelId;
      if (mid === "MOD-PERC-CHANGE") percChangeSlides++;
      if (mid === "MOD-PERCENT-GRID") reusedGridSlides++;
      if (mid === "MOD-PERCENT-AMOUNT") reusedAmountSlides++;
      if (mid === "MOD-PERCENT-FINANCE") reusedFinanceSlides++;
      if (mid === "MOD-WORD-BAR") reusedWordBarSlides++;

      if (s.bridgeActions) {
        for (const ba of s.bridgeActions) {
          assert.equal(ba.availability, "active");
          assert.notEqual(ba.resourceId, "LAB-124", "LAB-124 is coming-soon and must not be an active bridge");
          assert.notEqual(ba.resourceId, "LAB-148", "LAB-148 is coming-soon and must not be an active bridge");
          activeBridges.add(ba.resourceId);
        }
      }

      const rawSlideText = JSON.stringify(s.i18n || {}) + JSON.stringify(s.teacherGuidance || {});
      // Ensure ERR-001 107% typo never appears on VAT scale, and no textbook/page leakage
      assert.doesNotMatch(rawSlideText, /0%\s*[—-]\s*100%\s*[—-]\s*107%/i);
      assert.doesNotMatch(rawSlideText, /Shınıǵıw dápter|Mashq daftari|Рабочая тетрад|Sabaqlıqtıń|Darslikning|\d+[–-]\d+-betl[ea]r|стр\.\s*\d+/i);

      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc].trim().length > 0);
        assert.ok(s.i18n.prompt[lc].trim().length > 0);
      }
    }
  }

  assert.equal(totalCh4Slides, 66);
  assert.ok(percChangeSlides >= 9, `Expected >=9 MOD-PERC-CHANGE slides, got ${percChangeSlides}`);
  assert.ok(reusedGridSlides >= 3, "Expected MOD-PERCENT-GRID reuse");
  assert.ok(reusedAmountSlides >= 5, "Expected MOD-PERCENT-AMOUNT reuse");
  assert.ok(reusedFinanceSlides >= 5, "Expected MOD-PERCENT-FINANCE reuse");
  assert.ok(reusedWordBarSlides >= 2, "Expected MOD-WORD-BAR reuse");
  assert.deepEqual([...activeBridges].sort(), ["LAB-019", "LAB-020", "MOD-PERC-CHANGE", "MOD-PERCENT-AMOUNT", "QR-009", "QR-042"]);
});

test("MOD-PERC-CHANGE Math: exact rational answers for all SAB-030 curriculum & errata cases", () => {
  // Basic percentages & what-percent
  assert.equal(percentOf(20, 150).formatted.rawNum, 30);
  assert.equal(percentOf(25, 80).formatted.rawNum, 20);
  assert.equal(whatPercent(15, 60).formatted.rawNum, 25);

  // Increases (including >100%) and decreases
  assert.equal(applyPercentChange(200, 20, "increase").formattedFinal.rawNum, 240);
  assert.equal(applyPercentChange(200, 20, "decrease").formattedFinal.rawNum, 160);
  assert.equal(applyPercentChange(80, 125, "increase").formattedFinal.rawNum, 180);
  assert.equal(applyPercentChange(640, 12.5, "decrease").formattedFinal.rawNum, 560);
  assert.equal(applyPercentChange(150, 0, "increase").formattedFinal.rawNum, 150);
  assert.equal(applyPercentChange(120, 100, "decrease").formattedFinal.rawNum, 0);

  // Percentage increase/decrease comparison (asymmetric bases)
  const inc = computePercentChange(80, 100);
  assert.equal(inc.direction, "increase");
  assert.equal(inc.formattedPct.rawNum, 25);

  const dec = computePercentChange(100, 80);
  assert.equal(dec.direction, "decrease");
  assert.equal(dec.formattedPct.rawNum, 20);

  const equalDropLargeBase = computePercentChange(200, 175);
  assert.equal(equalDropLargeBase.direction, "decrease");
  assert.equal(equalDropLargeBase.formattedPct.rawNum, 12.5);

  // Reverse percentages & 12% VAT (112% -> 100%)
  assert.equal(reversePercentChange(120, 20, "increase").formattedOrig.rawNum, 100);
  assert.equal(reversePercentChange(80, 20, "decrease").formattedOrig.rawNum, 100);
  assert.equal(reversePercentChange(560000, 12, "increase").formattedOrig.rawNum, 500000);
  assert.equal(reversePercentChange(184000, 20, "decrease").formattedOrig.rawNum, 230000);

  // Successive changes
  const s1 = successivePercentChanges(100, [20, -20]);
  assert.equal(s1.formattedFinal.rawNum, 96);
  assert.equal(s1.formattedNetPct.rawNum, -4);

  const s2 = successivePercentChanges(100, [25, -20]);
  assert.equal(s2.formattedFinal.rawNum, 100);
  assert.equal(s2.formattedNetPct.rawNum, 0);

  const s3 = successivePercentChanges(1000000, [10, 10]);
  assert.equal(s3.formattedFinal.rawNum, 1210000);
  assert.equal(s3.formattedNetPct.rawNum, 21);
});

test("MOD-PERC-CHANGE Error Guards: rejects 0 base, 100% reverse drop, >100% decrease, and negative quantities", () => {
  assert.throws(() => computePercentChange(0, 50), (e) => e instanceof PercentError && e.code === "errZeroBase");
  assert.throws(() => whatPercent(10, 0), (e) => e instanceof PercentError && e.code === "errZeroBase");
  assert.throws(() => reversePercentChange(50, 100, "decrease"), (e) => e instanceof PercentError && e.code === "errZeroMultiplier");
  assert.throws(() => applyPercentChange(100, 120, "decrease"), (e) => e instanceof PercentError && e.code === "errExceeds100Drop");
  assert.throws(() => reversePercentChange(100, 105, "decrease"), (e) => e instanceof PercentError && e.code === "errExceeds100Drop");
  assert.throws(() => successivePercentChanges(100, [-101]), (e) => e instanceof PercentError && e.code === "errExceeds100Drop");
  assert.throws(() => applyPercentChange(-10, 20, "increase"), (e) => e instanceof PercentError && e.code === "errNegQuantity");
  assert.throws(() => parseDecimalRat("abc"), (e) => e instanceof PercentError && e.code === "errInvalidInput");
});

test("MOD-PERC-CHANGE Properties: exact round-trip invertibility across bounded inputs", () => {
  let checked = 0;
  for (const a of [25, 40, 80, 120, 250, 500]) {
    for (const p of [5, 12, 12.5, 15, 20, 35, 125, 150]) {
      const fwdInc = applyPercentChange(a, p, "increase");
      const revInc = reversePercentChange(`${Number(fwdInc.finalVal[0]) / Number(fwdInc.finalVal[1])}`, p, "increase");
      assert.equal(revInc.orig[0] * 1n, BigInt(a) * revInc.orig[1]);
      checked++;

      if (p < 100) {
        const fwdDec = applyPercentChange(a, p, "decrease");
        const val = `${fwdDec.formattedFinal.rawNum}`;
        const revDec = reversePercentChange(val, p, "decrease");
        assert.equal(revDec.orig[0] * 1n, BigInt(a) * revDec.orig[1]);
        checked++;
      }
    }
  }
  assert.ok(checked >= 80, `Expected >=80 property round-trip assertions, got ${checked}`);
});

test("MOD-PERC-CHANGE SVG & Security: accessible localized SVGs across all 6 modes and error banners", () => {
  const cfgs = [
    { mode: "increase", a: 80, p1: 125 },
    { mode: "decrease", a: 200, p1: 20 },
    { mode: "pct_change", a: 80, b: 100 },
    { mode: "reverse_inc", b: 120, p1: 20 },
    { mode: "reverse_dec", b: 80, p1: 20 },
    { mode: "successive", a: 100, p1: 20, p2: -20 }
  ];

  for (const cfg of cfgs) {
    assert.ok(PERC_MODES.includes(cfg.mode));
    for (const locale of ["kaa", "uz", "ru"]) {
      const svg = percentChangeSvg(cfg, { ...cfg, presetIndex: 0, step: 2 }, locale);
      assert.match(svg, /^<svg\b[^>]*viewBox="0 0 800 360"/);
      assert.match(svg, /role="img"/);
      assert.match(svg, /aria-label="/);
      assert.match(svg, /<title>[^<]+<\/title>/);
      assert.doesNotMatch(svg, /\bNaN\b|\bInfinity\b|\bundefined\b/i);
      assert.doesNotMatch(svg, /<script|<foreignObject|javascript:|on[a-z]+\s*=/i);
    }
  }

  // Error banner SVGs must render gracefully without throwing or emitting NaN
  for (const errCfg of [
    { mode: "pct_change", a: 0, b: 50 },
    { mode: "reverse_dec", b: 100, p1: 100 },
    { mode: "decrease", a: 100, p1: 110 }
  ]) {
    for (const locale of ["kaa", "uz", "ru"]) {
      const svg = percentChangeSvg(errCfg, { ...errCfg, presetIndex: 0, step: 0 }, locale);
      assert.match(svg, /^<svg\b[^>]*role="img"/);
      assert.doesNotMatch(svg, /\bNaN\b|\bInfinity\b/);
    }
  }
});

test("SAB-030 Interactive Items: all authored Chapter IV exercises validate cleanly", () => {
  const files = [
    "../data/G06_P01_C04_P087.json",
    "../data/G06_P01_C04_P091.json",
    "../data/G06_P01_C04_P098.json"
  ];
  let itemCount = 0;
  for (const f of files) {
    const pkg = j(f);
    for (const s of pkg.lessons[0].slides) {
      for (const item of s.interactiveItems || []) {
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
  assert.ok(itemCount >= 30, `Expected >=30 interactive items in Chapter IV, got ${itemCount}`);
});
