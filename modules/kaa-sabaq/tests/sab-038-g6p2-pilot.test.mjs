import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator } from "../engine/validator.mjs";
import { ModelHost } from "../engine/model-host.mjs";
import {
  SpeedModelError,
  SPEED_MODES,
  formatDecimalComma,
  formatRationalResult,
  normalizeSpeedParams,
  computeSpeedFacts,
  speedTriangleSvg,
  createSpeedTriangleModel,
  AVG_MOTION_MODES,
  normalizeAvgMotionParams,
  computeAvgMotionFacts,
  avgMotionSvg,
  createAvgMotionModel
} from "../models/g6-ch07-speed-models.mjs";
import {
  VolModelError,
  VOL_REVERSE_MODES,
  normalizeVolReverseParams,
  computeVolReverseFacts,
  volReverseSvg
} from "../models/g6-ch08-volume-models.mjs";
import {
  PieModelError,
  PIE_MODES,
  normalizePieParams,
  computePieFacts,
  pieChartSvg
} from "../models/g6-ch09-pie-models.mjs";
import { wordBarSvg } from "../models/g6-ch01-algebra-models.mjs";
import {
  SolidModelError,
  SOLID_TYPES,
  NET_MODES,
  NET_VARIANTS,
  SOLID_SPECS,
  normalizeSolidParams,
  computeSolidFacts,
  solidNetsSvg
} from "../models/g6-ch10-solid-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

function makeDom() {
  function makeNode(tag) {
    const attrs = new Map();
    const listeners = new Map();
    const children = [];
    const cls = new Set();
    const node = {
      tagName: String(tag).toUpperCase(),
      children,
      classList: {
        add: (...a) => a.forEach((x) => cls.add(x)),
        remove: (...a) => a.forEach((x) => cls.delete(x)),
        toggle: (x, f) => (f === undefined ? (cls.has(x) ? cls.delete(x) : cls.add(x)) : f ? cls.add(x) : cls.delete(x)),
        contains: (x) => cls.has(x)
      },
      className: "",
      dataset: {},
      textContent: "",
      value: "",
      min: "",
      max: "",
      step: "",
      type: "",
      disabled: false,
      _html: "",
      set innerHTML(v) {
        this._html = String(v);
      },
      get innerHTML() {
        return this._html;
      },
      append(...nodes) {
        children.push(...nodes);
      },
      appendChild(n) {
        children.push(n);
        return n;
      },
      replaceChildren(...nodes) {
        children.length = 0;
        children.push(...nodes);
      },
      setAttribute(k, v) {
        attrs.set(k, String(v));
      },
      getAttribute(k) {
        return attrs.get(k);
      },
      addEventListener(ev, fn) {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      querySelector(sel) {
        const stack = [...children];
        while (stack.length) {
          const cur = stack.shift();
          if (!cur || typeof cur !== "object") continue;
          if (sel === "svg" && cur._html && cur._html.startsWith("<svg")) {
            return { outerHTML: cur._html, animate: undefined };
          }
          if (Array.isArray(cur.children)) stack.push(...cur.children);
        }
        return null;
      }
    };
    return node;
  }
  const ownerDocument = { createElement: (t) => makeNode(t) };
  return { root: { ...makeNode("div"), ownerDocument }, ownerDocument };
}

test("SAB-038 Catalog: G06-P02 registers 4 chapters and 14 topics cleanly alongside preserved G05 & G06-P01", () => {
  const cm = j("../data/CURRICULUM_MAP.json");
  const manifest = j("../data/manifest.json");
  const reg = j("../data/MODEL_REGISTRY.json");

  const g6p2Chapters = cm.chapters.filter((c) => c.chapterId.startsWith("G06-P02-"));
  const g6p2Topics = cm.topics.filter((t) => t.grade === 6 && t.part === 2);

  assert.equal(g6p2Chapters.length, 4);
  assert.deepEqual(
    g6p2Chapters.map((c) => c.chapterId),
    ["G06-P02-C07", "G06-P02-C08", "G06-P02-C09", "G06-P02-C10"]
  );
  assert.equal(g6p2Topics.length, 14);
  assert.deepEqual(
    g6p2Topics.map((t) => t.globalOrder),
    Array.from({ length: 14 }, (_, i) => 88 + i)
  );

  // All 14 topics across Chapters VII (5), VIII (4), IX (2), X (3) are approved; 0 planned remain
  const approvedG6P2 = g6p2Topics.filter((t) => ["G06-P02-C07", "G06-P02-C08", "G06-P02-C09", "G06-P02-C10"].includes(t.chapterId));
  assert.equal(approvedG6P2.length, 14);
  for (const tp of approvedG6P2) {
    assert.equal(tp.status.publication, "approved");
    assert.ok(manifest.lessons[tp.id], `${tp.id} must be in manifest`);
  }

  const plannedG6P2 = g6p2Topics.filter((t) => t.status.publication !== "approved");
  assert.equal(plannedG6P2.length, 0);

  // G06-P02-C09-P057 registered as 1 extended presentation (26 slides, 2-lesson pacing markers)
  const p057 = g6p2Topics.find((t) => t.id === "G06-P02-C09-P057");
  assert.ok(p057);
  assert.equal(p057.plannedSlideCount, 26);
  assert.equal(p057.pacing?.lessonSpan, 2);
  assert.equal(p057.pacing?.markers?.length, 2);

  // MOD-SPEED-TRIANGLE registered & implemented for Grade 6
  const mod = reg.models.find((m) => m.modelId === "MOD-SPEED-TRIANGLE");
  assert.ok(mod);
  assert.equal(mod.implementationStatus, "implemented");
  assert.deepEqual(mod.grades, [6]);

  // G06-P01 remains untouched at 6 chapters / 22 topics
  assert.equal(cm.chapters.filter((c) => c.chapterId.startsWith("G06-P01-")).length, 6);
  assert.equal(cm.topics.filter((t) => t.grade === 6 && t.part === 1).length, 22);
});

test("SAB-038 Pilot Lesson: G06_P02_C07_P004 validates against schema, uses all 12 templates, strict KAA/UZ/RU, and active bridges", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const validate = createValidator(schema, reg);
  const pkg = validate(j("../data/G06_P02_C07_P004.json"));

  assert.equal(pkg.grade, 6);
  assert.equal(pkg.part, 2);
  assert.equal(pkg.chapterId, "G06-P02-C07");
  assert.equal(pkg.lessons.length, 1);

  const lesson = pkg.lessons[0];
  assert.equal(lesson.id, "G06-P02-C07-P004");
  assert.equal(lesson.slides.length, 18);
  assert.equal(lesson.workbookRef, null);
  assert.deepEqual(lesson.printedPages, [4, 6]);
  assert.deepEqual(lesson.pdfPages1Based, [8, 10]);

  const templates = new Set(lesson.slides.map((s) => s.template));
  assert.equal(templates.size, 12, "All 12 MathKAA templates should be covered across the 18 pilot slides");

  for (const [idx, s] of lesson.slides.entries()) {
    assert.equal(s.slideId, `G06-P02-C07-P004-S${String(idx + 1).padStart(2, "0")}`);
    assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
    assert.equal(s.sourceTrace.workbookRef, null);
    assert.equal(s.sourceTrace.exerciseRef, null);
    for (const lc of ["kaa", "uz", "ru"]) {
      assert.ok(s.i18n.heading[lc].trim().length > 0);
      assert.ok(s.teacherGuidance[lc].trim().length > 0);
      assert.ok(s.expectedStudentAction[lc].trim().length > 0);
    }
    // Never pass unit tokens like km/h or m/s into identitiesLatex (symbolic slash parser turns them into stacked fractions)
    for (const lat of s.mathData?.identitiesLatex || []) {
      assert.doesNotMatch(lat, /\b(?:km\/h|m\/s|cm\/s|m\/min)\b/i);
    }
  }

  // Model slides using MOD-SPEED-TRIANGLE (including S16-S18 exit/summary/homework simulations)
  const speedSlides = lesson.slides.filter((s) => s.model?.modelId === "MOD-SPEED-TRIANGLE");
  assert.ok(speedSlides.length >= 7);
  for (const idx of [15, 16, 17]) {
    assert.equal(lesson.slides[idx].model?.modelId, "MOD-SPEED-TRIANGLE");
  }

  // S15 verified bridges
  const s15 = lesson.slides[14];
  assert.deepEqual(
    s15.bridgeActions.map((b) => [b.targetModule, b.resourceId]),
    [
      ["KAALab", "LAB-018"],
      ["KAAQural", "QR-009"],
      ["KAAQural", "QR-014"],
      ["KAADoska", "MOD-SPEED-TRIANGLE"]
    ]
  );
});

