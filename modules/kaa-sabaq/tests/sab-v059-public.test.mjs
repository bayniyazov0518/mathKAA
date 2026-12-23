import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LessonState } from "../engine/state.mjs";
import { createValidator, compile } from "../engine/validator.mjs";
import { createSyntheticLessonPackage } from "./synthetic-fixture.mjs";
import { normalizeDecimal, scaleDecimal, decimalSvg } from "../models/decimal-models.mjs";
import { evaluateExact, chapter7Svg } from "../models/ch07-models.mjs";
import { chapter8Svg } from "../models/ch08-models.mjs";
import { chapter9Svg } from "../models/ch09-models.mjs";
import { chapter10Svg } from "../models/ch10-models.mjs";
import { chapter11Svg } from "../models/ch11-models.mjs";
import { geometryFacts, geometrySvg } from "../models/ch12-13-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

function storageEnv(initial = {}) {
  const m = new Map(Object.entries(initial));
  let denial = false;
  const localStorage = {
    getItem: (k) => { if (denial) throw Error("blocked"); return m.get(k) ?? null; },
    setItem: (k, v) => { if (denial) throw Error("blocked"); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k)
  };
  const window = { localStorage };
  vm.runInNewContext(read("../../../core/storage.js"), { window, document: { body: null, addEventListener() {} } });
  return { m, api: window.MathKAAStorage, deny: () => { denial = true; } };
}

test("Schema & Validator: supports C10-C19 chapters, 28 slides, uniqueItems, 46 models, and verified 65-lesson public catalog", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const cm = j("../data/CURRICULUM_MAP.json");
  const manifest = j("../data/manifest.json");
  const validate = createValidator(schema, reg);

  assert.equal(reg.models.length, 60);
  assert.equal(manifest.rightsStatus, "original_mathkaa_public_verified");
  assert.equal(cm.publicationRightsStatus, "original_mathkaa_public_verified");
  assert.equal(Object.keys(manifest.lessons).length, 101);
  assert.equal(cm.chapters.length, 23);
  assert.equal(cm.topics.length, 101);

  // Preserve exact Grade 5 baseline alongside Grade 6 catalog additions
  assert.equal(cm.chapters.filter((c) => c.chapterId.startsWith("G05-")).length, 13);
  assert.equal(cm.topics.filter((t) => t.grade === 5).length, 65);

  // Verify every published lesson package validates and contains only public-safe original MathKAA provenance
  let slideCount = 0;
  let g5SlideCount = 0;
  const packagePaths = [...new Set(Object.values(manifest.lessons).map((e) => e.path))];
  for (const pkgPath of packagePaths) {
    const pkg = validate(j(`../data/${pkgPath}`));
    for (const lesson of pkg.lessons) {
      assert.equal(lesson.workbookRef, null);
      assert.equal(lesson.status.publication, "approved");
      assert.equal(manifest.lessons[lesson.id]?.publication, "approved");
      for (const slide of lesson.slides) {
        slideCount++;
        if (lesson.grade === 5) g5SlideCount++;
        assert.equal(slide.sourceTrace.origin, "mathkaa_supplementary");
        assert.equal(slide.sourceTrace.exerciseRef, null);
        assert.equal(slide.sourceTrace.workbookRef, null);
        const text = JSON.stringify(slide.i18n || {}) + JSON.stringify(slide.teacherGuidance || {});
        assert.doesNotMatch(text, /Shınıǵıw dápter|Mashq daftari|Рабочая тетрад|Sabaqlıqtıń|Darslikning|\d+[–-]\d+-betl[ea]r|стр\.\s*\d+/i);
      }
    }
  }
  assert.equal(g5SlideCount, 1073);
  assert.equal(slideCount, 1820);

  // Strict uniqueItems keyword enforced by validator.mjs
  const checkUnique = compile({ type: "array", uniqueItems: true });
  assert.deepEqual(checkUnique(["a", "b"]), ["a", "b"]);
  assert.throws(() => checkUnique(["Same", "Same"]), /uniqueItems/);

  // C13 + 28 slides synthetic package validates cleanly
  const pkg28 = createSyntheticLessonPackage();
  pkg28.part = 2;
  pkg28.chapterId = "G05-P02-C13";
  const l = pkg28.lessons[0];
  l.id = "G05-P02-C13-P001";
  l.part = 2;
  l.chapterId = "G05-P02-C13";
  const baseSlides = l.slides.slice();
  l.slides = Array.from({ length: 28 }, (_, i) => {
    const s = structuredClone(baseSlides[i % baseSlides.length]);
    s.order = i + 1;
    s.slideId = `G05-P02-C13-P001-S${String(i + 1).padStart(2, "0")}`;
    return s;
  });
  assert.equal(validate(pkg28), pkg28);
});

