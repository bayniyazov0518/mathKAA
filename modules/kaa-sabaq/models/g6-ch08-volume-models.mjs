// MathKAA G06-P02 Chapter VIII (Kólem / Hajm / Объём) Reverse & Word Volume Models
// Original MathKAA simulation engine: MOD-VOL-REVERSE

export class VolModelError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export const VOL_REVERSE_MODES = [
  "find_edge_dims",
  "find_face_area",
  "cube_from_vol",
  "cube_from_face",
  "liquid_depth"
];

export const VOL_UNITS = {
  cm: { len: "cm", area: "cm²", vol: "cm³", capFactor: 1 / 1000, maxDim: 100, maxVol: 50000, maxArea: 2500 },
  dm: { len: "dm", area: "dm²", vol: "dm³", capFactor: 1, maxDim: 50, maxVol: 10000, maxArea: 625 },
  m: { len: "m", area: "m²", vol: "m³", capFactor: 1000, maxDim: 30, maxVol: 10000, maxArea: 400 }
};

const TR = {
  kaa: {
    aria: "Kólem hám keri ólshem tabıw interaktiv modeli",
    title: "Kólem hám belgisiz qır / maydan",
    find_edge_dims: "Qır: V ÷ (a×b)",
    find_face_area: "Jaq maydanı: V ÷ h",
    cube_from_vol: "Kub qırı: ∛V",
    cube_from_face: "Kub: √S → V",
    liquid_depth: "Suw biyikligi: V ÷ (a×b)",
    lengthLbl: "Uzınlıq (a)",
    widthLbl: "Eni (b)",
    heightLbl: "Biyiklik (h)",
    volLbl: "Kólem (V)",
    faceAreaLbl: "Jaq maydanı (S)",
    tankHLbl: "Ídıs biyikligi (H)",
    waterHLbl: "Suw deńgeyi",
    capLbl: "Sıyımlılıq",
    freeLbl: "Bos bólek",
    resultEdge: "Belgisiz qır",
    resultFace: "Jaqtıń maydanı",
    resultCubeEdge: "Kubtıń bir qırı",
    resultCubeVol: "Kubtıń kólemi",
    resultWaterH: "Suw betiniń biyikligi",
    exactLbl: "Anıq mánis (=)",
    approxLbl: "Juwaqlanǵan mánis (≈)",
    unitLbl: "Ólshem",
    reset: "Qayta baslaw",
    preset: "Mısallar",
    errZeroOrNonPos: "Qáte: kólem, maydan hám barlıq qır ólshemleri 0 nen úlken (> 0) bolıwı kerek!",
    errInvalidNumber: "Qáte: nadurıs san kiritildi.",
    errMode: "Qáte: belgisiz model rejimi.",
    errUnit: "Qáte: nadurıs ólshem birligi.",
    errOverflow: "Qáte: suw kólemi ıdıstıń tolıq sıyımlılıǵınan asıp ketti!",
    presets: [
      { id: "edge_ex", label: "V=432, 8×6 → c=?", params: { mode: "find_edge_dims", unit: "cm", V: 432, a: 8, b: 6, h: 9 } },
      { id: "face_ex", label: "V=720, h=12 → S=?", params: { mode: "find_face_area", unit: "cm", V: 720, h: 12, a: 10, b: 6 } },
      { id: "cube_v", label: "Kub V=343 → a=7", params: { mode: "cube_from_vol", unit: "cm", V: 343 } },
      { id: "cube_s", label: "Kub S=196 → a=14", params: { mode: "cube_from_face", unit: "cm", S: 196 } },
      { id: "tank_w", label: "Suw 12000 cm³, 40×20", params: { mode: "liquid_depth", unit: "cm", V: 12000, a: 40, b: 20, h: 25 } }
    ]
  },
  uz: {
    aria: "Hajm va noma’lum qirra / yuzani topish interaktiv modeli",
    title: "Hajm va noma’lum qirra / yoq yuzi",
    find_edge_dims: "Qirra: V ÷ (a×b)",
    find_face_area: "Yoq yuzi: V ÷ h",
    cube_from_vol: "Kub qirrasi: ∛V",
    cube_from_face: "Kub: √S → V",
    liquid_depth: "Suv sathi: V ÷ (a×b)",
    lengthLbl: "Bo‘yi (a)",
    widthLbl: "Eni (b)",
    heightLbl: "Balandligi (h)",
    volLbl: "Hajm (V)",
    faceAreaLbl: "Yoq yuzi (S)",
    tankHLbl: "Idish balandligi (H)",
    waterHLbl: "Suv sathi",
    capLbl: "Sig‘im",
    freeLbl: "Bo‘sh qism",
    resultEdge: "Noma’lum qirra",
    resultFace: "Yoq yuzi",
    resultCubeEdge: "Kub qirrasi",
    resultCubeVol: "Kub hajmi",
    resultWaterH: "Suv sathining balandligi",
    exactLbl: "Aniq qiymat (=)",
    approxLbl: "Taqribiy qiymat (≈)",
    unitLbl: "Birlik",
    reset: "Qayta boshlash",
    preset: "Misollar",
    errZeroOrNonPos: "Xato: hajm, yuza va barcha qirra o‘lchamlari 0 dan katta (> 0) bo‘lishi kerak!",
    errInvalidNumber: "Xato: noto‘g‘ri son kiritildi.",
    errMode: "Xato: noma’lum model rejimi.",
    errUnit: "Xato: noto‘g‘ri o‘lchov birligi.",
    errOverflow: "Xato: suv hajmi idishning to‘liq sig‘imidan oshib ketdi!",
    presets: [
      { id: "edge_ex", label: "V=432, 8×6 → c=?", params: { mode: "find_edge_dims", unit: "cm", V: 432, a: 8, b: 6, h: 9 } },
      { id: "face_ex", label: "V=720, h=12 → S=?", params: { mode: "find_face_area", unit: "cm", V: 720, h: 12, a: 10, b: 6 } },
      { id: "cube_v", label: "Kub V=343 → a=7", params: { mode: "cube_from_vol", unit: "cm", V: 343 } },
      { id: "cube_s", label: "Kub S=196 → a=14", params: { mode: "cube_from_face", unit: "cm", S: 196 } },
      { id: "tank_w", label: "Suv 12000 cm³, 40×20", params: { mode: "liquid_depth", unit: "cm", V: 12000, a: 40, b: 20, h: 25 } }
    ]
  },
  ru: {
    aria: "Интерактивная модель нахождения ребра, грани и глубины жидкости по объёму",
    title: "Объём и обратные измерения",
    find_edge_dims: "Ребро: V ÷ (a×b)",
    find_face_area: "Площадь грани: V ÷ h",
    cube_from_vol: "Ребро куба: ∛V",
    cube_from_face: "Куб: √S → V",
    liquid_depth: "Уровень воды: V ÷ (a×b)",
    lengthLbl: "Длина (a)",
    widthLbl: "Ширина (b)",
    heightLbl: "Высота (h)",
    volLbl: "Объём (V)",
    faceAreaLbl: "Площадь грани (S)",
    tankHLbl: "Высота сосуда (H)",
    waterHLbl: "Уровень воды",
    capLbl: "Вместимость",
    freeLbl: "Свободно",
    resultEdge: "Неизвестное ребро",
    resultFace: "Площадь грани",
    resultCubeEdge: "Ребро куба",
    resultCubeVol: "Объём куба",
    resultWaterH: "Высота уровня воды",
    exactLbl: "Точное значение (=)",
    approxLbl: "Приближённое (≈)",
    unitLbl: "Единица",
    reset: "Сбросить",
    preset: "Примеры",
    errZeroOrNonPos: "Ошибка: объём, площадь и все рёбра должны быть строго больше 0 (> 0)!",
    errInvalidNumber: "Ошибка: введено некорректное число.",
    errMode: "Ошибка: неизвестный режим модели.",
    errUnit: "Ошибка: неизвестная единица измерения.",
    errOverflow: "Ошибка: объём воды превышает полную вместимость сосуда!",
    presets: [
      { id: "edge_ex", label: "V=432, 8×6 → c=?", params: { mode: "find_edge_dims", unit: "cm", V: 432, a: 8, b: 6, h: 9 } },
      { id: "face_ex", label: "V=720, h=12 → S=?", params: { mode: "find_face_area", unit: "cm", V: 720, h: 12, a: 10, b: 6 } },
      { id: "cube_v", label: "Куб V=343 → a=7", params: { mode: "cube_from_vol", unit: "cm", V: 343 } },
      { id: "cube_s", label: "Куб S=196 → a=14", params: { mode: "cube_from_face", unit: "cm", S: 196 } },
      { id: "tank_w", label: "Вода 12000 cm³, 40×20", params: { mode: "liquid_depth", unit: "cm", V: 12000, a: 40, b: 20, h: 25 } }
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

function absB(n) {
  return n < 0n ? -n : n;
}

function gcdB(a, b) {
  let x = absB(a);
  let y = absB(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1n;
}

function parseToRational(val) {
  if (typeof val === "number") {
    if (!Number.isFinite(val)) throw new VolModelError("errInvalidNumber", "non-finite");
    const str = val.toFixed(6).replace(/\.?0+$/, "");
    return parseDecimalStr(str);
  }
  return parseDecimalStr(String(val));
}

function parseDecimalStr(s) {
  const clean = s.trim().replace(",", ".");
  if (!/^-?\d+(?:\.\d+)?$/.test(clean)) throw new VolModelError("errInvalidNumber", `bad number ${s}`);
  const neg = clean.startsWith("-");
  const body = neg ? clean.slice(1) : clean;
  const parts = body.split(".");
  const whole = parts[0];
  const frac = parts[1] || "";
  const den = 10n ** BigInt(frac.length);
  const num = BigInt(whole + frac) * (neg ? -1n : 1n);
  const g = gcdB(num, den);
  return { num: num / g, den: den / g };
}

function mulRat(x, y) {
  const num = x.num * y.num;
  const den = x.den * y.den;
  const g = gcdB(num, den);
  return { num: num / g, den: den / g };
}

function divRat(x, y) {
  if (y.num === 0n) throw new VolModelError("errZeroOrNonPos", "division by zero");
  const sign = y.num < 0n ? -1n : 1n;
  const num = x.num * y.den * sign;
  const den = x.den * absB(y.num);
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
  if (!Number.isFinite(num)) throw new VolModelError("errInvalidNumber", "non-finite");
  const rounded = Math.round((num + Number.EPSILON) * 10 ** decimals) / 10 ** decimals;
  return String(Object.is(rounded, -0) ? 0 : rounded).replace(".", ",");
}

export function formatRationalResult(r) {
  const isApprox = !isTerminatingDen(r.den);
  const op = isApprox ? "≈" : "=";
  const numeric = Number(r.num) / Number(r.den);
  const text = isApprox ? formatDecimalComma(numeric, 2) : formatDecimalComma(numeric, 6);
  const whole = r.num / r.den;
  const rem = absB(r.num % r.den);
  let mixedText = text;
  if (rem !== 0n) {
    mixedText = whole === 0n ? `${rem}/${r.den}` : `${whole} ${rem}/${r.den}`;
  } else {
    mixedText = String(whole);
  }
  return { isApprox, op, numeric, text, mixedText };
}

function intNthRoot(n, k) {
  if (n < 0n) return null;
  if (n === 0n || n === 1n) return n;
  let lo = 1n;
  let hi = n;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1n;
    const p = mid ** BigInt(k);
    if (p === n) return mid;
    if (p < n) lo = mid + 1n;
    else hi = mid - 1n;
  }
  return null;
}

function exactNthRootRat(r, k) {
  const rn = intNthRoot(r.num, k);
  const rd = intNthRoot(r.den, k);
  if (rn !== null && rd !== null) {
    const g = gcdB(rn, rd);
    return formatRationalResult({ num: rn / g, den: rd / g });
  }
  const val = Math.pow(Number(r.num) / Number(r.den), 1 / k);
  const text = formatDecimalComma(val, 2);
  return { isApprox: true, op: "≈", numeric: Math.round(val * 100) / 100, text, mixedText: text };
}

export function normalizeVolReverseParams(raw = {}) {
  const mode = raw.mode || "find_edge_dims";
  if (!VOL_REVERSE_MODES.includes(mode)) throw new VolModelError("errMode", `Unknown mode ${mode}`);
  const unit = raw.unit || "cm";
  if (!VOL_UNITS[unit]) throw new VolModelError("errUnit", `Unknown unit ${unit}`);

  const V = raw.V === undefined ? 432 : Number(raw.V);
  const a = raw.a === undefined ? 8 : Number(raw.a);
  const b = raw.b === undefined ? 6 : Number(raw.b);
  const h = raw.h === undefined ? 12 : Number(raw.h);
  const S = raw.S === undefined ? 196 : Number(raw.S);

  const checkPos = (vals) => {
    for (const val of vals) {
      if (!Number.isFinite(val)) throw new VolModelError("errInvalidNumber", "non-finite volume param");
      if (val <= 0) throw new VolModelError("errZeroOrNonPos", "volume/edge must be > 0");
    }
  };

  if (mode === "find_edge_dims") checkPos([V, a, b]);
  else if (mode === "find_face_area") checkPos([V, h]);
  else if (mode === "cube_from_vol") checkPos([V]);
  else if (mode === "cube_from_face") checkPos([S]);
  else checkPos([V, a, b, h]);

  return {
    mode,
    unit,
    V,
    a,
    b,
    h,
    S,
    allowOverflow: Boolean(raw.allowOverflow),
    allowModeSwitch: raw.allowModeSwitch !== false,
    allowPresets: raw.allowPresets !== false
  };
}

export function computeVolReverseFacts(raw = {}) {
  const p = normalizeVolReverseParams(raw);
  const u = VOL_UNITS[p.unit];
  const rV = parseToRational(p.V);
  const ra = parseToRational(p.a);
  const rb = parseToRational(p.b);
  const rh = parseToRational(p.h);
  const rS = parseToRational(p.S);

  if (p.mode === "find_edge_dims") {
    const baseArea = mulRat(ra, rb);
    const missingC = divRat(rV, baseArea);
    return {
      params: p,
      unitMeta: u,
      V: formatRationalResult(rV),
      a: formatRationalResult(ra),
      b: formatRationalResult(rb),
      baseArea: formatRationalResult(baseArea),
      solved: formatRationalResult(missingC),
      solvedUnit: u.len
    };
  }

  if (p.mode === "find_face_area") {
    const faceArea = divRat(rV, rh);
    return {
      params: p,
      unitMeta: u,
      V: formatRationalResult(rV),
      h: formatRationalResult(rh),
      solved: formatRationalResult(faceArea),
      solvedUnit: u.area
    };
  }

  if (p.mode === "cube_from_vol") {
    const edge = exactNthRootRat(rV, 3);
    const eRat = edge.isApprox ? null : parseToRational(edge.numeric);
    const face = eRat
      ? formatRationalResult(mulRat(eRat, eRat))
      : (() => {
          const sq = edge.numeric * edge.numeric;
          const t = formatDecimalComma(sq, 2);
          return { isApprox: true, op: "≈", numeric: sq, text: t, mixedText: t };
        })();
    return {
      params: p,
      unitMeta: u,
      V: formatRationalResult(rV),
      solved: edge,
      faceArea: face,
      solvedUnit: u.len
    };
  }

  if (p.mode === "cube_from_face") {
    const edge = exactNthRootRat(rS, 2);
    const eRat = edge.isApprox ? null : parseToRational(edge.numeric);
    const vol = eRat
      ? formatRationalResult(mulRat(mulRat(eRat, eRat), eRat))
      : (() => {
          const cb = edge.numeric ** 3;
          const t = formatDecimalComma(cb, 2);
          return { isApprox: true, op: "≈", numeric: cb, text: t, mixedText: t };
        })();
    return {
      params: p,
      unitMeta: u,
      S: formatRationalResult(rS),
      solved: edge,
      volume: vol,
      solvedUnit: u.len
    };
  }

  // liquid_depth: tank (a x b x h), water volume V
  const baseArea = mulRat(ra, rb);
  const waterHRat = divRat(rV, baseArea);
  const waterHFmt = formatRationalResult(waterHRat);
  const capacityRat = mulRat(baseArea, rh);
  const capacityFmt = formatRationalResult(capacityRat);
  if (!p.allowOverflow && waterHFmt.numeric > p.h + 1e-9) {
    throw new VolModelError("errOverflow", `Water height ${waterHFmt.numeric} exceeds tank height ${p.h}`);
  }
  const remCm = p.h >= waterHFmt.numeric ? p.h - waterHFmt.numeric : 0;
  const remVol = Math.max(0, capacityFmt.numeric - p.V);
  return {
    params: p,
    unitMeta: u,
    V: formatRationalResult(rV),
    a: formatRationalResult(ra),
    b: formatRationalResult(rb),
    tankH: formatRationalResult(rh),
    baseArea: formatRationalResult(baseArea),
    capacity: capacityFmt,
    freeVol: { text: formatDecimalComma(remVol, 2), numeric: remVol },
    freeH: { text: formatDecimalComma(remCm, 2), numeric: remCm },
    litersText: formatDecimalComma(p.V * u.capFactor, 2),
    solved: waterHFmt,
    solvedUnit: u.len
  };
}

function isoBoxSvg(dx, dy, dz, ox, oy, opts = {}) {
  // Simple crisp axonometric box centered around (ox, oy)
  const scale = opts.scale || 1;
  const sx = dx * scale;
  const sy = dy * scale * 0.55;
  const sz = dz * scale;
  const ax = -sx / 2 - sy * 0.45;
  const ay = sz / 2 + sy * 0.25;

  const p = (x, y, z) => [
    Math.round((ox + ax + x * sx + y * sy * 0.72) * 10) / 10,
    Math.round((oy + ay - z * sz - y * sy * 0.55) * 10) / 10
  ];
  const poly = (pts, fill, stroke, op = 1) =>
    `<polygon points="${pts.map((q) => q.join(",")).join(" ")}" fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>`;

  const p000 = p(0, 0, 0), p100 = p(1, 0, 0), p110 = p(1, 1, 0), p010 = p(0, 1, 0);
  const p001 = p(0, 0, 1), p101 = p(1, 0, 1), p111 = p(1, 1, 1), p011 = p(0, 1, 1);

  if (opts.waterRatio !== undefined) {
    const wr = Math.max(0, Math.min(1, opts.waterRatio));
    const w001 = p(0, 0, wr), w101 = p(1, 0, wr), w111 = p(1, 1, wr), w011 = p(0, 1, wr);
    const dashEdges = [
      [p000, p010], [p010, p110], [p010, p011],
      [p000, p100], [p100, p110], [p100, p101],
      [p000, p001], [p001, p101], [p101, p111],
      [p111, p011], [p011, p001], [p110, p111]
    ]
      .map(([a, b]) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>`)
      .join("");
    const waterBlock = wr > 0
      ? poly([p000, p100, w101, w001], "#0284c7", "#0369a1", 0.78) +
        poly([p100, p110, w111, w101], "#0369a1", "#075985", 0.78) +
        poly([w001, w101, w111, w011], "#67e8f9", "#0284c7", 0.85)
      : "";
    return `${waterBlock}${dashEdges}`;
  }

  const frontFill = opts.highlight === "face" ? "#93c5fd" : "#3b82f6";
  const rightFill = opts.highlight === "face" ? "#60a5fa" : "#2563eb";
  const topFill = opts.highlight === "face" || opts.highlight === "top" ? "#F59E0B" : "#bfdbfe";

  return [
    poly([p000, p100, p101, p001], frontFill, "#1e3a8a", 0.88),
    poly([p100, p110, p111, p101], rightFill, "#1e3a8a", 0.92),
    poly([p001, p101, p111, p011], topFill, "#1e3a8a", 0.92)
  ].join("");
}

export function volReverseSvg(raw = {}, locale = "kaa") {
  const tx = TR[locale] || TR.kaa;
  const facts = computeVolReverseFacts(raw);
  const { mode } = facts.params;
  const u = facts.unitMeta;

  let prismSvg = "";
  let infoTop = "";
  let infoMid = "";
  let infoBot = "";
  let fracTitle = "";
  let rhsTop = "";
  let rhsDen = "";
  let rhsMode = "frac";
  let eqTail = `${facts.solved.op} ${facts.solved.text} ${facts.solvedUnit}`;

  if (mode === "find_edge_dims") {
    const aNorm = 110;
    const bNorm = Math.max(48, Math.min(115, 110 * (facts.params.b / facts.params.a)));
    const hNorm = Math.max(46, Math.min(110, 110 * (facts.solved.numeric / facts.params.a)));
    prismSvg = isoBoxSvg(aNorm, bNorm, hNorm, 240, 152, { scale: 1 });
    infoTop = `${tx.volLbl}: ${facts.V.text} ${u.vol}`;
    infoMid = `a = ${facts.a.text} ${u.len}, b = ${facts.b.text} ${u.len}`;
    infoBot = `S = a × b = ${facts.baseArea.text} ${u.area}`;
    fracTitle = tx.resultEdge;
    rhsTop = facts.V.text;
    rhsDen = `${facts.a.text} × ${facts.b.text} = ${facts.baseArea.text}`;
  } else if (mode === "find_face_area") {
    prismSvg = isoBoxSvg(112, 84, 78, 240, 152, { scale: 1, highlight: "top" });
    infoTop = `${tx.volLbl}: ${facts.V.text} ${u.vol}`;
    infoMid = `${tx.heightLbl}: ${facts.h.text} ${u.len}`;
    infoBot = `${tx.resultFace} S ${facts.solved.op} ${facts.solved.text} ${u.area}`;
    fracTitle = tx.resultFace;
    rhsTop = facts.V.text;
    rhsDen = facts.h.text;
  } else if (mode === "cube_from_vol") {
    prismSvg = isoBoxSvg(92, 92, 92, 240, 152, { scale: 1 });
    infoTop = `${tx.volLbl}: V = a³ = ${facts.V.text} ${u.vol}`;
    infoMid = `${tx.resultCubeEdge}: a ${facts.solved.op} ${facts.solved.text} ${u.len}`;
    infoBot = `${tx.faceAreaLbl}: a² ${facts.faceArea.op} ${facts.faceArea.text} ${u.area}`;
    fracTitle = tx.resultCubeEdge;
    rhsMode = "root";
    rhsTop = `∛(${facts.V.text})`;
  } else if (mode === "cube_from_face") {
    prismSvg = isoBoxSvg(92, 92, 92, 240, 152, { scale: 1, highlight: "top" });
    infoTop = `${tx.faceAreaLbl}: S = a² = ${facts.S.text} ${u.area}`;
    infoMid = `${tx.resultCubeEdge}: a ${facts.solved.op} ${facts.solved.text} ${u.len}`;
    infoBot = `${tx.resultCubeVol}: a³ ${facts.volume.op} ${facts.volume.text} ${u.vol}`;
    fracTitle = tx.resultCubeEdge;
    rhsMode = "root";
    rhsTop = `√(${facts.S.text})`;
  } else {
    const ratio = facts.params.h > 0 ? Math.min(1, facts.solved.numeric / facts.params.h) : 0;
    const aNorm = 116;
    const bNorm = Math.max(52, Math.min(110, 116 * (facts.params.b / facts.params.a)));
    const hNorm = Math.max(60, Math.min(112, 116 * (facts.params.h / facts.params.a)));
    prismSvg = isoBoxSvg(aNorm, bNorm, hNorm, 240, 152, { scale: 1, waterRatio: ratio });
    infoTop = `${tx.waterHLbl}: ${facts.V.text} ${u.vol} (${facts.litersText} ℓ)`;
    infoMid = `${tx.capLbl}: ${facts.capacity.text} ${u.vol} · H = ${facts.tankH.text} ${u.len}`;
    infoBot = `${tx.freeLbl}: ${facts.freeVol.text} ${u.vol} (Δh = ${facts.freeH.text} ${u.len})`;
    fracTitle = tx.resultWaterH;
    rhsTop = facts.V.text;
    rhsDen = `${facts.a.text} × ${facts.b.text} = ${facts.baseArea.text}`;
  }

  const label = esc(`${tx.aria}: ${eqTail}`.slice(0, 220));
  const rhsCard =
    rhsMode === "root"
      ? `<text x="630" y="148" text-anchor="middle" font-size="24" font-weight="800" fill="#2563EB">${esc(rhsTop)}</text>
         <text x="630" y="198" text-anchor="middle" font-size="21" font-weight="900" fill="#0F172A">${esc(eqTail)}</text>`
      : `<text x="630" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#2563EB">${esc(rhsTop)}</text>
         <line x1="528" y1="142" x2="732" y2="142" stroke="#0F172A" stroke-width="2.4"/>
         <text x="630" y="165" text-anchor="middle" font-size="15" font-weight="800" fill="#0D9488">${esc(rhsDen)}</text>
         <text x="630" y="206" text-anchor="middle" font-size="20" font-weight="900" fill="#0F172A">${esc(eqTail)}</text>`;

  return `<svg viewBox="0 0 800 340" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <title>${esc(tx.title)}</title>
  <rect x="6" y="6" width="788" height="328" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
  <rect x="20" y="20" width="446" height="300" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2"/>
  <text x="36" y="46" font-size="15" font-weight="800" fill="#0F172A">${esc(infoTop)}</text>
  <text x="36" y="68" font-size="13" font-weight="700" fill="#2563EB">${esc(infoMid)}</text>
  ${prismSvg}
  <rect x="36" y="248" width="414" height="54" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="50" y="274" font-size="13.5" font-weight="800" fill="#0D9488">${esc(infoBot)}</text>
  <text x="50" y="293" font-size="12" font-weight="700" fill="#475569">${esc(facts.solved.isApprox ? tx.approxLbl : tx.exactLbl)}</text>

  <rect x="480" y="20" width="300" height="300" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
  <text x="630" y="54" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">${esc(fracTitle)}</text>
  <rect x="496" y="90" width="268" height="145" rx="12" fill="#ffffff" stroke="#e2e8f0"/>
  ${rhsCard}
  <rect x="496" y="250" width="268" height="52" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="630" y="281" text-anchor="middle" font-size="13.5" font-weight="800" fill="#F59E0B">${esc(tx[mode] || mode)}</text>
</svg>`;
}

export function createVolReverseModel(root, binding, locale = "kaa", onChange = () => {}) {
  const defaultState = normalizeVolReverseParams(binding?.initialParams || {});
  let state = { ...defaultState };
  let curLocale = TR[locale] ? locale : "kaa";
  let errorCode = null;
  const d = root.ownerDocument;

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
      const next = normalizeVolReverseParams(merged);
      computeVolReverseFacts(next);
      state = next;
      errorCode = null;
      render();
      if (notify) onChange({ ...state });
      return true;
    } catch (err) {
      errorCode = err instanceof VolModelError ? err.code : "errInvalidNumber";
      render();
      return false;
    }
  }

  function render() {
    const tx = TR[curLocale] || TR.kaa;
    const u = VOL_UNITS[state.unit];
    root.replaceChildren();
    const wrap = makeEl("div", "", "g6-speed-model g6-vol-model", root);

    if (errorCode) {
      const errBox = makeEl("div", tx[errorCode] || tx.errInvalidNumber, "g6-geo-err", wrap);
      errBox.setAttribute("role", "alert");
    }

    // SVG stage FIRST above controls
    const stage = makeEl("div", "", "g6-speed-svg", wrap);
    try {
      stage.innerHTML = volReverseSvg(state, curLocale);
    } catch {
      stage.innerHTML = volReverseSvg(defaultState, curLocale);
    }

    if (state.allowModeSwitch) {
      const modeBar = makeEl("div", "", "g6-speed-modes", wrap);
      for (const m of VOL_REVERSE_MODES) {
        const b = makeEl("button", tx[m], "", modeBar);
        b.type = "button";
        b.dataset.mode = m;
        b.setAttribute("aria-pressed", String(state.mode === m));
        b.onclick = () => {
          const patch = { mode: m };
          if (m === "cube_from_vol" && state.V === 432) patch.V = 343;
          if (m === "liquid_depth" && state.V < 1000) { patch.V = 12000; patch.a = 40; patch.b = 20; patch.h = 25; }
          applySafe(patch);
        };
      }
    }

    const sliders = makeEl("div", "", "g6-speed-sliders", wrap);
    const makeControl = (field, labelTxt, val, maxVal, stepVal) => {
      const box = makeEl("div", "", "g6-speed-grp", sliders);
      const lbl = makeEl("label", `${labelTxt}: `, "", box);
      const numIn = makeEl("input", "", "", lbl);
      numIn.type = "number";
      numIn.min = "0";
      numIn.max = String(maxVal * 4);
      numIn.step = String(stepVal);
      numIn.value = String(val);
      numIn.dataset.volField = field;
      numIn.onchange = () => applySafe({ [field]: Number(numIn.value) });

      const rng = makeEl("input", "", "g6-perc-slider", box);
      rng.type = "range";
      rng.min = "1";
      rng.max = String(maxVal);
      rng.step = String(stepVal);
      rng.value = String(Math.max(1, Math.min(maxVal, val)));
      rng.setAttribute("aria-label", labelTxt);
      rng.oninput = () => applySafe({ [field]: Number(rng.value) });
    };

    if (state.mode === "find_edge_dims") {
      makeControl("V", `${tx.volLbl} (${u.vol})`, state.V, u.maxVol, 1);
      makeControl("a", `${tx.lengthLbl} (${u.len})`, state.a, u.maxDim, 0.5);
      makeControl("b", `${tx.widthLbl} (${u.len})`, state.b, u.maxDim, 0.5);
    } else if (state.mode === "find_face_area") {
      makeControl("V", `${tx.volLbl} (${u.vol})`, state.V, u.maxVol, 1);
      makeControl("h", `${tx.heightLbl} (${u.len})`, state.h, u.maxDim, 0.5);
    } else if (state.mode === "cube_from_vol") {
      makeControl("V", `${tx.volLbl} (${u.vol})`, state.V, 10000, 1);
    } else if (state.mode === "cube_from_face") {
      makeControl("S", `${tx.faceAreaLbl} (${u.area})`, state.S, u.maxArea, 1);
    } else {
      makeControl("V", `${tx.volLbl} (${u.vol})`, state.V, u.maxVol, 10);
      makeControl("a", `${tx.lengthLbl} (${u.len})`, state.a, u.maxDim, 1);
      makeControl("b", `${tx.widthLbl} (${u.len})`, state.b, u.maxDim, 1);
      makeControl("h", `${tx.tankHLbl} (${u.len})`, state.h, u.maxDim, 1);
    }

    const ctrlBar = makeEl("div", "", "g6-speed-ctrls", wrap);
    const uWrap = makeEl("div", "", "g6-speed-grp", ctrlBar);
    makeEl("span", `${tx.unitLbl}:`, "", uWrap);
    for (const uKey of Object.keys(VOL_UNITS)) {
      const ub = makeEl("button", VOL_UNITS[uKey].len, "", uWrap);
      ub.type = "button";
      ub.setAttribute("aria-pressed", String(state.unit === uKey));
      ub.onclick = () => applySafe({ unit: uKey });
    }
    const resetBtn = makeEl("button", tx.reset, "", uWrap);
    resetBtn.type = "button";
    resetBtn.onclick = () => reset();

    if (state.allowPresets) {
      const pWrap = makeEl("div", "", "g6-speed-grp", ctrlBar);
      makeEl("span", `${tx.preset}:`, "", pWrap);
      for (const pr of tx.presets) {
        const pb = makeEl("button", pr.label, "", pWrap);
        pb.type = "button";
        pb.onclick = () => applySafe(pr.params);
      }
    }
  }

  function reset() {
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
    exportSvg: () => volReverseSvg(state, curLocale),
    destroy: () => {
      root.replaceChildren();
    }
  };
}
