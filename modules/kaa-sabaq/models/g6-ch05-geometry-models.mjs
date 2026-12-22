// MathKAA SAB-031: Grade 6 Chapter V Composite Geometry & Unknown-Angle Model (MOD-GEO-ANGLE-COMPOSITE).
// True Euclidean coordinate geometry, dot/atan2 angles, collinearity/convexity validation,
// mouse & touch vertex dragging, keyboard controls, KAADoska-safe SVG export. Zero eval/Function.

export class GeometryError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code;
  }
}

export const GEO_COMPOSITE_MODES = [
  "triangle_iso",
  "straight_vertical",
  "parallel_transversal",
  "para_rhombus_tri",
  "trapezium_iso",
  "quad_playground"
];

const EPS = 1e-6;
const DEG = 180 / Math.PI;
const RAD = Math.PI / 180;

const trG = {
  kaa: {
    mode: "Figura túri",
    preset: "Mısal",
    step: "Qádem",
    reset: "Qayta baslaw",
    aux: "Kómekshi sızıq",
    dragHint: "Tóbelerdi sıshqan yamasa barmaq penen súyrep, múyeshler hám uzınlıqlardıń ózgeriwin baqlań.",
    targetLbl: "Izleniwshi",
    sumLbl: "Qosındı",
    sidesLbl: "Tárepler",
    anglesLbl: "Múyeshler",
    exactTag: "Anıq",
    approxTag: "≈ Shama menen",
    parallelTag: "Parallel",
    validConvex: "Qabarıq ápiwayı figura",
    vertLbl: "Vertikal (∠QOR = ∠POS)",
    suppLbl: "Qońsılas (180° − α)",
    turnLbl: "Tolıq aylanıw",
    correspLbl: "Sáykes / Almas",
    coIntLbl: "Bir tárepli qosındı",
    trapSumLbl: "Múyeshler qosındısı",
    rombAec: "∠AEC (romb)",
    triCed: "∠CED (△ teń tár.)",
    extLbl: "∠CBP (sırtqı)",
    angleAlpha: "α múyeshi",
    angleBeta: "β múyeshi",
    cxLbl: "C (x)",
    cyLbl: "C (y)",
    errZeroLength: "Qáte: Kesindi uzınlıǵı 0 ge teń (tóbeler ustpe-úst tústi)!",
    errCollinear: "Qáte: Úsh noqat bir tuwrı sızıqta jatır (múyesh 0° yamasa 180°)!",
    errDegenerateTriangle: "Qáte: Úshmúyeshlik teńsizligi buzıldı yamasa maydanı 0!",
    errInvalidQuad: "Qáte: Qabarıq ápiwayı tórtmúyeshlik shárti buzıldı (iyilgen yamasa kesilisken)!",
    errParallelViolation: "Qáte: Parallel sızıqlar shárti saqlanbadı!",
    errOutOfBounds: "Qáte: Koordinatalar ruqsat etilgen shegaradan shıqtı!",
    modes: {
      triangle_iso: "Úshmúyeshlik: 180° hám sırtqı múyesh",
      straight_vertical: "Tuwrı sızıq, vertikal hám 360°",
      parallel_transversal: "Parallel sızıqlar hám kesip ótiwshi",
      para_rhombus_tri: "Romb/Parallelogramm + Úshmúyeshlik",
      trapezium_iso: "Trapeciya hám qaptal múyeshler",
      quad_playground: "Tórtmúyeshlik (súyrelmeli)"
    }
  },
  uz: {
    mode: "Shakl turi",
    preset: "Misol",
    step: "Qadam",
    reset: "Qayta boshlash",
    aux: "Yordamchi chiziq",
    dragHint: "Uchlarni sichqoncha yoki barmoq bilan surib, burchak va uzunliklar o‘zgarishini kuzating.",
    targetLbl: "Izlanuvchi",
    sumLbl: "Yig‘indi",
    sidesLbl: "Tomonlar",
    anglesLbl: "Burchaklar",
    exactTag: "Aniq",
    approxTag: "≈ Taxminan",
    parallelTag: "Parallel",
    validConvex: "Qavariq oddiy shakl",
    vertLbl: "Vertikal (∠QOR = ∠POS)",
    suppLbl: "Qo‘shni (180° − α)",
    turnLbl: "To‘liq aylanish",
    correspLbl: "Mos / Almashinuvchi",
    coIntLbl: "Bir tomonli yig‘indi",
    trapSumLbl: "Burchaklar yig‘indisi",
    rombAec: "∠AEC (romb)",
    triCed: "∠CED (△ teng tom.)",
    extLbl: "∠CBP (tashqi)",
    angleAlpha: "α burchak",
    angleBeta: "β burchak",
    cxLbl: "C (x)",
    cyLbl: "C (y)",
    errZeroLength: "Xato: Kesma uzunligi 0 ga teng (uchlar ustma-ust tushdi)!",
    errCollinear: "Xato: Uch nuqta bir to‘g‘ri chiziqda yotibdi!",
    errDegenerateTriangle: "Xato: Uchburchak tengsizligi buzildi yoki yuzi 0!",
    errInvalidQuad: "Xato: Qavariq oddiy to‘rtburchak sharti buzildi (botiq yoki kesishgan)!",
    errParallelViolation: "Xato: Parallel chiziqlar sharti saqlanmadi!",
    errOutOfBounds: "Xato: Koordinatalar ruxsat etilgan chegaradan chiqdi!",
    modes: {
      triangle_iso: "Uchburchak: 180° va tashqi burchak",
      straight_vertical: "To‘g‘ri chiziq, vertikal va 360°",
      parallel_transversal: "Parallel chiziqlar va kesuvchi",
      para_rhombus_tri: "Romb/Parallelogramm + Uchburchak",
      trapezium_iso: "Trapetsiya va ichki burchaklar",
      quad_playground: "To‘rtburchak (suriladigan)"
    }
  },
  ru: {
    mode: "Тип фигуры",
    preset: "Пример",
    step: "Шаг",
    reset: "Сбросить",
    aux: "Доп. построение",
    dragHint: "Перетаскивайте вершины мышью или пальцем — все углы и длины пересчитываются по координатам.",
    targetLbl: "Искомый",
    sumLbl: "Сумма",
    sidesLbl: "Стороны",
    anglesLbl: "Углы",
    exactTag: "Точно",
    approxTag: "≈ Прибл.",
    parallelTag: "Параллельны",
    validConvex: "Выпуклая простая фигура",
    vertLbl: "Верт. (∠QOR = ∠POS)",
    suppLbl: "Смежные (180° − α)",
    turnLbl: "Полный оборот",
    correspLbl: "Соотв. / Накр. леж.",
    coIntLbl: "Сумма одностор.",
    trapSumLbl: "Сумма углов",
    rombAec: "∠AEC (ромб)",
    triCed: "∠CED (равн. △)",
    extLbl: "∠CBP (внешн.)",
    angleAlpha: "Угол α",
    angleBeta: "Угол β",
    cxLbl: "C (x)",
    cyLbl: "C (y)",
    errZeroLength: "Ошибка: длина стороны равна 0 (совпадающие вершины)!",
    errCollinear: "Ошибка: три точки лежат на одной прямой (вырожденный угол)!",
    errDegenerateTriangle: "Ошибка: нарушено неравенство треугольника (площадь равна 0)!",
    errInvalidQuad: "Ошибка: четырёхугольник должен быть простым и выпуклым!",
    errParallelViolation: "Ошибка: нарушена параллельность прямых!",
    errOutOfBounds: "Ошибка: координаты вышли за допустимые пределы!",
    modes: {
      triangle_iso: "Треугольник: 180° и внешний угол",
      straight_vertical: "Смежные, вертикальные и 360°",
      parallel_transversal: "Параллельные прямые и секущая",
      para_rhombus_tri: "Ромб/Параллелограмм + Треугольник",
      trapezium_iso: "Трапеция и односторонние углы",
      quad_playground: "Выпуклый четырёхугольник (перетаск.)"
    }
  }
};

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const near = (a, b, tol = EPS) => Math.abs(a - b) <= tol;
export const vecAdd = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const vecSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const vecMul = (a, k) => [a[0] * k, a[1] * k];
export const vecMid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
export const vecPerp = (a) => [-a[1], a[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
export const vecLen = (a) => Math.hypot(a[0], a[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function clampUnit(x) {
  if (!Number.isFinite(x)) return 0;
  return Math.max(-1, Math.min(1, x));
}

export function normalizeVec(a) {
  const l = vecLen(a);
  if (!Number.isFinite(l) || l <= EPS) throw new GeometryError("errZeroLength");
  return [a[0] / l, a[1] / l];
}

export function angleBetweenRaysDeg(origin, p1, p2) {
  const u = normalizeVec(vecSub(p1, origin));
  const v = normalizeVec(vecSub(p2, origin));
  const c = clampUnit(dot(u, v));
  return Math.acos(c) * DEG;
}

export function signedAngleDeg(origin, p1, p2) {
  const u = normalizeVec(vecSub(p1, origin));
  const v = normalizeVec(vecSub(p2, origin));
  return Math.atan2(cross(u, v), dot(u, v)) * DEG;
}

export function triArea2(a, b, c) {
  return cross(vecSub(b, a), vecSub(c, a));
}

export function verifyTriangleInequality(a, b, c, tol = 1e-6) {
  return (
    Number.isFinite(a) &&
    Number.isFinite(b) &&
    Number.isFinite(c) &&
    a > tol &&
    b > tol &&
    c > tol &&
    a + b > c + tol &&
    b + c > a + tol &&
    c + a > b + tol
  );
}

function orient(a, b, c) {
  return cross(vecSub(b, a), vecSub(c, a));
}

function segmentsProperlyIntersect(a, b, c, d) {
  const o1 = orient(a, b, c);
  const o2 = orient(a, b, d);
  const o3 = orient(c, d, a);
  const o4 = orient(c, d, b);
  if ((o1 * o2 < -EPS) && (o3 * o4 < -EPS)) return true;
  const onSeg = (p, q, r) =>
    Math.abs(orient(p, q, r)) <= EPS &&
    r[0] >= Math.min(p[0], q[0]) - EPS &&
    r[0] <= Math.max(p[0], q[0]) + EPS &&
    r[1] >= Math.min(p[1], q[1]) - EPS &&
    r[1] <= Math.max(p[1], q[1]) + EPS;
  return onSeg(a, b, c) || onSeg(a, b, d) || onSeg(c, d, a) || onSeg(c, d, b);
}

export function analyzePolygon(points, { requireConvex = true } = {}) {
  if (!Array.isArray(points) || points.length < 3) throw new GeometryError("errInvalidQuad");
  for (const p of points) {
    if (!Array.isArray(p) || p.length !== 2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) {
      throw new GeometryError("errOutOfBounds");
    }
    if (Math.abs(p[0]) > 50 || Math.abs(p[1]) > 50) throw new GeometryError("errOutOfBounds");
  }
  const n = points.length;
  const edges = points.map((p, i) => vecSub(points[(i + 1) % n], p));
  const lengths = edges.map(vecLen);
  if (lengths.some((l) => l <= 0.12)) throw new GeometryError("errZeroLength");

  const crossSigns = [];
  for (let i = 0; i < n; i++) {
    const ePrev = edges[(i + n - 1) % n];
    const eCurr = edges[i];
    const cz = cross(ePrev, eCurr);
    if (Math.abs(cz) <= 1e-4) {
      throw new GeometryError(n === 3 ? "errDegenerateTriangle" : "errCollinear");
    }
    crossSigns.push(cz > 0 ? 1 : -1);
  }

  // Check self-intersection for n >= 4
  if (n >= 4) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        if (segmentsProperlyIntersect(points[i], points[(i + 1) % n], points[j], points[(j + 1) % n])) {
          throw new GeometryError("errInvalidQuad");
        }
      }
    }
  }

  const allSameSign = crossSigns.every((s) => s === crossSigns[0]);
  if (requireConvex && n >= 4 && !allSameSign) {
    throw new GeometryError("errInvalidQuad");
  }

  if (n === 3 && !verifyTriangleInequality(lengths[0], lengths[1], lengths[2])) {
    throw new GeometryError("errDegenerateTriangle");
  }

  // True polygon orientation (CCW if signed area > 0)
  let signedArea2 = 0;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const q = points[(i + 1) % n];
    signedArea2 += p[0] * q[1] - q[0] * p[1];
  }
  const ccwSign = signedArea2 >= 0 ? 1 : -1;

  const angles = points.map((o, i) => {
    const prev = points[(i + n - 1) % n];
    const next = points[(i + 1) % n];
    const baseAngle = angleBetweenRaysDeg(o, prev, next);
    const cz = cross(vecSub(next, o), vecSub(prev, o)) * ccwSign;
    return cz < -EPS ? 360 - baseAngle : baseAngle;
  });

  const parallels = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const u = normalizeVec(edges[i]);
      const v = normalizeVec(edges[j]);
      if (Math.abs(cross(u, v)) < 1e-4) parallels.push([i, j]);
    }
  }

  const groups = [];
  lengths.forEach((l, i) => {
    const grp = groups.find((g) => near(lengths[g[0]], l, 1e-3));
    if (grp) grp.push(i);
    else groups.push([i]);
  });

  return {
    n,
    isConvex: allSameSign,
    ccwSign,
    edges,
    lengths,
    angles,
    angleSum: angles.reduce((s, a) => s + a, 0),
    parallels,
    equalGroups: groups,
    area: Math.abs(signedArea2) * 0.5
  };
}

