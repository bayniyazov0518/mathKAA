// MathKAA G06-P02 Chapter IX (Dóńgelek diagrammalar / Pie Charts) Models
// Implements MOD-PIE-BUILDER and MOD-PIE-ANALYZER with BigInt rational precision

export class PieModelError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export const PIE_MODES = ["builder", "read_share", "missing_sector", "reverse_total"];
const PALETTE = ["#2563EB", "#0D9488", "#F59E0B", "#6366F1", "#EC4899", "#0EA5E9"];

const TR = {
  kaa: {
    aria: "Dóńgelek diagramma interaktiv modeli",
    title: "Dóńgelek diagramma hám bólikler analizi",
    builder: "Diagramma qurıw",
    read_share: "Bólik, % hám múyesh",
    missing_sector: "Belgisiz sektor (?)",
    reverse_total: "Bólikten jámi (100%)",
    totalLbl: "Jámi",
    sectorLbl: "Sektor",
    countLbl: "Sanı",
    fracLbl: "Bólshek",
    percLbl: "Payız (%)",
    degLbl: "Múyesh (°)",
    missingLbl: "Belgisiz (?)",
    sumCheckLbl: "Qosındı tekseriw",
    partCountLbl: "Belgili bólik sanı",
    partPctLbl: "Sol bóliktiń % úlesi",
    recoveredLbl: "Tabılǵan jámi (100%)",
    unitLbl: "Ólshem",
    reset: "Qayta baslaw",
    preset: "Mısallar",
    errZeroTotal: "Qáte: ulıwma muǵdar (jámi) 0 nen úlken (> 0) bolıwı kerek!",
    errNegative: "Qáte: sektor muǵdarı teris (< 0) bolıwı múmkin emes!",
    errPercentOverflow: "Qáte: bólimler qosındısı jámi 100% ten asıp ketti (yamasa 0% ≤ p% ≤ 100% emes)!",
    errInvalidNumber: "Qáte: nadurıs san kiritildi.",
    errMode: "Qáte: belgisiz diagramma rejimi.",
    errSectors: "Qáte: keminde 2 hám eń kóbi 6 sektor bolıwı kerek.",
    presets: [
      {
        id: "tshirts_40",
        label: "40 oqıwshı (18/10/8/4)",
        params: {
          mode: "builder",
          selectedIndex: 0,
          unit: { kaa: "adam", uz: "kishi", ru: "чел." },
          sectors: [
            { id: "s1", label: { kaa: "Kók", uz: "Ko‘k", ru: "Синие" }, value: 18 },
            { id: "s2", label: { kaa: "Jasıl", uz: "Yashil", ru: "Зелёные" }, value: 10 },
            { id: "s3", label: { kaa: "Sarı", uz: "Sariq", ru: "Жёлтые" }, value: 8 },
            { id: "s4", label: { kaa: "Basqa", uz: "Boshqa", ru: "Другие" }, value: 4 }
          ]
        }
      },
      {
        id: "angles_90_180",
        label: "90° / 180° (120 dan)",
        params: {
          mode: "read_share",
          selectedIndex: 1,
          unit: { kaa: "dana", uz: "dona", ru: "шт." },
          sectors: [
            { id: "s1", label: { kaa: "Yarım (180°)", uz: "Yarim (180°)", ru: "Половина (180°)" }, value: 60 },
            { id: "s2", label: { kaa: "Sherek (90°)", uz: "Chorak (90°)", ru: "Четверть (90°)" }, value: 30 },
            { id: "s3", label: { kaa: "Qalǵanı", uz: "Qolgani", ru: "Остаток" }, value: 30 }
          ]
        }
      },
      {
        id: "reverse_30pct",
        label: "30% = 24 → Jámi = 80",
        params: {
          mode: "reverse_total",
          partCount: 24,
          partPercent: 30,
          unit: { kaa: "oqıwshı", uz: "o‘quvchi", ru: "уч." }
        }
      }
    ]
  },
  uz: {
    aria: "Doiraviy diagramma interaktiv modeli",
    title: "Doiraviy diagramma va ulushlar tahlili",
    builder: "Diagramma qurish",
    read_share: "Ulush, % va burchak",
    missing_sector: "Noma’lum sektor (?)",
    reverse_total: "Qismdan jami (100%)",
    totalLbl: "Jami",
    sectorLbl: "Sektor",
    countLbl: "Soni",
    fracLbl: "Kasr",
    percLbl: "Foiz (%)",
    degLbl: "Burchak (°)",
    missingLbl: "Noma’lum (?)",
    sumCheckLbl: "Yig‘indi tekshiruvi",
    partCountLbl: "Ma’lum qism soni",
    partPctLbl: "Shu qismning % ulushi",
    recoveredLbl: "Topilgan jami (100%)",
    unitLbl: "Birlik",
    reset: "Qayta boshlash",
    preset: "Misollar",
    errZeroTotal: "Xato: umumiy miqdor (jami) 0 dan katta (> 0) bo‘lishi kerak!",
    errNegative: "Xato: sektor miqdori manfiy (< 0) bo‘lishi mumkin emas!",
    errPercentOverflow: "Xato: qismlar yig‘indisi jami 100% dan oshib ketdi (yoki 0% < p% ≤ 100% emas)!",
    errInvalidNumber: "Xato: noto‘g‘ri son kiritildi.",
    errMode: "Xato: noma’lum diagramma rejimi.",
    errSectors: "Xato: kamida 2 ta va ko‘pi bilan 6 ta sektor bo‘lishi kerak.",
    presets: [
      {
        id: "tshirts_40",
        label: "40 o‘quvchi (18/10/8/4)",
        params: {
          mode: "builder",
          selectedIndex: 0,
          unit: { kaa: "adam", uz: "kishi", ru: "чел." },
          sectors: [
            { id: "s1", label: { kaa: "Kók", uz: "Ko‘k", ru: "Синие" }, value: 18 },
            { id: "s2", label: { kaa: "Jasıl", uz: "Yashil", ru: "Зелёные" }, value: 10 },
            { id: "s3", label: { kaa: "Sarı", uz: "Sariq", ru: "Жёлтые" }, value: 8 },
            { id: "s4", label: { kaa: "Basqa", uz: "Boshqa", ru: "Другие" }, value: 4 }
          ]
        }
      },
      {
        id: "angles_90_180",
        label: "90° / 180° (120 dan)",
        params: {
          mode: "read_share",
          selectedIndex: 1,
          unit: { kaa: "dana", uz: "dona", ru: "шт." },
          sectors: [
            { id: "s1", label: { kaa: "Yarım (180°)", uz: "Yarim (180°)", ru: "Половина (180°)" }, value: 60 },
            { id: "s2", label: { kaa: "Sherek (90°)", uz: "Chorak (90°)", ru: "Четверть (90°)" }, value: 30 },
            { id: "s3", label: { kaa: "Qalǵanı", uz: "Qolgani", ru: "Остаток" }, value: 30 }
          ]
        }
      },
      {
        id: "reverse_30pct",
        label: "30% = 24 → Jami = 80",
        params: {
          mode: "reverse_total",
          partCount: 24,
          partPercent: 30,
          unit: { kaa: "oqıwshı", uz: "o‘quvchi", ru: "уч." }
        }
      }
    ]
  },
  ru: {
    aria: "Интерактивная модель круговой диаграммы",
    title: "Круговая диаграмма и анализ долей",
    builder: "Построить диаграмму",
    read_share: "Доля, % и угол",
    missing_sector: "Неизвестный сектор (?)",
    reverse_total: "Целое по части (100%)",
    totalLbl: "Всего",
    sectorLbl: "Сектор",
    countLbl: "Значение",
    fracLbl: "Дробь",
    percLbl: "Процент (%)",
    degLbl: "Угол (°)",
    missingLbl: "Неизвестно (?)",
    sumCheckLbl: "Проверка суммы",
    partCountLbl: "Известная часть",
    partPctLbl: "Процент этой части",
    recoveredLbl: "Найдено целое (100%)",
    unitLbl: "Единица",
    reset: "Сбросить",
    preset: "Примеры",
    errZeroTotal: "Ошибка: общая сумма должна быть строго больше 0 (> 0)!",
    errNegative: "Ошибка: значение сектора не может быть отрицательным!",
    errPercentOverflow: "Ошибка: сумма частей превышает целое или процент вне (0, 100]!",
    errInvalidNumber: "Ошибка: введено некорректное число.",
    errMode: "Ошибка: неизвестный режим диаграммы.",
    errSectors: "Ошибка: допустимо от 2 до 6 секторов.",
    presets: [
      {
        id: "tshirts_40",
        label: "40 уч. (18/10/8/4)",
        params: {
          mode: "builder",
          selectedIndex: 0,
          unit: { kaa: "adam", uz: "kishi", ru: "чел." },
          sectors: [
            { id: "s1", label: { kaa: "Kók", uz: "Ko‘k", ru: "Синие" }, value: 18 },
            { id: "s2", label: { kaa: "Jasıl", uz: "Yashil", ru: "Зелёные" }, value: 10 },
            { id: "s3", label: { kaa: "Sarı", uz: "Sariq", ru: "Жёлтые" }, value: 8 },
            { id: "s4", label: { kaa: "Basqa", uz: "Boshqa", ru: "Другие" }, value: 4 }
          ]
        }
      },
      {
        id: "angles_90_180",
        label: "90° / 180° (из 120)",
        params: {
          mode: "read_share",
          selectedIndex: 1,
          unit: { kaa: "dana", uz: "dona", ru: "шт." },
          sectors: [
            { id: "s1", label: { kaa: "Yarım (180°)", uz: "Yarim (180°)", ru: "Половина (180°)" }, value: 60 },
            { id: "s2", label: { kaa: "Sherek (90°)", uz: "Chorak (90°)", ru: "Четверть (90°)" }, value: 30 },
            { id: "s3", label: { kaa: "Qalǵanı", uz: "Qolgani", ru: "Остаток" }, value: 30 }
          ]
        }
      },
      {
        id: "reverse_30pct",
        label: "30% = 24 → Всего = 80",
        params: {
          mode: "reverse_total",
          partCount: 24,
          partPercent: 30,
          unit: { kaa: "oqıwshı", uz: "o‘quvchi", ru: "уч." }
        }
      }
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
    if (!Number.isFinite(val)) throw new PieModelError("errInvalidNumber", "non-finite");
    return parseDecimalStr(val.toFixed(6).replace(/\.?0+$/, ""));
  }
  return parseDecimalStr(String(val));
}

function parseDecimalStr(s) {
  const clean = s.trim().replace(",", ".");
  if (!/^-?\d+(?:\.\d+)?$/.test(clean)) throw new PieModelError("errInvalidNumber", `bad number ${s}`);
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

function divRat(x, y) {
  if (y.num === 0n) throw new PieModelError("errZeroTotal", "division by zero");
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
  if (!Number.isFinite(num)) throw new PieModelError("errInvalidNumber", "non-finite");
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
  const fracStr = rem === 0n ? String(whole) : whole === 0n ? `${rem}/${r.den}` : `${whole} ${rem}/${r.den}`;
  return { isApprox, op, numeric, text, fracStr };
}

const DEFAULT_SECTORS = [
  { id: "s1", label: { kaa: "A toparı", uz: "A guruhi", ru: "Группа А" }, value: 45 },
  { id: "s2", label: { kaa: "B toparı", uz: "B guruhi", ru: "Группа B" }, value: 25 },
  { id: "s3", label: { kaa: "C toparı", uz: "C guruhi", ru: "Группа C" }, value: 20 },
  { id: "s4", label: { kaa: "D toparı", uz: "D guruhi", ru: "Группа D" }, value: 10 }
];

export function normalizePieParams(raw = {}) {
  const fallbackMode = raw.mode || (raw.partPercent !== undefined ? "reverse_total" : "builder");
  if (!PIE_MODES.includes(fallbackMode)) throw new PieModelError("errMode", `Unknown pie mode ${fallbackMode}`);

  const rawSectors = Array.isArray(raw.sectors) && raw.sectors.length ? raw.sectors : DEFAULT_SECTORS;
  if (rawSectors.length < 2 || rawSectors.length > 6) throw new PieModelError("errSectors", "Sectors count 2..6");

  const sectors = rawSectors.map((sec, i) => {
    const v = Number(sec.value);
    if (!Number.isFinite(v)) throw new PieModelError("errInvalidNumber", "non-finite sector value");
    if (v < 0) throw new PieModelError("errNegative", "negative sector value");
    return {
      id: sec.id || `s${i + 1}`,
      label: {
        kaa: sec.label?.kaa || `Sektor ${i + 1}`,
        uz: sec.label?.uz || `Sektor ${i + 1}`,
        ru: sec.label?.ru || `Сектор ${i + 1}`
      },
      value: v,
      color: sec.color || PALETTE[i % PALETTE.length],
      unknown: Boolean(sec.unknown)
    };
  });

  const targetTotal = raw.targetTotal === undefined ? 100 : Number(raw.targetTotal);
  const partCount = raw.partCount === undefined ? 24 : Number(raw.partCount);
  const partPercent = raw.partPercent === undefined ? 30 : Number(raw.partPercent);
  for (const num of [targetTotal, partCount, partPercent]) {
    if (!Number.isFinite(num)) throw new PieModelError("errInvalidNumber", "non-finite pie param");
  }
  if (fallbackMode === "missing_sector" && targetTotal <= 0) throw new PieModelError("errZeroTotal", "targetTotal <= 0");
  if (fallbackMode === "reverse_total") {
    if (partCount <= 0) throw new PieModelError("errZeroTotal", "partCount <= 0");
    if (partPercent <= 0 || partPercent > 100) throw new PieModelError("errPercentOverflow", "partPercent not in (0, 100]");
  }

  const sel = Number.isInteger(raw.selectedIndex) ? Math.max(0, Math.min(sectors.length - 1, raw.selectedIndex)) : 0;

  return {
    mode: fallbackMode,
    sectors,
    selectedIndex: sel,
    targetTotal,
    partCount,
    partPercent,
    unit: {
      kaa: raw.unit?.kaa || "dana",
      uz: raw.unit?.uz || "dona",
      ru: raw.unit?.ru || "шт."
    },
    allowModeSwitch: raw.allowModeSwitch !== false,
    allowPresets: raw.allowPresets !== false
  };
}

export function computePieFacts(raw = {}) {
  const p = normalizePieParams(raw);

  if (p.mode === "reverse_total") {
    const rPart = parseToRational(p.partCount);
    const rPct = parseToRational(p.partPercent);
    const rTotal = divRat(mulRat(rPart, { num: 100n, den: 1n }), rPct);
    const totalFmt = formatRationalResult(rTotal);
    const remPct = addRat({ num: 100n, den: 1n }, { num: -rPct.num, den: rPct.den });
    const remCount = addRat(rTotal, { num: -rPart.num, den: rPart.den });
    const degPart = divRat(mulRat(rPct, { num: 360n, den: 1n }), { num: 100n, den: 1n });
    const degRem = addRat({ num: 360n, den: 1n }, { num: -degPart.num, den: degPart.den });
    const computedSectors = [
      {
        id: "known",
        label: { kaa: `Belgili (${formatDecimalComma(p.partPercent)}%)`, uz: `Ma’lum (${formatDecimalComma(p.partPercent)}%)`, ru: `Известная (${formatDecimalComma(p.partPercent)}%)` },
        value: p.partCount,
        color: PALETTE[0],
        valueFmt: formatRationalResult(rPart),
        fracText: formatRationalResult(divRat(rPct, { num: 100n, den: 1n })).fracStr,
        pctFmt: formatRationalResult(rPct),
        degFmt: formatRationalResult(degPart)
      },
      {
        id: "rest",
        label: { kaa: "Qalǵan bólegi", uz: "Qolgan qism", ru: "Остаток" },
        value: Math.max(0, remCount.num === 0n ? 0 : Number(remCount.num) / Number(remCount.den)),
        color: PALETTE[1],
        valueFmt: formatRationalResult(remCount),
        fracText: formatRationalResult(divRat(remPct, { num: 100n, den: 1n })).fracStr,
        pctFmt: formatRationalResult(remPct),
        degFmt: formatRationalResult(degRem)
      }
    ];
    return {
      params: p,
      total: totalFmt,
      sectors: computedSectors,
      selected: computedSectors[0],
      missingValue: totalFmt
    };
  }

  let sectors = p.sectors.map((s) => ({ ...s }));
  let missingValFmt = null;

  if (p.mode === "missing_sector") {
    let unkIdx = sectors.findIndex((s) => s.unknown);
    if (unkIdx < 0) unkIdx = sectors.length - 1;
    let knownSumRat = { num: 0n, den: 1n };
    for (let i = 0; i < sectors.length; i++) {
      if (i !== unkIdx) knownSumRat = addRat(knownSumRat, parseToRational(sectors[i].value));
    }
    const targetRat = parseToRational(p.targetTotal);
    const diffRat = addRat(targetRat, { num: -knownSumRat.num, den: knownSumRat.den });
    if (diffRat.num < 0n) {
      throw new PieModelError("errPercentOverflow", "Known sectors exceed targetTotal");
    }
    sectors[unkIdx].value = Number(diffRat.num) / Number(diffRat.den);
    sectors[unkIdx].unknown = true;
    missingValFmt = formatRationalResult(diffRat);
  }

  let sumRat = { num: 0n, den: 1n };
  for (const s of sectors) sumRat = addRat(sumRat, parseToRational(s.value));
  if (sumRat.num <= 0n) throw new PieModelError("errZeroTotal", "Total sum must be > 0");

  const r100 = { num: 100n, den: 1n };
  const r360 = { num: 360n, den: 1n };
  const computed = sectors.map((s) => {
    const rVal = parseToRational(s.value);
    const rShare = divRat(rVal, sumRat);
    const rPct = mulRat(rShare, r100);
    const rDeg = mulRat(rShare, r360);
    const reducedFrac = rVal.num === 0n ? "0" : `${rShare.num}/${rShare.den}`;
    return {
      ...s,
      valueFmt: formatRationalResult(rVal),
      fracText: reducedFrac,
      pctFmt: formatRationalResult(rPct),
      degFmt: formatRationalResult(rDeg)
    };
  });

  const selIdx = p.mode === "missing_sector"
    ? Math.max(0, computed.findIndex((s) => s.unknown))
    : p.selectedIndex;

  return {
    params: p,
    total: formatRationalResult(sumRat),
    sectors: computed,
    selected: computed[selIdx] || computed[0],
    missingValue: missingValFmt
  };
}

function wedgePath(cx, cy, r, startDeg, sweepDeg) {
  const rad0 = ((startDeg - 90) * Math.PI) / 180;
  const rad1 = ((startDeg + sweepDeg - 90) * Math.PI) / 180;
  const x0 = Math.round((cx + r * Math.cos(rad0)) * 100) / 100;
  const y0 = Math.round((cy + r * Math.sin(rad0)) * 100) / 100;
  const x1 = Math.round((cx + r * Math.cos(rad1)) * 100) / 100;
  const y1 = Math.round((cy + r * Math.sin(rad1)) * 100) / 100;
  const large = sweepDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

export function pieChartSvg(raw = {}, locale = "kaa") {
  const tx = TR[locale] || TR.kaa;
  const facts = computePieFacts(raw);
  const { mode } = facts.params;
  const uTxt = facts.params.unit[locale] || facts.params.unit.kaa;

  const cx = 186;
  const cy = 166;
  const radius = 86;
  let angleAcc = 0;
  const wedges = [];
  const labelOverlays = [];
  const narrowCallouts = [];

  for (const sec of facts.sectors) {
    const deg = sec.degFmt.numeric;
    if (deg <= 0) continue;
    const isSel = sec === facts.selected;
    if (deg >= 359.99) {
      wedges.push(`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${sec.color}" stroke="#ffffff" stroke-width="2.5"/>`);
      labelOverlays.push(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">100%</text>`);
    } else {
      const shift = isSel ? 7 : 0;
      const midRad = ((angleAcc + deg / 2 - 90) * Math.PI) / 180;
      const dx = Math.round(shift * Math.cos(midRad) * 10) / 10;
      const dy = Math.round(shift * Math.sin(midRad) * 10) / 10;
      wedges.push(`<path d="${wedgePath(cx + dx, cy + dy, radius, angleAcc, deg)}" fill="${sec.color}" stroke="#ffffff" stroke-width="2.5"/>`);
      if (deg >= 30) {
        const lx = Math.round((cx + dx + radius * 0.62 * Math.cos(midRad)) * 10) / 10;
        const ly = Math.round((cy + dy + radius * 0.62 * Math.sin(midRad)) * 10) / 10;
        const fSize = deg >= 42 ? 12 : 10.5;
        labelOverlays.push(`<text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="${fSize}" font-weight="800" fill="#ffffff">${esc(sec.pctFmt.text)}%</text>`);
      } else {
        const ax = Math.round((cx + dx + (radius - 2) * Math.cos(midRad)) * 10) / 10;
        const ay = Math.round((cy + dy + (radius - 2) * Math.sin(midRad)) * 10) / 10;
        const ex = Math.round((cx + dx + (radius + 13) * Math.cos(midRad)) * 10) / 10;
        const ey = Math.round((cy + dy + (radius + 13) * Math.sin(midRad)) * 10) / 10;
        const side = Math.cos(midRad) >= 0 ? "right" : "left";
        const fullShort = `${sec.pctFmt.text}% · ${sec.valueFmt.text}`;
        const labelTxt = fullShort.length <= 10 ? fullShort : `${sec.pctFmt.text}%`;
        narrowCallouts.push({
          sec,
          ax,
          ay,
          ex,
          ey: Math.max(62, Math.min(276, ey)),
          y: Math.max(66, Math.min(272, ey)),
          side,
          labelTxt
        });
      }
    }
    angleAcc += deg;
  }

  for (const side of ["left", "right"]) {
    const grp = narrowCallouts.filter((c) => c.side === side).sort((a, b) => a.y - b.y);
    const minSep = 24;
    const minY = 66;
    const maxY = 272;
    for (let i = 1; i < grp.length; i++) {
      grp[i].y = Math.max(grp[i].y, grp[i - 1].y + minSep);
    }
    if (grp.length && grp[grp.length - 1].y > maxY) {
      grp[grp.length - 1].y = maxY;
      for (let i = grp.length - 2; i >= 0; i--) {
        grp[i].y = Math.min(grp[i].y, grp[i + 1].y - minSep);
      }
    }
    for (const c of grp) {
      const fy = Math.round(Math.max(minY, Math.min(maxY, c.y)) * 10) / 10;
      const pillW = Math.min(68, Math.max(46, Math.round(c.labelTxt.length * 5.8 + 12)));
      const pillX = side === "right" ? 346 - pillW : 26;
      const edgeX = side === "right" ? pillX : pillX + pillW;
      const midTextX = Math.round((pillX + pillW / 2) * 10) / 10;
      labelOverlays.push(
        `<polyline points="${c.ax},${c.ay} ${c.ex},${fy} ${edgeX},${fy}" fill="none" stroke="${c.sec.color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
        `<rect x="${pillX}" y="${fy - 10}" width="${pillW}" height="19" rx="9.5" fill="#ffffff" stroke="${c.sec.color}" stroke-width="1.6" data-pie-callout="${esc(c.sec.id)}"/>`,
        `<text x="${midTextX}" y="${fy + 3}" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A">${esc(c.labelTxt)}</text>`
      );
    }
  }

  const rowsSvg = facts.sectors.map((sec, idx) => {
    const y = 92 + idx * 36;
    const lbl = sec.label[locale] || sec.label.kaa;
    const bg = sec === facts.selected ? "#eff6ff" : "#ffffff";
    const stroke = sec === facts.selected ? "#2563EB" : "#e2e8f0";
    return `
      <rect x="372" y="${y}" width="396" height="30" rx="8" fill="${bg}" stroke="${stroke}" stroke-width="1.2"/>
      <rect x="382" y="${y + 8}" width="14" height="14" rx="4" fill="${sec.color}"/>
      <text x="404" y="${y + 20}" font-size="12.5" font-weight="700" fill="#0F172A">${esc(lbl.slice(0, 18))}</text>
      <text x="580" y="${y + 20}" text-anchor="end" font-size="12.5" font-weight="800" fill="#0F172A">${esc(sec.valueFmt.text)}</text>
      <text x="646" y="${y + 20}" text-anchor="end" font-size="12" font-weight="700" fill="#2563EB">${esc(sec.fracText)}</text>
      <text x="706" y="${y + 20}" text-anchor="end" font-size="12" font-weight="800" fill="#0D9488">${esc(sec.pctFmt.text)}%</text>
      <text x="758" y="${y + 20}" text-anchor="end" font-size="12" font-weight="700" fill="#F59E0B">${esc(sec.degFmt.text)}°</text>`;
  }).join("");

  const sel = facts.selected;
  const selLbl = sel.label[locale] || sel.label.kaa;
  const footText = mode === "reverse_total"
    ? `${tx.recoveredLbl}: ${facts.total.op} ${facts.total.text} ${uTxt}`
    : `${esc(selLbl)}: ${sel.valueFmt.text} ${uTxt} · ${sel.fracText} · ${sel.pctFmt.op} ${sel.pctFmt.text}% · ${sel.degFmt.op} ${sel.degFmt.text}°`;

  const ariaLabel = esc(`${tx.aria}: ${tx.totalLbl} ${facts.total.text}`.slice(0, 220));
  return `<svg viewBox="0 0 800 340" role="img" aria-label="${ariaLabel}" xmlns="http://www.w3.org/2000/svg">
  <title>${esc(tx.title)}</title>
  <rect x="6" y="6" width="788" height="328" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
  <rect x="20" y="20" width="332" height="300" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2"/>
  <text x="186" y="44" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F172A">${esc(tx.totalLbl)}: ${esc(facts.total.text)} ${esc(uTxt)}</text>
  ${wedges.join("")}
  ${labelOverlays.join("")}
  <text x="186" y="302" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">${esc(tx.sumCheckLbl)}: 100% = 360°</text>

  <rect x="362" y="20" width="418" height="300" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
  <text x="382" y="46" font-size="14" font-weight="800" fill="#0F172A">${esc(tx.sectorLbl)}</text>
  <text x="580" y="46" text-anchor="end" font-size="12" font-weight="700" fill="#475569">${esc(tx.countLbl)}</text>
  <text x="646" y="46" text-anchor="end" font-size="12" font-weight="700" fill="#2563EB">${esc(tx.fracLbl)}</text>
  <text x="706" y="46" text-anchor="end" font-size="12" font-weight="700" fill="#0D9488">%</text>
  <text x="758" y="46" text-anchor="end" font-size="12" font-weight="700" fill="#F59E0B">°</text>
  <line x1="376" y1="62" x2="764" y2="62" stroke="#cbd5e1" stroke-width="1.2"/>
  ${rowsSvg}
  <rect x="372" y="274" width="396" height="36" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="384" y="297" font-size="12.5" font-weight="800" fill="#2563EB">${footText.slice(0, 56)}</text>
</svg>`;
}

export function createPieModel(root, binding, locale = "kaa", onChange = () => {}) {
  const defaultState = normalizePieParams({
    ...(binding?.initialParams || {}),
    mode: binding?.initialParams?.mode || (binding?.modelId === "MOD-PIE-ANALYZER" ? "read_share" : "builder")
  });
  let state = structuredClone(defaultState);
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
      const next = normalizePieParams(merged);
      computePieFacts(next);
      state = next;
      errorCode = null;
      render();
      if (notify) onChange(structuredClone(state));
      return true;
    } catch (err) {
      errorCode = err instanceof PieModelError ? err.code : "errInvalidNumber";
      render();
      return false;
    }
  }

  function render() {
    const tx = TR[curLocale] || TR.kaa;
    root.replaceChildren();
    const wrap = makeEl("div", "", "g6-speed-model g6-pie-model", root);

    if (errorCode) {
      const errBox = makeEl("div", tx[errorCode] || tx.errInvalidNumber, "g6-geo-err", wrap);
      errBox.setAttribute("role", "alert");
    }

    // SVG stage ALWAYS FIRST above controls
    const stage = makeEl("div", "", "g6-speed-svg", wrap);
    try {
      stage.innerHTML = pieChartSvg(state, curLocale);
    } catch {
      stage.innerHTML = pieChartSvg(defaultState, curLocale);
    }

    if (state.allowModeSwitch) {
      const modeBar = makeEl("div", "", "g6-speed-modes", wrap);
      for (const m of PIE_MODES) {
        const b = makeEl("button", tx[m], "", modeBar);
        b.type = "button";
        b.dataset.mode = m;
        b.setAttribute("aria-pressed", String(state.mode === m));
        b.onclick = () => applySafe({ mode: m });
      }
    }

    const sliders = makeEl("div", "", "g6-speed-sliders", wrap);
    const makeControl = (fieldKey, labelTxt, val, maxVal, stepVal, onVal) => {
      const box = makeEl("div", "", "g6-speed-grp", sliders);
      const lbl = makeEl("label", `${labelTxt}: `, "", box);
      const numIn = makeEl("input", "", "", lbl);
      numIn.type = "number";
      numIn.min = "0";
      numIn.max = String(maxVal * 10);
      numIn.step = String(stepVal);
      numIn.value = String(val);
      numIn.dataset.pieField = fieldKey;
      numIn.onchange = () => onVal(Number(numIn.value));

      const rng = makeEl("input", "", "g6-perc-slider", box);
      rng.type = "range";
      rng.min = "0";
      rng.max = String(maxVal);
      rng.step = String(stepVal);
      rng.value = String(Math.max(0, Math.min(maxVal, val)));
      rng.setAttribute("aria-label", labelTxt);
      rng.oninput = () => onVal(Number(rng.value));
    };

    if (state.mode === "reverse_total") {
      makeControl("partCount", tx.partCountLbl, state.partCount, 500, 1, (v) => applySafe({ partCount: v }));
      makeControl("partPercent", tx.partPctLbl, state.partPercent, 100, 1, (v) => applySafe({ partPercent: v }));
    } else {
      if (state.mode === "missing_sector") {
        makeControl("targetTotal", tx.totalLbl, state.targetTotal, 1000, 5, (v) => applySafe({ targetTotal: v }));
      }
      state.sectors.forEach((sec, idx) => {
        if (state.mode === "missing_sector" && sec.unknown) return;
        const lbl = sec.label[curLocale] || sec.label.kaa;
        makeControl(`sector_${idx}`, lbl, sec.value, 360, 1, (v) => {
          const nextSec = state.sectors.map((x, j) => (j === idx ? { ...x, value: v } : { ...x }));
          applySafe({ sectors: nextSec, selectedIndex: idx });
        });
      });
    }

    const ctrlBar = makeEl("div", "", "g6-speed-ctrls", wrap);
    if (state.mode !== "reverse_total") {
      const selBar = makeEl("div", "", "g6-speed-grp", ctrlBar);
      state.sectors.forEach((sec, idx) => {
        const b = makeEl("button", sec.label[curLocale] || sec.label.kaa, "", selBar);
        b.type = "button";
        b.setAttribute("aria-pressed", String(state.selectedIndex === idx));
        b.onclick = () => applySafe({ selectedIndex: idx });
      });
    }

    const resetBtn = makeEl("button", tx.reset, "", ctrlBar);
    resetBtn.type = "button";
    resetBtn.onclick = () => reset();

    if (state.allowPresets) {
      const pWrap = makeEl("div", "", "g6-speed-grp", ctrlBar);
      makeEl("span", `${tx.preset}:`, "", pWrap);
      for (const pr of tx.presets) {
        const pb = makeEl("button", pr.label, "", pWrap);
        pb.type = "button";
        pb.onclick = () => applySafe(structuredClone(pr.params));
      }
    }
  }

  function reset() {
    errorCode = null;
    state = structuredClone(defaultState);
    render();
    onChange(structuredClone(state));
  }

  render();

  return {
    getState: () => structuredClone(state),
    setState: (partial) => applySafe(partial || {}, false),
    setLocale: (next) => {
      curLocale = TR[next] ? next : "kaa";
      render();
    },
    reset,
    exportSvg: () => pieChartSvg(state, curLocale),
    destroy: () => {
      root.replaceChildren();
    }
  };
}
