// MathKAA SAB-029: Grade 6 Chapter III Ratio & Before/After Invariant SVG Model (MOD-RATIO-INVARIANT).
// Exact BigInt rational arithmetic, bounded SVG geometry, zero eval/Function, KAADoska sanitizer safe.

export class RatioError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code;
  }
}

export const RATIO_MODES = [
  "single_constant",
  "constant_sum",
  "constant_difference",
  "table_scale",
  "divide_ratio",
  "unit_convert"
];

const trR = {
  kaa: {
    mode: "Ózgermeytuǵın túri",
    preset: "Mısal",
    step: "Qádem",
    reset: "Qayta baslaw",
    before: "Aldınǵı",
    after: "Keyingi",
    aligned: "Teńlestirilgen (EKUE)",
    unitVal: "1 bólek mánisi",
    sum: "Qosındı",
    diff: "Ayırma",
    change: "Ózgeris",
    factor: "Kóbeytiwshi",
    simple: "Qısqarǵan qatnas",
    partFrac: "Pútinniń bólegi",
    qtyA: "A muǵdarı",
    qtyB: "B muǵdarı",
    total: "Jámi",
    modes: {
      single_constant: "1. Birden-bir ózgermeytuǵın muǵdar",
      constant_sum: "2. Ózgermeytuǵın qosındı (ótiw)",
      constant_difference: "3. Ózgermeytuǵın ayırma (±k)",
      table_scale: "Teń kúshli qatnaslar kestesi",
      divide_ratio: "Qatnas boyınsha bóliw",
      unit_convert: "Ólshem birliklerin teńlestiriw"
    },
    errZeroDenom: "Qáte: Qatnas aǵzası yamasa bólim 0 bolıwı múmkin emes!",
    errInvalidTerm: "Qáte: Qatnas aǵzaları oń pútin san (1–200) bolıwı shárt!",
    errNoSolution: "Qáte: Berilgen ózgeris hám qatnas usı invariantqa say emes!",
    errUnitZero: "Qáte: Ólshem birligi nolge teń bolmaydı!",
    hint: "Aldınǵı hám keyingi qatnastı ózgertip, EKUE teńlestiriwin baqlań.",
    check: "Tekseriw",
    equivYes: "Teń kúshli (a×d = b×c)",
    equivNo: "Teń kúshli EMES (a×d ≠ b×c)",
    sameUnitLabel: "Birdey birlikke keltirilgen"
  },
  uz: {
    mode: "O‘zgarmas turi",
    preset: "Misol",
    step: "Qadam",
    reset: "Qayta boshlash",
    before: "Oldingi",
    after: "Keyingi",
    aligned: "Tenglashtirilgan (EKUK)",
    unitVal: "1 qism qiymati",
    sum: "Yig‘indi",
    diff: "Ayirma",
    change: "O‘zgarish",
    factor: "Ko‘paytiruvchi",
    simple: "Qisqarmas nisbat",
    partFrac: "Butunning qismi",
    qtyA: "A miqdori",
    qtyB: "B miqdori",
    total: "Jami",
    modes: {
      single_constant: "1. Yagona o‘zgarmas miqdor",
      constant_sum: "2. O‘zgarmas yig‘indi (o‘tkazish)",
      constant_difference: "3. O‘zgarmas ayirma (±k)",
      table_scale: "Ekvivalent nisbatlar jadvali",
      divide_ratio: "Nisbat bo‘yicha bo‘lish",
      unit_convert: "O‘lchov birliklarini keltirish"
    },
    errZeroDenom: "Xato: Nisbat hadi yoki maxraj 0 bo‘lishi mumkin emas!",
    errInvalidTerm: "Xato: Nisbat hadlari musbat butun son (1–200) bo‘lishi kerak!",
    errNoSolution: "Xato: Berilgan o‘zgarish va nisbat bu invariantga mos emas!",
    errUnitZero: "Xato: O‘lchov birligi nolga teng bo‘lmaydi!",
    hint: "Oldingi va keyingi nisbatlarni o‘zgartirib, EKUK tenglashuvini kuzating.",
    check: "Tekshirish",
    equivYes: "Teng kuchli (a×d = b×c)",
    equivNo: "Teng kuchli EMAS (a×d ≠ b×c)",
    sameUnitLabel: "Bir xil birlikda"
  },
  ru: {
    mode: "Тип инварианта",
    preset: "Пример",
    step: "Шаг",
    reset: "Сбросить",
    before: "Было",
    after: "Стало",
    aligned: "Уравнено (НОК)",
    unitVal: "Значение 1 части",
    sum: "Сумма",
    diff: "Разность",
    change: "Изменение",
    factor: "Множитель",
    simple: "Несократимое отношение",
    partFrac: "Доля от целого",
    qtyA: "Величина A",
    qtyB: "Величина B",
    total: "Всего",
    modes: {
      single_constant: "1. Одна постоянная величина",
      constant_sum: "2. Постоянная сумма (перенос)",
      constant_difference: "3. Постоянная разность (±k)",
      table_scale: "Таблица эквивалентных отношений",
      divide_ratio: "Деление в данном отношении",
      unit_convert: "Приведение единиц измерения"
    },
    errZeroDenom: "Ошибка: член отношения или знаменатель не может быть 0!",
    errInvalidTerm: "Ошибка: члены отношения должны быть положительными целыми (1–200)!",
    errNoSolution: "Ошибка: изменение несовместимо с выбранным инвариантом!",
    errUnitZero: "Ошибка: коэффициент перевода не может быть равен 0!",
    hint: "Изменяйте отношения «Было» и «Стало», наблюдая за уравниванием НОК.",
    check: "Проверка",
    equivYes: "Равносильны (a×d = b×c)",
    equivNo: "НЕ равносильны (a×d ≠ b×c)",
    sameUnitLabel: "В одинаковых единицах"
  }
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function gcdBig(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function lcmBig(a, b) {
  const x = a < 0n ? -a : a;
  const y = b < 0n ? -b : b;
  if (x === 0n || y === 0n) throw new RatioError("errZeroDenom");
  return (x / gcdBig(x, y)) * y;
}

export function normalizeRat(n, d) {
  const nb = BigInt(n);
  const db = BigInt(d);
  if (db === 0n) throw new RatioError("errZeroDenom");
  const sign = db < 0n ? -1n : 1n;
  const sn = nb * sign;
  const sd = db * sign;
  if (sn === 0n) return [0n, 1n];
  const g = gcdBig(sn, sd);
  return [sn / g, sd / g];
}

export function formatRat(n, d = 1n) {
  const [rn, rd] = normalizeRat(n, d);
  if (rd === 1n) return String(rn);
  return `${rn}/${rd}`;
}

export function formatRatDecimal(n, d = 1n) {
  const [rn, rd] = normalizeRat(n, d);
  if (rd === 1n) return { isExact: true, text: String(rn) };
  let tmp = rd;
  while (tmp % 2n === 0n) tmp /= 2n;
  while (tmp % 5n === 0n) tmp /= 5n;
  const val = Number(rn) / Number(rd);
  if (tmp === 1n && Number.isFinite(val)) {
    return { isExact: true, text: String(Math.round(val * 1e6) / 1e6).replace(".", ",") };
  }
  return { isExact: false, text: (Math.round(val * 100) / 100).toFixed(2).replace(".", ",") };
}

export function simplifyRatio(terms) {
  if (!Array.isArray(terms) || terms.length < 2 || terms.length > 3) {
    throw new RatioError("errInvalidTerm");
  }
  const bigs = terms.map((v) => {
    const n = Number(v);
    if (!Number.isSafeInteger(n)) throw new RatioError("errInvalidTerm");
    if (n === 0) throw new RatioError("errZeroDenom");
    if (n < 0 || n > 200) throw new RatioError("errInvalidTerm");
    return BigInt(n);
  });
  const g = bigs.reduce((acc, x) => gcdBig(acc, x));
  return bigs.map((x) => Number(x / g));
}

export function ratiosEquivalent(a, b, c, d) {
  const vals = [a, b, c, d];
  for (const v of vals) {
    if (!Number.isSafeInteger(Number(v))) throw new RatioError("errInvalidTerm");
  }
  const [ab, bb, cb, db] = vals.map((x) => BigInt(x));
  if (bb === 0n || db === 0n) throw new RatioError("errZeroDenom");
  if (ab <= 0n || bb <= 0n || cb <= 0n || db <= 0n) throw new RatioError("errInvalidTerm");
  return ab * db === bb * cb;
}

export function ratioPartToWhole(a, b) {
  const [sa, sb] = simplifyRatio([a, b]);
  const total = BigInt(sa + sb);
  const fA = normalizeRat(BigInt(sa), total);
  const fB = normalizeRat(BigInt(sb), total);
  return {
    simplified: [sa, sb],
    totalParts: Number(total),
    partAFraction: fA,
    partBFraction: fB,
    partAStr: `${fA[0]}/${fA[1]}`,
    partBStr: `${fB[0]}/${fB[1]}`
  };
}

export function divideTotalInRatio(total, terms) {
  const tNum = Number(total);
  if (!Number.isSafeInteger(tNum) || tNum <= 0 || tNum > 1e8) {
    throw new RatioError("errInvalidTerm");
  }
  const simple = simplifyRatio(terms);
  const bigTerms = terms.map((x) => BigInt(x));
  const sumParts = bigTerms.reduce((acc, x) => acc + x, 0n);
  const unitRat = normalizeRat(BigInt(tNum), sumParts);
  const shares = bigTerms.map((term) => normalizeRat(term * BigInt(tNum), sumParts));
  return {
    simplified: simple,
    sumParts: Number(sumParts),
    unitRat,
    unitStr: formatRat(unitRat[0], unitRat[1]),
    shares,
    sharesStr: shares.map(([n, d]) => formatRat(n, d)),
    sharesNum: shares.map(([n, d]) => Number(n) / Number(d))
  };
}

export function convertAndSimplifyUnitRatio(val1, scale1ToBase, val2, scale2ToBase) {
  const n1 = Number(val1), s1 = Number(scale1ToBase), n2 = Number(val2), s2 = Number(scale2ToBase);
  if (!Number.isFinite(n1) || !Number.isFinite(n2) || !Number.isFinite(s1) || !Number.isFinite(s2)) {
    throw new RatioError("errInvalidTerm");
  }
  if (s1 <= 0 || s2 <= 0) throw new RatioError("errUnitZero");
  if (n1 <= 0 || n2 <= 0) throw new RatioError("errZeroDenom");
  const q1 = Math.round(n1 * s1 * 1000);
  const q2 = Math.round(n2 * s2 * 1000);
  if (q1 <= 0 || q2 <= 0) throw new RatioError("errInvalidTerm");
  const b1 = BigInt(q1), b2 = BigInt(q2);
  const g = gcdBig(b1, b2);
  return {
    base1: q1 / 1000,
    base2: q2 / 1000,
    simplified: [Number(b1 / g), Number(b2 / g)]
  };
}

export function solveBeforeAfterInvariant(cfg) {
  const mode = cfg?.mode || "single_constant";
  if (!["single_constant", "constant_sum", "constant_difference"].includes(mode)) {
    throw new RatioError("errNoSolution");
  }
  const nums = [cfg.a1, cfg.b1, cfg.a2, cfg.b2, cfg.delta];
  for (const x of nums) {
    if (!Number.isSafeInteger(Number(x))) throw new RatioError("errInvalidTerm");
  }
  const a1 = BigInt(cfg.a1), b1 = BigInt(cfg.b1);
  const a2 = BigInt(cfg.a2), b2 = BigInt(cfg.b2);
  const delta = BigInt(cfg.delta);

  if (a1 <= 0n || b1 <= 0n || a2 <= 0n || b2 <= 0n) {
    throw new RatioError("errZeroDenom");
  }
  if (a1 > 200n || b1 > 200n || a2 > 200n || b2 > 200n || delta === 0n) {
    throw new RatioError("errInvalidTerm");
  }

  let m1, m2, invariantBeforeParts, invariantAfterParts, invariantTarget, alignedA1, alignedB1, alignedA2, alignedB2, diffParts;

  if (mode === "single_constant") {
    const keepSide = cfg.keepSide === "A" ? "A" : "B";
    invariantTarget = keepSide === "A" ? lcmBig(a1, a2) : lcmBig(b1, b2);
    m1 = keepSide === "A" ? invariantTarget / a1 : invariantTarget / b1;
    m2 = keepSide === "A" ? invariantTarget / a2 : invariantTarget / b2;
    invariantBeforeParts = keepSide === "A" ? a1 : b1;
    invariantAfterParts = keepSide === "A" ? a2 : b2;
    alignedA1 = a1 * m1;
    alignedB1 = b1 * m1;
    alignedA2 = a2 * m2;
    alignedB2 = b2 * m2;
    diffParts = keepSide === "A" ? alignedB2 - alignedB1 : alignedA2 - alignedA1;
  } else if (mode === "constant_sum") {
    const s1 = a1 + b1;
    const s2 = a2 + b2;
    invariantTarget = lcmBig(s1, s2);
    m1 = invariantTarget / s1;
    m2 = invariantTarget / s2;
    invariantBeforeParts = s1;
    invariantAfterParts = s2;
    alignedA1 = a1 * m1;
    alignedB1 = b1 * m1;
    alignedA2 = a2 * m2;
    alignedB2 = b2 * m2;
    // delta is signed shift applied to A (so negative means A transfers |delta| to B; positive means B transfers delta to A)
    diffParts = alignedA2 - alignedA1;
  } else {
    // constant_difference: both A and B shift by equal signed delta
    const d1 = a1 - b1;
    const d2 = a2 - b2;
    if (d1 === 0n || d2 === 0n) throw new RatioError("errNoSolution");
    if ((d1 > 0n && d2 < 0n) || (d1 < 0n && d2 > 0n)) throw new RatioError("errNoSolution");
    const absD1 = d1 < 0n ? -d1 : d1;
    const absD2 = d2 < 0n ? -d2 : d2;
    invariantTarget = lcmBig(absD1, absD2);
    m1 = invariantTarget / absD1;
    m2 = invariantTarget / absD2;
    invariantBeforeParts = absD1;
    invariantAfterParts = absD2;
    alignedA1 = a1 * m1;
    alignedB1 = b1 * m1;
    alignedA2 = a2 * m2;
    alignedB2 = b2 * m2;
    diffParts = alignedA2 - alignedA1;
  }

  if (diffParts === 0n || (diffParts > 0n) !== (delta > 0n)) {
    throw new RatioError("errNoSolution");
  }

  const absDiff = diffParts < 0n ? -diffParts : diffParts;
  const absDelta = delta < 0n ? -delta : delta;
  const unitRat = normalizeRat(absDelta, absDiff);
  const [uN, uD] = unitRat;

  const beforeA = normalizeRat(alignedA1 * uN, uD);
  const beforeB = normalizeRat(alignedB1 * uN, uD);
  const afterA = normalizeRat(alignedA2 * uN, uD);
  const afterB = normalizeRat(alignedB2 * uN, uD);

  if (beforeA[0] <= 0n || beforeB[0] <= 0n || afterA[0] <= 0n || afterB[0] <= 0n) {
    throw new RatioError("errNoSolution");
  }

  return {
    mode,
    m1: Number(m1),
    m2: Number(m2),
    invariantBeforeParts: Number(invariantBeforeParts),
    invariantAfterParts: Number(invariantAfterParts),
    invariantAlignedParts: Number(invariantTarget),
    alignedBefore: [Number(alignedA1), Number(alignedB1)],
    alignedAfter: [Number(alignedA2), Number(alignedB2)],
    diffParts: Number(absDiff),
    unitRat,
    unitStr: formatRat(uN, uD),
    beforeA,
    beforeB,
    afterA,
    afterB,
    beforeAStr: formatRat(beforeA[0], beforeA[1]),
    beforeBStr: formatRat(beforeB[0], beforeB[1]),
    afterAStr: formatRat(afterA[0], afterA[1]),
    afterBStr: formatRat(afterB[0], afterB[1]),
    totalBeforeStr: formatRat((alignedA1 + alignedB1) * uN, uD),
    totalAfterStr: formatRat((alignedA2 + alignedB2) * uN, uD)
  };
}

export function ratioInvariantSvg(params, state, locale = "kaa") {
  const t = trR[locale] || trR.kaa;
  const presets = Array.isArray(params.presets) && params.presets.length ? params.presets : null;
  const cfg = presets ? presets[Math.min(state.presetIndex || 0, presets.length - 1)] : params;
  const mode = state.mode || cfg.mode || params.mode || "single_constant";
  const labelA = cfg.labelA?.[locale] || params.labelA?.[locale] || t.qtyA;
  const labelB = cfg.labelB?.[locale] || params.labelB?.[locale] || t.qtyB;
  const unitTxt = cfg.unit?.[locale] || params.unit?.[locale] || "";
  const titleTxt = cfg.title?.[locale] || params.title?.[locale] || t.modes[mode] || mode;

  const r = (x, y, w, h, fill, rx = 6, stroke = "none") =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
  const tx = (x, y, s, size = 15, fill = "#0f172a", weight = 700, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
  const ln = (x1, y1, x2, y2, c = "#475569", w = 2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;

  if (mode === "table_scale") {
    let simple;
    try {
      simple = simplifyRatio([state.a1, state.b1]);
    } catch (err) {
      const msg = t[err.code] || t.errInvalidTerm;
      const al = esc(`${titleTxt} · ${msg}`.slice(0, 220));
      return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>` +
        r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1") + r(90, 125, 620, 96, "#fee2e2", 12, "#dc2626") +
        tx(400, 180, msg, 18, "#991b1b", 800, "middle") + `</svg>`;
    }
    const fac = Math.max(1, Math.min(12, Math.trunc(Number(state.factor || 1))));
    const scA = simple[0] * fac, scB = simple[1] * fac;
    const p2w = ratioPartToWhole(state.a1, state.b1);
    const equiv = ratiosEquivalent(state.a1, state.b1, state.a2, state.b2);
    const al = esc(`${titleTxt} · ${state.a1}:${state.b1} = ${simple[0]}:${simple[1]}`.slice(0, 220));
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>`;
    svg += r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1");
    svg += r(20, 16, 460, 38, "#dbeafe", 10, "#2563eb");
    svg += tx(250, 41, `${state.a1} : ${state.b1} = ${simple[0]} : ${simple[1]}  (×${fac} → ${scA} : ${scB})`, 16, "#1e3a8a", 800, "middle");
    svg += tx(774, 41, t.modes.table_scale, 13, "#0d9488", 700, "end");

    const maxSeg = Math.max(scA, scB, 1);
    const barMaxW = 540;
    const drawProportionalBar = (y, count, col, soft, lbl) => {
      const w = (count / maxSeg) * barMaxW;
      svg += tx(28, y - 6, lbl, 14, "#0f172a", 700, "start");
      svg += r(28, y, Math.max(14, w), 36, soft, 6, col);
      const ticks = Math.min(20, count);
      for (let i = 1; i < ticks; i++) {
        const x = 28 + (i / count) * w;
        svg += ln(x, y + 2, x, y + 34, col, 1);
      }
      svg += tx(28 + Math.max(14, w) + 12, y + 24, `${count} (${t.partFrac}: ${lbl === labelA ? p2w.partAStr : p2w.partBStr})`, 14, col, 800, "start");
    };
    drawProportionalBar(84, scA, "#2563eb", "#bfdbfe", labelA);
    drawProportionalBar(148, scB, "#0d9488", "#99f6e4", labelB);

    // 4-column table
    svg += tx(28, 214, `${t.check}: ${state.a1}:${state.b1} vs ${state.a2}:${state.b2} → ${equiv ? t.equivYes : t.equivNo}`, 14, equiv ? "#15803d" : "#b91c1c", 800, "start");
    const mults = [1, 2, 3, fac === 1 || fac === 2 || fac === 3 ? 5 : fac];
    mults.forEach((k, idx) => {
      const bx = 28 + idx * 188;
      const isCur = k === fac;
      svg += r(bx, 232, 174, 102, isCur ? "#fef3c7" : "#ffffff", 10, isCur ? "#f59e0b" : "#cbd5e1");
      svg += tx(bx + 87, 256, `× ${k}`, 13, "#64748b", 700, "middle");
      svg += tx(bx + 87, 286, `${simple[0] * k} : ${simple[1] * k}`, 20, "#0f172a", 800, "middle");
      svg += tx(bx + 87, 314, `${t.total}: ${(simple[0] + simple[1]) * k}`, 13, "#0d9488", 700, "middle");
    });
    return svg + "</svg>";
  }

  if (mode === "divide_ratio") {
    let div;
    try {
      div = divideTotalInRatio(state.delta, state.c1 > 0 ? [state.a1, state.b1, state.c1] : [state.a1, state.b1]);
    } catch (err) {
      const msg = t[err.code] || t.errInvalidTerm;
      const al = esc(`${titleTxt} · ${msg}`.slice(0, 220));
      return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>` +
        r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1") + r(90, 125, 620, 96, "#fee2e2", 12, "#dc2626") +
        tx(400, 180, msg, 18, "#991b1b", 800, "middle") + `</svg>`;
    }
    const labels = [labelA, labelB, cfg.labelC?.[locale] || "C"];
    const colors = [["#2563eb", "#bfdbfe"], ["#0d9488", "#99f6e4"], ["#d97706", "#fef3c7"]];
    const terms = state.c1 > 0 ? [state.a1, state.b1, state.c1] : [state.a1, state.b1];
    const al = esc(`${titleTxt} · ${state.delta} → ${terms.join(":")}`.slice(0, 220));
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>`;
    svg += r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1");
    svg += r(20, 16, 460, 38, "#dbeafe", 10, "#2563eb");
    svg += tx(250, 41, `${t.total}: ${state.delta}${unitTxt ? " " + unitTxt : ""}  ÷  ${div.sumParts} → 1 = ${div.unitStr}`, 16, "#1e3a8a", 800, "middle");
    svg += tx(774, 41, `${t.simple}: ${div.simplified.join(" : ")}`, 13, "#0d9488", 700, "end");

    const x0 = 40, fullW = 720;
    let curX = x0;
    terms.forEach((trm, i) => {
      const segW = Math.max(24, (trm / div.sumParts) * fullW);
      const [col, soft] = colors[i];
      svg += r(curX, 92, segW - 2, 54, soft, 6, col);
      svg += tx(curX + segW / 2, 124, `${labels[i]} (${trm})`, segW > 80 ? 14 : 11, "#0f172a", 800, "middle");
      svg += r(curX, 170, segW - 2, 62, "#ffffff", 8, col);
      svg += tx(curX + segW / 2, 198, `${div.sharesStr[i]}${unitTxt ? " " + unitTxt : ""}`, 16, col, 800, "middle");
      svg += tx(curX + segW / 2, 220, `${formatRat(trm, div.sumParts)}`, 12, "#64748b", 700, "middle");
      curX += segW;
    });
    svg += ln(40, 268, 760, 268, "#cbd5e1", 1);
    svg += tx(400, 306, `${terms.join(" + ")} = ${div.sumParts}   |   ${div.sharesStr.join(" + ")} = ${state.delta}${unitTxt ? " " + unitTxt : ""}`, 17, "#0f172a", 800, "middle");
    return svg + "</svg>";
  }

  if (mode === "unit_convert") {
    let uc;
    const s1 = cfg.scale1 || 1, s2 = cfg.scale2 || 100;
    const u1 = cfg.unit1?.[locale] || "sm", u2 = cfg.unit2?.[locale] || "m", baseU = cfg.baseUnit?.[locale] || "sm";
    try {
      uc = convertAndSimplifyUnitRatio(state.a1, s1, state.b1, s2);
    } catch (err) {
      const msg = t[err.code] || t.errInvalidTerm;
      const al = esc(`${titleTxt} · ${msg}`.slice(0, 220));
      return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>` +
        r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1") + r(90, 125, 620, 96, "#fee2e2", 12, "#dc2626") +
        tx(400, 180, msg, 18, "#991b1b", 800, "middle") + `</svg>`;
    }
    const al = esc(`${titleTxt} · ${state.a1} ${u1} : ${state.b1} ${u2} = ${uc.simplified[0]}:${uc.simplified[1]}`.slice(0, 220));
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>`;
    svg += r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1");
    svg += r(20, 16, 460, 38, "#dbeafe", 10, "#2563eb");
    svg += tx(250, 41, `${state.a1} ${u1} : ${state.b1} ${u2}  =  ${uc.base1} ${baseU} : ${uc.base2} ${baseU}`, 15, "#1e3a8a", 800, "middle");
    svg += tx(774, 41, t.sameUnitLabel, 13, "#0d9488", 700, "end");

    const maxB = Math.max(uc.base1, uc.base2, 1);
    const barW = 540;
    svg += tx(32, 86, `${labelA}: ${state.a1} ${u1} = ${uc.base1} ${baseU}`, 15, "#1e3a8a", 800, "start");
    svg += r(32, 94, Math.max(12, (uc.base1 / maxB) * barW), 40, "#bfdbfe", 6, "#2563eb");
    svg += tx(32, 164, `${labelB}: ${state.b1} ${u2} = ${uc.base2} ${baseU}`, 15, "#0f766e", 800, "start");
    svg += r(32, 172, Math.max(12, (uc.base2 / maxB) * barW), 40, "#99f6e4", 6, "#0d9488");

    svg += r(160, 246, 480, 74, "#fef3c7", 12, "#f59e0b");
    svg += tx(400, 276, `${t.simple}: ${uc.simplified[0]} : ${uc.simplified[1]}`, 22, "#92400e", 800, "middle");
    svg += tx(400, 304, `${uc.base1} ÷ ${uc.base2} = ${formatRat(BigInt(uc.simplified[0]), BigInt(uc.simplified[1]))}`, 13, "#78350f", 700, "middle");
    return svg + "</svg>";
  }

  // Before / After 3 Canonical Invariant Modes: single_constant, constant_sum, constant_difference
  let sol;
  try {
    sol = solveBeforeAfterInvariant({
      mode,
      a1: state.a1,
      b1: state.b1,
      a2: state.a2,
      b2: state.b2,
      delta: state.delta,
      keepSide: state.keepSide
    });
  } catch (err) {
    const msg = t[err.code] || t.errNoSolution;
    const al = esc(`${titleTxt} · ${msg}`.slice(0, 220));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>` +
      r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1") + r(70, 120, 660, 108, "#fee2e2", 12, "#dc2626") +
      tx(400, 178, msg, 18, "#991b1b", 800, "middle") + `</svg>`;
  }

  const step = Math.max(0, Math.min(3, Number(state.step || 0)));
  const al = esc(`${titleTxt} · ${sol.alignedBefore[0]}:${sol.alignedBefore[1]} -> ${sol.alignedAfter[0]}:${sol.alignedAfter[1]}`.slice(0, 220));
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>`;
  svg += r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1");

  // Header Banner
  const signDelta = state.delta > 0 ? `+${state.delta}` : String(state.delta);
  svg += r(18, 14, 490, 38, "#dbeafe", 10, "#2563eb");
  svg += tx(263, 39, `${t.before}: ${state.a1}:${state.b1}  →  ${t.after}: ${state.a2}:${state.b2}  (${t.change}: ${signDelta}${unitTxt ? " " + unitTxt : ""})`, 14, "#1e3a8a", 800, "middle");
  svg += r(520, 14, 262, 38, "#fef3c7", 10, "#f59e0b");
  svg += tx(651, 38, t.modes[mode], 12, "#92400e", 800, "middle");

  // Proportional aligned bars
  const maxParts = Math.max(
    sol.alignedBefore[0],
    sol.alignedBefore[1],
    sol.alignedAfter[0],
    sol.alignedAfter[1],
    1
  );
  const barW = 410;
  const drawRow = (y, pA, pB, tag, mMult, showAligned) => {
    const aShow = showAligned ? pA : (tag === t.before ? state.a1 : state.a2);
    const bShow = showAligned ? pB : (tag === t.before ? state.b1 : state.b2);
    const denMax = showAligned ? maxParts : Math.max(state.a1, state.b1, state.a2, state.b2, 1);
    const wA = Math.max(18, (aShow / denMax) * barW);
    const wB = Math.max(18, (bShow / denMax) * barW);

    svg += tx(24, y + 20, `${tag}${showAligned && mMult > 1 ? ` (×${mMult})` : ""}`, 13, "#0f172a", 800, "start");
    // A bar
    svg += r(154, y, wA, 24, "#bfdbfe", 5, "#2563eb");
    const tA = Math.min(20, aShow);
    for (let k = 1; k < tA; k++) svg += ln(154 + (k / aShow) * wA, y + 2, 154 + (k / aShow) * wA, y + 22, "#2563eb", 1);
    svg += tx(154 + wA + 10, y + 17, `${labelA}: ${aShow}`, 13, "#1e3a8a", 800, "start");

    // B bar
    svg += r(154, y + 30, wB, 24, "#99f6e4", 5, "#0d9488");
    const tB = Math.min(20, bShow);
    for (let k = 1; k < tB; k++) svg += ln(154 + (k / bShow) * wB, y + 32, 154 + (k / bShow) * wB, y + 52, "#0d9488", 1);
    svg += tx(154 + wB + 10, y + 47, `${labelB}: ${bShow}`, 13, "#0f766e", 800, "start");
  };

  drawRow(74, sol.alignedBefore[0], sol.alignedBefore[1], t.before, sol.m1, step >= 2);
  drawRow(152, sol.alignedAfter[0], sol.alignedAfter[1], t.after, sol.m2, step >= 2);

  // Bottom 4 reasoning stage cards
  svg += ln(20, 224, 780, 224, "#cbd5e1", 1);
  const invSummary =
    mode === "single_constant"
      ? `${cfg.keepSide === "A" ? labelA : labelB}: ${sol.invariantBeforeParts} → ${sol.invariantAfterParts}`
      : mode === "constant_sum"
      ? `${t.sum}: ${sol.invariantBeforeParts} → ${sol.invariantAfterParts}`
      : `${t.diff}: ${sol.invariantBeforeParts} → ${sol.invariantAfterParts}`;

  const cards = [
    { hdr: `${t.before} / ${t.after}`, body: `${state.a1}:${state.b1} → ${state.a2}:${state.b2}` },
    { hdr: t.modes[mode].replace(/^\d+\.\s*/, ""), body: invSummary },
    { hdr: t.aligned, body: `${sol.alignedBefore[0]}:${sol.alignedBefore[1]} → ${sol.alignedAfter[0]}:${sol.alignedAfter[1]}` },
    { hdr: `${t.unitVal} = ${sol.unitStr}`, body: `${t.before}: ${sol.beforeAStr}, ${sol.beforeBStr}` }
  ];

  cards.forEach((c, idx) => {
    const cx = 20 + idx * 192;
    const open = idx <= step;
    const last = idx === 3 && open;
    svg += r(cx, 238, 182, 100, open ? (last ? "#dcfce7" : "#ffffff") : "#f1f5f9", 10, open ? (last ? "#16a34a" : "#2563eb") : "#cbd5e1");
    svg += tx(cx + 91, 264, `Q${idx + 1} · ${c.hdr.slice(0, 22)}`, 11, open ? "#475569" : "#94a3b8", 700, "middle");
    svg += tx(cx + 91, 298, open ? c.body : "?", Math.min(16, Math.max(12, 162 / Math.max(4, c.body.length * 0.62))), open ? "#0f172a" : "#64748b", 800, "middle");
  });

  return svg + "</svg>";
}

export function createRatioInvariantModel(root, binding, locale = "kaa", onChange = () => {}) {
  const p = binding?.initialParams;
  if (!p) throw new Error("bad MOD-RATIO-INVARIANT params");
  const t = trR[locale] || trR.kaa;
  const presets = Array.isArray(p.presets) && p.presets.length ? p.presets : null;

  const initFrom = (cfg, presetIndex = 0) => ({
    presetIndex,
    mode: cfg.mode || p.mode || "single_constant",
    step: Number.isInteger(cfg.initialStep) ? Math.max(0, Math.min(3, cfg.initialStep)) : 0,
    a1: Number(cfg.a1 ?? 2),
    b1: Number(cfg.b1 ?? 3),
    a2: Number(cfg.a2 ?? 4),
    b2: Number(cfg.b2 ?? 3),
    c1: Number(cfg.c1 ?? 0),
    delta: Number(cfg.delta ?? 12),
    factor: Number(cfg.factor ?? 1),
    keepSide: cfg.keepSide || p.keepSide || "B"
  });

  let state = initFrom(presets ? presets[0] : p, 0);
  let errorText = "";
  let dead = false;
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
    onChange({ ...state });
  }

  function render() {
    if (dead) return;
    root.replaceChildren();
    root.classList.add("model", "ch07-model", "g6-ratio-model");

    errorText = "";
    const curMode = state.mode;
    let calc = null;
    try {
      if (["single_constant", "constant_sum", "constant_difference"].includes(curMode)) {
        calc = solveBeforeAfterInvariant(state);
      } else if (curMode === "table_scale") {
        simplifyRatio([state.a1, state.b1]);
      } else if (curMode === "divide_ratio") {
        divideTotalInRatio(state.delta, state.c1 > 0 ? [state.a1, state.b1, state.c1] : [state.a1, state.b1]);
      } else if (curMode === "unit_convert") {
        const curCfg = presets ? presets[Math.min(state.presetIndex || 0, presets.length - 1)] : p;
        convertAndSimplifyUnitRatio(state.a1, curCfg.scale1 || 1, state.b1, curCfg.scale2 || 100);
      }
    } catch (err) {
      errorText = t[err.code] || t.errNoSolution;
    }

    const visual = el("div", "", root, "ch07-visual");
    visual.innerHTML = ratioInvariantSvg(p, state, locale);
    el("p", t.hint, root, "decimal-hint");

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
        state = initFrom(presets[idx], idx);
        emit();
      };
    }

    if (p.allowModeSwitch !== false) {
      const mLab = el("label", `${t.mode}: `, controls);
      const mSel = el("select", "", mLab);
      mSel.setAttribute("aria-label", t.mode);
      for (const mk of RATIO_MODES) {
        const op = el("option", t.modes[mk], mSel);
        op.value = mk;
      }
      mSel.value = state.mode;
      mSel.onchange = () => {
        state = { ...state, mode: mSel.value };
        emit();
      };
    }

    if (["single_constant", "constant_sum", "constant_difference"].includes(curMode)) {
      const stepBtn = el("button", `${t.step} · ${state.step + 1}/4`, controls);
      stepBtn.type = "button";
      stepBtn.disabled = state.step >= 3 || Boolean(errorText);
      stepBtn.onclick = () => {
        state = { ...state, step: Math.min(3, state.step + 1) };
        emit();
      };
    }

    const resetBtn = el("button", t.reset, controls);
    resetBtn.type = "button";
    resetBtn.onclick = () => {
      state = initFrom(presets ? presets[0] : p, 0);
      emit();
    };

    if (p.allowCustomInputs !== false) {
      const bar = el("div", "", root, "g6-fracdiv-inputs");
      const addNum = (grp, key, lbl, minV, maxV) => {
        const lb = el("label", `${lbl} `, grp);
        const inp = d.createElement("input");
        inp.type = "number";
        inp.min = String(minV);
        inp.max = String(maxV);
        inp.value = String(state[key]);
        inp.className = "g6-alg-num";
        inp.setAttribute("aria-label", lbl);
        inp.onchange = () => {
          const v = Math.trunc(Number(inp.value));
          if (!Number.isFinite(v)) return;
          state = { ...state, [key]: Math.max(minV, Math.min(maxV, v)) };
          emit();
        };
        lb.append(inp);
      };

      const g1 = el("div", "", bar, "g6-fracdiv-grp");
      if (curMode === "table_scale") {
        addNum(g1, "a1", "a", 0, 100);
        addNum(g1, "b1", "b", 0, 100);
        addNum(g1, "factor", t.factor, 1, 12);
      } else if (curMode === "divide_ratio") {
        addNum(g1, "a1", "A", 0, 50);
        addNum(g1, "b1", "B", 0, 50);
        addNum(g1, "delta", t.total, 1, 10000);
      } else if (curMode === "unit_convert") {
        addNum(g1, "a1", "A", 0, 5000);
        addNum(g1, "b1", "B", 0, 5000);
      } else {
        el("strong", `${t.before}: `, g1);
        addNum(g1, "a1", "A₁", 0, 40);
        addNum(g1, "b1", "B₁", 0, 40);
        const g2 = el("div", "", bar, "g6-fracdiv-grp");
        el("strong", `${t.after}: `, g2);
        addNum(g2, "a2", "A₂", 0, 40);
        addNum(g2, "b2", "B₂", 0, 40);
        addNum(g2, "delta", t.change, -500, 500);
      }
    }

    const status = el("div", errorText, root, errorText ? "g6-alg-status bad" : "g6-alg-status");
    status.setAttribute("role", "status");

    if (calc) {
      const ledger = el("div", "", root, "ch07-ledger");
      const s1 = el("div", "", ledger, "ch07-ledger-step");
      el("span", `${t.unitVal}: `, s1);
      el("strong", calc.unitStr, s1);
      const s2 = el("div", "", ledger, "ch07-ledger-step");
      el("span", `${t.before}: `, s2);
      el("strong", `${calc.beforeAStr} / ${calc.beforeBStr}`, s2);
      const s3 = el("div", "", ledger, "ch07-ledger-step");
      el("span", `${t.after}: `, s3);
      el("strong", `${calc.afterAStr} / ${calc.afterBStr}`, s3);
    }
  }

  render();
  return {
    getState: () => ({ ...state }),
    setState(s) {
      if (!s || typeof s !== "object") return false;
      for (const f of ["a1", "b1", "a2", "b2", "delta", "factor"]) {
        if (s[f] !== undefined && (!Number.isInteger(s[f]) || s[f] < -10000 || s[f] > 10000)) return false;
      }
      if (s.step !== undefined && (!Number.isInteger(s.step) || s.step < 0 || s.step > 3)) return false;
      if (s.mode !== undefined && !RATIO_MODES.includes(s.mode)) return false;
      state = {
        presetIndex: Number.isInteger(s.presetIndex) ? Math.max(0, s.presetIndex) : 0,
        mode: s.mode || state.mode,
        step: s.step ?? 0,
        a1: s.a1 ?? state.a1,
        b1: s.b1 ?? state.b1,
        a2: s.a2 ?? state.a2,
        b2: s.b2 ?? state.b2,
        c1: s.c1 ?? state.c1,
        delta: s.delta ?? state.delta,
        factor: s.factor ?? state.factor,
        keepSide: s.keepSide || state.keepSide
      };
      render();
      return true;
    },
    reset() {
      state = initFrom(presets ? presets[0] : p, 0);
      emit();
    },
    exportSvg() {
      return root.querySelector("svg")?.outerHTML || null;
    },
    destroy() {
      dead = true;
      root.replaceChildren();
      root.classList.remove("model", "ch07-model", "g6-ratio-model");
    }
  };
}