export function fmtGeoNum(x, withDeg = false) {
  const r = Math.round(x);
  const exact = Math.abs(x - r) < 0.05;
  const body = exact ? String(r) : Number(x.toFixed(1)).toString().replace(".", ",");
  return (exact ? "" : "≈ ") + body + (withDeg ? "°" : "");
}

export function fmtGeoExact(x, withDeg = false) {
  const r = Math.round(x);
  const body = Math.abs(x - r) < 1e-4 ? String(r) : Number(x.toFixed(1)).toString().replace(".", ",");
  return body + (withDeg ? "°" : "");
}

export function buildModeGeometry(mode, params, state, locale = "kaa") {
  const t = trG[locale] || trG.kaa;
  const a = Number(state.alpha ?? params.alpha ?? 70);
  const b = Number(state.beta ?? params.beta ?? 55);
  const cx = Number(state.cx ?? params.cx ?? 2.5);
  const cy = Number(state.cy ?? params.cy ?? 4.2);

  if (mode === "triangle_iso") {
    const pts = [
      [0, 0],
      [6, 0],
      [cx, cy]
    ];
    const poly = analyzePolygon(pts, { requireConvex: true });
    const extB = 180 - poly.angles[1];
    return {
      mode,
      polygons: [{ pts, labels: ["A", "B", "C"], poly, tone: "blue" }],
      lines: state.aux ? [{ a: pts[1], b: [8.4, 0], dash: "5 4", color: "#d97706" }, { a: pts[2], b: [cx, 0], dash: "4 4", color: "#0d9488" }] : [],
      angleCallouts: [
        { polyIdx: 0, vIdx: 0, label: fmtGeoNum(poly.angles[0], true), color: "#2563eb" },
        { polyIdx: 0, vIdx: 1, label: state.step >= 2 ? fmtGeoNum(poly.angles[1], true) : "?", color: "#0d9488" },
        { polyIdx: 0, vIdx: 2, label: fmtGeoNum(poly.angles[2], true), color: "#7c3aed" }
      ],
      headline: {
        kaa: `∠A + ∠B + ∠C = ${fmtGeoExact(poly.angleSum, true)}`,
        uz: `∠A + ∠B + ∠C = ${fmtGeoExact(poly.angleSum, true)}`,
        ru: `∠A + ∠B + ∠C = ${fmtGeoExact(poly.angleSum, true)}`
      },
      summaryPairs: [
        { label: "∠A + ∠B + ∠C", val: fmtGeoExact(poly.angleSum, true) },
        { label: t.extLbl, val: fmtGeoNum(extB, true) },
        { label: "AB, BC, CA", val: `${fmtGeoNum(poly.lengths[0])}; ${fmtGeoNum(poly.lengths[1])}; ${fmtGeoNum(poly.lengths[2])}` }
      ],
      draggablePoints: [{ id: "C", x: cx, y: cy }],
      steps: [
        { kaa: `AB = ${fmtGeoNum(poly.lengths[0])}, BC = ${fmtGeoNum(poly.lengths[1])}, CA = ${fmtGeoNum(poly.lengths[2])}`, uz: `AB = ${fmtGeoNum(poly.lengths[0])}, BC = ${fmtGeoNum(poly.lengths[1])}, CA = ${fmtGeoNum(poly.lengths[2])}`, ru: `AB = ${fmtGeoNum(poly.lengths[0])}, BC = ${fmtGeoNum(poly.lengths[1])}, CA = ${fmtGeoNum(poly.lengths[2])}` },
        { kaa: `∠A (${fmtGeoNum(poly.angles[0], true)}) + ∠C (${fmtGeoNum(poly.angles[2], true)}) + ∠B = 180°`, uz: `∠A (${fmtGeoNum(poly.angles[0], true)}) + ∠C (${fmtGeoNum(poly.angles[2], true)}) + ∠B = 180°`, ru: `∠A (${fmtGeoNum(poly.angles[0], true)}) + ∠C (${fmtGeoNum(poly.angles[2], true)}) + ∠B = 180°` },
        { kaa: `∠B = 180° − (${fmtGeoNum(poly.angles[0] + poly.angles[2], true)}) = ${fmtGeoNum(poly.angles[1], true)}`, uz: `∠B = ${fmtGeoNum(poly.angles[1], true)}`, ru: `∠B = ${fmtGeoNum(poly.angles[1], true)}` },
        { kaa: `Sırtqı ∠CBP = ∠A + ∠C = ${fmtGeoNum(extB, true)}`, uz: `Tashqi ∠CBP = ∠A + ∠C = ${fmtGeoNum(extB, true)}`, ru: `Внешний ∠CBP = ∠A + ∠C = ${fmtGeoNum(extB, true)}` }
      ],
      bounds: [-1.5, 9.2, -1, 6.5]
    };
  }

  if (mode === "straight_vertical") {
    if (!Number.isFinite(a) || a <= 5 || a >= 175) throw new GeometryError("errCollinear");
    const bClamped = Math.max(15, Math.min(180 - a - 10, b > 0 && a + b < 175 ? b : (180 - a) * 0.5));
    const O = [4, 3];
    const rLen = 3.1;
    const P = [4 - rLen, 3];
    const Q = [4 + rLen, 3];
    const R = [4 + rLen * Math.cos(a * RAD), 3 + rLen * Math.sin(a * RAD)];
    const S = [4 - rLen * Math.cos(a * RAD), 3 - rLen * Math.sin(a * RAD)];
    const T = [4 + rLen * Math.cos((a + bClamped) * RAD), 3 + rLen * Math.sin((a + bClamped) * RAD)];
    const angQOR = angleBetweenRaysDeg(O, Q, R);
    const angROP = angleBetweenRaysDeg(O, R, P);
    const angPOS = angleBetweenRaysDeg(O, P, S);
    const angSOQ = angleBetweenRaysDeg(O, S, Q);
    const turnSum = angQOR + angROP + angPOS + angSOQ;
    return {
      mode,
      polygons: [],
      points: [
        { pt: O, label: "O" },
        { pt: P, label: "P" },
        { pt: Q, label: "Q" },
        { pt: R, label: "R" },
        { pt: S, label: "S" },
        ...(state.aux ? [{ pt: T, label: "T" }] : [])
      ],
      lines: [
        { a: P, b: Q, color: "#0f172a", width: 2.8 },
        { a: S, b: R, color: "#2563eb", width: 2.8 },
        ...(state.aux ? [{ a: O, b: T, color: "#d97706", dash: "6 4", width: 2.4 }] : [])
      ],
      rayArcs: [
        { o: O, u: Q, v: R, r: 58, color: "#2563eb", label: `∠QOR = ${fmtGeoExact(angQOR, true)}` },
        { o: O, u: P, v: S, r: 58, color: "#2563eb", label: state.step >= 2 ? `∠POS = ${fmtGeoExact(angPOS, true)}` : "∠POS = ?" },
        { o: O, u: R, v: P, r: 44, color: "#0d9488", label: state.step >= 3 ? `${fmtGeoExact(angROP, true)}` : "?" },
        { o: O, u: S, v: Q, r: 44, color: "#0d9488", label: state.step >= 3 ? `${fmtGeoExact(angSOQ, true)}` : "" }
      ],
      headline: {
        kaa: `∠QOR = ∠POS = ${fmtGeoExact(angQOR, true)} | 4 múyesh = ${fmtGeoExact(turnSum, true)}`,
        uz: `∠QOR = ∠POS = ${fmtGeoExact(angQOR, true)} | 4 burchak = ${fmtGeoExact(turnSum, true)}`,
        ru: `∠QOR = ∠POS = ${fmtGeoExact(angQOR, true)} | Полный оборот = ${fmtGeoExact(turnSum, true)}`
      },
      summaryPairs: [
        { label: t.vertLbl, val: fmtGeoExact(angQOR, true) },
        { label: t.suppLbl, val: fmtGeoExact(angROP, true) },
        { label: t.turnLbl, val: fmtGeoExact(turnSum, true) }
      ],
      draggablePoints: [{ id: "alpha", x: R[0], y: R[1] }],
      steps: [
        { kaa: `Berilgen: ∠QOR = ${fmtGeoExact(angQOR, true)}`, uz: `Berilgan: ∠QOR = ${fmtGeoExact(angQOR, true)}`, ru: `Дано: ∠QOR = ${fmtGeoExact(angQOR, true)}` },
        { kaa: `Vertikal múyeshler teń: ∠POS = ∠QOR = ${fmtGeoExact(angPOS, true)}`, uz: `Vertikal burchaklar teng: ∠POS = ${fmtGeoExact(angPOS, true)}`, ru: `Вертикальные углы равны: ∠POS = ${fmtGeoExact(angPOS, true)}` },
        { kaa: `Tuwrı sızıq 180°: ∠ROP = 180° − ${fmtGeoExact(angQOR, true)} = ${fmtGeoExact(angROP, true)}`, uz: `To‘g‘ri chiziq 180°: ∠ROP = ${fmtGeoExact(angROP, true)}`, ru: `Смежные углы: ∠ROP = ${fmtGeoExact(angROP, true)}` },
        { kaa: `Barlıq 4 múyesh qosındısı = ${fmtGeoExact(turnSum, true)}`, uz: `Jami 4 burchak = ${fmtGeoExact(turnSum, true)}`, ru: `Сумма всех 4 углов = ${fmtGeoExact(turnSum, true)}` }
      ],
      bounds: [0, 8, -0.6, 6.6]
    };
  }

  if (mode === "parallel_transversal") {
    if (!Number.isFinite(a) || a <= 15 || a >= 165) throw new GeometryError("errCollinear");
    const y1 = 1.6;
    const y2 = 4.6;
    const P1 = [0.2, y1], Q1 = [8.2, y1];
    const P2 = [0.2, y2], Q2 = [8.2, y2];
    const u1 = normalizeVec(vecSub(Q1, P1));
    const u2 = normalizeVec(vecSub(Q2, P2));
    if (Math.abs(cross(u1, u2)) > 1e-6) throw new GeometryError("errParallelViolation");

    const O1 = [4.0, y1];
    const dy = y2 - y1;
    const dx = Math.abs(90 - a) < 1e-6 ? 0 : dy / Math.tan(a * RAD);
    const O2 = [O1[0] + dx, y2];
    const dirT = normalizeVec(vecSub(O2, O1));
    const Tbot = vecAdd(O1, vecMul(dirT, -1.5));
    const Ttop = vecAdd(O2, vecMul(dirT, 1.5));
    const angCorresp = angleBetweenRaysDeg(O2, [O2[0] + 2, y2], Ttop);
    const angCoInt = angleBetweenRaysDeg(O1, Q1, O2);
    const angSupp = angleBetweenRaysDeg(O2, P2, O1);

    return {
      mode,
      polygons: [],
      points: [
        { pt: O1, label: "M" },
        { pt: O2, label: "N" },
        { pt: [0.4, y1], label: "A" },
        { pt: [7.9, y1], label: "B" },
        { pt: [0.4, y2], label: "C" },
        { pt: [7.9, y2], label: "D" }
      ],
      lines: [
        { a: P1, b: Q1, color: "#0f172a", width: 2.8, chevron: 1 },
        { a: P2, b: Q2, color: "#0f172a", width: 2.8, chevron: 1 },
        { a: Tbot, b: Ttop, color: "#2563eb", width: 2.8 }
      ],
      rayArcs: [
        { o: O1, u: Q1, v: O2, r: 44, color: "#2563eb", label: `${fmtGeoNum(angCoInt, true)}` },
        { o: O2, u: Q2, v: Ttop, r: 44, color: "#2563eb", label: state.step >= 2 ? `${fmtGeoNum(angCorresp, true)}` : "?" },
        { o: O2, u: P2, v: O1, r: 44, color: "#2563eb", label: state.step >= 3 ? `${fmtGeoNum(angSupp, true)}` : "" },
        { o: O2, u: O1, v: Q2, r: 38, color: "#0d9488", label: state.step >= 3 ? `${fmtGeoNum(180 - angCoInt, true)}` : "" }
      ],
      headline: {
        kaa: `AB // CD ⇒ Sáykes = ${fmtGeoNum(angCorresp, true)} | Ishki bir tárep = 180°`,
        uz: `AB // CD ⇒ Mos = ${fmtGeoNum(angCorresp, true)} | Ichki bir tomon = 180°`,
        ru: `AB // CD ⇒ Соотв. = ${fmtGeoNum(angCorresp, true)} | Одностор. = 180°`
      },
      summaryPairs: [
        { label: "AB // CD (Cross)", val: "0,0000" },
        { label: t.correspLbl, val: fmtGeoNum(angCorresp, true) },
        { label: t.coIntLbl, val: fmtGeoExact(angCoInt + (180 - angCoInt), true) }
      ],
      draggablePoints: [{ id: "alpha", x: O2[0], y: O2[1] }],
      steps: [
        { kaa: `AB // CD shártında MN kesip ótiwshi α = ${fmtGeoNum(angCoInt, true)} dúzdi`, uz: `AB // CD da MN kesuvchi α = ${fmtGeoNum(angCoInt, true)} hosil qildi`, ru: `При AB // CD секущая MN даёт угол ${fmtGeoNum(angCoInt, true)}` },
        { kaa: `Sáykes múyeshler teń: ∠DNT = ∠BMN = ${fmtGeoNum(angCorresp, true)}`, uz: `Mos burchaklar teng: ${fmtGeoNum(angCorresp, true)}`, ru: `Соответственные углы равны: ${fmtGeoNum(angCorresp, true)}` },
        { kaa: `Ishki bir tárepli múyeshler = 180°: ∠MND = 180° − ${fmtGeoNum(angCoInt, true)} = ${fmtGeoNum(180 - angCoInt, true)}`, uz: `Ichki bir tomonli burchaklar yig‘indisi = 180°`, ru: `Сумма односторонних углов = 180°` },
        { kaa: `Ishki almas múyeshler de teń: ∠CNM = ∠BMN = ${fmtGeoNum(angSupp, true)}`, uz: `Ichki almashinuvchi burchaklar teng`, ru: `Накрест лежащие углы также равны: ${fmtGeoNum(angSupp, true)}` }
      ],
      bounds: [-0.2, 8.6, -0.2, 6.4]
    };
  }

  if (mode === "para_rhombus_tri") {
    const s = 3.2;
    const al = Math.max(35, Math.min(125, a));
    const A = [0.6, 1.0];
    const E = [0.6 + s, 1.0];
    const B = [A[0] + s * Math.cos(al * RAD), A[1] + s * Math.sin(al * RAD)];
    const C = [E[0] + s * Math.cos(al * RAD), E[1] + s * Math.sin(al * RAD)];
    // Attach equilateral △CDE externally to side CE using exact -60° rotation of vec EC
    const D = [E[0] + s * Math.cos((al - 60) * RAD), E[1] + s * Math.sin((al - 60) * RAD)];

    const polyR = analyzePolygon([A, E, C, B], { requireConvex: true });
    const polyT = analyzePolygon([E, D, C], { requireConvex: true });
    const angAEC = angleBetweenRaysDeg(E, A, C);
    const angCED = angleBetweenRaysDeg(E, C, D);
    const angAED = angAEC + angCED;
    const angBCD = angleBetweenRaysDeg(C, B, E) + angleBetweenRaysDeg(C, E, D);

    return {
      mode,
      polygons: [
        { pts: [A, E, C, B], labels: ["A", "E", "C", "B"], poly: polyR, tone: "blue", equalTicks: true, parallelMarks: true },
        { pts: [E, D, C], labels: ["E", "D", "C"], poly: polyT, tone: "teal", equalTicks: true }
      ],
      lines: state.aux ? [{ a: B, b: E, color: "#d97706", dash: "6 4", width: 2.2 }, { a: E, b: [E[0] + 2.5, E[1]], color: "#64748b", dash: "4 4", width: 1.8 }] : [],
      angleCallouts: [
        { polyIdx: 0, vIdx: 0, label: `${fmtGeoExact(polyR.angles[0], true)}`, color: "#2563eb" },
        { polyIdx: 0, vIdx: 1, label: state.step >= 1 ? `${fmtGeoExact(angAEC, true)}` : "?", color: "#0d9488" },
        { polyIdx: 1, vIdx: 0, label: state.step >= 2 ? "60°" : "△?", color: "#0d9488" },
        { polyIdx: 1, vIdx: 1, label: "60°", color: "#0d9488" }
      ],
      headline: {
        kaa: `ABCE romb (α=${fmtGeoExact(al, true)}) + △CDE teń tárepli ⇒ ∠AED = ${fmtGeoExact(angAED, true)}`,
        uz: `ABCE romb (α=${fmtGeoExact(al, true)}) + △CDE teng tomonli ⇒ ∠AED = ${fmtGeoExact(angAED, true)}`,
        ru: `Ромб ABCE (α=${fmtGeoExact(al, true)}) + равн. △CDE ⇒ ∠AED = ${fmtGeoExact(angAED, true)}`
      },
      summaryPairs: [
        { label: t.rombAec, val: fmtGeoExact(angAEC, true) },
        { label: t.triCed, val: fmtGeoExact(angCED, true) },
        { label: "∠AED / ∠BCD", val: `${fmtGeoExact(angAED, true)} / ${fmtGeoExact(angBCD, true)}` }
      ],
      draggablePoints: [],
      steps: [
        { kaa: `ABCE romb: AB // EC ⇒ ∠AEC = 180° − ∠BAE = 180° − ${fmtGeoExact(al, true)} = ${fmtGeoExact(angAEC, true)}`, uz: `ABCE rombda qo‘shni burchak: ∠AEC = 180° − ${fmtGeoExact(al, true)} = ${fmtGeoExact(angAEC, true)}`, ru: `В ромбе ABCE сумма соседних углов 180° ⇒ ∠AEC = ${fmtGeoExact(angAEC, true)}` },
        { kaa: `△CDE teń tárepli (CD=DE=CE) ⇒ hár múyeshi 60° (∠CED = 60°)`, uz: `△CDE teng tomonli ⇒ har burchagi 60°`, ru: `△CDE равносторонний ⇒ каждый угол равен 60°` },
        { kaa: `∠AED = ∠AEC + ∠CED = ${fmtGeoExact(angAEC, true)} + 60° = ${fmtGeoExact(angAED, true)}`, uz: `∠AED = ${fmtGeoExact(angAEC, true)} + 60° = ${fmtGeoExact(angAED, true)}`, ru: `∠AED = ${fmtGeoExact(angAEC, true)} + 60° = ${fmtGeoExact(angAED, true)}` },
        { kaa: `Sırtqı ∠FED (EA dawamı menen) = |180° − ${fmtGeoExact(angAED, true)}| = ${fmtGeoExact(Math.abs(180 - angAED), true)}`, uz: `Tashqi ∠FED = |180° − ${fmtGeoExact(angAED, true)}| = ${fmtGeoExact(Math.abs(180 - angAED), true)}`, ru: `Угол между DE и продолжением EA = ${fmtGeoExact(Math.abs(180 - angAED), true)}` }
      ],
      bounds: [-0.8, 7.8, 0.2, 5.4]
    };
  }

  if (mode === "trapezium_iso") {
    const h = 3.2;
    const al = Math.max(40, Math.min(82, a));
    const dx = h / Math.tan(al * RAD);
    const A = [0.6, 1.0];
    const B = [7.0, 1.0];
    const D = [A[0] + dx, 1.0 + h];
    const C = [B[0] - dx, 1.0 + h];
    const poly = analyzePolygon([A, B, C, D], { requireConvex: true });
    if (poly.parallels.length < 1) throw new GeometryError("errParallelViolation");

    // Auxiliary point E on AB such that DE ∥ CB (triangle ADE isosceles when trapezium isosceles)
    const E = [A[0] + 2 * dx, 1.0];
    return {
      mode,
      polygons: [{ pts: [A, B, C, D], labels: ["A", "B", "C", "D"], poly, tone: "blue", parallelMarks: true, equalTicks: true }],
      lines: state.aux ? [{ a: D, b: E, color: "#d97706", dash: "6 4", width: 2.4 }, { a: D, b: B, color: "#0d9488", dash: "5 4", width: 2.0 }] : [],
      angleCallouts: [
        { polyIdx: 0, vIdx: 0, label: `${fmtGeoExact(poly.angles[0], true)}`, color: "#2563eb" },
        { polyIdx: 0, vIdx: 1, label: `${fmtGeoExact(poly.angles[1], true)}`, color: "#2563eb" },
        { polyIdx: 0, vIdx: 2, label: state.step >= 2 ? `${fmtGeoExact(poly.angles[2], true)}` : "?", color: "#0d9488" },
        { polyIdx: 0, vIdx: 3, label: state.step >= 2 ? `${fmtGeoExact(poly.angles[3], true)}` : "?", color: "#0d9488" }
      ],
      headline: {
        kaa: `AB // DC (Teń qaptallı trapeciya) ⇒ ∠A+∠D = 180°, ∠D = ${fmtGeoExact(poly.angles[3], true)}`,
        uz: `AB // DC (Teng yonli trapetsiya) ⇒ ∠A+∠D = 180°, ∠D = ${fmtGeoExact(poly.angles[3], true)}`,
        ru: `AB // DC (Равнобедр. трапеция) ⇒ ∠A+∠D = 180°, ∠D = ${fmtGeoExact(poly.angles[3], true)}`
      },
      summaryPairs: [
        { label: "∠A = ∠B", val: fmtGeoExact(poly.angles[0], true) },
        { label: "∠D = ∠C (180° − ∠A)", val: fmtGeoExact(poly.angles[3], true) },
        { label: t.trapSumLbl, val: fmtGeoExact(poly.angleSum, true) }
      ],
      draggablePoints: [],
      steps: [
        { kaa: `AB // DC bolǵanı ushın AD kesip ótiwshi: ∠A + ∠D = 180°`, uz: `AB // DC bo‘lgani uchun bir tomonli burchaklar: ∠A + ∠D = 180°`, ru: `Так как AB // DC, односторонние углы ∠A + ∠D = 180°` },
        { kaa: `∠D = 180° − ${fmtGeoExact(poly.angles[0], true)} = ${fmtGeoExact(poly.angles[3], true)}`, uz: `∠D = 180° − ${fmtGeoExact(poly.angles[0], true)} = ${fmtGeoExact(poly.angles[3], true)}`, ru: `∠D = 180° − ${fmtGeoExact(poly.angles[0], true)} = ${fmtGeoExact(poly.angles[3], true)}` },
        { kaa: `AD = BC teń qaptallı ⇒ ∠B = ∠A = ${fmtGeoExact(poly.angles[1], true)}, ∠C = ∠D = ${fmtGeoExact(poly.angles[2], true)}`, uz: `AD = BC bo‘lgani uchun ∠B = ∠A, ∠C = ∠D`, ru: `Так как боковые стороны равны (AD = BC), ∠B = ∠A и ∠C = ∠D` },
        { kaa: `Tórtmúyeshlik qosındısı = ${fmtGeoExact(poly.angleSum, true)} (DE // CB teń qaptallı △ADE ajıratadı)`, uz: `Yig‘indi = ${fmtGeoExact(poly.angleSum, true)} (yordamchi DE // CB)`, ru: `Сумма углов = ${fmtGeoExact(poly.angleSum, true)} (DE // CB даёт △ADE)` }
      ],
      bounds: [-0.2, 7.8, 0.2, 5.2]
    };
  }

  // quad_playground: interactive draggable simple convex quadrilateral
  const qPts = Array.isArray(state.quad) && state.quad.length === 4
    ? state.quad.map((p) => [Number(p[0]), Number(p[1])])
    : [[0.8, 0.8], [6.6, 0.9], [5.8, 4.6], [1.4, 4.1]];

  const poly = analyzePolygon(qPts, { requireConvex: true });
  return {
    mode,
    polygons: [{ pts: qPts, labels: ["A", "B", "C", "D"], poly, tone: "blue", parallelMarks: poly.parallels.length > 0 }],
    lines: state.aux ? [{ a: qPts[0], b: qPts[2], color: "#d97706", dash: "6 4", width: 2.2 }] : [],
    angleCallouts: [0, 1, 2, 3].map((i) => ({
      polyIdx: 0,
      vIdx: i,
      label: fmtGeoNum(poly.angles[i], true),
      color: ["#2563eb", "#0d9488", "#7c3aed", "#d97706"][i]
    })),
    headline: {
      kaa: `Qabarıq ABCD: ∠A+∠B+∠C+∠D = ${fmtGeoExact(poly.angleSum, true)}`,
      uz: `Qavariq ABCD: ∠A+∠B+∠C+∠D = ${fmtGeoExact(poly.angleSum, true)}`,
      ru: `Выпуклый ABCD: ∠A+∠B+∠C+∠D = ${fmtGeoExact(poly.angleSum, true)}`
    },
    summaryPairs: [
      { label: "∠A + ∠B + ∠C + ∠D", val: fmtGeoExact(poly.angleSum, true) },
      { label: "∠A, ∠B", val: `${fmtGeoNum(poly.angles[0], true)}; ${fmtGeoNum(poly.angles[1], true)}` },
      { label: "∠C, ∠D", val: `${fmtGeoNum(poly.angles[2], true)}; ${fmtGeoNum(poly.angles[3], true)}` }
    ],
    draggablePoints: qPts.map((p, idx) => ({ id: `q${idx}`, idx, x: p[0], y: p[1] })),
    steps: [
      { kaa: `Tóbelerdi súyregende ∠A, ∠B, ∠C, ∠D koordinatalardan qayta esaplanadı`, uz: `Uchlarni surganda burchaklar koordinatadan hisoblanadi`, ru: `При перетаскивании все углы вычисляются из координат вершин` },
      { kaa: `Diagonal AC ABCD nı △ABC hám △ACD (180° + 180°) ǵa bóledi`, uz: `AC diagonali ABCD ni 2 ta uchburchakka bo‘ladi`, ru: `Диагональ AC делит ABCD на два треугольника (180° + 180°)` },
      { kaa: `Qabarıq ápiwayı tórtmúyeshlikte qosındı bárqulla 360° qa teń`, uz: `Qavariq to‘rtburchakda yig‘indi doim 360°`, ru: `Сумма углов любого простого выпуклого четырёхугольника = 360°` },
      { kaa: `Iyilgen yamasa kesilisken figura bolsa model eskertiw beredi`, uz: `Botiq yoki kesishgan shakl rad etiladi`, ru: `Невыпуклые и самопересекающиеся конфигурации отклоняются` }
    ],
    bounds: [-0.8, 8.2, -0.4, 6.0]
  };
}