test("MOD-SPEED-TRIANGLE Mathematics: exact vs approximate, decimal comma, unit conversions, and zero-division guards", () => {
  const src = read("../models/g6-ch07-speed-models.mjs");
  assert.doesNotMatch(src, /\beval\s*\(|new\s+Function\b/);

  assert.equal(formatDecimalComma(2.5), "2,5");
  assert.equal(formatDecimalComma(14.2857, 2), "14,29");

  // Exact fractions & decimal commas
  assert.deepEqual(formatRationalResult({ num: 70n, den: 1n }), { isApprox: false, op: "=", numeric: 70, text: "70", mixedText: "70" });
  assert.deepEqual(formatRationalResult({ num: 5n, den: 2n }), { isApprox: false, op: "=", numeric: 2.5, text: "2,5", mixedText: "5/2" });
  const rApprox = formatRationalResult({ num: 100n, den: 7n });
  assert.equal(rApprox.isApprox, true);
  assert.equal(rApprox.op, "≈");
  assert.equal(rApprox.mixedText, "14 2/7");
  assert.equal(rApprox.text, "14,29");

  // Three triangle modes
  const fs = computeSpeedFacts({ mode: "find_speed", unit: "km_h", S: 210, t: 3, v: 70 });
  assert.equal(fs.v.numeric, 70);
  assert.equal(fs.solved.op, "=");

  const fd = computeSpeedFacts({ mode: "find_distance", unit: "km_h", S: 0, t: 4, v: 65 });
  assert.equal(fd.S.numeric, 260);
  assert.equal(fd.solved.op, "=");

  const ft = computeSpeedFacts({ mode: "find_time", unit: "km_h", S: 135, t: 0, v: 90 });
  assert.equal(ft.t.numeric, 1.5);
  assert.equal(ft.t.text, "1,5");
  assert.equal(ft.solved.op, "=");

  // Unit conversions (72 km/h = 20 m/s = 1200 m/min = 2000 cm/s)
  const uc = computeSpeedFacts({ mode: "unit_convert", unit: "km_h", S: 72, t: 1, v: 72 });
  assert.equal(uc.conversions.km_h.text, "72");
  assert.equal(uc.conversions.m_s.text, "20");
  assert.equal(uc.conversions.m_min.text, "1200");
  assert.equal(uc.conversions.cm_s.text, "2000");

  // Zero-division & input guards
  assert.throws(() => computeSpeedFacts({ mode: "find_speed", unit: "km_h", S: 120, t: 0, v: 60 }), (e) => e instanceof SpeedModelError && e.code === "errZeroTime");
  assert.throws(() => computeSpeedFacts({ mode: "find_time", unit: "km_h", S: 120, t: 2, v: 0 }), (e) => e instanceof SpeedModelError && e.code === "errZeroSpeed");
  assert.throws(() => normalizeSpeedParams({ mode: "find_distance", unit: "km_h", S: 0, t: 2, v: -5 }), (e) => e instanceof SpeedModelError && e.code === "errNegative");
  assert.throws(() => normalizeSpeedParams({ mode: "find_speed", unit: "km_h", S: NaN, t: 2, v: 1 }), (e) => e instanceof SpeedModelError && e.code === "errInvalidNumber");
  assert.throws(() => normalizeSpeedParams({ mode: "bad_mode", unit: "km_h", S: 10, t: 2, v: 5 }), (e) => e instanceof SpeedModelError && e.code === "errMode");
});

test("MOD-SPEED-TRIANGLE SVG Security, ModelHost Mount & Classroom Whiteboard/Pen/Sound-OFF Contract", () => {
  for (const mode of SPEED_MODES) {
    for (const lc of ["kaa", "uz", "ru"]) {
      const svg = speedTriangleSvg({ mode, unit: "km_h", S: 120, v: 60, t: 2, progress: 0.5 }, lc);
      assert.match(svg, /^<svg[^>]*viewBox="0 0 800 340"/);
      assert.match(svg, /\brole="img"/);
      assert.match(svg, /<title>[^<]+<\/title>/);
      const al = svg.match(/\baria-label="([^"]*)"/);
      assert.ok(al && al[1].length > 5 && al[1].length <= 240);
      assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:|href\s*=\s*["']https?:/i);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
    }
  }

  const { root } = makeDom();
  const host = new ModelHost();
  const inst = host.mount(
    root,
    {
      modelId: "MOD-SPEED-TRIANGLE",
      version: "1.0.0",
      initialParams: { mode: "find_speed", unit: "km_h", S: 210, v: 70, t: 3, progress: 1, allowModeSwitch: true, allowPresets: true }
    },
    "kaa",
    () => {}
  );
  assert.ok(inst);
  assert.equal(inst.getState().S, 210);
  assert.equal(inst.setState({ mode: "find_distance", unit: "km_h", S: 260, v: 65, t: 4, progress: 0.75 }), true);
  assert.equal(inst.getState().mode, "find_distance");
  assert.equal(inst.setState({ mode: "find_speed", unit: "km_h", S: 100, v: 50, t: 0 }), false);
  assert.match(inst.exportSvg(), /^<svg[^>]*>/);
  inst.setLocale("uz");
  assert.equal(inst.getState().v, 65, "setLocale preserves active model parameters");
  host.destroy();

  // Verify classroom whiteboard, pen annotation, and sound OFF by default in controller & CSS
  const ctrl = read("../sabaq-v040.mjs");
  const css = read("../sabaq-v040.css");
  const rdr = read("../engine/renderer.mjs");
  assert.match(ctrl, /let\s+soundEnabled\s*=\s*false\s*;/);
  assert.match(ctrl, /ks-whiteboard/);
  assert.match(ctrl, /ks-pen-canvas/);
  assert.match(ctrl, /ks:quiz-feedback/);
  assert.match(rdr, /ks:quiz-feedback/);
  assert.match(css, /\.ks-whiteboard-mode/);
  assert.match(css, /\.ks-pen-canvas/);
  assert.match(css, /\.ks-p2-visual:empty\s*\{\s*display:\s*none/s);
  assert.match(css, /\.ks-p2-stage\s*\{[^}]*align-items:\s*start/s);
  assert.match(css, /\.ks-p2-formulas\s*\{/);

  // SVG stage must be created BEFORE sliders/mode controls in G6 Ch07 speed model
  const speedSrc = read("../models/g6-ch07-speed-models.mjs");
  const svgIdx = speedSrc.indexOf('makeEl("div", "", "g6-speed-svg"');
  const ctrlIdx = speedSrc.indexOf('makeEl("div", "", "g6-speed-sliders"');
  assert.ok(svgIdx > 0 && ctrlIdx > svgIdx, "SVG simulation must appear above slider controls");
});

test("G06-P02 Chapter VII Complete: all 5 lessons (104 slides) validate against schema, KAA/UZ/RU parity, and original workbookRef null", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const validate = createValidator(schema, reg);

  const expected = [
    { file: "G06_P02_C07_P004.json", id: "G06-P02-C07-P004", slides: 18 },
    { file: "G06_P02_C07_P007.json", id: "G06-P02-C07-P007", slides: 22 },
    { file: "G06_P02_C07_P012.json", id: "G06-P02-C07-P012", slides: 18 },
    { file: "G06_P02_C07_P015.json", id: "G06-P02-C07-P015", slides: 22 },
    { file: "G06_P02_C07_P020.json", id: "G06-P02-C07-P020", slides: 24 }
  ];

  let totalSlides = 0;
  for (const item of expected) {
    const pkg = validate(j(`../data/${item.file}`));
    assert.equal(pkg.grade, 6);
    assert.equal(pkg.part, 2);
    assert.equal(pkg.chapterId, "G06-P02-C07");
    assert.equal(pkg.lessons.length, 1);
    const lesson = pkg.lessons[0];
    assert.equal(lesson.id, item.id);
    assert.equal(lesson.slides.length, item.slides);
    assert.equal(lesson.workbookRef, null);
    totalSlides += lesson.slides.length;
    for (const s of lesson.slides) {
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);
      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc].trim().length > 0);
        assert.ok(s.i18n.prompt[lc].trim().length > 0);
      }
    }
  }
  assert.equal(totalSlides, 104);

  const modAvg = reg.models.find((m) => m.modelId === "MOD-AVG-MOTION");
  assert.ok(modAvg);
  assert.equal(modAvg.implementationStatus, "implemented");
  assert.deepEqual(modAvg.grades, [6]);
});

