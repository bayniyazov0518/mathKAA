// MathKAA G06-P02 Chapter X (Keńisliktegi deneler hám olardıń jayılmaları / 3D Solids & Nets)
// Implements MOD-SOLID-NETS with BigInt rationals, Euler's J + T − Q = 2 check, and valid/invalid cube nets

export class SolidModelError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export const SOLID_TYPES = ["cube", "cuboid", "tri_prism", "rect_pyramid", "tri_pyramid", "cylinder", "cone"];
export const NET_MODES = ["explorer", "net_fold", "euler_check"];
export const NET_VARIANTS = ["cross", "t_shape", "z_stair", "invalid_overlap"];

export const SOLID_SPECS = {
  cube: { poly: true, faces: 6, vertices: 8, edges: 12, curved: 0 },
  cuboid: { poly: true, faces: 6, vertices: 8, edges: 12, curved: 0 },
  tri_prism: { poly: true, faces: 5, vertices: 6, edges: 9, curved: 0 },
  rect_pyramid: { poly: true, faces: 5, vertices: 5, edges: 8, curved: 0 },
  tri_pyramid: { poly: true, faces: 4, vertices: 4, edges: 6, curved: 0 },
  cylinder: { poly: false, faces: 2, vertices: 0, edges: 2, curved: 1 },
  cone: { poly: false, faces: 1, vertices: 1, edges: 1, curved: 1 }
};