function makeTransform(bounds, viewBoxLeft = 36, viewBoxRight = 466, viewBoxTop = 44, viewBoxBot = 336) {
  const [minX, maxX, minY, maxY] = bounds;
  const scale = Math.min((viewBoxRight - viewBoxLeft) / (maxX - minX), (viewBoxBot - viewBoxTop) / (maxY - minY));
  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;
  const cx = (viewBoxLeft + viewBoxRight) * 0.5;
  const cy = (viewBoxTop + viewBoxBot) * 0.5;
  return {
    scale,
    toScreen: ([wx, wy]) => [cx + (wx - midX) * scale, cy - (wy - midY) * scale],
    toWorld: (sx, sy) => [midX + (sx - cx) / scale, midY - (sy - cy) / scale]
  };
}

function drawArc(o, u, v, radius, color, label, txtFn, ccwSign = 1) {
  const a = normalizeVec(vecSub(u, o));
  const b = normalizeVec(vecSub(v, o));
  const p = vecAdd(o, vecMul(a, radius));
  const q = vecAdd(o, vecMul(b, radius));
  const ang = angleBetweenRaysDeg(o, u, v);
  const sgn = cross(a, b) > 0 ? 1 : 0;
  let midDir = vecAdd(a, b);
  if (vecLen(midDir) < 1e-4) midDir = vecPerp(a);
  const lblPos = vecAdd(o, vecMul(normalizeVec(midDir), radius + 16));
  let svg = `<path d="M${o[0].toFixed(2)} ${o[1].toFixed(2)} L${p[0].toFixed(2)} ${p[1].toFixed(2)} A${radius} ${radius} 0 0 ${sgn} ${q[0].toFixed(2)} ${q[1].toFixed(2)} Z" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="1.6"/>`;
  if (near(ang, 90, 0.35)) {
    const z = vecAdd(o, vecMul(vecAdd(a, b), 13));
    const p1 = vecAdd(o, vecMul(a, 13));
    const p2 = vecAdd(o, vecMul(b, 13));
    svg += `<path d="M${p1[0].toFixed(2)} ${p1[1].toFixed(2)} L${z[0].toFixed(2)} ${z[1].toFixed(2)} L${p2[0].toFixed(2)} ${p2[1].toFixed(2)}" fill="none" stroke="#0f172a" stroke-width="1.7"/>`;
  }
  if (label) {
    svg += txtFn(lblPos[0], lblPos[1] + 4, label, label.length > 7 ? 11.5 : 13, color, 800, "middle");
  }
  return svg;
}

