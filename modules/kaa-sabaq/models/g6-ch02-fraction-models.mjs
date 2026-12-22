// MathKAA SAB-028: Grade 6 Chapter II Fraction Division interactive SVG model (MOD-FRAC-DIVIDE).
// Exact BigInt rational arithmetic, bounded SVG geometry, zero eval/Function, KAADoska sanitizer safe.

const trFD = {
  kaa: {
    dividend: "Bólingish",
    divisor: "Bóliwshi",
    whole: "Pútin",
    num: "Alım",
    den: "Bólim",
    mode: "Túsindiriw túri",
    preset: "Mısal",
    step: "Qádem",
    reset: "Qayta baslaw",
    modes: {
      measure: "Ólshew (neshe topar sıyadı?)",
      share: "Teń bólistiriw (÷ n)",
      bar: "Bólshek kesindisi",
      common_denom: "Ulıwma bólim",
      reciprocal: "Keri bólshekke kóbeytiw",
      mixed: "Aralas sanlar",
      simplify: "Qısqartıw hám nátiyje",
      scenario: "Ámeliy jaǵday"
    },
    errZeroDen: "Qáte: Bólimi 0 bolıwı múmkin emes!",
    errDivZero: "Anıqlanbaǵan: Nólge bóliw múmkin emes!",
    errRange: "San shegaradan asıp ketti.",
    exactEq: "Anıq mánis",
    approxLabel: "Shama menen",
    fullGroups: "Tolıq topar",
    partGroup: "Bólek úles",
    leftoverUnit: "Qaldıq muǵdar",
    reciprocalOf: "Keri bólshek",
    commonDenom: "Ulıwma bólim",
    cancelFactor: "Qısqartıw",
    zeroDividend: "Nóldi nólge teń emes sanǵa bóliw bárqulla 0 beredi.",
    hint: "Alım, bólim yamasa pútin bólekti ózgertip, qádemlerdi izertleń."
  },
  uz: {
    dividend: "Bo‘linuvchi",
    divisor: "Bo‘luvchi",
    whole: "Butun",
    num: "Surat",
    den: "Maxraj",
    mode: "Ko‘rsatish turi",
    preset: "Misol",
    step: "Qadam",
    reset: "Qayta boshlash",
    modes: {
      measure: "O‘lchash (nechta guruh sig‘adi?)",
      share: "Teng bo‘lish (÷ n)",
      bar: "Kasr kesmasi",
      common_denom: "Umumiy maxraj",
      reciprocal: "Teskari kasrga ko‘paytirish",
      mixed: "Aralash sonlar",
      simplify: "Qisqartirish va natija",
      scenario: "Amaliy masala"
    },
    errZeroDen: "Xato: Maxraj 0 bo‘lishi mumkin emas!",
    errDivZero: "Aniqlanmagan: Nolga bo‘lish mumkin emas!",
    errRange: "Son ruxsat etilgan oraliqdan chiqdi.",
    exactEq: "Aniq qiymat",
    approxLabel: "Taqriban",
    fullGroups: "To‘liq guruh",
    partGroup: "Qoldiq ulush",
    leftoverUnit: "Qoldiq miqdor",
    reciprocalOf: "Teskari kasr",
    commonDenom: "Umumiy maxraj",
    cancelFactor: "Qisqartirish",
    zeroDividend: "Nolni noldan farqli songa bo‘lish doimo 0 beradi.",
    hint: "Surat, maxraj yoki butun qismni o‘zgartirib, qadamlarni kuzating."
  },
  ru: {
    dividend: "Делимое",
    divisor: "Делитель",
    whole: "Целая",
    num: "Числитель",
    den: "Знаменатель",
    mode: "Режим модели",
    preset: "Пример",
    step: "Шаг",
    reset: "Сбросить",
    modes: {
      measure: "Измерение (сколько долей поместится?)",
      share: "Деление на равные части (÷ n)",
      bar: "Дробные ленты",
      common_denom: "Общий знаменатель",
      reciprocal: "Умножение на обратную дробь",
      mixed: "Смешанные числа",
      simplify: "Сокращение и ответ",
      scenario: "Практическая задача"
    },
    errZeroDen: "Ошибка: знаменатель не может быть равен 0!",
    errDivZero: "Не определено: деление на ноль невозможно!",
    errRange: "Значение выходит за допустимые пределы.",
    exactEq: "Точное значение",
    approxLabel: "Приближённо",
    fullGroups: "Полных групп",
    partGroup: "Доля группы",
    leftoverUnit: "Остаток величины",
    reciprocalOf: "Обратная дробь",
    commonDenom: "Общий знаменатель",
    cancelFactor: "Сокращение",
    zeroDividend: "При делении 0 на ненулевое число всегда получается 0.",
    hint: "Меняйте числитель, знаменатель или целую часть и открывайте шаги."
  }
};