const TR = {
  kaa: {
    aria: "Keńislik deneleri, Eyler formulası hám jayılma modeli",
    title: "3D deneler, jayılmalar hám Eyler: J + T − Q = 2",
    explorer: "3D dene",
    net_fold: "Jayılma (2D ↔ 3D)",
    euler_check: "Eyler: J + T − Q = 2",
    cube: "Kub",
    cuboid: "Kuboid",
    tri_prism: "Úshmúyeshli prizma",
    rect_pyramid: "Tórtmúyeshli piramida",
    tri_pyramid: "Tetraedr (úshm. pir.)",
    cylinder: "Cilindr",
    cone: "Konus",
    cross: "Durıs: Krest (1-4-1)",
    t_shape: "Durıs: T-jayılma",
    z_stair: "Durıs: Z-basqısh",
    invalid_overlap: "Qáte: 2×3 ústine túsedi!",
    facesLbl: "Jaqlar (J)",
    vertsLbl: "Tóbeler (T)",
    edgesLbl: "Qırlar (Q)",
    curvedLbl: "Iymek bet",
    eulerOk: "Eyler formulası: J + T − Q = 2 ✓",
    notPoly: "Iymek betli dene (kópjaqlı emes)",
    areaLbl: "Bet maydanı",
    foldLbl: "Jıynaw (%)",
    dimA: "Uzınlıq / qır (a)",
    dimB: "Eni (b)",
    dimH: "Biyiklik (h)",
    dimR: "Radius (r)",
    invalidNetWarn: "QÁTE JAYÍLMA: Jıynalsa eki jaq ústine túsedi, kub shıqpaydı!",
    validNetOk: "Durıs jayılma: 6 jaq qaplaspay jabıq kub jasaydı!",
    oppFacesNote: "Qarama-qarsı jaqlar bir-birinen 1 kvadrat attap jaylasadı",
    play: "Jıynaw",
    pause: "Toqtatıw",
    reset: "Qayta baslaw",
    preset: "Mısallar",
    errZeroOrNonPos: "Qáte: barlıq ólshemler (a, b, h, r) 0 nen úlken (> 0) bolıwı kerek!",
    errInvalidNumber: "Qáte: nadurıs san kiritildi.",
    errSolid: "Qáte: belgisiz keńislik denesi.",
    errMode: "Qáte: belgisiz model rejimi.",
    errVariant: "Qáte: belgisiz jayılma túri.",
    presets: [
      { id: "cube_net", label: "Kub krest jayılması", params: { mode: "net_fold", solid: "cube", netVariant: "cross", a: 4, fold: 0 } },
      { id: "cube_bad", label: "Qáte 2×3 jayılma", params: { mode: "net_fold", solid: "cube", netVariant: "invalid_overlap", a: 4, fold: 0.4 } },
      { id: "cuboid_3d", label: "Kuboid 40×30×15", params: { mode: "net_fold", solid: "cuboid", a: 40, b: 30, h: 15, fold: 0.25 } },
      { id: "euler_pyr", label: "Piramida Eyler (5+5−8=2)", params: { mode: "euler_check", solid: "rect_pyramid", a: 6, h: 8, fold: 1 } },
      { id: "cyl_net", label: "Cilindr jayılması (2πr)", params: { mode: "net_fold", solid: "cylinder", r: 3.5, h: 10, fold: 0 } }
    ]
  },
  uz: {
    aria: "Fazoviy jismlar, Eyler formulasi va yoyilma modeli",
    title: "3D jismlar, yoyilmalar va Eyler: J + T − Q = 2",
    explorer: "3D jism",
    net_fold: "Yoyilma (2D ↔ 3D)",
    euler_check: "Eyler: J + T − Q = 2",
    cube: "Kub",
    cuboid: "Kuboid",
    tri_prism: "Uchburchakli prizma",
    rect_pyramid: "To‘rtburchakli piramida",
    tri_pyramid: "Tetraedr (uchb. pir.)",
    cylinder: "Silindr",
    cone: "Konus",
    cross: "To‘g‘ri: Krest (1-4-1)",
    t_shape: "To‘g‘ri: T-yoyilma",
    z_stair: "To‘g‘ri: Z-pog‘ona",
    invalid_overlap: "Xato: 2×3 ustma-ust tushadi!",
    facesLbl: "Yoqlar (J)",
    vertsLbl: "Uchlar (T)",
    edgesLbl: "Qirralar (Q)",
    curvedLbl: "Egri sirt",
    eulerOk: "Eyler formulasi: J + T − Q = 2 ✓",
    notPoly: "Egri sirtli jism (ko‘pyoq emas)",
    areaLbl: "Sirt yuzi",
    foldLbl: "Yig‘ish (%)",
    dimA: "Uzunlik / qirra (a)",
    dimB: "Eni (b)",
    dimH: "Balandlik (h)",
    dimR: "Radius (r)",
    invalidNetWarn: "XATO YOYILMA: Yoqlar ustma-ust tushadi, kub chiqmaydi!",
    validNetOk: "To‘g‘ri yoyilma: 6 yoq yopiq kub hosil qiladi!",
    oppFacesNote: "Qarama-qarshi yoqlar bitta katak tashlab joylashadi",
    play: "Yig‘ish",
    pause: "To‘xtatish",
    reset: "Qayta boshlash",
    preset: "Misollar",
    errZeroOrNonPos: "Xato: barcha o‘lchamlar (a, b, h, r) 0 dan katta (> 0) bo‘lishi kerak!",
    errInvalidNumber: "Xato: noto‘g‘ri son kiritildi.",
    errSolid: "Xato: noma’lum fazoviy jism.",
    errMode: "Xato: noma’lum model rejimi.",
    errVariant: "Xato: noma’lum yoyilma turi.",
    presets: [
      { id: "cube_net", label: "Kub krest yoyilmasi", params: { mode: "net_fold", solid: "cube", netVariant: "cross", a: 4, fold: 0 } },
      { id: "cube_bad", label: "Xato 2×3 yoyilma", params: { mode: "net_fold", solid: "cube", netVariant: "invalid_overlap", a: 4, fold: 0.4 } },
      { id: "cuboid_3d", label: "Kuboid 40×30×15", params: { mode: "net_fold", solid: "cuboid", a: 40, b: 30, h: 15, fold: 0.25 } },
      { id: "euler_pyr", label: "Piramida Eyler (5+5−8=2)", params: { mode: "euler_check", solid: "rect_pyramid", a: 6, h: 8, fold: 1 } },
      { id: "cyl_net", label: "Silindr yoyilmasi (2πr)", params: { mode: "net_fold", solid: "cylinder", r: 3.5, h: 10, fold: 0 } }
    ]
  },
  ru: {
    aria: "Интерактивная модель пространственных тел, развёрток и формулы Эйлера",
    title: "3D-фигуры, развёртки и формула Эйлера: Г + В − Р = 2",
    explorer: "3D-фигура",
    net_fold: "Развёртка (2D ↔ 3D)",
    euler_check: "Эйлер: Г + В − Р = 2",
    cube: "Куб",
    cuboid: "Кубоид",
    tri_prism: "Треуг. призма",
    rect_pyramid: "Четырёхуг. пирамида",
    tri_pyramid: "Тетраэдр",
    cylinder: "Цилиндр",
    cone: "Конус",
    cross: "Верно: Крест (1-4-1)",
    t_shape: "Верно: Т-развёртка",
    z_stair: "Верно: Лесенка (Z)",
    invalid_overlap: "Ошибка: 2×3 не складывается!",
    facesLbl: "Грани (Г/J)",
    vertsLbl: "Вершины (В/T)",
    edgesLbl: "Рёбра (Р/Q)",
    curvedLbl: "Кривая поверхн.",
    eulerOk: "Формула Эйлера: Г + В − Р = 2 ✓",
    notPoly: "Тело вращения (не многогранник)",
    areaLbl: "Площадь поверхн.",
    foldLbl: "Сборка (%)",
    dimA: "Длина / ребро (a)",
    dimB: "Ширина (b)",
    dimH: "Высота (h)",
    dimR: "Радиус (r)",
    invalidNetWarn: "НЕВЕРНАЯ РАЗВЁРТКА: грани наложатся, куб не сложится!",
    validNetOk: "Верная развёртка: 6 граней образуют замкнутый куб!",
    oppFacesNote: "Противоположные грани стоят через одну клетку",
    play: "Собрать",
    pause: "Пауза",
    reset: "Сбросить",
    preset: "Примеры",
    errZeroOrNonPos: "Ошибка: все размеры (a, b, h, r) должны быть строго больше 0 (> 0)!",
    errInvalidNumber: "Ошибка: введено некорректное число.",
    errSolid: "Ошибка: неизвестная фигура.",
    errMode: "Ошибка: неизвестный режим модели.",
    errVariant: "Ошибка: неизвестный тип развёртки.",
    presets: [
      { id: "cube_net", label: "Крест куба (1-4-1)", params: { mode: "net_fold", solid: "cube", netVariant: "cross", a: 4, fold: 0 } },
      { id: "cube_bad", label: "Ошибка: сетка 2×3", params: { mode: "net_fold", solid: "cube", netVariant: "invalid_overlap", a: 4, fold: 0.4 } },
      { id: "cuboid_3d", label: "Кубоид 40×30×15", params: { mode: "net_fold", solid: "cuboid", a: 40, b: 30, h: 15, fold: 0.25 } },
      { id: "euler_pyr", label: "Пирамида (5+5−8=2)", params: { mode: "euler_check", solid: "rect_pyramid", a: 6, h: 8, fold: 1 } },
      { id: "cyl_net", label: "Развёртка цилиндра", params: { mode: "net_fold", solid: "cylinder", r: 3.5, h: 10, fold: 0 } }
    ]
  }
};

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function absB(n) { return n < 0n ? -n : n; }
function gcdB(a, b) {
  let x = absB(a), y = absB(b);
  while (y !== 0n) { const t = x % y; x = y; y = t; }
  return x || 1n;
}

