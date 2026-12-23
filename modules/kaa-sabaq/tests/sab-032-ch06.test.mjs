import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator } from "../engine/validator.mjs";
import { ModelHost } from "../engine/model-host.mjs";
import {
  CircleModelError,
  computeCircleElementFacts,
  circleElementsSvg,
  computeCircleMeasureFacts,
  circleMeasureSvg,
  computeCompositeCircleFacts,
  circleCompositeSvg
} from "../models/g6-ch06-circle-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("SAB-032 Catalog & Validation: all 6 Ch.6 lessons valid, zero coming-soon G06-P01 lessons, ERR-002/003/009 enforced", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const cm = j("../data/CURRICULUM_MAP.json");
  const manifest = j("../data/manifest.json");
  const validate = createValidator(schema, reg);

  const expected = [
    ["G06-P01-C06-P129", "G06_P01_C06_P129.json", 18],
    ["G06-P01-C06-P134", "G06_P01_C06_P134.json", 19],
    ["G06-P01-C06-P140", "G06_P01_C06_P140.json", 19],
    ["G06-P01-C06-P145", "G06_P01_C06_P145.json", 20],
    ["G06-P01-C06-P150", "G06_P01_C06_P150.json", 16],
    ["G06-P01-C06-P153", "G06_P01_C06_P153.json", 23]
  ];

  let ch6Slides = 0;
  for (const [id, fname, cnt] of expected) {
    const pkg = validate(j(`../data/${fname}`));
    assert.equal(pkg.lessons.length, 1);
    const l = pkg.lessons[0];
    assert.equal(l.id, id);
    assert.equal(l.slides.length, cnt);
    ch6Slides += cnt;
    assert.ok(manifest.lessons[id] && manifest.lessons[id].publication === "approved");

    // Verify all bridges point only to active resources (never inactive LAB-081..084)
    for (const s of l.slides) {
      assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);
      for (const b of s.bridgeActions || []) {
        assert.equal(b.availability, "active");
        assert.doesNotMatch(b.resourceId, /^LAB-08[1-4]$/);
      }
      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc]?.trim());
        assert.ok(s.i18n.prompt[lc]?.trim());
        assert.ok(s.teacherGuidance[lc]?.trim());
        assert.ok(s.expectedStudentAction[lc]?.trim());
      }
    }
  }
  assert.equal(ch6Slides, 115);

  // Zero coming-soon G06-P01 topics remaining; inactive LAB-081..084 accurately marked coming-soon in CURRICULUM_MAP
  const g6Topics = cm.topics.filter((t) => t.grade === 6 && t.part === 1);
  assert.equal(g6Topics.length, 22);
  for (const t of g6Topics) {
    assert.equal(t.status.publication, "approved");
    for (const lb of t.linkedLabs || []) {
      if (/^LAB-08[1-4]$/.test(lb.id)) assert.equal(lb.currentStatus, "coming-soon");
    }
  }

  // G06P1-ERR-002 verified in P140 S07 (53,68 NOT 53,70; RU "3/4 окружности")
  const p140 = j("../data/G06_P01_C06_P140.json").lessons[0];
  assert.equal(p140.titles.kaa, "Yarım hám sherek dóńgelek perimetri");
  assert.equal(p140.titles.uz, "Yarim va chorak doira perimetri");
  assert.equal(p140.titles.ru, "Периметр полукруга и четверти круга");
  const s07 = p140.slides[6];
  assert.equal(s07.interactiveItems[0].expectedAnswer, 53.68);
  assert.match(s07.i18n.prompt.ru, /3\/4 круга|3\/4 окружности/);
});