test("UIX-001: flex-column viewport shell with scrollable .player-stage and non-overlapping .dock", () => {
  const css = read("../sabaq-v040.css");
  const ctrl = read("../sabaq-v040.mjs");
  assert.match(css, /#kaasabaqPlayerOverlay\s*\{[^}]*overflow:\s*hidden/s);
  assert.match(css, /#kaasabaqPlayerOverlay \.player-stage\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(css, /#kaasabaqPlayerOverlay \.dock\s*\{[^}]*position:\s*static/s);
  assert.doesNotMatch(css, /#kaasabaqPlayerOverlay \.dock\s*\{[^}]*position:\s*sticky/s);
  assert.match(ctrl, /querySelector\("\.player-stage"\)[\s\S]*?stageEl\.scrollTop\s*=\s*0/);
});

test("UIX-002: classic non-module file:// launch notice and KAA/UZ/RU server guidance", () => {
  const html = read("../../../index.html");
  assert.match(html, /<script>\s*if\s*\(location\.protocol\s*===\s*"file:"\)[^<]*sabaq-launch-notice/s);
  for (const lc of ["kaa", "uz", "ru"]) {
    const loc = j(`../../../locales/${lc}.json`);
    assert.match(loc.lessons.localServer, /python -m http\.server 8000 --bind 127\.0\.0\.1/);
    assert.match(loc.lessons.localServer, /http:\/\/127\.0\.0\.1:8000\//);
    assert.ok(loc.lessons.v040LibraryTab.length > 0);
    assert.doesNotMatch(loc.lessons.v040LibraryTab, /\bv0\.\d+\.\d+/);
    assert.doesNotMatch(loc.lessons.localServer, /\bv0\.\d+\.\d+/);
  }
});

test("UIX-003: LessonState restores slideId and slideId:itemId on synthetic fixture, rejects invalid keys", () => {
  const lesson = createSyntheticLessonPackage().lessons[0];
  const multiSlide = lesson.slides[9];
  const singleSlide = lesson.slides[10];
  const k1 = `${multiSlide.slideId}:${multiSlide.interactiveItems[0].itemId}`;
  const k2 = `${multiSlide.slideId}:${multiSlide.interactiveItems[1].itemId}`;
  const key = "mathkaa.sab002.preview.v1." + lesson.id;

  const env = storageEnv({
    [key]: JSON.stringify({
      version: 1,
      lessonId: lesson.id,
      slideId: multiSlide.slideId,
      locale: "uz",
      theme: "dark",
      reveal: { [multiSlide.slideId]: 1 },
      models: {},
      answers: {
        [k1]: "102345",
        [k2]: "490000",
        [singleSlide.slideId]: "0",
        "UNKNOWN-SLIDE": "bad",
        [`${multiSlide.slideId}:unknown-item`]: "bad"
      }
    })
  });

  const restored = new LessonState(lesson, env.api);
  assert.equal(restored.value.answers[k1], "102345");
  assert.equal(restored.value.answers[k2], "490000");
  assert.equal(restored.value.answers[singleSlide.slideId], "0");
  assert.equal(restored.value.answers["UNKNOWN-SLIDE"], undefined);
  assert.equal(restored.value.answers[`${multiSlide.slideId}:unknown-item`], undefined);

  restored.reset();
  assert.equal(restored.value.answers[k1], undefined);
  assert.equal(restored.value.answers[k2], undefined);

  env.deny();
  restored.value.answers[k1] = "999";
  assert.equal(restored.save(), false);
  assert.equal(new LessonState(lesson, env.api).value.answers[k1], "999");

  const rdr = read("../engine/renderer.mjs");
  assert.match(rdr, /q\.kind\s*===\s*"multiple_choice"/);
  assert.match(rdr, /state\.value\.answers\[storedKey\]\s*=\s*v/);
});

test("UIX-004 & Eligible Models: decimal + Ch 07-13 SVG generators produce safe accessible diagrams", () => {
  assert.equal(normalizeDecimal("012,50"), "12.50");
  assert.equal(scaleDecimal("1.25", 2), "125");
  assert.equal(evaluateExact("(12+8)*5/4"), "25");

  const decSvg = decimalSvg({ value: 3.45, power: 1 }, 1, "kaa");
  assert.match(decSvg, /<svg[^>]*viewBox="/);
  assert.match(decSvg, /\brole="img"/);

  const sq = geometryFacts([[0, 0], [4, 0], [4, 4], [0, 4]]);
  assert.equal(sq.angleSum, 360);
  assert.equal(sq.symmetry, 4);

  const synCases = [
    ["ch07", chapter7Svg, { kind: "bars", cases: [{ visual: { unit: "kg", parts: [2, 3], labels: ["2", "3"] }, stages: [{ expr: "2+3", expected: "5", unit: "kg", label: { kaa: "1", uz: "1", ru: "1" } }] }] }],
    ["ch08", chapter8Svg, { kind: "compare", cases: [{ visual: { pairs: [[2, 10], [3, 18]], aUnit: { kaa: "kg", uz: "kg", ru: "кг" }, bUnit: { kaa: "A", uz: "A", ru: "A" }, labels: { kaa: "S", uz: "S", ru: "S" } }, stages: [{ expr: "10/2", expected: "5", unit: "", label: { kaa: "1", uz: "1", ru: "1" } }, { expr: "18/3", expected: "6", unit: "", label: { kaa: "2", uz: "2", ru: "2" } }] }] }],
    ["ch09", chapter9Svg, { kind: "grid", cases: [{ visual: { n: 25, d: 100, mode: "rate", unit: "" }, stages: [{ expr: "25/100*100", expected: "25", unit: "%", label: { kaa: "1", uz: "1", ru: "1" } }] }] }],
    ["ch10", chapter10Svg, { kind: "balance", cases: [{ visual: { values: [10, 20, 30], count: 3, mode: "mean", unit: "" }, stages: [{ expr: "(10+20+30)/3", expected: "20", unit: "", label: { kaa: "1", uz: "1", ru: "1" } }] }] }],
    ["ch11", chapter11Svg, { kind: "point", cases: [{ visual: { total: 180, angles: [60, 120], known: [0], target: 1, mode: "find" }, stages: [{ expr: "180-60", expected: "120", unit: "°", label: { kaa: "1", uz: "1", ru: "1" } }] }] }],
    ["ch12-13", geometrySvg, { cases: [{ visual: { mode: "angle", points: [[0, 0], [5, 0], [2, 4]], knownAngles: [0, 1], target: 2 }, stages: [{ expr: "180-50-70", expected: "60", unit: "°", label: { kaa: "1", uz: "1", ru: "1" } }] }] }]
  ];

  for (const [name, fn, params] of synCases) {
    for (const lc of ["kaa", "uz", "ru"]) {
      const svg = fn(params, { caseIndex: 0, step: 0 }, lc);
      assert.match(svg, /\brole="img"/, `${name} ${lc} missing role=img`);
      const m = svg.match(/\baria-label="([^"]*)"/);
      assert.ok(m && m[1].trim().length > 3 && m[1].length <= 240, `${name} ${lc} aria-label invalid`);
      assert.match(svg, /<title>[^<]+<\/title>/, `${name} ${lc} missing <title>`);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b|<script|<foreignObject|\son[a-z]+=/i);
    }
  }
});

test("UIX-005 & v0.5.9: touch targets >= 44/48px, companion speech >= 15px, release metadata v0.5.9", () => {
  const css = read("../sabaq-v040.css");
  const ctrl = read("../sabaq-v040.mjs");
  assert.match(css, /#kaasabaqPlayerOverlay #ks-fullscreen\s*\{[^}]*min-width:\s*48px;[^}]*min-height:\s*48px/s);
  assert.match(css, /#kaasabaqPlayerOverlay \.dock button\s*\{[^}]*min-height:\s*48px/s);
  assert.match(css, /@media \(max-width:\s*560px\)[\s\S]*#kaasabaqPlayerOverlay #ks-fullscreen\s*\{[^}]*min-height:\s*44px;[^}]*min-width:\s*44px/s);
  assert.match(css, /\.ks-p2-speech\s*\{[^}]*font-size:\s*clamp\(15px,/s);
  assert.match(ctrl, /draft:\s*"Tayar"/);
  assert.match(ctrl, /approved:\s*"Tastıyıqlanǵan"/);
  assert.doesNotMatch(ctrl, /(?:draft|approved|private|publicMode):\s*"[^"]*\bv0\.\d+\.\d+/);
  assert.match(ctrl, /version:\s*"0\.5\.9"/);
});