export class FracDivError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const absBig = (n) => (n < 0n ? -n : n);
const gcdBig = (a, b) => {
  a = absBig(a);
  b = absBig(b);
  while (b !== 0n) [a, b] = [b, a % b];
  return a || 1n;
};
const lcmBig = (a, b) => {
  a = absBig(a);
  b = absBig(b);
  if (a === 0n || b === 0n) return 0n;
  return (a / gcdBig(a, b)) * b;
};

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
}

export function fmtComma(s) {
  return String(s).replace(/\./g, ",");
}

export function toImproperBig(operand) {
  const w = BigInt(Math.trunc(Number(operand?.whole ?? 0)));
  const n = BigInt(Math.trunc(Number(operand?.num ?? 0)));
  const d = BigInt(Math.trunc(Number(operand?.den ?? 1)));
  if (d === 0n) throw new FracDivError("errZeroDen", "zero denominator");
  const sign = (w < 0n ? -1n : 1n) * (d < 0n ? -1n : 1n) * (n < 0n && w === 0n ? -1n : 1n);
  const absNum = absBig(w) * absBig(d) + absBig(n);
  return [sign * absNum, absBig(d)];
}

export function normalizeRat(n, d) {
  if (d === 0n) throw new FracDivError("errZeroDen", "zero denominator");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcdBig(n, d);
  return [n / g, d / g];
}

export function formatExactFraction(n, d) {
  const [rn, rd] = normalizeRat(n, d);
  return rd === 1n ? String(rn) : `${rn}/${rd}`;
}

export function formatMixedFraction(n, d) {
  const [rn, rd] = normalizeRat(n, d);
  if (rd === 1n) return String(rn);
  const neg = rn < 0n;
  const an = absBig(rn);
  if (an < rd) return `${neg ? "−" : ""}${an}/${rd}`;
  const whole = an / rd;
  const rem = an % rd;
  return rem === 0n ? `${neg ? "−" : ""}${whole}` : `${neg ? "−" : ""}${whole} ${rem}/${rd}`;
}

export function formatDecimalStatus(n, d) {
  const [rn, rd] = normalizeRat(n, d);
  if (rd === 1n) return { isExact: true, text: String(rn) };
  let f = rd;
  for (const p of [2n, 5n]) while (f % p === 0n) f /= p;
  if (f === 1n) {
    let scale = 0;
    let k = 1n;
    while (k % rd !== 0n) {
      scale++;
      k *= 10n;
    }
    const digits = String((absBig(rn) * k) / rd).padStart(scale + 1, "0");
    return { isExact: true, text: `${rn < 0n ? "−" : ""}${digits.slice(0, -scale)},${digits.slice(-scale)}` };
  }
  // Exact up to 4 decimal places for display ONLY as explicitly labeled approximation
  const scaled = (absBig(rn) * 10000n) / rd;
  const intPart = scaled / 10000n;
  const decPart = String(scaled % 10000n).padStart(4, "0").replace(/0+$/, "") || "0";
  return { isExact: false, text: `${rn < 0n ? "−" : ""}${intPart},${decPart}...` };
}

