import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createValidator } from "../engine/validator.mjs";
import {
  GeometryError,
  GEO_COMPOSITE_MODES,
  angleBetweenRaysDeg,
  verifyTriangleInequality,
  analyzePolygon,
  buildModeGeometry,
  compositeGeometrySvg,
  createCompositeGeometryModel
} from "../models/g6-ch05-geometry-models.mjs";

const j = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));

test("SAB-031 Chapter V Package: G06-P01-C05-P119 validates cleanly (24 slides, KAA/UZ/RU, 4 models, active bridges)", () => {
  const schema = j("../data/LESSON_SCHEMA.json");
  const reg = j("../data/MODEL_REGISTRY.json");
  const manifest = j("../data/manifest.json");
  const cm = j("../data/CURRICULUM_MAP.json");
  const validate = createValidator(schema, reg);

  const compEntry = reg.models.find((m) => m.modelId === "MOD-GEO-ANGLE-COMPOSITE");
  assert.ok(compEntry, "MOD-GEO-ANGLE-COMPOSITE missing from MODEL_REGISTRY.json");
  assert.equal(compEntry.implementationStatus, "implemented");
  assert.deepEqual(compEntry.grades, [6]);

  const hostSrc = fs.readFileSync(new URL("../engine/model-host.mjs", import.meta.url), "utf8");
  assert.match(hostSrc, /'MOD-GEO-ANGLE-COMPOSITE'/);

  const pkg = validate(j("../data/G06_P01_C05_P119.json"));
  assert.equal(pkg.grade, 6);
  assert.equal(pkg.part, 1);
  assert.equal(pkg.chapterId, "G06-P01-C05");
  assert.equal(pkg.lessons.length, 1);

  const lesson = pkg.lessons[0];
  assert.equal(lesson.id, "G06-P01-C05-P119");
  assert.equal(lesson.slides.length, 24);
  assert.equal(lesson.status.publication, "approved");
  assert.equal(lesson.workbookRef, null);
  assert.equal(manifest.lessons[lesson.id]?.publication, "approved");

  const topic = cm.topics.find((t) => t.id === lesson.id);
  assert.ok(topic);
  assert.equal(topic.status.publication, "approved");
  assert.equal(topic.plannedSlideCount, 24);

  // Chapter VI topics are now completed & approved in CURRICULUM_MAP and manifest (SAB-032)
  for (const tp of cm.topics.filter((x) => x.chapterId === "G06-P01-C06")) {
    assert.equal(tp.status.publication, "approved");
    assert.equal(manifest.lessons[tp.id]?.publication, "approved");
  }

  let compSlides = 0;
  let angleSolveSlides = 0;
  let triSlides = 0;
  let quadSlides = 0;
  const activeBridges = new Set();

  for (const [idx, s] of lesson.slides.entries()) {
    assert.equal(s.slideId, `${lesson.id}-S${String(idx + 1).padStart(2, "0")}`);
    assert.equal(s.sourceTrace.origin, "mathkaa_supplementary");
    assert.equal(s.sourceTrace.workbookRef, null);
    assert.equal(s.sourceTrace.exerciseRef, null);

    const mid = s.model?.modelId;
    if (mid === "MOD-GEO-ANGLE-COMPOSITE") compSlides++;
    if (mid === "MOD-ANGLE-SOLVE") angleSolveSlides++;
    if (mid === "MOD-TRI-ANGLES") triSlides++;
    if (mid === "MOD-QUAD-ANGLES") quadSlides++;

    if (s.bridgeActions) {
      for (const ba of s.bridgeActions) {
        assert.equal(ba.availability, "active");
        activeBridges.add(ba.resourceId);
      }
    }

    const txt = JSON.stringify(s.i18n || {}) + JSON.stringify(s.teacherGuidance || {});
    assert.doesNotMatch(txt, /Shınıǵıw dápter|Mashq daftari|Рабочая тетрад|Sabaqlıqtıń|Darslikning|\d+[–-]\d+-betl[ea]r|стр\.\s*\d+/i);
    assert.doesNotMatch(txt, /\\(?:Rightarrow|xrightarrow|qquad|quad|text|Delta|cdot|frac|neq|le)\b/);

    for (const lc of ["kaa", "uz", "ru"]) {
      assert.ok(s.i18n.heading[lc].trim().length > 0);
      assert.ok(s.i18n.prompt[lc].trim().length > 0);
    }
  }

  assert.ok(compSlides >= 5, `Expected >=5 MOD-GEO-ANGLE-COMPOSITE slides, got ${compSlides}`);
  assert.ok(angleSolveSlides >= 2, "Expected MOD-ANGLE-SOLVE reuse");
  assert.ok(triSlides >= 1, "Expected MOD-TRI-ANGLES reuse");
  assert.ok(quadSlides >= 1, "Expected MOD-QUAD-ANGLES reuse");
  assert.deepEqual([...activeBridges].sort(), ["LAB-062", "LAB-071", "LAB-072", "LAB-073", "LAB-075", "MOD-GEO-ANGLE-COMPOSITE", "QR-019", "QR-020"]);
});