test("MOD-AVG-MOTION Mathematics, SVG Security, Zero Guards & ModelHost Lifecycle", () => {
  // 1. Harmonic/weighted average speed trap: S1=120@60 + S2=120@40 => total 240km / 5h = 48 != 50
  const avgDiff = computeAvgMotionFacts({ mode: "average_speed", unit: "km_h", d1: 120, t1: 2, d2: 120, t2: 3 });
  assert.equal(avgDiff.totalD.numeric, 240);
  assert.equal(avgDiff.totalT.numeric, 5);
  assert.equal(avgDiff.solved.numeric, 48);
  assert.equal(avgDiff.naiveMean.numeric, 50);
  assert.equal(avgDiff.naiveDiffers, true);
  assert.equal(avgDiff.solved.op, "=");

  // Equal times => average speed matches arithmetic mean (60*2 + 40*2)/4 = 50
  const avgEqT = computeAvgMotionFacts({ mode: "average_speed", unit: "km_h", d1: 120, t1: 2, d2: 80, t2: 2 });
  assert.equal(avgEqT.solved.numeric, 50);
  assert.equal(avgEqT.naiveDiffers, false);

  // Stop time included in denominator: 90km + 0km over 1.5h + 0.5h = 45 km/h
  const avgStop = computeAvgMotionFacts({ mode: "average_speed", unit: "km_h", d1: 90, t1: 1.5, d2: 0, t2: 0.5 });
  assert.equal(avgStop.totalD.numeric, 90);
  assert.equal(avgStop.totalT.numeric, 2);
  assert.equal(avgStop.solved.numeric, 45);

  // Non-terminating exact fraction check: 100km / 3h => 33 1/3 ≈ 33,33
  const avgApprox = computeAvgMotionFacts({ mode: "average_speed", unit: "km_h", d1: 60, t1: 2, d2: 40, t2: 1 });
  assert.equal(avgApprox.solved.isApprox, true);
  assert.equal(avgApprox.solved.op, "≈");
  assert.equal(avgApprox.solved.mixedText, "33 1/3");
  assert.equal(avgApprox.solved.text, "33,33");

  // 2. Relative speed: meet_opposite & diverge_opposite (60+40=100, S=300 => t=3; diverge with initial gap=40 => 40+100*2=240)
  const meet = computeAvgMotionFacts({ mode: "meet_opposite", unit: "km_h", v1: 60, v2: 40, gap: 300, t: 3 });
  assert.equal(meet.relSpeed.numeric, 100);
  assert.equal(meet.solved.numeric, 3);
  const div = computeAvgMotionFacts({ mode: "diverge_opposite", unit: "km_h", v1: 55, v2: 45, gap: 40, t: 2 });
  assert.equal(div.relSpeed.numeric, 100);
  assert.equal(div.solved.numeric, 240);

  // 3. Catchup headstart: v2 - v1 = 80 - 60 = 20, gap=60 => t=3h, chaser distance dB=240
  const cu = computeAvgMotionFacts({ mode: "catchup_headstart", unit: "km_h", v1: 60, v2: 80, gap: 60, t: 3 });
  assert.equal(cu.relSpeed.numeric, 20);
  assert.equal(cu.solved.numeric, 3);
  assert.equal(cu.dB.numeric, 240);

  // 4. Guards: zero total time, zero combined speed, impossible catch-up (v2 <= v1 with gap > 0)
  assert.throws(() => computeAvgMotionFacts({ mode: "average_speed", unit: "km_h", d1: 0, t1: 0, d2: 0, t2: 0 }), (e) => e instanceof SpeedModelError && e.code === "errZeroTime");
  assert.throws(() => computeAvgMotionFacts({ mode: "meet_opposite", unit: "km_h", v1: 0, v2: 0, gap: 100, t: 1 }), (e) => e instanceof SpeedModelError && e.code === "errZeroSpeed");
  assert.throws(() => computeAvgMotionFacts({ mode: "catchup_headstart", unit: "km_h", v1: 70, v2: 70, gap: 40, t: 1 }), (e) => e instanceof SpeedModelError && e.code === "errCatchup");
  assert.throws(() => computeAvgMotionFacts({ mode: "catchup_headstart", unit: "km_h", v1: 80, v2: 60, gap: 40, t: 1 }), (e) => e instanceof SpeedModelError && e.code === "errCatchup");
  assert.throws(() => normalizeAvgMotionParams({ mode: "bad", unit: "km_h" }), (e) => e instanceof SpeedModelError && e.code === "errMode");

  // 5. SVG sanitizer & ModelHost mount/setLocale across all 4 modes & 3 locales
  for (const mode of AVG_MOTION_MODES) {
    for (const lc of ["kaa", "uz", "ru"]) {
      const svg = avgMotionSvg({ mode, unit: "km_h", d1: 120, t1: 2, d2: 120, t2: 3, v1: 50, v2: 70, gap: 60, t: 2, progress: 0.6 }, lc);
      assert.match(svg, /^<svg[^>]*viewBox="0 0 800 340"/);
      assert.match(svg, /\brole="img"/);
      assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:/i);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
    }
  }

  const { root } = makeDom();
  const host = new ModelHost();
  const inst = host.mount(
    root,
    {
      modelId: "MOD-AVG-MOTION",
      version: "1.0.0",
      initialParams: { mode: "catchup_headstart", unit: "km_h", v1: 55, v2: 75, gap: 40, t: 2, progress: 0.5 }
    },
    "kaa",
    () => {}
  );
  assert.ok(inst);
  assert.equal(inst.getState().v2, 75);
  assert.equal(inst.setState({ mode: "catchup_headstart", unit: "km_h", v1: 80, v2: 60, gap: 40, t: 2 }), false);
  inst.setLocale("ru");
  assert.equal(inst.getState().v2, 75);
  assert.match(inst.exportSvg(), /^<svg[^>]*>/);
  host.destroy();
});