export function divideFractionsExact(opA, opB) {
  const [aRaw, bRaw] = Array.isArray(opA) ? normalizeRat(BigInt(opA[0]), BigInt(opA[1])) : toImproperBig(opA);
  const [cRaw, dRaw] = Array.isArray(opB) ? normalizeRat(BigInt(opB[0]), BigInt(opB[1])) : toImproperBig(opB);
  const [a, b] = normalizeRat(aRaw, bRaw);
  const [c, d] = normalizeRat(cRaw, dRaw);
  if (c === 0n) throw new FracDivError("errDivZero", "division by zero");

  const [recNum, recDen] = normalizeRat(d, c);
  const unreducedNum = a * d;
  const unreducedDen = b * c;
  const [quotNum, quotDen] = normalizeRat(unreducedNum, unreducedDen);

  const gDiagAC = gcdBig(a, c);
  const gDiagBD = gcdBig(b, d);
  const commonDen = lcmBig(b, d);
  const aCommon = a * (commonDen / b);
  const cCommon = c * (commonDen / d);

  // Measurement group decomposition when both operands positive: how many full divisor groups + partial remainder
  const wholeGroups = quotNum >= 0n ? quotNum / quotDen : 0n;
  const remGroupNum = quotNum >= 0n ? quotNum % quotDen : 0n;
  const [leftoverMassNum, leftoverMassDen] =
    a >= 0n && c > 0n
      ? normalizeRat(a * d * quotDen - wholeGroups * quotDen * b * c, b * d * quotDen)
      : [0n, 1n];

  const exactStr = formatExactFraction(quotNum, quotDen);
  const mixedStr = formatMixedFraction(quotNum, quotDen);
  const decimal = formatDecimalStatus(quotNum, quotDen);

  return {
    dividend: [a, b],
    divisor: [c, d],
    reciprocal: [recNum, recDen],
    unreduced: unreducedDen < 0n ? [-unreducedNum, -unreducedDen] : [unreducedNum, unreducedDen],
    quotient: [quotNum, quotDen],
    diagCancelAC: gDiagAC,
    diagCancelBD: gDiagBD,
    commonDen,
    aCommon,
    cCommon,
    wholeGroups,
    remGroup: [remGroupNum, quotDen],
    leftoverMass: [leftoverMassNum, leftoverMassDen],
    exactStr,
    mixedStr,
    decimal,
    stages: buildDivisionStages(opA, opB, {
      dividend: [a, b],
      divisor: [c, d],
      reciprocal: [recNum, recDen],
      unreduced: unreducedDen < 0n ? [-unreducedNum, -unreducedDen] : [unreducedNum, unreducedDen],
      quotient: [quotNum, quotDen],
      exactStr,
      mixedStr
    })
  };
}

function opDisplay(op, imp) {
  if (!Array.isArray(op) && Number(op?.whole || 0) !== 0 && Number(op?.num || 0) !== 0) {
    return `${op.whole} ${Math.abs(op.num)}/${Math.abs(op.den)}`;
  }
  return imp[1] === 1n ? String(imp[0]) : `${imp[0]}/${imp[1]}`;
}

function buildDivisionStages(opA, opB, r) {
  const aTxt = opDisplay(opA, r.dividend);
  const bTxt = opDisplay(opB, r.divisor);
  const impA = r.dividend[1] === 1n ? `${r.dividend[0]}/1` : `${r.dividend[0]}/${r.dividend[1]}`;
  const recTxt = r.reciprocal[1] === 1n ? String(r.reciprocal[0]) : `${r.reciprocal[0]}/${r.reciprocal[1]}`;
  const unredTxt = r.unreduced[1] === 1n ? String(r.unreduced[0]) : `${r.unreduced[0]}/${r.unreduced[1]}`;
  const s1 = `${aTxt} ÷ ${bTxt}`;
  const s2 = `${impA} × ${recTxt}`;
  const s3 = `${unredTxt} = ${r.exactStr}`;
  const s4 = r.mixedStr;
  return [...new Set([s1, s2, s3, s4])];
}