function parseToRational(val) {
  if (typeof val === "number") {
    if (!Number.isFinite(val)) throw new SolidModelError("errInvalidNumber", "non-finite");
    return parseDecimalStr(val.toFixed(6).replace(/\.?0+$/, ""));
  }
  return parseDecimalStr(String(val));
}

function parseDecimalStr(s) {
  const clean = s.trim().replace(",", ".");
  if (!/^-?\d+(?:\.\d+)?$/.test(clean)) throw new SolidModelError("errInvalidNumber", `bad number ${s}`);
  const neg = clean.startsWith("-");
  const body = neg ? clean.slice(1) : clean;
  const parts = body.split(".");
  const den = 10n ** BigInt((parts[1] || "").length);
  const num = BigInt(parts[0] + (parts[1] || "")) * (neg ? -1n : 1n);
  const g = gcdB(num, den);
  return { num: num / g, den: den / g };
}

function addRat(x, y) {
  const num = x.num * y.den + y.num * x.den;
  const den = x.den * y.den;
  const g = gcdB(num, den);
  return { num: num / g, den: den / g };
}
function mulRat(x, y) {
  const num = x.num * y.num;
  const den = x.den * y.den;
  const g = gcdB(num, den);
  return { num: num / g, den: den / g };
}
function isTerminatingDen(den) {
  let d = absB(den);
  while (d % 2n === 0n) d /= 2n;
  while (d % 5n === 0n) d /= 5n;
  return d === 1n;
}

export function formatDecimalComma(num, decimals = 2) {
  if (!Number.isFinite(num)) throw new SolidModelError("errInvalidNumber", "non-finite");
  const rounded = Math.round((num + Number.EPSILON) * 10 ** decimals) / 10 ** decimals;
  return String(Object.is(rounded, -0) ? 0 : rounded).replace(".", ",");
}

export function formatRationalResult(r) {
  const isApprox = !isTerminatingDen(r.den);
  const op = isApprox ? "≈" : "=";
  const numeric = Number(r.num) / Number(r.den);
  const text = isApprox ? formatDecimalComma(numeric, 2) : formatDecimalComma(numeric, 6);
  return { isApprox, op, numeric, text };
}