test("G06-P02 Chapter VIII Complete: all 4 lessons (84 slides) validate against schema, KAA/UZ/RU parity, and original workbookRef null", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const validate = createValidator(schema, reg);

  const expected = [
    { file: "G06_P02_C08_P029.json", id: "G06-P02-C08-P029", slides: 22 },
    { file: "G06_P02_C08_P035.json", id: "G06-P02-C08-P035", slides: 20 },
    { file: "G06_P02_C08_P039.json", id: "G06-P02-C08-P039", slides: 18 },
    { file: "G06_P02_C08_P042.json", id: "G06-P02-C08-P042", slides: 24 }
  ];

  let totalSlides = 0;
  for (const item of expected) {
    const pkg = validate(j(`../data/${item.file}`));
    assert.equal(pkg.grade, 6);
    assert.equal(pkg.part, 2);
    assert.equal(pkg.chapterId, "G06-P02-C08");
    assert.equal(pkg.lessons.length, 1);
    const lesson = pkg.lessons[0];
    assert.equal(lesson.id, item.id);
    assert.equal(lesson.slides.length, item.slides);
    assert.equal(lesson.workbookRef, null);
    totalSlides += lesson.slides.length;
    for (const s of lesson.slides) {
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);
      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc].trim().length > 0);
        assert.ok(s.i18n.prompt[lc].trim().length > 0);
      }
    }
  }
  assert.equal(totalSlides, 84);

  const modVol = reg.models.find((m) => m.modelId === "MOD-VOL-REVERSE");
  assert.ok(modVol);
  assert.equal(modVol.implementationStatus, "implemented");
  assert.deepEqual(modVol.grades, [6]);
});