export function fracDivideSvg(params, state, locale = "kaa") {
  const t = trFD[locale] || trFD.kaa;
  const presets = Array.isArray(params.presets) && params.presets.length ? params.presets : null;
  const cfg = presets ? presets[Math.min(state.presetIndex || 0, presets.length - 1)] : params;
  const mode = state.mode || cfg.mode || params.mode || "measure";

  const opA = { whole: state.aWhole, num: state.aNum, den: state.aDen };
  const opB = { whole: state.bWhole, num: state.bNum, den: state.bDen };
  const titleText = cfg.title?.[locale] || params.title?.[locale] || t.modes[mode] || t.modes.measure;

  const r = (x, y, w, h, fill, rx = 6, stroke = "none") =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
  const tx = (x, y, s, size = 16, fill = "#0f172a", weight = 700, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
  const ln = (x1, y1, x2, y2, c = "#475569", w = 2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;

  let res;
  try {
    res = divideFractionsExact(opA, opB);
  } catch (err) {
    const msg = t[err.code] || t.errDivZero;
    const a11yErr = esc(`${titleText} · ${msg}`.slice(0, 220));
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="350" viewBox="0 0 800 350" role="img" aria-label="${a11yErr}"><title>${a11yErr}</title>` +
      r(1, 1, 798, 348, "#f8fafc", 14, "#cbd5e1") +
      r(90, 120, 620, 96, "#fee2e2", 12, "#dc2626") +
      tx(400, 175, msg, 20, "#991b1b", 800, "middle") +
      `</svg>`
    );
  }

  const exprBanner = `${opDisplay(opA, res.dividend)} ÷ ${opDisplay(opB, res.divisor)} = ${res.mixedStr}`;
  const a11yText = esc(`${titleText} · ${exprBanner}`.slice(0, 220));

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${a11yText}"><title>${a11yText}</title>`;
  svg += r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1");

  // Top equation header strip
  svg += r(24, 14, 340, 42, "#dbeafe", 10, "#2563eb");
  svg += tx(194, 41, exprBanner, Math.min(22, Math.max(14, 310 / Math.max(8, exprBanner.length * 0.65))), "#1e3a8a", 800, "middle");
  svg += tx(776, 40, t.modes[mode] || titleText, 15, "#475569", 700, "end");

  const aVal = Number(res.dividend[0]) / Number(res.dividend[1]);
  const bVal = Number(res.divisor[0]) / Number(res.divisor[1]);

  if (mode === "share" && res.divisor[1] === 1n && res.divisor[0] >= 1n && res.divisor[0] <= 12n && res.dividend[0] >= 0n && res.dividend[1] <= 12n && res.dividend[0] <= res.dividend[1] * 2n) {
    // Visual 2D area-grid sharing: columns = denominator, rows = whole divisor n
    const cols = Number(res.dividend[1]);
    const filledCols = Number(res.dividend[0]);
    const rows = Number(res.divisor[0]);
    const gw = 360;
    const gh = 168;
    const gx = 75;
    const gy = 84;
    const cellW = gw / Math.max(1, cols);
    const cellH = gh / Math.max(1, rows);
    if (cols * rows <= 60) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const inDividend = col < filledCols;
          const inFirstShare = row === 0 && inDividend;
          const fill = inFirstShare ? "#0d9488" : inDividend ? "#93c5fd" : "#e2e8f0";
          svg += r(gx + col * cellW, gy + row * cellH, cellW - 1.5, cellH - 1.5, fill, 2, "#64748b");
        }
      }
    } else {
      svg += r(gx, gy, gw, gh, "#dbeafe", 8, "#2563eb");
    }
    svg += tx(gx + gw / 2, gy - 10, `${res.dividend[0]}/${res.dividend[1]}`, 16, "#2563eb", 700, "middle");
    svg += tx(gx - 14, gy + gh / 2 + 5, `÷ ${rows}`, 18, "#0f172a", 800, "end");

    // Explanatory right card
    svg += r(475, 86, 295, 164, "#ffffff", 12, "#0d9488");
    svg += tx(622, 122, `${opDisplay(opA, res.dividend)} × 1/${rows}`, 22, "#1e3a8a", 800, "middle");
    svg += tx(622, 162, `= ${res.unreduced[0]}/${res.unreduced[1]}`, 20, "#475569", 700, "middle");
    svg += r(520, 184, 204, 48, "#ccfbf1", 9, "#0d9488");
    svg += tx(622, 215, `${res.mixedStr}`, 24, "#0f766e", 800, "middle");
  } else if (mode === "common_denom" && res.commonDen <= 36n && res.aCommon >= 0n && res.aCommon <= 48n && res.cCommon <= 48n) {
    // Common-denominator grid alignment
    const L = Number(res.commonDen);
    const maxUnits = Math.max(L, Number(res.aCommon), Number(res.cCommon));
    const gridW = 680;
    const ux = 60;
    const cw = gridW / Math.max(1, maxUnits);
    const drawStrip = (y, count, col, soft, lbl) => {
      svg += tx(ux, y - 8, lbl, 15, col, 800, "start");
      for (let i = 0; i < maxUnits; i++) {
        const fill = i < count ? soft : "#f1f5f9";
        const stroke = i < count ? col : "#cbd5e1";
        svg += r(ux + i * cw, y, Math.max(4, cw - 1.5), 42, fill, 3, stroke);
      }
    };
    drawStrip(94, Number(res.aCommon), "#2563eb", "#bfdbfe", `${opDisplay(opA, res.dividend)} = ${res.aCommon}/${L}`);
    drawStrip(172, Number(res.cCommon), "#0d9488", "#99f6e4", `${opDisplay(opB, res.divisor)} = ${res.cCommon}/${L}`);
    svg += r(150, 232, 500, 40, "#fef3c7", 9, "#d97706");
    svg += tx(400, 258, `${res.aCommon}/${L} ÷ ${res.cCommon}/${L} = ${res.aCommon} ÷ ${res.cCommon} = ${res.mixedStr}`, 17, "#92400e", 800, "middle");
  } else if (mode === "reciprocal" || mode === "simplify" || mode === "mixed" || aVal <= 0 || bVal <= 0) {
    // Visual transformation cards: Dividend ÷ Divisor -> Multiply by Reciprocal -> Cancel/Reduce -> Result
    const cards = [
      { top: t.dividend, val: opDisplay(opA, res.dividend), fill: "#dbeafe", bd: "#2563eb", fg: "#1e3a8a" },
      { top: t.reciprocalOf, val: `× ${res.reciprocal[1] === 1n ? res.reciprocal[0] : `${res.reciprocal[0]}/${res.reciprocal[1]}`}`, fill: "#ccfbf1", bd: "#0d9488", fg: "#0f766e" },
      { top: t.cancelFactor, val: `${res.unreduced[0]}/${res.unreduced[1]}`, fill: "#f1f5f9", bd: "#64748b", fg: "#334155" },
      { top: t.exactEq, val: res.mixedStr, fill: "#fef3c7", bd: "#d97706", fg: "#92400e" }
    ];
    cards.forEach((c, idx) => {
      const cx = 32 + idx * 190;
      svg += r(cx, 92, 166, 132, c.fill, 12, c.bd);
      svg += tx(cx + 83, 122, c.top, 13, c.fg, 700, "middle");
      svg += tx(cx + 83, 174, c.val, Math.min(24, Math.max(14, 150 / Math.max(3, c.val.length * 0.68))), c.fg, 800, "middle");
      if (idx < cards.length - 1) {
        svg += tx(cx + 178, 164, idx === 0 ? "→" : "=", 22, "#d97706", 800, "middle");
      }
    });
    const detailTxt = res.decimal.isExact
      ? (res.exactStr === res.decimal.text ? `${t.exactEq}: ${res.exactStr}` : `${t.exactEq}: ${res.exactStr} = ${res.decimal.text}`)
      : `${t.exactEq}: ${res.exactStr} · ${t.approxLabel}: ${res.decimal.text}`;
    svg += tx(400, 256, res.dividend[0] === 0n ? t.zeroDividend : detailTxt, 15, "#475569", 700, "middle");
  } else {
    // Proportional measurement / fraction bar diagram showing how many divisor groups fit inside dividend
    const maxScale = Math.max(aVal, bVal, 1);
    const barW = 680;
    const x0 = 60;
    const divEnd = x0 + (aVal / maxScale) * barW;
    const stepW = (bVal / maxScale) * barW;

    // Reference 1 whole tick if within scale
    if (maxScale >= 1) {
      const oneX = x0 + (1 / maxScale) * barW;
      svg += ln(oneX, 74, oneX, 240, "#94a3b8", 1.5);
      svg += tx(oneX, 256, "1", 13, "#64748b", 700, "middle");
    }

    // Dividend bar
    svg += tx(x0, 88, `${t.dividend}: ${opDisplay(opA, res.dividend)}`, 15, "#1e3a8a", 800, "start");
    svg += r(x0, 96, divEnd - x0, 44, "#dbeafe", 8, "#2563eb");

    // Divisor measurement chunks capped safely at 24 visual groups
    svg += tx(x0, 164, `${t.divisor}: ${opDisplay(opB, res.divisor)} → ${res.mixedStr}`, 15, "#0f766e", 800, "start");
    const wholeCnt = Math.min(24, Number(res.wholeGroups));
    for (let i = 0; i < wholeCnt; i++) {
      const gx = x0 + i * stepW;
      const fill = i % 2 === 0 ? "#99f6e4" : "#bfdbfe";
      const bd = i % 2 === 0 ? "#0d9488" : "#2563eb";
      if (stepW >= 18) {
        svg += r(gx, 172, stepW - 2, 46, fill, 6, bd);
        svg += tx(gx + (stepW - 2) / 2, 201, String(i + 1), Math.min(16, Math.max(10, stepW / 2.2)), "#0f172a", 800, "middle");
      }
    }
    if (res.wholeGroups > 24n) {
      svg += r(x0, 172, divEnd - x0, 46, "#ccfbf1", 6, "#0d9488");
      svg += tx((x0 + divEnd) / 2, 201, `${res.wholeGroups} ${t.fullGroups}`, 16, "#0f766e", 800, "middle");
    } else if (res.remGroup[0] > 0n) {
      const rx = x0 + wholeCnt * stepW;
      const remW = Math.max(10, divEnd - rx);
      svg += r(rx, 172, remW, 46, "#fef3c7", 6, "#d97706");
      const remFrac = `${res.remGroup[0]}/${res.remGroup[1]}`;
      svg += tx(rx + remW / 2, 201, remW > 36 ? remFrac : "+", 13, "#92400e", 800, "middle");
    }

    const leftoverNote =
      res.remGroup[0] > 0n && res.leftoverMass[0] > 0n
        ? `${t.fullGroups}: ${res.wholeGroups} · ${t.partGroup}: ${res.remGroup[0]}/${res.remGroup[1]} · ${t.leftoverUnit}: ${res.leftoverMass[0]}/${res.leftoverMass[1]}`
        : `${t.fullGroups}: ${res.wholeGroups}`;
    svg += tx(400, 266, leftoverNote, 15, "#475569", 700, "middle");
  }

  // Bottom 4-step solution trail
  svg += ln(24, 286, 776, 286, "#cbd5e1", 1);
  const shown = Math.max(1, Math.min(res.stages.length, (state.step || 0) + 1));
  const sw = 744 / res.stages.length;
  res.stages.forEach((st, idx) => {
    const bx = 28 + idx * sw;
    const open = idx < shown;
    const isFinal = idx === res.stages.length - 1;
    svg += r(bx + 3, 298, sw - 6, 46, open ? (isFinal ? "#dcfce7" : "#e0f2fe") : "#e2e8f0", 8, open ? (isFinal ? "#16a34a" : "#2563eb") : "none");
    svg += tx(bx + sw / 2, 327, open ? st : "?", Math.min(18, Math.max(12, (sw - 12) / Math.max(3, st.length * 0.68))), open ? "#0f172a" : "#64748b", 800, "middle");
  });

  return svg + "</svg>";
}