export function normalizeSolidParams(raw = {}) {
  const solid = raw.solid || "cube";
  if (!SOLID_TYPES.includes(solid)) throw new SolidModelError("errSolid", `Unknown solid ${solid}`);
  const mode = raw.mode || "net_fold";
  if (!NET_MODES.includes(mode)) throw new SolidModelError("errMode", `Unknown mode ${mode}`);
  const netVariant = raw.netVariant || "cross";
  if (!NET_VARIANTS.includes(netVariant)) throw new SolidModelError("errVariant", `Unknown variant ${netVariant}`);

  const a = raw.a === undefined ? 4 : Number(raw.a);
  const b = raw.b === undefined ? 3 : Number(raw.b);
  const h = raw.h === undefined ? 6 : Number(raw.h);
  const r = raw.r === undefined ? 3.5 : Number(raw.r);
  const fold = raw.fold === undefined ? 0 : Number(raw.fold);

  for (const val of [a, b, h, r]) {
    if (!Number.isFinite(val)) throw new SolidModelError("errInvalidNumber", "non-finite solid dim");
    if (val <= 0) throw new SolidModelError("errZeroOrNonPos", "solid dimension must be > 0");
  }
  if (!Number.isFinite(fold)) throw new SolidModelError("errInvalidNumber", "non-finite fold");

  return {
    solid,
    mode,
    netVariant,
    a,
    b,
    h,
    r,
    fold: Math.max(0, Math.min(1, fold)),
    allowModeSwitch: raw.allowModeSwitch !== false,
    allowSolidSwitch: raw.allowSolidSwitch !== false,
    allowPresets: raw.allowPresets !== false
  };
}

export function computeSolidFacts(raw = {}) {
  const p = normalizeSolidParams(raw);
  const spec = SOLID_SPECS[p.solid];
  const eulerVal = spec.poly ? spec.faces + spec.vertices - spec.edges : null;
  const isValidNet = !(p.solid === "cube" && p.netVariant === "invalid_overlap");

  const ra = parseToRational(p.a);
  const rb = parseToRational(p.b);
  const rh = parseToRational(p.h);
  const rr = parseToRational(p.r);
  const rPi = { num: 314n, den: 100n };

  let areaFmt;
  let extraMetric = null;

  if (p.solid === "cube") {
    const areaRat = mulRat({ num: 6n, den: 1n }, mulRat(ra, ra));
    areaFmt = formatRationalResult(areaRat);
    extraMetric = { label: "V", fmt: formatRationalResult(mulRat(mulRat(ra, ra), ra)), unit: "cm³" };
  } else if (p.solid === "cuboid") {
    const ab = mulRat(ra, rb);
    const ah = mulRat(ra, rh);
    const bh = mulRat(rb, rh);
    const areaRat = mulRat({ num: 2n, den: 1n }, addRat(addRat(ab, ah), bh));
    areaFmt = formatRationalResult(areaRat);
    extraMetric = { label: "V", fmt: formatRationalResult(mulRat(ab, rh)), unit: "cm³" };
  } else if (p.solid === "cylinder") {
    // 2 * pi * r * (r + h) with pi = 3.14 (mark approx)
    const circRat = mulRat(mulRat({ num: 2n, den: 1n }, rPi), rr);
    const latArea = mulRat(circRat, rh);
    const twoBases = mulRat(mulRat({ num: 2n, den: 1n }, rPi), mulRat(rr, rr));
    const totFmt = formatRationalResult(addRat(latArea, twoBases));
    areaFmt = { ...totFmt, isApprox: true, op: "≈", text: formatDecimalComma(totFmt.numeric, 2) };
    const circFmt = formatRationalResult(circRat);
    extraMetric = { label: "C = 2πr", fmt: { ...circFmt, isApprox: true, op: "≈", text: formatDecimalComma(circFmt.numeric, 2) }, unit: "cm" };
  } else if (p.solid === "cone") {
    const baseA = formatRationalResult(mulRat(rPi, mulRat(rr, rr)));
    areaFmt = { ...baseA, isApprox: true, op: "≈", text: formatDecimalComma(baseA.numeric, 2) };
    const circFmt = formatRationalResult(mulRat(mulRat({ num: 2n, den: 1n }, rPi), rr));
    extraMetric = { label: "C_ultan", fmt: { ...circFmt, isApprox: true, op: "≈", text: formatDecimalComma(circFmt.numeric, 2) }, unit: "cm" };
  } else if (p.solid === "tri_prism") {
    const lat = mulRat({ num: 3n, den: 1n }, mulRat(ra, rh));
    areaFmt = formatRationalResult(lat);
    extraMetric = { label: "3 × (a×h)", fmt: areaFmt, unit: "cm²" };
  } else {
    // rect_pyramid or tri_pyramid
    const count = p.solid === "rect_pyramid" ? 4n : 3n;
    const tri = mulRat({ num: count, den: 2n }, mulRat(ra, rh));
    const base = p.solid === "rect_pyramid" ? mulRat(ra, ra) : { num: 0n, den: 1n };
    areaFmt = formatRationalResult(addRat(tri, base));
  }

  return {
    params: p,
    spec,
    eulerVal,
    isValidNet,
    areaFmt,
    extraMetric
  };
}

const CUBE_NET_CELLS = {
  cross: [[1, 0, "top"], [0, 1, "left"], [1, 1, "front"], [2, 1, "right"], [3, 1, "back"], [1, 2, "bottom"]],
  t_shape: [[0, 0, "left"], [1, 0, "top"], [2, 0, "right"], [1, 1, "front"], [1, 2, "bottom"], [1, 3, "back"]],
  z_stair: [[0, 0, "top"], [0, 1, "front"], [1, 1, "right"], [1, 2, "bottom"], [2, 2, "back"], [2, 3, "left"]],
  invalid_overlap: [[0, 0, "A"], [1, 0, "B"], [2, 0, "C"], [0, 1, "D"], [1, 1, "E"], [2, 1, "F"]]
};