test("MOD-VOL-REVERSE Mathematics, Zero/Overflow Guards, SVG Security & ModelHost Lifecycle", () => {
  // 1. Reverse cuboid edge (decimal comma & exact/approx)
  const edgeExact = computeVolReverseFacts({ mode: "find_edge_dims", unit: "cm", V: 127.5, a: 8.5, b: 6 });
  assert.equal(edgeExact.solved.numeric, 2.5);
  assert.equal(edgeExact.solved.text, "2,5");
  assert.equal(edgeExact.solved.op, "=");

  const edgeApprox = computeVolReverseFacts({ mode: "find_edge_dims", unit: "cm", V: 1000, a: 6, b: 4 });
  assert.equal(edgeApprox.solved.isApprox, true);
  assert.equal(edgeApprox.solved.op, "≈");
  assert.equal(edgeApprox.solved.mixedText, "41 2/3");
  assert.equal(edgeApprox.solved.text, "41,67");

  // 2. Face area from volume & perpendicular edge
  const face = computeVolReverseFacts({ mode: "find_face_area", unit: "cm", V: 1280, h: 32 });
  assert.equal(face.solved.numeric, 40);
  assert.equal(face.solved.op, "=");

  // 3. Cube from volume & cube from face area (exact vs approx)
  const cVol = computeVolReverseFacts({ mode: "cube_from_vol", unit: "dm", V: 3.375 });
  assert.equal(cVol.solved.numeric, 1.5);
  assert.equal(cVol.solved.op, "=");
  assert.equal(cVol.faceArea.numeric, 2.25);

  const cVolApprox = computeVolReverseFacts({ mode: "cube_from_vol", unit: "cm", V: 50 });
  assert.equal(cVolApprox.solved.op, "≈");
  assert.equal(cVolApprox.solved.text, "3,68");

  const cFace = computeVolReverseFacts({ mode: "cube_from_face", unit: "cm", S: 196 });
  assert.equal(cFace.solved.numeric, 14);
  assert.equal(cFace.volume.numeric, 2744);
  assert.equal(cFace.solved.op, "=");

  // 4. Liquid depth + overflow + non-positive dimension guards
  const liq = computeVolReverseFacts({ mode: "liquid_depth", unit: "cm", V: 12000, a: 40, b: 20, h: 25 });
  assert.equal(liq.solved.numeric, 15);
  assert.equal(liq.freeH.numeric, 10);
  assert.equal(liq.litersText, "12");

  assert.throws(() => computeVolReverseFacts({ mode: "find_edge_dims", unit: "cm", V: 400, a: 0, b: 5 }), (e) => e instanceof VolModelError && e.code === "errZeroOrNonPos");
  assert.throws(() => computeVolReverseFacts({ mode: "find_face_area", unit: "cm", V: 400, h: 0 }), (e) => e instanceof VolModelError && e.code === "errZeroOrNonPos");
  assert.throws(() => computeVolReverseFacts({ mode: "cube_from_vol", unit: "cm", V: -8 }), (e) => e instanceof VolModelError && e.code === "errZeroOrNonPos");
  assert.throws(() => computeVolReverseFacts({ mode: "cube_from_face", unit: "cm", S: 0 }), (e) => e instanceof VolModelError && e.code === "errZeroOrNonPos");
  assert.throws(() => computeVolReverseFacts({ mode: "liquid_depth", unit: "cm", V: 25000, a: 40, b: 20, h: 25 }), (e) => e instanceof VolModelError && e.code === "errOverflow");
  assert.throws(() => normalizeVolReverseParams({ mode: "bad", unit: "cm" }), (e) => e instanceof VolModelError && e.code === "errMode");

  // 5. SVG sanitizer & ModelHost mount/setLocale across all 5 modes & 3 locales
  for (const mode of VOL_REVERSE_MODES) {
    for (const lc of ["kaa", "uz", "ru"]) {
      const svg = volReverseSvg({ mode, unit: "cm", V: 432, a: 12, b: 6, h: 12, S: 144 }, lc);
      assert.match(svg, /^<svg[^>]*viewBox="0 0 800 340"/);
      assert.match(svg, /\brole="img"/);
      assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:/i);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
    }
  }

  const { root } = makeDom();
  const host = new ModelHost();
  const inst = host.mount(
    root,
    { modelId: "MOD-VOL-REVERSE", version: "1.0.0", initialParams: { mode: "find_edge_dims", unit: "cm", V: 432, a: 8, b: 6 } },
    "kaa",
    () => {}
  );
  assert.ok(inst);
  assert.equal(inst.getState().V, 432);
  assert.equal(inst.setState({ mode: "find_edge_dims", unit: "cm", V: 432, a: 0, b: 6 }), false);
  inst.setLocale("uz");
  assert.equal(inst.getState().V, 432);
  assert.match(inst.exportSvg(), /^<svg[^>]*>/);
  host.destroy();

  // SVG stage must be created BEFORE mode/slider controls in g6-ch08-volume-models.mjs
  const volSrc = read("../models/g6-ch08-volume-models.mjs");
  const svgIdx = volSrc.indexOf('makeEl("div", "", "g6-speed-svg"');
  const ctrlIdx = volSrc.indexOf('makeEl("div", "", "g6-speed-sliders"');
  assert.ok(svgIdx > 0 && ctrlIdx > svgIdx, "MOD-VOL-REVERSE SVG must appear above slider controls");
});

test("G06-P02 Chapter IX Complete: P054 (20 slides) & extended P057 (26 slides, 2-lesson pacing) validate cleanly", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const cm = j("../data/CURRICULUM_MAP.json");
  const validate = createValidator(schema, reg);

  const expected = [
    { file: "G06_P02_C09_P054.json", id: "G06-P02-C09-P054", slides: 20 },
    { file: "G06_P02_C09_P057.json", id: "G06-P02-C09-P057", slides: 26 }
  ];

  let totalSlides = 0;
  for (const item of expected) {
    const pkg = validate(j(`../data/${item.file}`));
    assert.equal(pkg.grade, 6);
    assert.equal(pkg.part, 2);
    assert.equal(pkg.chapterId, "G06-P02-C09");
    assert.equal(pkg.lessons.length, 1);
    const lesson = pkg.lessons[0];
    assert.equal(lesson.id, item.id);
    assert.equal(lesson.slides.length, item.slides);
    assert.equal(lesson.workbookRef, null);
    totalSlides += lesson.slides.length;
    for (const s of lesson.slides) {
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);
      for (const lc of ["kaa", "uz", "ru"]) {
        assert.ok(s.i18n.heading[lc].trim().length > 0);
        assert.ok(s.i18n.prompt[lc].trim().length > 0);
      }
    }
  }
  assert.equal(totalSlides, 46);

  const p057Topic = cm.topics.find((t) => t.id === "G06-P02-C09-P057");
  assert.equal(p057Topic.pacing?.lessonSpan, 2);
  assert.deepEqual(p057Topic.pacing?.markers, ["lesson_1_read_compare", "lesson_2_fractions_percent_reverse"]);

  for (const mid of ["MOD-PIE-BUILDER", "MOD-PIE-ANALYZER"]) {
    const m = reg.models.find((x) => x.modelId === mid);
    assert.ok(m);
    assert.equal(m.implementationStatus, "implemented");
    assert.deepEqual(m.grades, [6]);
  }
});