test("MOD-GEO-ANGLE-COMPOSITE Math: Euclidean triangles, equilateral 60°, isosceles equality, right 90°, quads 360°, and parallel laws", () => {
  // 1. Equilateral triangle: angles = 60°
  const eq = analyzePolygon([[0, 0], [4, 0], [2, 2 * Math.sqrt(3)]]);
  assert.ok(Math.abs(eq.angleSum - 180) < 1e-6);
  for (const ang of eq.angles) assert.ok(Math.abs(ang - 60) < 1e-6);
  assert.equal(eq.equalGroups.length, 1);

  // 2. Isosceles base equality + Right angle = 90°
  const rightIso = analyzePolygon([[0, 0], [6, 0], [3, 3]]);
  assert.ok(Math.abs(rightIso.angles[0] - 45) < 1e-6);
  assert.ok(Math.abs(rightIso.angles[1] - 45) < 1e-6);
  assert.ok(Math.abs(rightIso.angles[2] - 90) < 1e-6);
  assert.ok(Math.abs(rightIso.angleSum - 180) < 1e-6);

  // 3. Rhombus ABCE (alpha = 80°) + equilateral CDE -> ∠AEC = 100°, ∠CED = 60°, ∠AED = 160°
  const gComp = buildModeGeometry("para_rhombus_tri", {}, { alpha: 80, step: 3, aux: true });
  const rPoly = gComp.polygons[0].poly;
  const tPoly = gComp.polygons[1].poly;
  assert.ok(Math.abs(rPoly.angleSum - 360) < 1e-6);
  assert.ok(Math.abs(tPoly.angleSum - 180) < 1e-6);
  assert.equal(rPoly.equalGroups.length, 1);
  assert.equal(rPoly.parallels.length, 2);
  assert.ok(Math.abs(rPoly.angles[0] - 80) < 1e-6);
  assert.ok(Math.abs(rPoly.angles[1] - 100) < 1e-6);
  assert.equal(gComp.summaryPairs[2].val, "160° / 140°");

  // 4. Parallel transversal corresponding/co-interior sum = 180°
  const gPar = buildModeGeometry("parallel_transversal", {}, { alpha: 62, step: 3 });
  assert.equal(gPar.summaryPairs[0].val, "0,0000");
  assert.equal(gPar.summaryPairs[2].val, "180°");

  // 5. Straight line supplementary + vertical equality + 360° turn
  const gLine = buildModeGeometry("straight_vertical", {}, { alpha: 65, step: 3 });
  assert.equal(gLine.summaryPairs[0].val, "65°");
  assert.equal(gLine.summaryPairs[1].val, "115°");
  assert.equal(gLine.summaryPairs[2].val, "360°");
});

test("MOD-GEO-ANGLE-COMPOSITE Property Tests: triangle 180° & convex quad 360° across bounded coordinate grids", () => {
  let triCount = 0;
  for (let cx = -1; cx <= 7; cx += 1.5) {
    for (let cy = 1; cy <= 5.5; cy += 1.5) {
      const poly = analyzePolygon([[0, 0], [6, 0], [cx, cy]]);
      assert.ok(Math.abs(poly.angleSum - 180) < 1e-5, `Triangle sum ${poly.angleSum} != 180`);
      assert.ok(verifyTriangleInequality(poly.lengths[0], poly.lengths[1], poly.lengths[2]));
      triCount++;
    }
  }
  assert.ok(triCount >= 24);

  let quadCount = 0;
  for (const dx of [1.0, 1.8]) {
    for (const cx of [5.0, 6.2, 7.0]) {
      for (const cy of [3.5, 4.8]) {
        const g = buildModeGeometry("quad_playground", {}, { quad: [[0.5, 0.5], [6.5, 0.8], [cx, cy], [dx, 4.0]] });
        assert.ok(Math.abs(g.polygons[0].poly.angleSum - 360) < 1e-5);
        assert.equal(g.polygons[0].poly.isConvex, true);
        quadCount++;
      }
    }
  }
  assert.ok(quadCount >= 12);
});

test("MOD-GEO-ANGLE-COMPOSITE Error & Degeneracy Guards: rejects collinear, zero-length, triangle inequality, concave & crossed quads", () => {
  assert.equal(verifyTriangleInequality(3, 4, 8), false);
  assert.equal(verifyTriangleInequality(3, 4, 7), false);

  assert.throws(() => angleBetweenRaysDeg([0, 0], [0, 0], [1, 0]), (e) => e instanceof GeometryError && e.code === "errZeroLength");
  assert.throws(() => analyzePolygon([[0, 0], [3, 0], [6, 0]]), (e) => e instanceof GeometryError && e.code === "errDegenerateTriangle");
  assert.throws(() => analyzePolygon([[0, 0], [6, 0], [3, 0], [0, 3]]), (e) => e instanceof GeometryError && e.code === "errCollinear");
  // Concave dart quadrilateral
  assert.throws(() => analyzePolygon([[0, 0], [6, 0], [3, 1.2], [3, 5]], { requireConvex: true }), (e) => e instanceof GeometryError && e.code === "errInvalidQuad");
  // Self-intersecting butterfly quadrilateral
  assert.throws(() => analyzePolygon([[0, 0], [5, 5], [5, 0], [0, 5]], { requireConvex: true }), (e) => e instanceof GeometryError && e.code === "errInvalidQuad");
  // Out of bounds
  assert.throws(() => analyzePolygon([[0, 0], [100, 0], [0, 4]]), (e) => e instanceof GeometryError && e.code === "errOutOfBounds");
});