function drawCubeNetSvg(variant, fold, aTxt) {
  const cells = CUBE_NET_CELLS[variant] || CUBE_NET_CELLS.cross;
  const maxX = Math.max(...cells.map((c) => c[0])) + 1;
  const maxY = Math.max(...cells.map((c) => c[1])) + 1;
  const sz = Math.min(48, Math.floor(210 / Math.max(maxX, maxY)));
  const scaleX = Math.max(0.45, 1 - fold * 0.45);
  const ox = 235 - ((maxX * sz * scaleX) / 2);
  const oy = 172 - ((maxY * sz) / 2);
  const bad = variant === "invalid_overlap";
  const fills = bad
    ? ["#ef4444", "#f87171", "#fca5a5", "#dc2626", "#f87171", "#b91c1c"]
    : ["#F59E0B", "#0D9488", "#2563EB", "#0D9488", "#F59E0B", "#2563EB"];

  return cells.map(([gx, gy, tag], i) => {
    const x = Math.round((ox + gx * sz * scaleX) * 10) / 10;
    const y = Math.round((oy + gy * sz) * 10) / 10;
    const w = Math.round(sz * scaleX * 10) / 10;
    const stroke = bad ? "#991b1b" : "#0F172A";
    return `<rect x="${x}" y="${y}" width="${w}" height="${sz}" rx="4" fill="${fills[i % fills.length]}" fill-opacity="0.86" stroke="${stroke}" stroke-width="1.8"/>
      <text x="${Math.round((x + w / 2) * 10) / 10}" y="${Math.round(y + sz / 2 + 4)}" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">${esc(i === 2 ? `${aTxt}×${aTxt}` : tag)}</text>`;
  }).join("");
}