export function compositeGeometrySvg(params, state, locale = "kaa", { interactive = false } = {}) {
  const t = trG[locale] || trG.kaa;
  const presets = Array.isArray(params.presets) && params.presets.length ? params.presets : null;
  const cfg = presets ? presets[Math.min(state.presetIndex || 0, presets.length - 1)] : params;
  const mode = state.mode || cfg.mode || params.mode || "triangle_iso";
  const titleTxt = cfg.title?.[locale] || params.title?.[locale] || t.modes[mode] || mode;

  const rect = (x, y, w, h, fill, rx = 8, stroke = "none") =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
  const ln = (x1, y1, x2, y2, c = "#0f172a", w = 2.4, dash = "") =>
    `<line x1="${Number(x1).toFixed(2)}" y1="${Number(y1).toFixed(2)}" x2="${Number(x2).toFixed(2)}" y2="${Number(y2).toFixed(2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const txt = (x, y, s, size = 14, fill = "#0f172a", weight = 700, anchor = "middle") =>
    `<text x="${Number(x).toFixed(2)}" y="${Number(y).toFixed(2)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
  const dotC = (x, y, r, fill, stroke = "none", sw = 0, extra = "") =>
    `<circle cx="${Number(x).toFixed(2)}" cy="${Number(y).toFixed(2)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;

  let geom;
  let errorCode = null;
  try {
    geom = buildModeGeometry(mode, params, state, locale);
  } catch (err) {
    errorCode = err.code || "errDegenerateTriangle";
  }

  if (errorCode) {
    const msg = t[errorCode] || t.errDegenerateTriangle;
    const al = esc(`${titleTxt} · ${msg}`.slice(0, 220));
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="380" viewBox="0 0 800 380" role="img" aria-label="${al}"><title>${al}</title>` +
      rect(1, 1, 798, 378, "#f8fafc", 14, "#cbd5e1") +
      rect(60, 130, 680, 112, "#fee2e2", 12, "#dc2626") +
      txt(400, 192, msg, 16.5, "#991b1b", 800, "middle") +
      `</svg>`
    );
  }

  const tf = makeTransform(geom.bounds);
  const headStr = geom.headline[locale] || geom.headline.kaa;
  const al = esc(`${titleTxt} — ${headStr}`.slice(0, 220));
  let h = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="380" viewBox="0 0 800 380" role="img" aria-label="${al}"><title>${al}</title>`;
  h += rect(1, 1, 798, 378, "#f8fafc", 14, "#cbd5e1");
  h += rect(18, 14, 464, 32, "#eff6ff", 8, "#bfdbfe");
  h += txt(250, 35, headStr, 14, "#1e3a8a", 800, "middle");

  // Draw polygons
  for (const [pIdx, pObj] of geom.polygons.entries()) {
    const P = pObj.pts.map(tf.toScreen);
    const fill = pObj.tone === "teal" ? "rgba(13, 148, 136, 0.14)" : "rgba(37, 99, 235, 0.12)";
    const stroke = pObj.tone === "teal" ? "#0d9488" : "#2563eb";
    h += `<polygon points="${P.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/>`;

    // Equal side ticks
    if (pObj.equalTicks) {
      pObj.poly.equalGroups
        .filter((g) => g.length > 1)
        .forEach((grp, gi) => {
          for (const ei of grp) {
            const a = P[ei], b = P[(ei + 1) % P.length];
            const u = normalizeVec(vecSub(b, a));
            const prp = vecPerp(u);
            const q = vecMid(a, b);
            for (let k = 0; k <= gi; k++) {
              const c = vecAdd(q, vecMul(u, (k - gi / 2) * 7));
              const m1 = vecAdd(c, vecMul(prp, 6));
              const m2 = vecAdd(c, vecMul(prp, -6));
              h += ln(m1[0], m1[1], m2[0], m2[1], "#0f172a", 2);
            }
          }
        });
    }

    // Parallel chevrons
    if (pObj.parallelMarks) {
      pObj.poly.parallels.forEach((pair, j) => {
        for (const ei of pair) {
          const a = P[ei], b = P[(ei + 1) % P.length];
          const u = normalizeVec(vecSub(b, a));
          const prp = vecPerp(u);
          const q = vecAdd(vecMid(a, b), vecMul(u, 18));
          for (let k = 0; k <= j; k++) {
            const z = vecAdd(q, vecMul(u, k * 7));
            const pA = vecAdd(vecAdd(z, vecMul(u, -5)), vecMul(prp, 4));
            const pB = vecAdd(vecAdd(z, vecMul(u, -5)), vecMul(prp, -4));
            h += `<path d="M${pA[0].toFixed(2)} ${pA[1].toFixed(2)} L${z[0].toFixed(2)} ${z[1].toFixed(2)} L${pB[0].toFixed(2)} ${pB[1].toFixed(2)}" fill="none" stroke="#0d9488" stroke-width="1.9"/>`;
          }
        }
      });
    }

    // Angle arcs
    for (const c of geom.angleCallouts || []) {
      if (c.polyIdx !== pIdx) continue;
      const i = c.vIdx;
      const n = P.length;
      const o = P[i], prev = P[(i + n - 1) % n], next = P[(i + 1) % n];
      const rad = Math.max(14, Math.min(28, dist(o, prev) * 0.24, dist(o, next) * 0.24));
      h += drawArc(o, prev, next, rad, c.color, c.label, txt, pObj.poly.ccwSign);
    }
  }

  // Draw standalone lines + optional chevrons
  for (const lObj of geom.lines || []) {
    const a = tf.toScreen(lObj.a), b = tf.toScreen(lObj.b);
    h += ln(a[0], a[1], b[0], b[1], lObj.color || "#0f172a", lObj.width || 2.4, lObj.dash || "");
    if (lObj.chevron) {
      const u = normalizeVec(vecSub(b, a));
      const prp = vecPerp(u);
      const q = vecAdd(a, vecMul(u, 42));
      const pA = vecAdd(vecAdd(q, vecMul(u, -6)), vecMul(prp, 4.5));
      const pB = vecAdd(vecAdd(q, vecMul(u, -6)), vecMul(prp, -4.5));
      h += `<path d="M${pA[0].toFixed(2)} ${pA[1].toFixed(2)} L${q[0].toFixed(2)} ${q[1].toFixed(2)} L${pB[0].toFixed(2)} ${pB[1].toFixed(2)}" fill="none" stroke="#0d9488" stroke-width="2"/>`;
    }
  }

  // Ray arcs (non-polygon modes)
  for (const ra of geom.rayArcs || []) {
    const o = tf.toScreen(ra.o), u = tf.toScreen(ra.u), v = tf.toScreen(ra.v);
    h += drawArc(o, u, v, ra.r, ra.color, ra.label, txt, 1);
  }

  // Draw polygon vertex points & outward labels (deduplicating shared vertices like E, C in composite figures)
  const placedLabels = new Set();
  for (const pObj of geom.polygons) {
    const P = pObj.pts.map(tf.toScreen);
    const ctr = P.reduce((acc, q) => [acc[0] + q[0] / P.length, acc[1] + q[1] / P.length], [0, 0]);
    for (let i = 0; i < P.length; i++) {
      const lbl = pObj.labels[i];
      if (placedLabels.has(lbl)) continue;
      placedLabels.add(lbl);
      const q = P[i];
      const d = vecSub(q, ctr);
      const out = vecLen(d) > 1 ? normalizeVec(d) : [0, -1];
      const lp = vecAdd(q, vecMul(out, 17));
      h += dotC(q[0], q[1], 4.2, "#0f172a");
      h += txt(lp[0], lp[1] + 5, lbl, 14, "#0f172a", 800, "middle");
    }
  }

  // Draw standalone points
  for (const ptObj of geom.points || []) {
    const q = tf.toScreen(ptObj.pt);
    h += dotC(q[0], q[1], 4.2, "#0f172a");
    h += txt(q[0] + 10, q[1] - 9, ptObj.label, 14, "#0f172a", 800, "start");
  }

  // Interactive draggable vertex handles (rendered ONLY during live DOM interaction, stripped from KAADoska exportSvg)
  if (interactive) {
    for (const dp of geom.draggablePoints || []) {
      const s = tf.toScreen([dp.x, dp.y]);
      h += dotC(s[0], s[1], 11, "rgba(245, 158, 11, 0.25)", "#f59e0b", 2.5, `data-drag-vertex="${esc(dp.id)}" style="cursor:grab"`);
    }
  }

  // Right reasoning panel
  h += rect(494, 14, 290, 352, "#f0f9ff", 12, "#bae6fd");
  h += txt(639, 38, t.step + ` ${(state.step || 0) + 1} / ${geom.steps.length}`, 14, "#0369a1", 800, "middle");

  let py = 62;
  for (const sp of geom.summaryPairs.slice(0, 3)) {
    h += rect(508, py - 14, 262, 34, "#ffffff", 8, "#e2e8f0");
    h += txt(516, py + 7, sp.label, 12, "#475569", 700, "start");
    h += txt(762, py + 7, sp.val, 13, "#0f172a", 800, "end");
    py += 40;
  }

  // Revealed theorem steps
  const visSteps = Math.max(1, Math.min(geom.steps.length, (state.step || 0) + 1));
  let sy = 194;
  for (let i = 0; i < visSteps; i++) {
    const active = i === visSteps - 1;
    const msg = geom.steps[i][locale] || geom.steps[i].kaa;
    h += rect(508, sy - 14, 262, 38, active ? "#dbeafe" : "#ffffff", 8, active ? "#2563eb" : "#e2e8f0");
    // Wrap gracefully if > 36 chars
    if (msg.length > 38) {
      const sp = msg.lastIndexOf(" ", 38);
      const cut = sp > 12 ? sp : 38;
      h += txt(516, sy + 1, `${i + 1}. ${msg.slice(0, cut)}`, 11, "#0f172a", active ? 800 : 600, "start");
      h += txt(526, sy + 16, msg.slice(cut).trim(), 11, "#0f172a", active ? 800 : 600, "start");
    } else {
      h += txt(516, sy + 9, `${i + 1}. ${msg}`, 11.5, "#0f172a", active ? 800 : 600, "start");
    }
    sy += 44;
  }

  h += "</svg>";
  return h;
}