test("MOD-PIE-BUILDER & MOD-PIE-ANALYZER Math, Degenerate 100%/0 Guards, SVG Security & Lifecycle", () => {
  // 1. Exact shares, percentages (=100%) and angles (=360°)
  const facts = computePieFacts({
    mode: "builder",
    sectors: [
      { label: { kaa: "A", uz: "A", ru: "A" }, value: 30 },
      { label: { kaa: "B", uz: "B", ru: "B" }, value: 15 },
      { label: { kaa: "C", uz: "C", ru: "C" }, value: 15 }
    ]
  });
  assert.equal(facts.total.numeric, 60);
  assert.equal(facts.sectors[0].fracText, "1/2");
  assert.equal(facts.sectors[0].pctFmt.numeric, 50);
  assert.equal(facts.sectors[0].degFmt.numeric, 180);
  assert.equal(facts.sectors[1].degFmt.numeric, 90);

  // 2. Non-terminating shares (1/3 -> ≈ 33,33%)
  const third = computePieFacts({
    mode: "read_share",
    sectors: [
      { label: { kaa: "A", uz: "A", ru: "A" }, value: 10 },
      { label: { kaa: "B", uz: "B", ru: "B" }, value: 20 }
    ]
  });
  assert.equal(third.sectors[0].pctFmt.op, "≈");
  assert.equal(third.sectors[0].pctFmt.text, "33,33");
  assert.equal(third.sectors[0].degFmt.numeric, 120);

  // 3. Missing sector calculation & overflow guard
  const miss = computePieFacts({
    mode: "missing_sector",
    targetTotal: 200,
    sectors: [
      { label: { kaa: "M", uz: "M", ru: "M" }, value: 70 },
      { label: { kaa: "L", uz: "L", ru: "L" }, value: 60 },
      { label: { kaa: "S", uz: "S", ru: "S" }, value: 40 },
      { label: { kaa: "XL", uz: "XL", ru: "XL" }, value: 0, unknown: true }
    ]
  });
  assert.equal(miss.missingValue.numeric, 30);

  // 4. Reverse total recovery (40% = 64 -> Total = 160)
  const rev = computePieFacts({ mode: "reverse_total", partCount: 64, partPercent: 40 });
  assert.equal(rev.total.numeric, 160);
  assert.equal(rev.sectors[1].valueFmt.numeric, 96);

  // 5. Degenerate 100% + 0 sector renders cleanly (<circle>, zero NaN)
  const fullSvg = pieChartSvg({
    mode: "builder",
    sectors: [
      { label: { kaa: "All", uz: "All", ru: "All" }, value: 50 },
      { label: { kaa: "None", uz: "None", ru: "None" }, value: 0 }
    ]
  }, "kaa");
  assert.match(fullSvg, /<circle\b/);
  assert.doesNotMatch(fullSvg, /\b(?:NaN|Infinity|undefined)\b/);

  // 6. Error guards
  assert.throws(() => computePieFacts({ mode: "builder", sectors: [{ label: { kaa: "A", uz: "A", ru: "A" }, value: 0 }, { label: { kaa: "B", uz: "B", ru: "B" }, value: 0 }] }), (e) => e instanceof PieModelError && e.code === "errZeroTotal");
  assert.throws(() => computePieFacts({ mode: "builder", sectors: [{ label: { kaa: "A", uz: "A", ru: "A" }, value: -5 }, { label: { kaa: "B", uz: "B", ru: "B" }, value: 10 }] }), (e) => e instanceof PieModelError && e.code === "errNegative");
  assert.throws(() => computePieFacts({ mode: "missing_sector", targetTotal: 50, sectors: [{ label: { kaa: "A", uz: "A", ru: "A" }, value: 60 }, { label: { kaa: "B", uz: "B", ru: "B" }, value: 0, unknown: true }] }), (e) => e instanceof PieModelError && e.code === "errPercentOverflow");
  assert.throws(() => computePieFacts({ mode: "reverse_total", partCount: 24, partPercent: 0 }), (e) => e instanceof PieModelError && e.code === "errPercentOverflow");
  assert.throws(() => normalizePieParams({ mode: "bad" }), (e) => e instanceof PieModelError && e.code === "errMode");

  // 7. SVG Security across all modes & locales + ModelHost lifecycle for BOTH model IDs
  for (const mode of PIE_MODES) {
    for (const lc of ["kaa", "uz", "ru"]) {
      const svg = pieChartSvg({ mode, partCount: 24, partPercent: 30 }, lc);
      assert.match(svg, /^<svg[^>]*viewBox="0 0 800 340"/);
      assert.match(svg, /\brole="img"/);
      assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:/i);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
    }
  }

  for (const mid of ["MOD-PIE-BUILDER", "MOD-PIE-ANALYZER"]) {
    const { root } = makeDom();
    const host = new ModelHost();
    const inst = host.mount(root, { modelId: mid, version: "1.0.0", initialParams: { mode: "builder" } }, "kaa", () => {});
    assert.ok(inst);
    assert.equal(inst.setState({ mode: "reverse_total", partCount: 24, partPercent: 0 }), false);
    assert.equal(inst.setState({ mode: "reverse_total", partCount: 24, partPercent: 30 }), true);
    inst.setLocale("ru");
    assert.equal(inst.getState().partCount, 24);
    assert.match(inst.exportSvg(), /^<svg[^>]*>/);
    host.destroy();
  }

  // SVG stage must be created BEFORE mode/slider controls in g6-ch09-pie-models.mjs
  const pieSrc = read("../models/g6-ch09-pie-models.mjs");
  const pieSvgIdx = pieSrc.indexOf('makeEl("div", "", "g6-speed-svg"');
  const pieCtrlIdx = pieSrc.indexOf('makeEl("div", "", "g6-speed-sliders"');
  assert.ok(pieSvgIdx > 0 && pieCtrlIdx > pieSvgIdx, "MOD-PIE SVG must appear above slider controls");
});

test("G06-P02 Chapter X Complete: P075, P078, P082 (68 slides) with Euler J+T-Q=2 errata fix and MOD-SOLID-NETS", () => {
  const reg = j("../data/MODEL_REGISTRY.json");
  const solidMod = reg.models.find((m) => m.modelId === "MOD-SOLID-NETS");
  assert.equal(solidMod?.implementationStatus, "implemented");
  assert.deepEqual(solidMod?.grades, [6]);

  const files = [
    { file: "G06_P02_C10_P075.json", id: "G06-P02-C10-P075", count: 20 },
    { file: "G06_P02_C10_P078.json", id: "G06-P02-C10-P078", count: 22 },
    { file: "G06_P02_C10_P082.json", id: "G06-P02-C10-P082", count: 26 }
  ];

  const validate = createValidator(j("../data/LESSON_SCHEMA.json"), reg);
  let c10Slides = 0;
  let eulerIdentityCount = 0;

  for (const spec of files) {
    const pkg = validate(j(`../data/${spec.file}`));
    assert.equal(pkg.lessons.length, 1);
    const les = pkg.lessons[0];
    assert.equal(les.id, spec.id);
    assert.equal(les.slides.length, spec.count);
    c10Slides += les.slides.length;

    for (const s of les.slides) {
      assert.equal(s.sourceTrace.workbookRef, null);
      assert.equal(s.sourceTrace.exerciseRef, null);
      assert.ok(s.mathData);
      for (const f of [...(s.mathData.rulesLatex || []), ...(s.mathData.identitiesLatex || [])]) {
        assert.doesNotMatch(f, /Y\s*\+\s*U/i, `${s.slideId} must not use erroneous textbook Y + U - Q formula`);
        if (/J\s*\+\s*T\s*[−-]\s*Q\s*=\s*2/.test(f)) eulerIdentityCount++;
      }
    }
  }
  assert.equal(c10Slides, 68);
  assert.ok(eulerIdentityCount >= 2, "Expected explicit Euler J + T - Q = 2 identities in Chapter X");
});