export function createFractionDivideModel(root, binding, locale = "kaa", onChange = () => {}) {
  const p = binding?.initialParams;
  if (!p || !p.a || !p.b) {
    throw new Error("bad MOD-FRAC-DIVIDE params");
  }
  const t = trFD[locale] || trFD.kaa;
  const presets = Array.isArray(p.presets) && p.presets.length ? p.presets : null;

  const initialStateFromCfg = (cfg, presetIndex = 0) => ({
    presetIndex,
    mode: cfg.mode || p.mode || "measure",
    step: Number.isInteger(cfg.initialStep) ? Math.max(0, cfg.initialStep) : 0,
    aWhole: Number(cfg.a?.whole ?? 0),
    aNum: Number(cfg.a?.num ?? 1),
    aDen: Number(cfg.a?.den ?? 2),
    bWhole: Number(cfg.b?.whole ?? 0),
    bNum: Number(cfg.b?.num ?? 1),
    bDen: Number(cfg.b?.den ?? 4)
  });

  let state = initialStateFromCfg(presets ? presets[0] : p, 0);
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
  const emit = () => {
    render();
    onChange({ ...state });
  };

  function validateBoundsAndCompute() {
    errorText = "";
    const nums = [state.aWhole, state.aNum, state.aDen, state.bWhole, state.bNum, state.bDen];
    if (nums.some((x) => !Number.isInteger(x) || x < -24 || x > 24)) {
      errorText = t.errRange;
      return null;
    }
    try {
      return divideFractionsExact(
        { whole: state.aWhole, num: state.aNum, den: state.aDen },
        { whole: state.bWhole, num: state.bNum, den: state.bDen }
      );
    } catch (err) {
      errorText = t[err.code] || t.errDivZero;
      return null;
    }
  }

  function render() {
    if (dead) return;
    root.replaceChildren();
    root.classList.add("model", "ch07-model", "g6-fracdiv-model");

    const calc = validateBoundsAndCompute();
    const visual = el("div", "", root, "ch07-visual");
    visual.innerHTML = fracDivideSvg(p, state, locale);
    el("p", t.hint, root, "decimal-hint");

    const controls = el("div", "", root, "decimal-controls ch07-controls g6-alg-controls");

    if (presets && presets.length > 1) {
      const pLab = el("label", `${t.preset}: `, controls);
      const sel = el("select", "", pLab);
      sel.setAttribute("aria-label", t.preset);
      for (const [i, pr] of presets.entries()) {
        const op = el("option", pr.label?.[locale] || `${t.preset} ${i + 1}`, sel);
        op.value = String(i);
      }
      sel.value = String(state.presetIndex);
      sel.onchange = () => {
        const idx = Number(sel.value);
        state = initialStateFromCfg(presets[idx], idx);
        emit();
      };
    }

    if (p.allowModeSwitch !== false) {
      const mLab = el("label", `${t.mode}: `, controls);
      const mSel = el("select", "", mLab);
      mSel.setAttribute("aria-label", t.mode);
      for (const mk of ["measure", "share", "common_denom", "reciprocal", "mixed"]) {
        const op = el("option", t.modes[mk], mSel);
        op.value = mk;
      }
      mSel.value = ["measure", "share", "common_denom", "reciprocal", "mixed"].includes(state.mode) ? state.mode : "measure";
      mSel.onchange = () => {
        state = { ...state, mode: mSel.value };
        emit();
      };
    }

    const maxSteps = calc ? Math.max(0, calc.stages.length - 1) : 0;
    const stepBtn = el("button", `${t.step} · ${Math.min(state.step, maxSteps) + 1}/${maxSteps + 1}`, controls);
    stepBtn.type = "button";
    stepBtn.disabled = !calc || state.step >= maxSteps;
    stepBtn.onclick = () => {
      state = { ...state, step: Math.min(maxSteps, state.step + 1) };
      emit();
    };

    const resetBtn = el("button", t.reset, controls);
    resetBtn.type = "button";
    resetBtn.onclick = () => {
      state = initialStateFromCfg(presets ? presets[0] : p, 0);
      emit();
    };

    if (p.allowCustomInputs !== false) {
      const inputBar = el("div", "", root, "g6-fracdiv-inputs");
      const addGroup = (title, prefix) => {
        const grp = el("div", "", inputBar, "g6-fracdiv-grp");
        el("strong", title + ": ", grp);
        const fields = p.showMixedInputs ? [["whole", t.whole, -12, 12], ["num", t.num, -24, 24], ["den", t.den, 0, 16]] : [["num", t.num, -24, 24], ["den", t.den, 0, 16]];
        for (const [fKey, fLbl, minV, maxV] of fields) {
          const k = prefix + fKey[0].toUpperCase() + fKey.slice(1);
          const lb = el("label", `${fLbl} `, grp);
          const inp = d.createElement("input");
          inp.type = "number";
          inp.min = String(minV);
          inp.max = String(maxV);
          inp.value = String(state[k]);
          inp.className = "g6-alg-num";
          inp.setAttribute("aria-label", `${title} ${fLbl}`);
          inp.onchange = () => {
            const v = Math.trunc(Number(inp.value));
            if (!Number.isFinite(v)) return;
            state = { ...state, [k]: Math.max(minV, Math.min(maxV, v)) };
            emit();
          };
          lb.append(inp);
        }
      };
      addGroup(t.dividend, "a");
      addGroup(t.divisor, "b");
    }

    const status = el("div", errorText, root, errorText ? "g6-alg-status bad" : "g6-alg-status");
    status.setAttribute("role", "status");

    if (calc) {
      const ledger = el("div", "", root, "ch07-ledger");
      const c1 = el("div", "", ledger, "ch07-ledger-step");
      el("span", `${t.exactEq}: `, c1);
      el("strong", calc.mixedStr, c1);
      const c2 = el("div", "", ledger, "ch07-ledger-step");
      el("span", `${t.reciprocalOf}: `, c2);
      el("strong", calc.reciprocal[1] === 1n ? String(calc.reciprocal[0]) : `${calc.reciprocal[0]}/${calc.reciprocal[1]}`, c2);
      const c3 = el("div", "", ledger, "ch07-ledger-step");
      el("span", calc.decimal.isExact ? `${t.exactEq}: ` : `${t.approxLabel}: `, c3);
      el("strong", calc.decimal.text, c3);
    }
  }

  render();
  return {
    getState: () => ({ ...state }),
    setState(s) {
      if (!s || typeof s !== "object") return false;
      const fields = ["aWhole", "aNum", "aDen", "bWhole", "bNum", "bDen"];
      for (const f of fields) {
        if (!Number.isInteger(s[f]) || s[f] < -24 || s[f] > 24) return false;
      }
      if (!Number.isInteger(s.step ?? 0) || (s.step ?? 0) < 0 || (s.step ?? 0) > 6) return false;
      if (!Number.isInteger(s.presetIndex ?? 0) || (s.presetIndex ?? 0) < 0) return false;
      state = {
        presetIndex: s.presetIndex ?? 0,
        mode: s.mode || state.mode,
        step: s.step ?? 0,
        aWhole: s.aWhole,
        aNum: s.aNum,
        aDen: s.aDen,
        bWhole: s.bWhole,
        bNum: s.bNum,
        bDen: s.bDen
      };
      render();
      return true;
    },
    reset() {
      state = initialStateFromCfg(presets ? presets[0] : p, 0);
      emit();
    },
    exportSvg() {
      return root.querySelector("svg")?.outerHTML || null;
    },
    destroy() {
      dead = true;
      root.replaceChildren();
      root.classList.remove("model", "ch07-model", "g6-fracdiv-model");
    }
  };
}