function drawSolid3dSvg(solid, dims) {
  const { a, b, h, fold } = dims;
  if (solid === "cube" || solid === "cuboid") {
    const norm = solid === "cube" ? [76, 76, 76] : [
      Math.max(46, Math.min(110, 90)),
      Math.max(36, Math.min(72, 90 * (b / a))),
      Math.max(42, Math.min(96, 90 * (h / a)))
    ];
    const [dx, dy, dz] = norm;
    const cx = 235, cy = 175;
    const p = (x, y, z) => [
      Math.round((cx - dx * 0.65 + x * dx + y * dy * 0.55) * 10) / 10,
      Math.round((cy + dz * 0.45 - z * dz - y * dy * 0.42) * 10) / 10
    ];
    const p000 = p(0,0,0), p100 = p(1,0,0), p110 = p(1,1,0), p010 = p(0,1,0);
    const p001 = p(0,0,1), p101 = p(1,0,1), p111 = p(1,1,1), p011 = p(0,1,1);
    const wingSpread = (1 - fold) * 44;
    const poly = (pts, fl) => `<polygon points="${pts.map(q=>q.join(",")).join(" ")}" fill="${fl}" fill-opacity="0.88" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/>`;
    return [
      poly([p000, p100, p101, p001], "#2563EB"),
      poly([p100, [p110[0] + wingSpread * 0.35, p110[1]], [p111[0] + wingSpread * 0.35, p111[1]], p101], "#0D9488"),
      poly([p001, p101, [p111[0], p111[1] - wingSpread * 0.4], [p011[0], p011[1] - wingSpread * 0.4]], "#F59E0B"),
      `<line x1="${p000[0]}" y1="${p000[1]}" x2="${p010[0]}" y2="${p010[1]}" stroke="#475569" stroke-width="1.3" stroke-dasharray="4 3"/>`,
      `<line x1="${p010[0]}" y1="${p010[1]}" x2="${p110[0]}" y2="${p110[1]}" stroke="#475569" stroke-width="1.3" stroke-dasharray="4 3"/>`,
      `<line x1="${p010[0]}" y1="${p010[1]}" x2="${p011[0]}" y2="${p011[1]}" stroke="#475569" stroke-width="1.3" stroke-dasharray="4 3"/>`
    ].join("");
  }

  if (solid === "tri_prism") {
    const spread = (1 - fold) * 32;
    return `
      <polygon points="150,210 230,210 190,145" fill="#F59E0B" fill-opacity="0.86" stroke="#0F172A" stroke-width="1.8"/>
      <polygon points="230,210 315,180 ${315 + spread * 0.3},118 275,115 190,145" fill="#2563EB" fill-opacity="0.82" stroke="#0F172A" stroke-width="1.8"/>
      <polygon points="235,115 315,180 275,115" fill="#0D9488" fill-opacity="0.84" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="150" y1="210" x2="235" y2="115" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  }

  if (solid === "rect_pyramid") {
    const open = (1 - fold) * 48;
    const apex = [235, 92];
    const base = [[165, 212], [250, 224], [308, 188], [223, 176]];
    return `
      <polygon points="${base.map(q=>q.join(",")).join(" ")}" fill="#0D9488" fill-opacity="0.45" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3"/>
      <polygon points="${base[0][0]},${base[0][1]} ${base[1][0]},${base[1][1]} ${apex[0] - open * 0.25},${apex[1] + open * 0.3}" fill="#2563EB" fill-opacity="0.86" stroke="#0F172A" stroke-width="1.8"/>
      <polygon points="${base[1][0]},${base[1][1]} ${base[2][0]},${base[2][1]} ${apex[0] + open * 0.45},${apex[1] + open * 0.2}" fill="#F59E0B" fill-opacity="0.88" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="${base[3][0]}" y1="${base[3][1]}" x2="${apex[0]}" y2="${apex[1]}" stroke="#475569" stroke-width="1.4" stroke-dasharray="4 3"/>`;
  }

  if (solid === "tri_pyramid") {
    return `
      <polygon points="165,215 245,222 232,96" fill="#2563EB" fill-opacity="0.86" stroke="#0F172A" stroke-width="1.8"/>
      <polygon points="245,222 308,184 232,96" fill="#F59E0B" fill-opacity="0.88" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="165" y1="215" x2="308" y2="184" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  }

  if (solid === "cylinder") {
    if (fold < 0.35) {
      return `
        <rect x="130" y="138" width="210" height="72" rx="4" fill="#2563EB" fill-opacity="0.85" stroke="#0F172A" stroke-width="1.8"/>
        <circle cx="235" cy="108" r="24" fill="#F59E0B" fill-opacity="0.9" stroke="#0F172A" stroke-width="1.8"/>
        <circle cx="235" cy="240" r="24" fill="#0D9488" fill-opacity="0.9" stroke="#0F172A" stroke-width="1.8"/>
        <text x="235" y="178" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">C = 2πr × h</text>`;
    }
    return `
      <rect x="175" y="114" width="120" height="106" fill="#2563EB" fill-opacity="0.82" stroke="#0F172A" stroke-width="1.8"/>
      <ellipse cx="235" cy="114" rx="60" ry="18" fill="#F59E0B" fill-opacity="0.9" stroke="#0F172A" stroke-width="1.8"/>
      <ellipse cx="235" cy="220" rx="60" ry="18" fill="#0D9488" fill-opacity="0.88" stroke="#0F172A" stroke-width="1.8"/>`;
  }

  // cone
  if (fold < 0.35) {
    return `
      <path d="M 235 96 L 145 190 A 120 120 0 0 0 325 190 Z" fill="#2563EB" fill-opacity="0.85" stroke="#0F172A" stroke-width="1.8"/>
      <circle cx="235" cy="246" r="26" fill="#F59E0B" fill-opacity="0.9" stroke="#0F172A" stroke-width="1.8"/>`;
  }
  return `
    <polygon points="175,216 295,216 235,96" fill="#2563EB" fill-opacity="0.85" stroke="#0F172A" stroke-width="1.8"/>
    <ellipse cx="235" cy="216" rx="60" ry="18" fill="#F59E0B" fill-opacity="0.9" stroke="#0F172A" stroke-width="1.8"/>`;
}