test("MOD-SOLID-NETS: Euler J+T-Q=2 invariant, exact vs approx areas, cube net validity, zero guards, SVG security & ModelHost lifecycle", () => {
  // 1. Euler J + T - Q = 2 for all 5 polyhedra; null for curved solids
  for (const solid of SOLID_TYPES) {
    const f = computeSolidFacts({ solid, a: 4, b: 3, h: 6, r: 3.5 });
    if (SOLID_SPECS[solid].poly) {
      assert.equal(f.eulerVal, 2, `${solid} must satisfy Euler J + T - Q = 2`);
      assert.equal(f.spec.faces + f.spec.vertices - f.spec.edges, 2);
    } else {
      assert.equal(f.eulerVal, null, `${solid} is curved and not a polyhedron`);
      assert.equal(f.areaFmt.op, "≈");
      assert.equal(f.areaFmt.isApprox, true);
    }
  }

  // 2. Exact cube & cuboid areas and volumes
  const cube = computeSolidFacts({ solid: "cube", a: 5 });
  assert.equal(cube.areaFmt.op, "=");
  assert.equal(cube.areaFmt.text, "150");
  assert.equal(cube.extraMetric.fmt.text, "125");

  const cuboid = computeSolidFacts({ solid: "cuboid", a: 4, b: 3, h: 5 });
  assert.equal(cuboid.areaFmt.op, "=");
  assert.equal(cuboid.areaFmt.text, "94");
  assert.equal(cuboid.extraMetric.fmt.text, "60");

  // 3. Valid vs invalid 2x3 cube nets
  for (const nv of ["cross", "t_shape", "z_stair"]) {
    assert.equal(computeSolidFacts({ solid: "cube", netVariant: nv }).isValidNet, true);
  }
  assert.equal(computeSolidFacts({ solid: "cube", netVariant: "invalid_overlap" }).isValidNet, false);

  // 4. Non-positive parameter guards & invalid enums
  for (const bad of [{ a: 0 }, { b: -1 }, { h: 0 }, { r: -3.5 }]) {
    assert.throws(() => computeSolidFacts(bad), (e) => e instanceof SolidModelError && e.code === "errZeroOrNonPos");
  }
  assert.throws(() => normalizeSolidParams({ a: Number.NaN }), (e) => e instanceof SolidModelError && e.code === "errInvalidNumber");
  assert.throws(() => normalizeSolidParams({ solid: "sphere" }), (e) => e instanceof SolidModelError && e.code === "errSolid");
  assert.throws(() => normalizeSolidParams({ mode: "bad" }), (e) => e instanceof SolidModelError && e.code === "errMode");
  assert.throws(() => normalizeSolidParams({ netVariant: "bad" }), (e) => e instanceof SolidModelError && e.code === "errVariant");

  // 5. SVG security across all solids, modes, and KAA/UZ/RU
  for (const solid of SOLID_TYPES) {
    for (const mode of NET_MODES) {
      for (const lc of ["kaa", "uz", "ru"]) {
        const svg = solidNetsSvg({ solid, mode, fold: 0.4, a: 4, b: 3, h: 6, r: 3.5 }, lc);
        assert.match(svg, /^<svg[^>]*viewBox="0 0 800 340"/);
        assert.match(svg, /\brole="img"/);
        assert.doesNotMatch(svg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:/i);
        assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
      }
    }
  }

  // 6. ModelHost lifecycle & state preservation
  const { root } = makeDom();
  const host = new ModelHost();
  const inst = host.mount(root, { modelId: "MOD-SOLID-NETS", version: "1.0.0", initialParams: { mode: "net_fold", solid: "cube", a: 4 } }, "kaa", () => {});
  assert.ok(inst);
  assert.equal(inst.setState({ a: 0 }), false);
  assert.equal(inst.setState({ mode: "explorer", solid: "cuboid", a: 5, b: 3, h: 4 }), true);
  inst.setLocale("ru");
  assert.equal(inst.getState().a, 5);
  assert.match(inst.exportSvg(), /^<svg[^>]*>/);
  host.destroy();

  // 7. SVG stage must appear above slider controls
  const ch10Src = read("../models/g6-ch10-solid-models.mjs");
  const sIdx = ch10Src.indexOf('makeEl("div", "", "g6-speed-svg"');
  const cIdx = ch10Src.indexOf('makeEl("div", "", "g6-speed-sliders"');
  assert.ok(sIdx > 0 && cIdx > sIdx, "MOD-SOLID-NETS SVG must appear above slider controls");
});