export function createCompositeGeometryModel(root, binding, locale = "kaa", onChange = () => {}) {
  const p = binding.initialParams || {};
  const t = trG[locale] || trG.kaa;
  const presets = Array.isArray(p.presets) && p.presets.length ? p.presets : null;

  const initFrom = (src, presetIdx = 0) => ({
    presetIndex: presetIdx,
    mode: src.mode || p.mode || "triangle_iso",
    alpha: Number(src.alpha ?? p.alpha ?? 70),
    beta: Number(src.beta ?? p.beta ?? 55),
    cx: Number(src.cx ?? p.cx ?? 2.5),
    cy: Number(src.cy ?? p.cy ?? 4.2),
    aux: Boolean(src.aux ?? p.aux ?? true),
    step: Number(src.step ?? p.initialStep ?? 1),
    quad: Array.isArray(src.quad) ? src.quad.map((q) => [...q]) : Array.isArray(p.quad) ? p.quad.map((q) => [...q]) : [[0.8, 0.8], [6.6, 0.9], [5.8, 4.6], [1.4, 4.1]]
  });

  let state = initFrom(presets ? presets[0] : p, 0);
  let dead = false;
  let errorText = "";
  let activeDrag = null;
  let lastTf = null;
  const d = root.ownerDocument;

  const el = (tag, text = "", parent = root, cls = "") => {
    const node = d.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };

  function emit() {
    render();
    onChange({ ...state, quad: state.quad.map((q) => [...q]) });
  }

  function tryUpdate(nextPartial) {
    const candidate = { ...state, ...nextPartial };
    try {
      buildModeGeometry(candidate.mode, p, candidate, locale);
      state = candidate;
      errorText = "";
      emit();
    } catch (err) {
      errorText = t[err.code] || t.errDegenerateTriangle;
      const stEl = root.querySelector(".g6-alg-status");
      if (stEl) {
        stEl.textContent = errorText;
        stEl.className = "g6-alg-status bad";
      }
    }
  }

  const onDragStart = (e) => {
    const target = e.target?.closest?.("[data-drag-vertex]");
    if (!target || dead) return;
    e.preventDefault();
    activeDrag = target.getAttribute("data-drag-vertex");
    try {
      lastTf = makeTransform(buildModeGeometry(state.mode, p, state, locale).bounds);
    } catch {
      lastTf = null;
    }
  };

  const onDragMove = (e) => {
    if (!activeDrag || !lastTf || dead) return;
    const svg = root.querySelector("svg");
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const clientX = e.touches?.[0]?.clientX ?? e.clientX;
    const clientY = e.touches?.[0]?.clientY ?? e.clientY;
    const sx = ((clientX - r.left) / r.width) * 800;
    const sy = ((clientY - r.top) / r.height) * 380;
    const [wxRaw, wyRaw] = lastTf.toWorld(sx, sy);
    const wx = Math.round(Math.max(-1.2, Math.min(8.8, wxRaw)) * 10) / 10;
    const wy = Math.round(Math.max(-0.5, Math.min(6.2, wyRaw)) * 10) / 10;

    if (activeDrag === "C") {
      tryUpdate({ cx: wx, cy: Math.max(0.6, wy) });
    } else if (activeDrag === "alpha") {
      const refX = 4.0;
      const refY = state.mode === "parallel_transversal" ? 1.6 : 3.0;
      const ang = Math.round(Math.max(20, Math.min(160, Math.atan2(Math.max(0.4, wy - refY), wx - refX) * DEG)));
      tryUpdate({ alpha: ang });
    } else if (activeDrag.startsWith("q")) {
      const idx = Number(activeDrag.slice(1));
      if (Number.isInteger(idx) && idx >= 0 && idx < 4) {
        const nextQuad = state.quad.map((q) => [...q]);
        nextQuad[idx] = [wx, wy];
        tryUpdate({ quad: nextQuad });
      }
    }
  };

  const onDragEnd = () => {
    activeDrag = null;
  };

  root.addEventListener("pointerdown", onDragStart);
  d.addEventListener("pointermove", onDragMove);
  d.addEventListener("pointerup", onDragEnd);
  d.addEventListener("pointercancel", onDragEnd);
  root.addEventListener("touchstart", onDragStart, { passive: false });
  d.addEventListener("touchmove", onDragMove, { passive: false });
  d.addEventListener("touchend", onDragEnd);

  function render() {
    if (dead) return;
    root.replaceChildren();
    root.classList.add("model", "ch07-model", "g6-geo-model");

    const visual = el("div", "", root, "ch07-visual");
    visual.innerHTML = compositeGeometrySvg(p, state, locale, { interactive: p.allowCustomInputs !== false });

    el("p", t.dragHint, root, "decimal-hint");

    const controls = el("div", "", root, "decimal-controls ch07-controls g6-alg-controls");
    if (presets && presets.length > 1) {
      const pLab = el("label", `${t.preset}: `, controls);
      const pSel = el("select", "", pLab);
      pSel.setAttribute("aria-label", t.preset);
      for (const [i, pr] of presets.entries()) {
        const op = el("option", pr.label?.[locale] || `${t.preset} ${i + 1}`, pSel);
        op.value = String(i);
      }
      pSel.value = String(state.presetIndex);
      pSel.onchange = () => {
        const idx = Number(pSel.value);
        errorText = "";
        state = initFrom(presets[idx], idx);
        emit();
      };
    }

    if (p.allowModeSwitch !== false) {
      const mLab = el("label", `${t.mode}: `, controls);
      const mSel = el("select", "", mLab);
      mSel.setAttribute("aria-label", t.mode);
      for (const mk of GEO_COMPOSITE_MODES) {
        const op = el("option", t.modes[mk], mSel);
        op.value = mk;
      }
      mSel.value = state.mode;
      mSel.onchange = () => {
        errorText = "";
        state = { ...state, mode: mSel.value, step: 0 };
        emit();
      };
    }

    const stepBtn = el("button", `${t.step} · ${(state.step || 0) + 1}/4`, controls);
    stepBtn.type = "button";
    stepBtn.disabled = (state.step || 0) >= 3;
    stepBtn.onclick = () => {
      state = { ...state, step: Math.min(3, (state.step || 0) + 1) };
      emit();
    };

    const auxBtn = el("button", `${t.aux}: ${state.aux ? "ON" : "OFF"}`, controls);
    auxBtn.type = "button";
    auxBtn.setAttribute("aria-pressed", state.aux ? "true" : "false");
    auxBtn.onclick = () => {
      state = { ...state, aux: !state.aux };
      emit();
    };

    const resetBtn = el("button", t.reset, controls);
    resetBtn.type = "button";
    resetBtn.onclick = () => {
      errorText = "";
      state = initFrom(presets ? presets[0] : p, 0);
      emit();
    };

    if (p.allowCustomInputs !== false) {
      const bar = el("div", "", root, "g6-fracdiv-inputs");
      const grp = el("div", "", bar, "g6-fracdiv-grp");
      const addSlider = (lbl, val, minV, maxV, stepV, onSet) => {
        const lb = el("label", `${lbl}: ${String(val).replace(".", ",")} `, grp);
        const rng = d.createElement("input");
        rng.type = "range";
        rng.min = String(minV);
        rng.max = String(maxV);
        rng.step = String(stepV);
        rng.value = String(val);
        rng.className = "g6-perc-slider";
        rng.setAttribute("aria-label", lbl);
        rng.oninput = () => onSet(Number(rng.value));
        lb.append(rng);
      };

      if (state.mode === "triangle_iso") {
        addSlider(t.cxLbl, state.cx, -1, 8, 0.5, (v) => tryUpdate({ cx: v }));
        addSlider(t.cyLbl, state.cy, 0.5, 6, 0.5, (v) => tryUpdate({ cy: v }));
      } else if (["straight_vertical", "parallel_transversal", "para_rhombus_tri", "trapezium_iso"].includes(state.mode)) {
        const minA = state.mode === "trapezium_iso" ? 40 : state.mode === "para_rhombus_tri" ? 35 : 20;
        const maxA = state.mode === "trapezium_iso" ? 82 : state.mode === "para_rhombus_tri" ? 125 : 160;
        addSlider(t.angleAlpha, state.alpha, minA, maxA, 5, (v) => tryUpdate({ alpha: v }));
      } else if (state.mode === "quad_playground") {
        addSlider("C (x)", state.quad[2][0], 2.5, 8.0, 0.5, (v) => {
          const nextQ = state.quad.map((q) => [...q]);
          nextQ[2] = [v, nextQ[2][1]];
          tryUpdate({ quad: nextQ });
        });
        addSlider("C (y)", state.quad[2][1], 2.0, 5.5, 0.5, (v) => {
          const nextQ = state.quad.map((q) => [...q]);
          nextQ[2] = [nextQ[2][0], v];
          tryUpdate({ quad: nextQ });
        });
      }
    }

    const status = el("div", errorText || t.validConvex, root, errorText ? "g6-alg-status bad" : "g6-alg-status");
    status.setAttribute("role", "status");
  }

  render();

  return {
    getState: () => ({ ...state, quad: state.quad.map((q) => [...q]) }),
    setState(s) {
      if (!s || typeof s !== "object") return false;
      const candidate = {
        presetIndex: Number.isInteger(s.presetIndex) ? Math.max(0, s.presetIndex) : state.presetIndex,
        mode: GEO_COMPOSITE_MODES.includes(s.mode) ? s.mode : state.mode,
        alpha: Number.isFinite(Number(s.alpha)) ? Number(s.alpha) : state.alpha,
        beta: Number.isFinite(Number(s.beta)) ? Number(s.beta) : state.beta,
        cx: Number.isFinite(Number(s.cx)) ? Number(s.cx) : state.cx,
        cy: Number.isFinite(Number(s.cy)) ? Number(s.cy) : state.cy,
        aux: typeof s.aux === "boolean" ? s.aux : state.aux,
        step: Number.isInteger(s.step) ? Math.max(0, Math.min(3, s.step)) : state.step,
        quad: Array.isArray(s.quad) && s.quad.length === 4 ? s.quad.map((q) => [Number(q[0]), Number(q[1])]) : state.quad
      };
      try {
        buildModeGeometry(candidate.mode, p, candidate);
        state = candidate;
        errorText = "";
        render();
        return true;
      } catch {
        return false;
      }
    },
    reset() {
      errorText = "";
      state = initFrom(presets ? presets[0] : p, 0);
      emit();
    },
    exportSvg() {
      return compositeGeometrySvg(p, state, locale, { interactive: false });
    },
    destroy() {
      dead = true;
      root.removeEventListener("pointerdown", onDragStart);
      d.removeEventListener("pointermove", onDragMove);
      d.removeEventListener("pointerup", onDragEnd);
      d.removeEventListener("pointercancel", onDragEnd);
      root.removeEventListener("touchstart", onDragStart);
      d.removeEventListener("touchmove", onDragMove);
      d.removeEventListener("touchend", onDragEnd);
      root.replaceChildren();
      root.classList.remove("model", "ch07-model", "g6-geo-model");
    }
  };
}
