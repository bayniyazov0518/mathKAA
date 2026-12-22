// MathKAA SAB-030: Grade 6 Chapter IV Percentage Change & Successive Multipliers Model (MOD-PERC-CHANGE).
// Exact BigInt rational arithmetic, bounded SVG geometry, zero eval/Function, KAADoska sanitizer safe.

export class PercentError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code;
  }
}

export const PERC_MODES = [
  "increase",
  "decrease",
  "pct_change",
  "reverse_inc",
  "reverse_dec",
  "successive"
];

const trP = {
  kaa: {
    mode: "Esaplaw túri",
    preset: "Mısal",
    step: "Qádem",
    reset: "Qayta baslaw",
    origLabel: "Dáslepki (100%)",
    finalLabel: "Nátiyje",
    pctLabel: "Payız (%)",
    pct2Label: "2-ózgeris (%)",
    pctChangeOut: "Payızlıq ózgeris",
    factorLabel: "Kóbeytiwshi",
    onePctLabel: "1% mánisi",
    deltaLabel: "Ózgeris muǵdarı",
    incWord: "Ósiw",
    decWord: "Kemeyiw",
    zeroWord: "Ózgermedi (0%)",
    exactEq: "Anıq mánis",
    approxEq: "Shama menen (0,01)",
    baseRef: "Tiykarǵı sanaq (100%)",
    hint: "Dáslepki san menen payızdı ózgertip, tiykarǵı 100% muǵdarına qarap nátiyjeni tekseriń.",
    errZeroBase: "Qáte: Tiykarǵı (100%) muǵdar 0 bolıwı múmkin emes!",
    errZeroMultiplier: "Qáte: 100% kemeyiwden (× 0) dáslepki muǵdardı bir mánisli tiklew múmkin emes!",
    errExceeds100Drop: "Qáte: Ápiwayı muǵdar 100% ten artıq kemeye almaydı!",
    errNegQuantity: "Qáte: Muǵdar teris san bolmawı shárt!",
    errInvalidInput: "Qáte: Jaramsız san kiritildi!",
    modes: {
      increase: "p% ke ósiw",
      decrease: "p% ke kemeyiw",
      pct_change: "Ózgeris payızın tabıw",
      reverse_inc: "Keri (+p% ten 100% ke)",
      reverse_dec: "Keri (−p% ten 100% ke)",
      successive: "Izbe-iz ózgeris"
    }
  },
  uz: {
    mode: "Hisoblash turi",
    preset: "Misol",
    step: "Qadam",
    reset: "Qayta boshlash",
    origLabel: "Boshlang‘ich (100%)",
    finalLabel: "Natija",
    pctLabel: "Foiz (%)",
    pct2Label: "2-o‘zgarish (%)",
    pctChangeOut: "Foizli o‘zgarish",
    factorLabel: "Ko‘paytirgich",
    onePctLabel: "1% qiymati",
    deltaLabel: "O‘zgarish miqdori",
    incWord: "O‘sish",
    decWord: "Kamayish",
    zeroWord: "O‘zgarmadi (0%)",
    exactEq: "Aniq qiymat",
    approxEq: "Taxminan (0,01)",
    baseRef: "Tayanch qiymat (100%)",
    hint: "Boshlang‘ich son va foizni o‘zgartirib, 100% tayanch miqdori bilan taqqoslang.",
    errZeroBase: "Xato: Tayanch (100%) miqdor 0 bo‘lishi mumkin emas!",
    errZeroMultiplier: "Xato: 100% kamayishdan (× 0) boshlang‘ich sonni tiklab bo‘lmaydi!",
    errExceeds100Drop: "Xato: Oddiy miqdor 100% dan ortiq kamaya olmaydi!",
    errNegQuantity: "Xato: Miqdor manfiy bo‘lmasligi kerak!",
    errInvalidInput: "Xato: Yaroqsiz son kiritildi!",
    modes: {
      increase: "p% ga oshirish",
      decrease: "p% ga kamaytirish",
      pct_change: "O‘zgarish foizini topish",
      reverse_inc: "Teskari (+p% dan)",
      reverse_dec: "Teskari (−p% dan)",
      successive: "Ketma-ket o‘zgarish"
    }
  },
  ru: {
    mode: "Режим расчёта",
    preset: "Пример",
    step: "Шаг",
    reset: "Сбросить",
    origLabel: "Исходное (100%)",
    finalLabel: "Итог",
    pctLabel: "Процент (%)",
    pct2Label: "2-е изменение (%)",
    pctChangeOut: "Изменение (%)",
    factorLabel: "Множитель",
    onePctLabel: "Значение 1%",
    deltaLabel: "Величина сдвига",
    incWord: "Рост",
    decWord: "Снижение",
    zeroWord: "Без изменений (0%)",
    exactEq: "Точное значение",
    approxEq: "Приближённо (0,01)",
    baseRef: "База сравнения (100%)",
    hint: "Изменяйте исходное число и процент, отслеживая базу 100% и множитель.",
    errZeroBase: "Ошибка: базовая величина (100%) не может быть равна 0!",
    errZeroMultiplier: "Ошибка: при снижении на 100% (× 0) восстановить исходное число невозможно!",
    errExceeds100Drop: "Ошибка: снижение для неотрицательной величины не может превышать 100%!",
    errNegQuantity: "Ошибка: величина не может быть отрицательной!",
    errInvalidInput: "Ошибка: введено некорректное число!",
    modes: {
      increase: "Увеличение на p%",
      decrease: "Уменьшение на p%",
      pct_change: "Найти % изменения",
      reverse_inc: "Обратная (после +p%)",
      reverse_dec: "Обратная (после −p%)",
      successive: "Последовательные %"
    }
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

export function normalizeRat(n, d = 1n) {
  const nb = BigInt(n);
  const db = BigInt(d);
  if (db === 0n) throw new PercentError("errZeroBase");
  const sign = db < 0n ? -1n : 1n;
  const sn = nb * sign;
  const sd = db * sign;
  if (sn === 0n) return [0n, 1n];
  const g = gcdBig(sn, sd);
  return [sn / g, sd / g];
}

export function parseDecimalRat(val) {
  if (typeof val === "number") {
    if (!Number.isFinite(val)) throw new PercentError("errInvalidInput");
    val = String(Number(val.toFixed(6)));
  }
  if (typeof val !== "string") throw new PercentError("errInvalidInput");
  const clean = val.trim().replace(/\s+/g, "").replace(",", ".");
  if (!/^-?\d+(?:\.\d{1,6})?$/.test(clean)) throw new PercentError("errInvalidInput");
  const neg = clean.startsWith("-");
  const body = neg ? clean.slice(1) : clean;
  const [ip, fp = ""] = body.split(".");
  const den = 10n ** BigInt(fp.length);
  const num = BigInt(ip + fp) * (neg ? -1n : 1n);
  return normalizeRat(num, den);
}

export function mulRat(a, b) {
  return normalizeRat(a[0] * b[0], a[1] * b[1]);
}

export function divRat(a, b) {
  if (b[0] === 0n) throw new PercentError("errZeroMultiplier");
  return normalizeRat(a[0] * b[1], a[1] * b[0]);
}

export function addRat(a, b) {
  return normalizeRat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
}

export function subRat(a, b) {
  return normalizeRat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
}

export function formatRatDisplay(rat) {
  const [n, d] = normalizeRat(rat[0], rat[1]);
  if (d === 1n) {
    return { isExact: true, text: String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "), rawNum: Number(n) };
  }
  let tmp = d;
  while (tmp % 2n === 0n) tmp /= 2n;
  while (tmp % 5n === 0n) tmp /= 5n;
  const absN = n < 0n ? -n : n;
  const sign = n < 0n ? "-" : "";
  if (tmp === 1n) {
    // Exact terminating decimal expansion via integer division on 10^k
    let scale = 0n;
    let p10 = 1n;
    while (p10 % d !== 0n && scale < 12n) {
      scale++;
      p10 *= 10n;
    }
    const scaled = (absN * p10) / d;
    const s = String(scaled).padStart(Number(scale) + 1, "0");
    const ip = s.slice(0, -Number(scale)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    const fp = s.slice(-Number(scale)).replace(/0+$/, "");
    return { isExact: true, text: fp ? `${sign}${ip},${fp}` : `${sign}${ip}`, rawNum: Number(n) / Number(d) };
  }
  const scaled100 = (absN * 100n + d / 2n) / d;
  const ip = String(scaled100 / 100n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const fp = String(scaled100 % 100n).padStart(2, "0");
  return {
    isExact: false,
    text: `${sign}${ip},${fp}`,
    fracText: `${n}/${d}`,
    rawNum: Number(n) / Number(d)
  };
}

export function percentOf(percent, total) {
  const p = parseDecimalRat(percent);
  const t = parseDecimalRat(total);
  if (p[0] < 0n || t[0] < 0n) throw new PercentError("errNegQuantity");
  const rate = divRat(p, [100n, 1n]);
  const amount = mulRat(rate, t);
  return {
    rate,
    amount,
    formatted: formatRatDisplay(amount)
  };
}

export function whatPercent(part, whole) {
  const a = parseDecimalRat(part);
  const b = parseDecimalRat(whole);
  if (a[0] < 0n || b[0] < 0n) throw new PercentError("errNegQuantity");
  if (b[0] === 0n) throw new PercentError("errZeroBase");
  const pct = mulRat(divRat(a, b), [100n, 1n]);
  return {
    pct,
    formatted: formatRatDisplay(pct)
  };
}

export function applyPercentChange(orig, pct, dir = "increase") {
  const a = parseDecimalRat(orig);
  const p = parseDecimalRat(pct);
  if (a[0] < 0n) throw new PercentError("errNegQuantity");
  if (p[0] < 0n) throw new PercentError("errInvalidInput");
  if (dir !== "increase" && dir !== "decrease") throw new PercentError("errInvalidInput");
  if (dir === "decrease" && p[0] > 100n * p[1]) throw new PercentError("errExceeds100Drop");
  const rate = divRat(p, [100n, 1n]);
  const factor = dir === "increase" ? addRat([1n, 1n], rate) : subRat([1n, 1n], rate);
  const delta = mulRat(a, rate);
  const finalVal = mulRat(a, factor);
  return {
    orig: a,
    pct: p,
    factor,
    delta: dir === "increase" ? delta : [-delta[0], delta[1]],
    finalVal,
    onePct: divRat(a, [100n, 1n]),
    formattedOrig: formatRatDisplay(a),
    formattedFactor: formatRatDisplay(factor),
    formattedDelta: formatRatDisplay(delta),
    formattedFinal: formatRatDisplay(finalVal),
    formattedOnePct: formatRatDisplay(divRat(a, [100n, 1n]))
  };
}

export function computePercentChange(orig, nextVal) {
  const a = parseDecimalRat(orig);
  const b = parseDecimalRat(nextVal);
  if (a[0] < 0n || b[0] < 0n) throw new PercentError("errNegQuantity");
  if (a[0] === 0n) throw new PercentError("errZeroBase");
  const diff = subRat(b, a);
  const signedPct = mulRat(divRat(diff, a), [100n, 1n]);
  const absPct = [signedPct[0] < 0n ? -signedPct[0] : signedPct[0], signedPct[1]];
  const direction = diff[0] > 0n ? "increase" : diff[0] < 0n ? "decrease" : "zero";
  return {
    orig: a,
    nextVal: b,
    diff,
    signedPct,
    absPct,
    direction,
    formattedOrig: formatRatDisplay(a),
    formattedNext: formatRatDisplay(b),
    formattedDiff: formatRatDisplay(diff),
    formattedPct: formatRatDisplay(absPct)
  };
}

export function reversePercentChange(finalVal, pct, dir = "increase") {
  const b = parseDecimalRat(finalVal);
  const p = parseDecimalRat(pct);
  if (b[0] < 0n) throw new PercentError("errNegQuantity");
  if (p[0] < 0n) throw new PercentError("errInvalidInput");
  if (dir !== "increase" && dir !== "decrease") throw new PercentError("errInvalidInput");
  if (dir === "decrease" && p[0] > 100n * p[1]) throw new PercentError("errExceeds100Drop");
  if (dir === "decrease" && p[0] === 100n * p[1]) throw new PercentError("errZeroMultiplier");
  const rate = divRat(p, [100n, 1n]);
  const factor = dir === "increase" ? addRat([1n, 1n], rate) : subRat([1n, 1n], rate);
  const orig = divRat(b, factor);
  const delta = subRat(b, orig);
  const factorPct = mulRat(factor, [100n, 1n]);
  return {
    orig,
    finalVal: b,
    pct: p,
    factor,
    factorPct,
    delta,
    onePct: divRat(orig, [100n, 1n]),
    formattedOrig: formatRatDisplay(orig),
    formattedFinal: formatRatDisplay(b),
    formattedFactor: formatRatDisplay(factor),
    formattedFactorPct: formatRatDisplay(factorPct),
    formattedOnePct: formatRatDisplay(divRat(orig, [100n, 1n]))
  };
}

export function successivePercentChanges(orig, changes) {
  const a = parseDecimalRat(orig);
  if (a[0] < 0n) throw new PercentError("errNegQuantity");
  if (!Array.isArray(changes) || changes.length === 0 || changes.length > 6) {
    throw new PercentError("errInvalidInput");
  }
  let cur = a;
  let totalFactor = [1n, 1n];
  const steps = [];
  for (const ch of changes) {
    const sp = parseDecimalRat(ch);
    if (sp[0] < -100n * sp[1]) throw new PercentError("errExceeds100Drop");
    const stepFactor = addRat([1n, 1n], divRat(sp, [100n, 1n]));
    cur = mulRat(cur, stepFactor);
    totalFactor = mulRat(totalFactor, stepFactor);
    steps.push({
      signedPct: sp,
      stepFactor,
      afterVal: cur,
      formattedVal: formatRatDisplay(cur),
      formattedFactor: formatRatDisplay(stepFactor)
    });
  }
  const netPct = mulRat(subRat(totalFactor, [1n, 1n]), [100n, 1n]);
  return {
    orig: a,
    finalVal: cur,
    totalFactor,
    netPct,
    steps,
    formattedOrig: formatRatDisplay(a),
    formattedFinal: formatRatDisplay(cur),
    formattedTotalFactor: formatRatDisplay(totalFactor),
    formattedNetPct: formatRatDisplay(netPct)
  };
}

export function percentChangeSvg(params, state, locale = "kaa") {
  const t = trP[locale] || trP.kaa;
  const presets = Array.isArray(params.presets) && params.presets.length ? params.presets : null;
  const cfg = presets ? presets[Math.min(state.presetIndex || 0, presets.length - 1)] : params;
  const mode = state.mode || cfg.mode || params.mode || "increase";
  const unitTxt = cfg.unit?.[locale] || params.unit?.[locale] || "";
  const titleTxt = cfg.title?.[locale] || params.title?.[locale] || t.modes[mode] || mode;

  const r = (x, y, w, h, fill, rx = 6, stroke = "none") =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
  const tx = (x, y, s, size = 15, fill = "#0f172a", weight = 700, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
  const ln = (x1, y1, x2, y2, c = "#475569", w = 2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;

  let res;
  let errorCode = null;
  try {
    if (mode === "increase" || mode === "decrease") {
      res = applyPercentChange(state.a, state.p1, mode);
    } else if (mode === "pct_change") {
      res = computePercentChange(state.a, state.b);
    } else if (mode === "reverse_inc") {
      res = reversePercentChange(state.b, state.p1, "increase");
    } else if (mode === "reverse_dec") {
      res = reversePercentChange(state.b, state.p1, "decrease");
    } else if (mode === "successive") {
      res = successivePercentChanges(state.a, [state.p1, state.p2]);
    } else {
      throw new PercentError("errInvalidInput");
    }
  } catch (err) {
    errorCode = err.code || "errInvalidInput";
  }

  if (errorCode) {
    const msg = t[errorCode] || t.errInvalidInput;
    const al = esc(`${titleTxt} · ${msg}`.slice(0, 220));
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>` +
      r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1") +
      r(70, 120, 660, 108, "#fee2e2", 12, "#dc2626") +
      tx(400, 178, msg, 18, "#991b1b", 800, "middle") +
      `</svg>`
    );
  }

  const uSuffix = unitTxt ? ` ${unitTxt}` : "";
  const origNum = Number(res.orig[0]) / Number(res.orig[1]);
  const finalRat = mode === "pct_change" ? res.nextVal : res.finalVal;
  const finalNum = Number(finalRat[0]) / Number(finalRat[1]);
  const maxBar = Math.max(origNum, finalNum, 1);
  const maxW = 500;
  const origW = Math.max(8, (origNum / maxBar) * maxW);
  const finalW = finalNum === 0 ? 0 : Math.max(8, (finalNum / maxBar) * maxW);
  const step = Math.max(0, Math.min(2, Number(state.step || 0)));

  let headerExpr = "";
  let midStepLabel = "";
  let resultBadge = "";
  let stages = [];

  if (mode === "increase" || mode === "decrease") {
    const sgn = mode === "increase" ? "+" : "−";
    headerExpr = `${res.formattedOrig.text}${uSuffix} (${sgn}${formatRatDisplay(res.pct).text}%) = ${res.formattedFinal.text}${uSuffix}`;
    midStepLabel = `${t.factorLabel}: × ${res.formattedFactor.text}`;
    resultBadge = `${res.formattedFinal.isExact ? t.exactEq : t.approxEq}: ${res.formattedFinal.text}${uSuffix}`;
    stages = [
      { k: t.baseRef, v: `${res.formattedOrig.text}${uSuffix} (100%)` },
      { k: t.deltaLabel, v: `${sgn}${res.formattedDelta.text}${uSuffix}` },
      { k: t.finalLabel, v: `${res.formattedFinal.text}${uSuffix}` }
    ];
  } else if (mode === "pct_change") {
    const dirTxt = res.direction === "increase" ? `+${res.formattedPct.text}% (${t.incWord})` : res.direction === "decrease" ? `−${res.formattedPct.text}% (${t.decWord})` : t.zeroWord;
    headerExpr = `${res.formattedOrig.text}${uSuffix} → ${res.formattedNext.text}${uSuffix} : ${dirTxt}`;
    midStepLabel = `${t.deltaLabel}: ${res.formattedDiff.text}${uSuffix}`;
    resultBadge = `${res.formattedPct.isExact ? t.exactEq : t.approxEq}: ${dirTxt}`;
    stages = [
      { k: t.deltaLabel, v: `${res.formattedDiff.text}${uSuffix}` },
      { k: `÷ ${t.origLabel}`, v: `(${res.formattedDiff.text}) ÷ ${res.formattedOrig.text}` },
      { k: t.pctChangeOut, v: dirTxt }
    ];
  } else if (mode === "reverse_inc" || mode === "reverse_dec") {
    const sgn = mode === "reverse_inc" ? "+" : "−";
    headerExpr = `? (${sgn}${formatRatDisplay(res.pct).text}%) = ${res.formattedFinal.text}${uSuffix}  →  ${res.formattedOrig.text}${uSuffix}`;
    midStepLabel = `${res.formattedFactorPct.text}% = ${res.formattedFinal.text}${uSuffix}`;
    resultBadge = `${res.formattedOrig.isExact ? t.exactEq : t.approxEq}: ${res.formattedOrig.text}${uSuffix}`;
    stages = [
      { k: `${res.formattedFactorPct.text}%`, v: `${res.formattedFinal.text}${uSuffix}` },
      { k: t.onePctLabel, v: `${res.formattedOnePct.text}${uSuffix}` },
      { k: `${t.origLabel}`, v: `${res.formattedOrig.text}${uSuffix}` }
    ];
  } else {
    headerExpr = `${res.formattedOrig.text}${uSuffix} → [${state.p1 >= 0 ? "+" + state.p1 : state.p1}%, ${state.p2 >= 0 ? "+" + state.p2 : state.p2}%] = ${res.formattedFinal.text}${uSuffix}`;
    midStepLabel = `${t.factorLabel}: × ${res.formattedTotalFactor.text}`;
    resultBadge = `${t.pctChangeOut}: ${res.netPct[0] > 0n ? "+" : ""}${res.formattedNetPct.text}%`;
    stages = [
      { k: `${t.step} 1 (${state.p1}%)`, v: `${res.steps[0].formattedVal.text}${uSuffix}` },
      { k: `${t.step} 2 (${state.p2}%)`, v: `${res.steps[1].formattedVal.text}${uSuffix}` },
      { k: t.pctChangeOut, v: `${res.netPct[0] > 0n ? "+" : ""}${res.formattedNetPct.text}%` }
    ];
  }

  const al = esc(`${titleTxt} · ${headerExpr}`.slice(0, 220));
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${al}"><title>${al}</title>`;
  svg += r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1");

  // Header banners
  svg += r(20, 16, 480, 38, "#dbeafe", 10, "#2563eb");
  svg += tx(260, 40, headerExpr, Math.min(15, Math.max(11, 440 / Math.max(8, headerExpr.length * 0.56))), "#1e3a8a", 800, "middle");
  svg += r(514, 16, 266, 38, "#fef3c7", 10, "#f59e0b");
  svg += tx(647, 40, midStepLabel, 13, "#92400e", 800, "middle");

  // Bar 1: Original (100% reference)
  svg += tx(28, 86, `${t.origLabel}: ${res.formattedOrig.text}${uSuffix}`, 14, "#1e3a8a", 800, "start");
  svg += r(28, 94, origW, 38, "#bfdbfe", 6, "#2563eb");
  // Vertical 100% reference marker line
  const markX = 28 + origW;
  svg += ln(markX, 86, markX, 198, "#0f172a", 2);
  svg += tx(markX, 212, "100%", 12, "#0f172a", 800, "middle");

  // Bar 2: Final (highlight excess above 100% in Teal or drop shortfall in Amber)
  svg += tx(28, 152, `${t.finalLabel}: ${formatRatDisplay(finalRat).text}${uSuffix}`, 14, "#0f766e", 800, "start");
  if (finalNum >= origNum) {
    svg += r(28, 160, origW, 38, "#99f6e4", 6, "#0d9488");
    if (finalW > origW + 2) {
      svg += r(28 + origW, 160, finalW - origW, 38, "#a7f3d0", 4, "#059669");
    }
  } else {
    if (finalW > 0) svg += r(28, 160, finalW, 38, "#99f6e4", 6, "#0d9488");
    svg += r(28 + finalW, 160, Math.max(4, origW - finalW), 38, "#fef3c7", 4, "#f59e0b");
  }

  svg += tx(772, 134, resultBadge, 14, "#0f172a", 800, "end");

  // Bottom 3 reasoning stage cards
  svg += ln(20, 224, 780, 224, "#cbd5e1", 1);
  stages.forEach((st, idx) => {
    const cx = 24 + idx * 256;
    const open = idx <= step;
    const isFinal = idx === 2 && open;
    svg += r(cx, 240, 240, 98, open ? (isFinal ? "#dcfce7" : "#ffffff") : "#f1f5f9", 10, open ? (isFinal ? "#16a34a" : "#2563eb") : "#cbd5e1");
    svg += tx(cx + 120, 266, `Q${idx + 1} · ${st.k}`, 12, open ? "#475569" : "#94a3b8", 700, "middle");
    svg += tx(cx + 120, 304, open ? st.v : "?", Math.min(18, Math.max(13, 210 / Math.max(4, st.v.length * 0.62))), open ? "#0f172a" : "#64748b", 800, "middle");
  });

  return svg + "</svg>";
}

export function createPercentChangeModel(root, binding, locale = "kaa", onChange = () => {}) {
  const p = binding?.initialParams;
  if (!p) throw new Error("bad MOD-PERC-CHANGE params");
  const t = trP[locale] || trP.kaa;
  const presets = Array.isArray(p.presets) && p.presets.length ? p.presets : null;

  const initFrom = (cfg, presetIndex = 0) => ({
    presetIndex,
    mode: cfg.mode || p.mode || "increase",
    step: Number.isInteger(cfg.initialStep) ? Math.max(0, Math.min(2, cfg.initialStep)) : 0,
    a: Number(cfg.a ?? 200),
    b: Number(cfg.b ?? 240),
    p1: Number(cfg.p1 ?? 20),
    p2: Number(cfg.p2 ?? -20)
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

  function validateCurrent() {
    errorText = "";
    try {
      const m = state.mode;
      if (m === "increase" || m === "decrease") return { kind: "change", data: applyPercentChange(state.a, state.p1, m) };
      if (m === "pct_change") return { kind: "pct_change", data: computePercentChange(state.a, state.b) };
      if (m === "reverse_inc") return { kind: "rev", data: reversePercentChange(state.b, state.p1, "increase") };
      if (m === "reverse_dec") return { kind: "rev", data: reversePercentChange(state.b, state.p1, "decrease") };
      if (m === "successive") return { kind: "succ", data: successivePercentChanges(state.a, [state.p1, state.p2]) };
      throw new PercentError("errInvalidInput");
    } catch (err) {
      errorText = t[err.code] || t.errInvalidInput;
      return null;
    }
  }

  function render() {
    if (dead) return;
    root.replaceChildren();
    root.classList.add("model", "ch07-model", "g6-perc-model");

    const calc = validateCurrent();
    const visual = el("div", "", root, "ch07-visual");
    visual.innerHTML = percentChangeSvg(p, state, locale);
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
      for (const mk of PERC_MODES) {
        const op = el("option", t.modes[mk], mSel);
        op.value = mk;
      }
      mSel.value = state.mode;
      mSel.onchange = () => {
        state = { ...state, mode: mSel.value };
        emit();
      };
    }

    const stepBtn = el("button", `${t.step} · ${state.step + 1}/3`, controls);
    stepBtn.type = "button";
    stepBtn.disabled = state.step >= 2 || Boolean(errorText);
    stepBtn.onclick = () => {
      state = { ...state, step: Math.min(2, state.step + 1) };
      emit();
    };

    const resetBtn = el("button", t.reset, controls);
    resetBtn.type = "button";
    resetBtn.onclick = () => {
      state = initFrom(presets ? presets[0] : p, 0);
      emit();
    };

    if (p.allowCustomInputs !== false) {
      const bar = el("div", "", root, "g6-fracdiv-inputs");
      const addControl = (grp, key, lbl, minV, maxV, stepV = 1, withSlider = false, sMax = maxV) => {
        const lb = el("label", `${lbl} `, grp);
        const inp = d.createElement("input");
        inp.type = "number";
        inp.min = String(minV);
        inp.max = String(maxV);
        inp.step = String(stepV);
        inp.value = String(state[key]);
        inp.className = "g6-alg-num";
        inp.setAttribute("aria-label", lbl);
        inp.onchange = () => {
          const v = Number(inp.value);
          if (!Number.isFinite(v)) {
            errorText = t.errInvalidInput;
            render();
            return;
          }
          state = { ...state, [key]: v };
          emit();
        };
        lb.append(inp);
        if (withSlider) {
          const rng = d.createElement("input");
          rng.type = "range";
          rng.min = String(Math.max(0, minV));
          rng.max = String(sMax);
          rng.step = String(stepV);
          rng.value = String(Math.max(Math.max(0, minV), Math.min(sMax, state[key])));
          rng.className = "g6-perc-slider";
          rng.setAttribute("aria-label", `${lbl} slider`);
          rng.oninput = () => {
            state = { ...state, [key]: Number(rng.value) };
            emit();
          };
          lb.append(rng);
        }
      };

      const grp = el("div", "", bar, "g6-fracdiv-grp");
      const m = state.mode;
      if (m === "increase" || m === "decrease") {
        addControl(grp, "a", t.origLabel, 0, 1000000, 1, false);
        addControl(grp, "p1", t.pctLabel, 0, 1000, 0.5, true, m === "decrease" ? 100 : 250);
      } else if (m === "pct_change") {
        addControl(grp, "a", t.origLabel, 0, 1000000, 1, false);
        addControl(grp, "b", t.finalLabel, 0, 1000000, 1, false);
      } else if (m === "reverse_inc" || m === "reverse_dec") {
        addControl(grp, "b", t.finalLabel, 0, 1000000, 1, false);
        addControl(grp, "p1", t.pctLabel, 0, 1000, 0.5, true, m === "reverse_dec" ? 100 : 200);
      } else if (m === "successive") {
        addControl(grp, "a", t.origLabel, 0, 1000000, 1, false);
        addControl(grp, "p1", t.pctLabel, -100, 300, 1, false);
        addControl(grp, "p2", t.pct2Label, -100, 300, 1, false);
      }
    }

    const status = el("div", errorText, root, errorText ? "g6-alg-status bad" : "g6-alg-status");
    status.setAttribute("role", "status");

    if (calc) {
      const ledger = el("div", "", root, "ch07-ledger");
      if (calc.kind === "change") {
        const s1 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.factorLabel}: `, s1);
        el("strong", `× ${calc.data.formattedFactor.text}`, s1);
        const s2 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.finalLabel}: `, s2);
        el("strong", calc.data.formattedFinal.text, s2);
      } else if (calc.kind === "pct_change") {
        const s1 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.deltaLabel}: `, s1);
        el("strong", calc.data.formattedDiff.text, s1);
        const s2 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.pctChangeOut}: `, s2);
        el("strong", `${calc.data.formattedPct.text}%`, s2);
      } else if (calc.kind === "rev") {
        const s1 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.onePctLabel}: `, s1);
        el("strong", calc.data.formattedOnePct.text, s1);
        const s2 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.origLabel}: `, s2);
        el("strong", calc.data.formattedOrig.text, s2);
      } else if (calc.kind === "succ") {
        const s1 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.factorLabel}: `, s1);
        el("strong", `× ${calc.data.formattedTotalFactor.text}`, s1);
        const s2 = el("div", "", ledger, "ch07-ledger-step");
        el("span", `${t.finalLabel}: `, s2);
        el("strong", calc.data.formattedFinal.text, s2);
      }
    }
  }

  render();
  return {
    getState: () => ({ ...state }),
    setState(s) {
      if (!s || typeof s !== "object") return false;
      if (s.mode !== undefined && !PERC_MODES.includes(s.mode)) return false;
      if (s.step !== undefined && (!Number.isInteger(s.step) || s.step < 0 || s.step > 2)) return false;
      for (const f of ["a", "b", "p1", "p2"]) {
        if (s[f] !== undefined && (typeof s[f] !== "number" || !Number.isFinite(s[f]) || Math.abs(s[f]) > 1e7)) return false;
      }
      state = {
        presetIndex: Number.isInteger(s.presetIndex) ? Math.max(0, s.presetIndex) : 0,
        mode: s.mode || state.mode,
        step: s.step ?? 0,
        a: s.a ?? state.a,
        b: s.b ?? state.b,
        p1: s.p1 ?? state.p1,
        p2: s.p2 ?? state.p2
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
      root.classList.remove("model", "ch07-model", "g6-perc-model");
    }
  };
}