test("G06-P02 Quality Gate: every published G06-P02 lesson prevents missing end-slide simulations, unit-slash fractions, and LaTeX leaks", () => {
  const manifest = j("../data/manifest.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const implementedModels = new Set(reg.models.filter((m) => m.implementationStatus === "implemented").map((m) => m.modelId));
  const g6p2Paths = [...new Set(
    Object.entries(manifest.lessons)
      .filter(([id]) => id.startsWith("G06-P02-"))
      .map(([, entry]) => entry.path)
  )];
  assert.ok(g6p2Paths.length >= 1);

  for (const pkgPath of g6p2Paths) {
    const pkg = j(`../data/${pkgPath}`);
    for (const lesson of pkg.lessons) {
      assert.ok(lesson.slides.length >= 12 && lesson.slides.length <= 28, `${lesson.id} slide count out of range`);
      // Rule 1: Last 3 slides (exit check, summary, homework) must have active implemented visual models
      for (const s of lesson.slides.slice(-3)) {
        assert.ok(s.model?.modelId, `${s.slideId} must not omit a visual simulation`);
        assert.ok(implementedModels.has(s.model.modelId), `${s.slideId} references unimplemented model ${s.model.modelId}`);
      }
      // Rule 2: No Cyrillic homoglyphs in KAA/UZ, no unit slashes in symbolic math expressions, no raw LaTeX tokens
      for (const s of lesson.slides) {
        const kaaUz = JSON.stringify([s.i18n?.heading?.kaa, s.i18n?.prompt?.kaa, s.i18n?.companionSpeech?.kaa, s.i18n?.heading?.uz, s.i18n?.prompt?.uz, s.i18n?.companionSpeech?.uz]);
        assert.doesNotMatch(kaaUz, /[\u0400-\u04FF]/, `${s.slideId} contains Cyrillic homoglyph in KAA/UZ`);
        assert.doesNotMatch(JSON.stringify(s.i18n || {}), /\\(?:frac|times|approx)\b/, `${s.slideId} contains raw LaTeX leak`);
        for (const lat of s.mathData?.identitiesLatex || []) {
          assert.doesNotMatch(lat, /\b(?:km\/h|m\/s|cm\/s|m\/min|cm³\/cm)\b/i, `${s.slideId} unit slash in identitiesLatex`);
        }
      }
    }
  }
});

test("G06-P02 UI Polish: C09 narrow pie sectors (<30 deg) render non-overlapping callouts & P020 S10 MOD-WORD-BAR avoids narrow segment clipping", () => {
  // 1. Multiple adjacent narrow pie sectors (deg < 30): external leader callouts, >= 24px separation, safe bounds [20..352]
  const pieSvg = pieChartSvg({
    mode: "builder",
    sectors: [
      { id: "big", label: { kaa: "Basım", uz: "Asosiy", ru: "Основа" }, value: 86 },
      { id: "n1", label: { kaa: "A", uz: "A", ru: "A" }, value: 5 },
      { id: "n2", label: { kaa: "B", uz: "B", ru: "B" }, value: 5 },
      { id: "n3", label: { kaa: "C", uz: "C", ru: "C" }, value: 4 }
    ]
  }, "ru");
  const polylines = pieSvg.match(/<polyline\b/g) || [];
  assert.equal(polylines.length, 3, "All 3 narrow sectors (<30 deg) should emit leader polylines");
  const calloutRects = [...pieSvg.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="19"[^>]*data-pie-callout="([^"]+)"/g)].map((m) => ({
    x: Number(m[1]),
    y: Number(m[2]),
    w: Number(m[3]),
    id: m[4]
  }));
  assert.equal(calloutRects.length, 3);
  for (const r of calloutRects) {
    assert.ok(r.x >= 24 && r.x + r.w <= 348, `Callout ${r.id} outside left panel card: [${r.x}, ${r.x + r.w}]`);
  }
  const rightYs = calloutRects.filter((r) => r.x > 180).map((r) => r.y).sort((a, b) => a - b);
  for (let i = 1; i < rightYs.length; i++) {
    assert.ok(rightYs[i] - rightYs[i - 1] >= 22, `Adjacent pie callouts overlap vertically: ${rightYs[i - 1]} vs ${rightYs[i]}`);
  }
  assert.doesNotMatch(pieSvg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:/i);

  // 2. MOD-WORD-BAR P020 S10 narrow 60/540 segment emits compact in-bar value + full callout badge + preserved aria-label
  const p020 = j("../data/G06_P02_C07_P020.json");
  const s10 = p020.lessons[0].slides[9];
  const wbSvg = wordBarSvg(s10.model.initialParams, { presetIndex: 0, step: 0 }, "kaa");
  assert.match(wbSvg, /data-seg-callout="0"/, "Narrow 60/540 segment should emit callout badge");
  assert.match(wbSvg, /Qalǵanı: 60 km/);
  assert.match(wbSvg, /aria-label="[^"]*Qalǵanı: 60 km/);
  assert.doesNotMatch(wbSvg, /<script|<foreignObject|<style\b|\bclass=|\son[a-z]+=|javascript:/i);
});

test("G06-P01 Complete Simulations: all 22 lessons (445 slides) reference implemented models without raw LaTeX leaks", () => {
  const manifest = j("../data/manifest.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const implementedModels = new Set(reg.models.filter((m) => m.implementationStatus === "implemented").map((m) => m.modelId));
  const g6p1Paths = [...new Set(
    Object.entries(manifest.lessons)
      .filter(([id]) => id.startsWith("G06-P01-"))
      .map(([, entry]) => entry.path)
  )];
  assert.equal(g6p1Paths.length, 22);

  let slideCount = 0;
  for (const pkgPath of g6p1Paths) {
    const pkg = j(`../data/${pkgPath}`);
    for (const lesson of pkg.lessons) {
      for (const s of lesson.slides) {
        slideCount += 1;
        assert.ok(s.model?.modelId, `${s.slideId} must not omit a visual simulation`);
        assert.ok(implementedModels.has(s.model.modelId), `${s.slideId} references unimplemented model ${s.model.modelId}`);
        const modelStr = JSON.stringify(s.model.initialParams || {});
        assert.doesNotMatch(modelStr, /\\(?:frac|times|approx)\b/, `${s.slideId} model contains raw LaTeX leak`);
      }
    }
  }
  assert.equal(slideCount, 445);
});

test("G05-P01 Complete Simulations: all 37 lessons (529 slides) reference implemented models without raw LaTeX leaks", () => {
  const manifest = j("../data/manifest.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const implementedModels = new Set(reg.models.filter((m) => m.implementationStatus === "implemented").map((m) => m.modelId));
  const g5p1Paths = [...new Set(
    Object.entries(manifest.lessons)
      .filter(([id]) => id.startsWith("G05-P01-"))
      .map(([, entry]) => entry.path)
  )];
  assert.equal(g5p1Paths.length, 10);

  let lessonCount = 0;
  let slideCount = 0;
  for (const pkgPath of g5p1Paths) {
    const pkg = j(`../data/${pkgPath}`);
    for (const lesson of pkg.lessons) {
      lessonCount += 1;
      for (const s of lesson.slides) {
        slideCount += 1;
        assert.ok(s.model?.modelId, `${s.slideId} must not omit a visual simulation`);
        assert.ok(implementedModels.has(s.model.modelId), `${s.slideId} references unimplemented model ${s.model.modelId}`);
        const modelStr = JSON.stringify(s.model.initialParams || {});
        assert.doesNotMatch(modelStr, /\\(?:frac|times|approx)\b/, `${s.slideId} model contains raw LaTeX leak`);
      }
    }
  }
  assert.equal(lessonCount, 37);
  assert.equal(slideCount, 529);
});