test("MOD-GEO-ANGLE-COMPOSITE SVG, Security & Lifecycle: accessible KAADoska-safe SVGs across all 6 modes and locales + setState guard", () => {
  const configs = [
    { mode: "triangle_iso", cx: 3, cy: 3 },
    { mode: "straight_vertical", alpha: 65 },
    { mode: "parallel_transversal", alpha: 60 },
    { mode: "para_rhombus_tri", alpha: 80 },
    { mode: "trapezium_iso", alpha: 65 },
    { mode: "quad_playground", quad: [[0.8, 0.8], [6.6, 0.9], [5.8, 4.6], [1.4, 4.1]] }
  ];

  for (const cfg of configs) {
    assert.ok(GEO_COMPOSITE_MODES.includes(cfg.mode));
    for (const lc of ["kaa", "uz", "ru"]) {
      const staticSvg = compositeGeometrySvg(cfg, { ...cfg, step: 3, aux: true }, lc, { interactive: false });
      assert.match(staticSvg, /^<svg\b[^>]*viewBox="0 0 800 380"/);
      assert.match(staticSvg, /role="img"/);
      assert.match(staticSvg, /aria-label="/);
      assert.match(staticSvg, /<title>[^<]+<\/title>/);
      assert.doesNotMatch(staticSvg, /data-drag-vertex=/);
      assert.doesNotMatch(staticSvg, /\bNaN\b|\bInfinity\b|\bundefined\b/i);
      assert.doesNotMatch(staticSvg, /<script|<foreignObject|javascript:|on[a-z]+\s*=/i);

      const liveSvg = compositeGeometrySvg(cfg, { ...cfg, step: 3, aux: true }, lc, { interactive: true });
      assert.doesNotMatch(liveSvg, /\bNaN\b|\bInfinity\b/);
    }
  }

  // Error SVG renders gracefully without crashing or leaking NaN
  const errSvg = compositeGeometrySvg({ mode: "quad_playground" }, { mode: "quad_playground", quad: [[0, 0], [5, 5], [5, 0], [0, 5]] }, "kaa");
  assert.match(errSvg, /^<svg\b[^>]*role="img"/);
  assert.doesNotMatch(errSvg, /\bNaN\b|\bInfinity\b/);

  // Minimal DOM mock lifecycle check (setState rejects invalid concave quad)
  const fakeDoc = {
    createElement(tag) {
      return {
        tag,
        style: {},
        attrs: {},
        classList: { add() {}, remove() {} },
        children: [],
        setAttribute(k, v) { this.attrs[k] = v; },
        append(...nodes) { this.children.push(...nodes); },
        replaceChildren(...nodes) { this.children = [...nodes]; },
        addEventListener() {},
        removeEventListener() {},
        querySelector() { return null; }
      };
    },
    addEventListener() {},
    removeEventListener() {}
  };
  const fakeRoot = { ...fakeDoc.createElement("div"), ownerDocument: fakeDoc, innerHTML: "" };
  const inst = createCompositeGeometryModel(fakeRoot, { initialParams: { mode: "quad_playground" } }, "kaa");
  assert.equal(inst.setState({ quad: [[0, 0], [5, 5], [5, 0], [0, 5]] }), false);
  assert.equal(inst.setState({ quad: [[1, 1], [6, 1], [5, 4], [1.5, 3.8]], step: 3 }), true);
  assert.equal(inst.getState().step, 3);
  assert.match(inst.exportSvg(), /^<svg\b/);
  inst.destroy();
});

test("SAB-031 Interactive Items: all Chapter V quizzes pass schema & finite numeric validation", () => {
  const pkg = j("../data/G06_P01_C05_P119.json");
  let count = 0;
  for (const s of pkg.lessons[0].slides) {
    for (const item of s.interactiveItems || []) {
      count++;
      if (item.kind === "numeric_exact") {
        assert.equal(typeof item.expectedAnswer, "number");
        assert.ok(Number.isFinite(item.expectedAnswer) && item.expectedAnswer > 0 && item.expectedAnswer <= 360);
      } else if (item.kind === "multiple_choice") {
        assert.ok(Array.isArray(item.options) && item.options.length >= 3);
        assert.ok(Number.isInteger(item.expectedAnswer) && item.expectedAnswer >= 0 && item.expectedAnswer < item.options.length);
        for (const opt of item.options) {
          assert.ok(opt.kaa && opt.uz && opt.ru);
        }
      }
    }
  }
  assert.ok(count >= 14, `Expected >=14 Chapter V interactive items, got ${count}`);
});