export function solidNetsSvg(raw = {}, locale = "kaa") {
  const tx = TR[locale] || TR.kaa;
  const facts = computeSolidFacts(raw);
  const { solid, mode, netVariant, a, fold } = facts.params;
  const { spec } = facts;

  const isCubeNetView = solid === "cube" && mode === "net_fold" && fold < 0.65;
  const bodySvg = isCubeNetView
    ? drawCubeNetSvg(netVariant, fold, formatDecimalComma(a))
    : drawSolid3dSvg(solid, facts.params);

  const footBanner = !facts.isValidNet
    ? tx.invalidNetWarn
    : mode === "net_fold" && solid === "cube"
      ? tx.validNetOk
      : spec.poly
        ? `${tx.facesLbl.split(" ")[0]}: ${spec.faces} · ${tx.vertsLbl.split(" ")[0]}: ${spec.vertices} · ${tx.edgesLbl.split(" ")[0]}: ${spec.edges}`
        : tx.notPoly;

  const eulerFormulaText = spec.poly
    ? `${spec.faces} + ${spec.vertices} − ${spec.edges} = ${facts.eulerVal}`
    : `${spec.faces} + ${spec.curved}`;

  const label = esc(`${tx.aria}: ${tx[solid]} ${facts.areaFmt.op} ${facts.areaFmt.text}`.slice(0, 220));
  return `<svg viewBox="0 0 800 340" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <title>${esc(tx.title)}</title>
  <rect x="6" y="6" width="788" height="328" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
  <rect x="20" y="20" width="446" height="300" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2"/>
  <text x="36" y="46" font-size="15.5" font-weight="800" fill="#0F172A">${esc(tx[solid])} · ${esc(tx[mode])}</text>
  <text x="36" y="68" font-size="12.5" font-weight="700" fill="#2563EB">${esc(facts.isValidNet ? tx.oppFacesNote : tx.invalid_overlap)}</text>
  ${bodySvg}
  <rect x="34" y="274" width="418" height="34" rx="8" fill="${facts.isValidNet ? "#ffffff" : "#fef2f2"}" stroke="${facts.isValidNet ? "#cbd5e1" : "#ef4444"}"/>
  <text x="46" y="295" font-size="11" font-weight="800" fill="${facts.isValidNet ? "#0D9488" : "#dc2626"}">${esc(footBanner)}</text>

  <rect x="480" y="20" width="300" height="300" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
  <rect x="496" y="34" width="268" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="510" y="61" font-size="14" font-weight="800" fill="#2563EB">${esc(tx.facesLbl)}:</text>
  <text x="748" y="61" text-anchor="end" font-size="17" font-weight="900" fill="#0F172A">${spec.faces}</text>

  <rect x="496" y="86" width="268" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="510" y="113" font-size="14" font-weight="800" fill="#0D9488">${spec.poly ? esc(tx.vertsLbl) : esc(tx.curvedLbl)}:</text>
  <text x="748" y="113" text-anchor="end" font-size="17" font-weight="900" fill="#0F172A">${spec.poly ? spec.vertices : spec.curved}</text>

  <rect x="496" y="138" width="268" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="510" y="165" font-size="14" font-weight="800" fill="#F59E0B">${esc(tx.edgesLbl)}:</text>
  <text x="748" y="165" text-anchor="end" font-size="17" font-weight="900" fill="#0F172A">${spec.edges}</text>

  <rect x="496" y="196" width="268" height="54" rx="10" fill="${spec.poly ? "#ecfdf5" : "#fffbeb"}" stroke="${spec.poly ? "#0D9488" : "#F59E0B"}"/>
  <text x="630" y="217" text-anchor="middle" font-size="12" font-weight="800" fill="#0F172A">${esc(spec.poly ? tx.eulerOk : tx.notPoly)}</text>
  <text x="630" y="239" text-anchor="middle" font-size="17" font-weight="900" fill="${spec.poly ? "#0D9488" : "#B45309"}">${esc(eulerFormulaText)}</text>

  <rect x="496" y="258" width="268" height="48" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="510" y="287" font-size="13" font-weight="800" fill="#475569">${esc(tx.areaLbl)}:</text>
  <text x="748" y="287" text-anchor="end" font-size="15" font-weight="900" fill="#2563EB">${facts.areaFmt.op} ${esc(facts.areaFmt.text)} cm²</text>
</svg>`;
}