test("SAB-032 Mathematical & Computational Geometry Engine: r/d, exact pi, 3.14, 22/7, 0..360° sectors, composite & guards", () => {
  const src = read("../models/g6-ch06-circle-models.mjs");
  assert.doesNotMatch(src, /\beval\s*\(|new\s+Function\b/);

  // 1. Elements: r=7 => d=14; diameter >= non-center chord; point membership
  const elDiam = computeCircleElementFacts({ r: 7, angleA: 0, angleB: 180, px: 0, py: 0 });
  assert.equal(elDiam.d, 14);
  assert.equal(elDiam.chordLen, 14);
  assert.equal(elDiam.chordIsDiameter, true);
  assert.equal(elDiam.ptZone, "inside");

  const elChord = computeCircleElementFacts({ r: 7, angleA: 20, angleB: 110, px: 1, py: 0 });
  assert.ok(elChord.chordLen < elChord.d);
  assert.equal(elChord.chordIsDiameter, false);
  assert.equal(elChord.ptZone, "on");

  const elOut = computeCircleElementFacts({ r: 7, px: 1.2, py: 0.4 });
  assert.equal(elOut.ptZone, "outside");

  // 2. Measure: r=5 => exact C=10pi, S=25pi
  const m5 = computeCircleMeasureFacts({ r: 5, theta: 360, piMode: "exact" });
  assert.equal(m5.circumference.text, "10π");
  assert.equal(m5.circumference.isExact, true);
  assert.equal(m5.diskArea.text, "25π");
  assert.equal(m5.closedPerimeter.text, "10π"); // 360° closed has NO +2r seam!

  // 3. Measure: r=7 with pi ≈ 22/7 => C ≈ 44, S ≈ 154 (explicitly marked approximate!)
  const m7Frac = computeCircleMeasureFacts({ r: 7, theta: 360, piMode: "frac" });
  assert.equal(m7Frac.circumference.text, "44");
  assert.equal(m7Frac.circumference.isExact, false);
  assert.equal(m7Frac.diskArea.text, "154");
  assert.equal(m7Frac.diskArea.isExact, false);

  // 4. Sectors: r=6 θ=90° => arc=3π, area=9π, closedP=3π+12
  const s90 = computeCircleMeasureFacts({ r: 6, theta: 90, piMode: "exact" });
  assert.equal(s90.arcLength.text, "3π");
  assert.equal(s90.sectorArea.text, "9π");
  assert.equal(s90.closedPerimeter.text, "3π + 12");

  // 5. Sectors: r=6 θ=120° (1/3) => arc=4π, area=12π, closedP=4π+12
  const s120 = computeCircleMeasureFacts({ r: 6, theta: 120, piMode: "exact" });
  assert.equal(s120.arcLength.text, "4π");
  assert.equal(s120.sectorArea.text, "12π");
  assert.equal(s120.closedPerimeter.text, "4π + 12");

  // 6. Sectors: r=4 θ=270° (3/4) => arc=6π, area=12π, closedP=6π+8
  const s270 = computeCircleMeasureFacts({ r: 4, theta: 270, piMode: "exact" });
  assert.equal(s270.arcLength.text, "6π");
  assert.equal(s270.sectorArea.text, "12π");
  assert.equal(s270.closedPerimeter.text, "6π + 8");

  // 7. ERR-002 numeric check: d=16 (r=8), θ=270°, pi≈3.14 => 53,68
  const sErr002 = computeCircleMeasureFacts({ r: 8, theta: 270, piMode: "dec" });
  assert.equal(sErr002.arcLength.text, "37,68");
  assert.equal(sErr002.closedPerimeter.text, "53,68");

  // 8. Semicircle r=5 => arc=5π, closedP=5π+10, area=12,5π
  const s180 = computeCircleMeasureFacts({ r: 5, theta: 180, piMode: "exact" });
  assert.equal(s180.arcLength.text, "5π");
  assert.equal(s180.closedPerimeter.text, "5π + 10");
  assert.equal(s180.sectorArea.text, "12,5π");

  // 9. Degenerate θ = 0°
  const s0 = computeCircleMeasureFacts({ r: 5, theta: 0, piMode: "exact" });
  assert.equal(s0.arcLength.text, "0");
  assert.equal(s0.closedPerimeter.text, "0");
  assert.equal(s0.sectorArea.text, "0");

  // 10. Composite: rect 12x8 + semi r=4 excludes 8 cm internal edge => P = 32 + 4π, S = 8π + 96
  const rectSemi = computeCompositeCircleFacts({ mode: "rect_plus_semi", a: 12, b: 8, piMode: "exact" });
  assert.equal(rectSemi.perimeter.text, "4π + 32");
  assert.equal(rectSemi.area.text, "8π + 96");
  assert.equal(rectSemi.excludedEdge, 8);

  // 11. Composite: square 14x14 minus 4 quarter-circles r=7 (pi≈22/7) => S = 42, P = 44
  const sqCut = computeCompositeCircleFacts({ mode: "square_cut_corners", a: 14, r: 7, piMode: "frac" });
  assert.equal(sqCut.area.text, "42");
  assert.equal(sqCut.perimeter.text, "44");

  // 12. Invalid input & negative/overlap guards
  assert.throws(() => computeCircleElementFacts({ r: 0 }), (e) => e instanceof CircleModelError && e.code === "errRadius");
  assert.throws(() => computeCircleMeasureFacts({ r: -4 }), (e) => e instanceof CircleModelError && e.code === "errRadius");
  assert.throws(() => computeCircleMeasureFacts({ r: 5, r2: 6 }), (e) => e instanceof CircleModelError && e.code === "errOverlapRadius");
  assert.throws(() => computeCompositeCircleFacts({ mode: "square_cut_corners", a: 10, r: 6 }), (e) => e instanceof CircleModelError && e.code === "errOverlapRadius");
  assert.throws(() => computeCompositeCircleFacts({ mode: "annulus_ring", r: 5, r2: 5 }), (e) => e instanceof CircleModelError && e.code === "errOverlapRadius");
});

test("SAB-032 SVG Security, Reduced-Motion Caveat & ModelHost Lifecycle for Ch.6 Models", () => {
  const cases = [
    ["elements_dist", circleElementsSvg, { mode: "distinction", r: 7, px: 0.4, py: 0.2 }],
    ["elements_full", circleElementsSvg, { mode: "elements", r: 7, angleA: 30, angleB: 150 }],
    ["elements_folds", circleElementsSvg, { mode: "folds", r: 7, foldStep: 2 }],
    ["measure_circ", circleMeasureSvg, { mode: "circumference", r: 7, piMode: "exact", progress: 1 }],
    ["measure_peri", circleMeasureSvg, { mode: "sector_perimeter", r: 8, theta: 270, piMode: "dec" }],
    ["measure_rearr", circleMeasureSvg, { mode: "area_rearrange", r: 7, sectors: 24, progress: 1 }],
    ["measure_area", circleMeasureSvg, { mode: "sector_area", r: 12, r2: 9, theta: 360, piMode: "exact" }],
    ["comp_rect", circleCompositeSvg, { mode: "rect_plus_semi", a: 12, b: 8, step: 3 }],
    ["comp_sq", circleCompositeSvg, { mode: "square_cut_corners", a: 14, r: 7, piMode: "frac", step: 3 }],
    ["comp_track", circleCompositeSvg, { mode: "stadium_track", b: 20, r: 8, r2: 5, step: 2 }],
    ["comp_annulus", circleCompositeSvg, { mode: "annulus_ring", r: 9, r2: 4, step: 2 }],
    ["comp_seg", circleCompositeSvg, { mode: "sector_minus_triangle", r: 10, piMode: "dec", step: 2 }],
    ["comp_leaf", circleCompositeSvg, { mode: "half_leaf_move", a: 10, piMode: "dec", step: 2 }]
  ];

  for (const [name, fn, params] of cases) {
    for (const lc of ["kaa", "uz", "ru"]) {
      const svg = fn(params, params, lc);
      assert.match(svg, /^<svg[^>]*viewBox="0 0 800 340"/, `${name} ${lc}`);
      assert.match(svg, /\brole="img"/, `${name} ${lc}`);
      assert.match(svg, /<title>[^<]+<\/title>/, `${name} ${lc}`);
      const m = svg.match(/\baria-label="([^"]*)"/);
      assert.ok(m && m[1].length > 3 && m[1].length <= 240, `${name} ${lc}`);
      assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:/i, `${name} ${lc}`);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/, `${name} ${lc}`);
      if (name === "measure_rearr") {
        assert.match(svg, /EMES|EMAS|НЕ/, `${name} ${lc} must honestly note wavy finite-N approximation`);
      }
    }
  }

  // ModelHost lifecycle verification across all 3 models
  const makeNode = (tag) => {
    const attrs = new Map(), children = [];
    return {
      tagName: tag.toUpperCase(), children, className: "", textContent: "", value: "", disabled: false, type: "",
      _html: "",
      set innerHTML(v) { this._html = v; }, get innerHTML() { return this._html; },
      append(...n) { children.push(...n); },
      replaceChildren(...n) { children.length = 0; children.push(...n); },
      setAttribute(k, v) { attrs.set(k, String(v)); }, getAttribute(k) { return attrs.get(k); },
      querySelectorAll() { return []; }, querySelector() { return null; }
    };
  };
  const ownerDocument = { createElement: (t) => makeNode(t), addEventListener() {}, removeEventListener() {} };
  const root = { ...makeNode("div"), ownerDocument };
  const host = new ModelHost();

  for (const binding of [
    { modelId: "MOD-CIRCLE-ELEMENTS", version: "1.0.0", initialParams: { mode: "elements", r: 7 } },
    { modelId: "MOD-CIRCLE-MEASURE", version: "1.0.0", initialParams: { mode: "sector_perimeter", r: 6, theta: 90 } },
    { modelId: "MOD-CIRCLE-COMPOSITE", version: "1.0.0", initialParams: { mode: "rect_plus_semi", a: 12, b: 8, step: 2 } }
  ]) {
    const inst = host.mount(root, binding, "kaa", () => {});
    assert.ok(inst, `${binding.modelId} failed to mount`);
    const st = inst.getState();
    assert.equal(inst.setState(st), true);
    assert.equal(inst.setState({ r: -5, step: 99 }), false);
    assert.match(inst.exportSvg(), /^<svg[^>]*viewBox="0 0 800 340"/);
    inst.reset();
    host.destroy();
  }
});

test("SAB-034 Cleanup: Ch.6 localization homoglyph fixes & MODEL_REGISTRY 54 implemented + 6 proposed alignment", () => {
  const reg = j("../data/MODEL_REGISTRY.json");
  assert.equal(reg.models.length, 60);
  assert.equal(reg.models.filter((m) => m.implementationStatus === "implemented").length, 54);
  assert.equal(reg.models.filter((m) => m.implementationStatus === "proposed").length, 6);

  const p134s08 = j("../data/G06_P01_C06_P134.json").lessons[0].slides[7];
  assert.match(p134s08.i18n.prompt.kaa, /\borap\b/);
  assert.doesNotMatch(p134s08.i18n.prompt.kaa, /[\u0400-\u04FF]/);

  const p153 = j("../data/G06_P01_C06_P153.json").lessons[0];
  assert.match(p153.slides[0].i18n.bullets.kaa[0], /^Altın\b/);
  assert.doesNotMatch(p153.slides[0].i18n.bullets.kaa[0], /[\u0400-\u04FF]/);
  assert.doesNotMatch(p153.slides[21].i18n.prompt.uz, /\bhám\b/);
  assert.doesNotMatch(p153.slides[21].i18n.prompt.ru, /\bhám\b/);
});