export function createSolidNetsModel(root, binding, locale = "kaa", onChange = () => {}) {
  const defaultState = normalizeSolidParams(binding?.initialParams || {});
  let state = { ...defaultState };
  let curLocale = TR[locale] ? locale : "kaa";
  let errorCode = null;
  let timer = null;
  const d = root.ownerDocument;

  function stopAnim() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function makeEl(tag, text = "", cls = "", parent = null) {
    const e = d.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    if (parent) parent.append(e);
    return e;
  }

  function applySafe(partial, notify = true) {
    const merged = { ...state, ...partial };
    try {
      const next = normalizeSolidParams(merged);
      computeSolidFacts(next);
      state = next;
      errorCode = null;
      render();
      if (notify) onChange({ ...state });
      return true;
    } catch (err) {
      errorCode = err instanceof SolidModelError ? err.code : "errInvalidNumber";
      render();
      return false;
    }
  }

  function render() {
    const tx = TR[curLocale] || TR.kaa;
    root.replaceChildren();
    const wrap = makeEl("div", "", "g6-speed-model g6-solid-model", root);

    if (errorCode) {
      const errBox = makeEl("div", tx[errorCode] || tx.errInvalidNumber, "g6-geo-err", wrap);
      errBox.setAttribute("role", "alert");
    }

    // SVG stage FIRST above controls
    const stage = makeEl("div", "", "g6-speed-svg", wrap);
    try {
      stage.innerHTML = solidNetsSvg(state, curLocale);
    } catch {
      stage.innerHTML = solidNetsSvg(defaultState, curLocale);
    }

    if (state.allowModeSwitch) {
      const modeBar = makeEl("div", "", "g6-speed-modes", wrap);
      for (const m of NET_MODES) {
        const b = makeEl("button", tx[m], "", modeBar);
        b.type = "button";
        b.dataset.mode = m;
        b.setAttribute("aria-pressed", String(state.mode === m));
        b.onclick = () => { stopAnim(); applySafe({ mode: m }); };
      }
    }

    if (state.allowSolidSwitch) {
      const sBar = makeEl("div", "", "g6-speed-ctrls", wrap);
      for (const sType of SOLID_TYPES) {
        const b = makeEl("button", tx[sType], "", sBar);
        b.type = "button";
        b.dataset.solid = sType;
        b.setAttribute("aria-pressed", String(state.solid === sType));
        b.onclick = () => { stopAnim(); applySafe({ solid: sType }); };
      }
    }

    if (state.solid === "cube" && state.mode === "net_fold") {
      const nBar = makeEl("div", "", "g6-speed-ctrls", wrap);
      for (const v of NET_VARIANTS) {
        const b = makeEl("button", tx[v], "", nBar);
        b.type = "button";
        b.dataset.netVariant = v;
        b.setAttribute("aria-pressed", String(state.netVariant === v));
        b.onclick = () => { stopAnim(); applySafe({ netVariant: v }); };
      }
    }

    const sliders = makeEl("div", "", "g6-speed-sliders", wrap);
    const makeControl = (field, labelTxt, val, minV, maxVal, stepVal) => {
      const box = makeEl("div", "", "g6-speed-grp", sliders);
      const lbl = makeEl("label", `${labelTxt}: `, "", box);
      const numIn = makeEl("input", "", "", lbl);
      numIn.type = "number";
      numIn.min = "0";
      numIn.max = String(maxVal * 4);
      numIn.step = String(stepVal);
      numIn.value = String(val);
      numIn.dataset.solidField = field;
      numIn.onchange = () => { stopAnim(); applySafe({ [field]: Number(numIn.value) }); };

      const rng = makeEl("input", "", "g6-perc-slider", box);
      rng.type = "range";
      rng.min = String(minV);
      rng.max = String(maxVal);
      rng.step = String(stepVal);
      rng.value = String(Math.max(minV, Math.min(maxVal, val)));
      rng.setAttribute("aria-label", labelTxt);
      rng.oninput = () => { stopAnim(); applySafe({ [field]: Number(rng.value) }); };
    };

    if (state.solid === "cylinder" || state.solid === "cone") {
      makeControl("r", tx.dimR, state.r, 0.5, 25, 0.5);
      makeControl("h", tx.dimH, state.h, 1, 40, 1);
    } else if (state.solid === "cuboid") {
      makeControl("a", tx.dimA, state.a, 1, 60, 1);
      makeControl("b", tx.dimB, state.b, 1, 50, 1);
      makeControl("h", tx.dimH, state.h, 1, 50, 1);
    } else {
      makeControl("a", tx.dimA, state.a, 1, 40, 1);
      if (state.solid !== "cube" && state.solid !== "tri_pyramid") {
        makeControl("h", tx.dimH, state.h, 1, 40, 1);
      }
    }
    makeControl("fold", tx.foldLbl, Math.round(state.fold * 100) / 100, 0, 1, 0.05);

    const animBar = makeEl("div", "", "g6-speed-ctrls", wrap);
    const playBtn = makeEl("button", timer ? tx.pause : tx.play, "", animBar);
    playBtn.type = "button";
    playBtn.onclick = () => {
      if (timer) { stopAnim(); render(); return; }
      const reduced = Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
      if (reduced) { applySafe({ fold: state.fold >= 1 ? 0 : 1 }); return; }
      let f = state.fold >= 1 ? 0 : state.fold;
      timer = setInterval(() => {
        f = Math.min(1, f + 0.1);
        applySafe({ fold: f });
        if (f >= 1) stopAnim();
      }, 120);
      render();
    };
    const resetBtn = makeEl("button", tx.reset, "", animBar);
    resetBtn.type = "button";
    resetBtn.onclick = () => reset();

    if (state.allowPresets) {
      const pWrap = makeEl("div", "", "g6-speed-grp", animBar);
      makeEl("span", `${tx.preset}:`, "", pWrap);
      for (const pr of tx.presets) {
        const pb = makeEl("button", pr.label, "", pWrap);
        pb.type = "button";
        pb.onclick = () => { stopAnim(); applySafe(pr.params); };
      }
    }
  }

  function reset() {
    stopAnim();
    errorCode = null;
    state = { ...defaultState };
    render();
    onChange({ ...state });
  }

  render();

  return {
    getState: () => ({ ...state }),
    setState: (partial) => applySafe(partial || {}, false),
    setLocale: (next) => {
      curLocale = TR[next] ? next : "kaa";
      render();
    },
    reset,
    exportSvg: () => solidNetsSvg(state, curLocale),
    destroy: () => {
      stopAnim();
      root.replaceChildren();
    }
  };
}
