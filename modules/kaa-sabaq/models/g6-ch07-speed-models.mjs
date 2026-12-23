// MathKAA SAB-038: Grade 6 Part 2 Chapter VII (Tezlik / Speed) Interactive Models.
// Original interactive SVG + Formula Triangle studio using MathKAA palette (#2563EB, #0D9488, #F59E0B, #0F172A).
// Zero eval/Function; KAADoska sanitizer safe; decimal comma + exact (=) vs approximate (≈) + zero-division guards.

export class SpeedModelError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = "SpeedModelError";
    this.code = code;
  }
}

export const SPEED_MODES = ["find_speed", "find_distance", "find_time", "unit_convert"];
export const AVG_MOTION_MODES = ["average_speed", "meet_opposite", "diverge_opposite", "catchup_headstart"];

export const SPEED_UNITS = {
  km_h: { dist: "km", time: "h", label: "km/h", mPerSecNum: 1000n, mPerSecDen: 3600n, maxDist: 600, maxTime: 24, maxSpeed: 200 },
  m_min: { dist: "m", time: "min", label: "m/min", mPerSecNum: 1n, mPerSecDen: 60n, maxDist: 2000, maxTime: 60, maxSpeed: 500 },
  m_s: { dist: "m", time: "s", label: "m/s", mPerSecNum: 1n, mPerSecDen: 1n, maxDist: 500, maxTime: 60, maxSpeed: 100 },
  cm_s: { dist: "cm", time: "s", label: "cm/s", mPerSecNum: 1n, mPerSecDen: 100n, maxDist: 500, maxTime: 60, maxSpeed: 50 }
};

const TR = {
  kaa: {
    aria: "Tezlik, aralıq hám waqıt interaktiv formulalıq úshmúyeshlik modeli",
    title: "Tezlik · Aralıq · Waqıt",
    find_speed: "Tezlik (v = S/t)",
    find_distance: "Aralıq (S = v·t)",
    find_time: "Waqıt (t = S/v)",
    unit_convert: "Birlikler (km/h ↔ m/s)",
    distance: "Aralıq (S)",
    speed: "Tezlik (v)",
    time: "Waqıt (t)",
    unit: "Birlik",
    progress: "Háreket",
    play: "Háreketlendiriw",
    pause: "Toqtatıw",
    reset: "Qayta baslaw",
    preset: "Mısal",
    presets: [
      { id: "tortoise", label: "Tasbaqa: 100 cm / 40 s", params: { mode: "find_speed", unit: "cm_s", S: 100, t: 40, v: 2.5, progress: 1 } },
      { id: "car", label: "Avtomobil: 210 km / 3 h", params: { mode: "find_speed", unit: "km_h", S: 210, t: 3, v: 70, progress: 1 } },
      { id: "dist", label: "Jol tabıw: 65 km/h × 4 h", params: { mode: "find_distance", unit: "km_h", S: 260, v: 65, t: 4, progress: 1 } },
      { id: "approx", label: "Juwıq mánis (≈): 100 m / 7 s", params: { mode: "find_speed", unit: "m_s", S: 100, t: 7, v: 14.29, progress: 1 } },
      { id: "conv", label: "72 km/h → m/s", params: { mode: "unit_convert", unit: "km_h", S: 72, v: 72, t: 1, progress: 1 } }
    ],
    formulaTri: "Formula úshmúyeshligi",
    clickHint: "Tabıw ushın úshmúyeshlik tóbesin basıń",
    exactNote: "Anıq mánis (=)",
    approxNote: "Juwıqlanǵan mánis (≈)",
    perUnit: "Hár 1",
    covered: "Basılǵan jol",
    errZeroTime: "Qáte: waqıt t > 0 bolıwı kerek (nólge bóliw múmkin emes!).",
    errZeroSpeed: "Qáte: tezlik v > 0 bolıwı kerek (nólge bóliw múmkin emes!).",
    errNegative: "Qáte: aralıq, tezlik hám waqıt teris bolmaydı.",
    errInvalidNumber: "Qáte: jaramlı shekli san kiritiń.",
    errMode: "Námálim model rejimi.",
    errUnit: "Námálim ólshem birligi.",
    errCatchup: "Qáte: quwıp jetiw ushın v₂ > v₁ bolıwı kerek (v₂ − v₁ ≤ 0 bolsa jetpeydi!).",
    avgStage1: "1-bólim",
    avgStage2: "2-bólim",
    avgTotal: "Jámi aralıq hám waqıt",
    avgTrap: "Qáte usıl (v₁+v₂)/2",
    avgSpeedLbl: "Ortasha tezlik",
    relSpeedLbl: "Jaqınlasıw/alıslaw tezligi",
    meetTimeLbl: "Ushırasıw/quwıp jetiw waqtı",
    headStartLbl: "Baslanǵısh aralıq (S₀)"
  },
  uz: {
    aria: "Tezlik, masofa va vaqt interaktiv formulali uchburchak modeli",
    title: "Tezlik · Masofa · Vaqt",
    find_speed: "Tezlik (v = S/t)",
    find_distance: "Masofa (S = v·t)",
    find_time: "Vaqt (t = S/v)",
    unit_convert: "Birliklar (km/h ↔ m/s)",
    distance: "Masofa (S)",
    speed: "Tezlik (v)",
    time: "Vaqt (t)",
    unit: "Birlik",
    progress: "Harakat",
    play: "Harakatlantirish",
    pause: "To‘xtatish",
    reset: "Qayta boshlash",
    preset: "Misol",
    presets: [
      { id: "tortoise", label: "Toshbaqa: 100 cm / 40 s", params: { mode: "find_speed", unit: "cm_s", S: 100, t: 40, v: 2.5, progress: 1 } },
      { id: "car", label: "Avtomobil: 210 km / 3 h", params: { mode: "find_speed", unit: "km_h", S: 210, t: 3, v: 70, progress: 1 } },
      { id: "dist", label: "Masofa: 65 km/h × 4 h", params: { mode: "find_distance", unit: "km_h", S: 260, v: 65, t: 4, progress: 1 } },
      { id: "approx", label: "Taqribiy qiymat (≈): 100 m / 7 s", params: { mode: "find_speed", unit: "m_s", S: 100, t: 7, v: 14.29, progress: 1 } },
      { id: "conv", label: "72 km/h → m/s", params: { mode: "unit_convert", unit: "km_h", S: 72, v: 72, t: 1, progress: 1 } }
    ],
    formulaTri: "Formula uchburchagi",
    clickHint: "Topish uchun uchburchak uchini bosing",
    exactNote: "Aniq qiymat (=)",
    approxNote: "Yaxlitlangan qiymat (≈)",
    perUnit: "Har 1",
    covered: "Bosilgan masofa",
    errZeroTime: "Xato: vaqt t > 0 bo‘lishi kerak (nolga bo‘lish mumkin emas!).",
    errZeroSpeed: "Xato: tezlik v > 0 bo‘lishi kerak (nolga bo‘lish mumkin emas!).",
    errNegative: "Xato: masofa, tezlik va vaqt manfiy bo‘lmaydi.",
    errInvalidNumber: "Xato: to‘g‘ri chekli son kiriting.",
    errMode: "Noma’lum model rejimi.",
    errUnit: "Noma’lum o‘lchov birligi.",
    errCatchup: "Xato: quvib yetish uchun v₂ > v₁ bo‘lishi kerak (v₂ − v₁ ≤ 0 bo‘lsa yetolmaydi!).",
    avgStage1: "1-bo‘lak",
    avgStage2: "2-bo‘lak",
    avgTotal: "Jami masofa va vaqt",
    avgTrap: "Xato usul (v₁+v₂)/2",
    avgSpeedLbl: "O‘rtacha tezlik",
    relSpeedLbl: "Yaqinlashish/uzoqlashish tezligi",
    meetTimeLbl: "Uchrashish/quvib yetish vaqti",
    headStartLbl: "Boshlang‘ich masofa (S₀)"
  },
  ru: {
    aria: "Интерактивная треугольная модель скорости, расстояния и времени",
    title: "Скорость · Расстояние · Время",
    find_speed: "Скорость (v = S/t)",
    find_distance: "Расстояние (S = v·t)",
    find_time: "Время (t = S/v)",
    unit_convert: "Единицы (km/h ↔ m/s)",
    distance: "Расстояние (S)",
    speed: "Скорость (v)",
    time: "Время (t)",
    unit: "Единица",
    progress: "Движение",
    play: "Запустить",
    pause: "Пауза",
    reset: "Сбросить",
    preset: "Пример",
    presets: [
      { id: "tortoise", label: "Черепаха: 100 cm / 40 s", params: { mode: "find_speed", unit: "cm_s", S: 100, t: 40, v: 2.5, progress: 1 } },
      { id: "car", label: "Автомобиль: 210 km / 3 h", params: { mode: "find_speed", unit: "km_h", S: 210, t: 3, v: 70, progress: 1 } },
      { id: "dist", label: "Путь: 65 km/h × 4 h", params: { mode: "find_distance", unit: "km_h", S: 260, v: 65, t: 4, progress: 1 } },
      { id: "approx", label: "Приближённо (≈): 100 m / 7 s", params: { mode: "find_speed", unit: "m_s", S: 100, t: 7, v: 14.29, progress: 1 } },
      { id: "conv", label: "72 km/h → m/s", params: { mode: "unit_convert", unit: "km_h", S: 72, v: 72, t: 1, progress: 1 } }
    ],
    formulaTri: "Треугольник формул",
    clickHint: "Нажмите вершину треугольника для расчёта",
    exactNote: "Точное значение (=)",
    approxNote: "Округлённое значение (≈)",
    perUnit: "За 1",
    covered: "Пройдено",
    errZeroTime: "Ошибка: время t должно быть > 0 (деление на ноль невозможно!).",
    errZeroSpeed: "Ошибка: скорость v должна быть > 0 (деление на ноль невозможно!).",
    errNegative: "Ошибка: расстояние, скорость и время не могут быть отрицательными.",
    errInvalidNumber: "Ошибка: введите корректное конечное число.",
    errMode: "Неизвестный режим модели.",
    errUnit: "Неизвестная единица измерения.",
    errCatchup: "Ошибка: для догонки нужна скорость v₂ > v₁ (при v₂ − v₁ ≤ 0 не догонит!).",
    avgStage1: "Участок 1",
    avgStage2: "Участок 2",
    avgTotal: "Общий путь и время",
    avgTrap: "Ловушка (v₁+v₂)/2",
    avgSpeedLbl: "Средняя скорость",
    relSpeedLbl: "Скорость сближения/удаления",
    meetTimeLbl: "Время встречи/погони",
    headStartLbl: "Начальное расстояние (S₀)"
  }
};

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
}

function absBig(n) { return n < 0n ? -n : n; }
function gcdBig(a, b) {
  a = absBig(a); b = absBig(b);
  while (b !== 0n) [a, b] = [b, a % b];
  return a || 1n;
}

function parseToRational(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new SpeedModelError("errInvalidNumber", "non-finite");
  if (n < 0) throw new SpeedModelError("errNegative", "negative value");
  const str = String(n);
  if (/[eE]/.test(str)) {
    const scaled = Math.round(n * 1e6);
    const g = gcdBig(BigInt(scaled), 1000000n);
    return { num: BigInt(scaled) / g, den: 1000000n / g };
  }
  const dot = str.indexOf(".");
  if (dot < 0) return { num: BigInt(str), den: 1n };
  const dec = str.length - dot - 1;
  const den = 10n ** BigInt(dec);
  const num = BigInt(str.replace(".", ""));
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function divRat(a, b) {
  if (b.num === 0n) return null;
  const num = a.num * b.den;
  const den = a.den * b.num;
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function mulRat(a, b) {
  const num = a.num * b.num;
  const den = a.den * b.den;
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function addRat(a, b) {
  const num = a.num * b.den + b.num * a.den;
  const den = a.den * b.den;
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function subRat(a, b) {
  const num = a.num * b.den - b.num * a.den;
  const den = a.den * b.den;
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function isTerminatingWithin4(den) {
  let d = den;
  let two = 0;
  let five = 0;
  while (d % 2n === 0n) { d /= 2n; two++; }
  while (d % 5n === 0n) { d /= 5n; five++; }
  return d === 1n && Math.max(two, five) <= 4;
}

export function formatDecimalComma(num, maxDec = 2) {
  if (!Number.isFinite(num)) return "0";
  const rounded = Math.round(num * 10 ** maxDec) / 10 ** maxDec;
  return String(rounded).replace(".", ",");
}

export function formatRationalResult(rat) {
  const isExact = isTerminatingWithin4(rat.den);
  const numeric = Number(rat.num) / Number(rat.den);
  if (isExact) {
    return {
      isApprox: false,
      op: "=",
      numeric,
      text: formatDecimalComma(numeric, 4),
      mixedText: rat.den === 1n ? String(rat.num) : `${rat.num}/${rat.den}`
    };
  }
  const whole = rat.num / rat.den;
  const rem = rat.num % rat.den;
  const mixedText = whole > 0n ? `${whole} ${rem}/${rat.den}` : `${rat.num}/${rat.den}`;
  return {
    isApprox: true,
    op: "≈",
    numeric: Math.round(numeric * 100) / 100,
    text: formatDecimalComma(numeric, 2),
    mixedText
  };
}

export function normalizeSpeedParams(raw = {}) {
  const mode = raw.mode || "find_speed";
  if (!SPEED_MODES.includes(mode)) throw new SpeedModelError("errMode", `Unknown mode ${mode}`);
  const unit = raw.unit || "km_h";
  if (!SPEED_UNITS[unit]) throw new SpeedModelError("errUnit", `Unknown unit ${unit}`);

  const S = raw.S ?? 100;
  const v = raw.v ?? 70;
  const t = raw.t ?? 40;
  const progress = raw.progress === undefined ? 1 : Number(raw.progress);
  if (!Number.isFinite(S) || !Number.isFinite(v) || !Number.isFinite(t) || !Number.isFinite(progress)) {
    throw new SpeedModelError("errInvalidNumber", "non-finite parameter");
  }
  if (S < 0 || v < 0 || t < 0) {
    throw new SpeedModelError("errNegative", "negative quantity");
  }
  return {
    mode,
    unit,
    S,
    v,
    t,
    progress: Math.max(0, Math.min(1, progress)),
    allowModeSwitch: raw.allowModeSwitch !== false,
    allowPresets: raw.allowPresets !== false
  };
}

export function computeSpeedFacts(raw = {}) {
  const p = normalizeSpeedParams(raw);
  const u = SPEED_UNITS[p.unit];
  const rS = parseToRational(p.S);
  const rv = parseToRational(p.v);
  const rt = parseToRational(p.t);

  let resS = rS;
  let resV = rv;
  let resT = rt;
  let solved = null;

  if (p.mode === "find_speed") {
    if (rt.num === 0n) throw new SpeedModelError("errZeroTime", "Division by zero time t = 0");
    resV = divRat(rS, rt);
    solved = formatRationalResult(resV);
  } else if (p.mode === "find_distance") {
    resS = mulRat(rv, rt);
    solved = formatRationalResult(resS);
  } else if (p.mode === "find_time") {
    if (rv.num === 0n) throw new SpeedModelError("errZeroSpeed", "Division by zero speed v = 0");
    resT = divRat(rS, rv);
    solved = formatRationalResult(resT);
  } else {
    // unit_convert converts v in current unit into km/h, m/min, m/s
    const vMetersPerSec = divRat(mulRat(rv, { num: u.mPerSecNum, den: 1n }), { num: u.mPerSecDen, den: 1n });
    const kmh = divRat(mulRat(vMetersPerSec, { num: 3600n, den: 1n }), { num: 1000n, den: 1n });
    const mmin = mulRat(vMetersPerSec, { num: 60n, den: 1n });
    const cms = mulRat(vMetersPerSec, { num: 100n, den: 1n });
    return {
      params: p,
      unitMeta: u,
      S: { numeric: p.S, text: formatDecimalComma(p.S, 2) },
      v: { numeric: p.v, text: formatDecimalComma(p.v, 2) },
      t: { numeric: 1, text: "1" },
      solved: formatRationalResult(vMetersPerSec),
      conversions: {
        km_h: formatRationalResult(kmh),
        m_min: formatRationalResult(mmin),
        m_s: formatRationalResult(vMetersPerSec),
        cm_s: formatRationalResult(cms)
      }
    };
  }

  const outS = formatRationalResult(resS);
  const outV = formatRationalResult(resV);
  const outT = formatRationalResult(resT);
  return {
    params: p,
    unitMeta: u,
    S: outS,
    v: outV,
    t: outT,
    solved
  };
}

export function speedTriangleSvg(raw, locale = "kaa") {
  const tx = TR[locale] || TR.kaa;
  const facts = computeSpeedFacts(raw);
  const { mode, progress } = facts.params;
  const u = facts.unitMeta;

  // Compute proportional traveled progress safely
  const totalDist = facts.S.numeric;
  const curDistText = formatDecimalComma(totalDist * progress, 2);
  const curTimeText = formatDecimalComma(facts.t.numeric * progress, 2);
  const carX = 48 + Math.round(370 * progress);

  // Stacked SVG fraction for division modes (find_speed: S/t, find_time: S/v)
  let eqSvg = "";
  if (mode === "find_speed") {
    eqSvg = `
      <text x="530" y="252" font-size="18" font-weight="800" fill="#2563EB">v =</text>
      <text x="578" y="236" text-anchor="middle" font-size="16" font-weight="800" fill="#F59E0B">${esc(facts.S.text)}</text>
      <line x1="556" y1="243" x2="600" y2="243" stroke="#0F172A" stroke-width="2.2"/>
      <text x="578" y="261" text-anchor="middle" font-size="16" font-weight="800" fill="#0D9488">${esc(facts.t.text)}</text>
      <text x="610" y="252" font-size="18" font-weight="800" fill="#0F172A">${esc(facts.v.op)} ${esc(facts.v.text)} ${esc(u.label)}</text>`;
  } else if (mode === "find_distance") {
    eqSvg = `
      <text x="520" y="252" font-size="18" font-weight="800" fill="#F59E0B">S =</text>
      <text x="556" y="252" font-size="17" font-weight="800" fill="#2563EB">${esc(facts.v.text)}</text>
      <text x="594" y="252" font-size="17" font-weight="700" fill="#0F172A">×</text>
      <text x="614" y="252" font-size="17" font-weight="800" fill="#0D9488">${esc(facts.t.text)}</text>
      <text x="646" y="252" font-size="18" font-weight="800" fill="#0F172A">${esc(facts.S.op)} ${esc(facts.S.text)} ${esc(u.dist)}</text>`;
  } else if (mode === "find_time") {
    eqSvg = `
      <text x="530" y="252" font-size="18" font-weight="800" fill="#0D9488">t =</text>
      <text x="578" y="236" text-anchor="middle" font-size="16" font-weight="800" fill="#F59E0B">${esc(facts.S.text)}</text>
      <line x1="556" y1="243" x2="600" y2="243" stroke="#0F172A" stroke-width="2.2"/>
      <text x="578" y="261" text-anchor="middle" font-size="16" font-weight="800" fill="#2563EB">${esc(facts.v.text)}</text>
      <text x="610" y="252" font-size="18" font-weight="800" fill="#0F172A">${esc(facts.t.op)} ${esc(facts.t.text)} ${esc(u.time)}</text>`;
  } else {
    const c = facts.conversions;
    eqSvg = `
      <text x="515" y="226" font-size="15" font-weight="800" fill="#2563EB">${esc(c.km_h.op)} ${esc(c.km_h.text)} km/h</text>
      <text x="515" y="248" font-size="15" font-weight="800" fill="#0D9488">${esc(c.m_min.op)} ${esc(c.m_min.text)} m/min</text>
      <text x="515" y="270" font-size="15" font-weight="800" fill="#F59E0B">${esc(c.m_s.op)} ${esc(c.m_s.text)} m/s</text>`;
  }

  // Segment ticks along the 370px track (up to 8 visible sub-intervals)
  const segments = Math.max(1, Math.min(8, Math.round(facts.t.numeric) || 1));
  let ticks = "";
  for (let i = 0; i <= segments; i++) {
    const x = 48 + Math.round((370 * i) / segments);
    ticks += `<line x1="${x}" y1="158" x2="${x}" y2="174" stroke="#64748b" stroke-width="1.5"/>`;
  }

  const triHighlight = (targetMode) => (mode === targetMode ? 'stroke="#0F172A" stroke-width="3"' : 'stroke="#cbd5e1" stroke-width="1.5"');
  const noteBadge = facts.solved?.isApprox ? tx.approxNote : tx.exactNote;
  const approxText = facts.solved?.isApprox ? ` (${facts.solved.mixedText})` : "";

  const rawAria = `${tx.aria}: S=${facts.S.text} ${u.dist}, v=${facts.v.text} ${u.label}, t=${facts.t.text} ${u.time}`;
  const aria = rawAria.slice(0, 238);

  return `<svg viewBox="0 0 800 340" role="img" aria-label="${esc(aria)}" xmlns="http://www.w3.org/2000/svg">
  <title>${esc(tx.title)}</title>
  <rect x="6" y="6" width="788" height="328" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>

  <!-- Left Visual Motion Track -->
  <rect x="20" y="20" width="446" height="300" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2"/>
  <text x="36" y="46" font-size="15" font-weight="800" fill="#0F172A">${esc(tx.covered)}: ${esc(curDistText)} ${esc(u.dist)} / ${esc(facts.S.text)} ${esc(u.dist)}</text>
  <text x="36" y="68" font-size="13" font-weight="700" fill="#0D9488">${esc(tx.time)}: ${esc(curTimeText)} ${esc(u.time)} · ${esc(tx.speed)}: ${esc(facts.v.op)} ${esc(facts.v.text)} ${esc(u.label)}</text>

  <!-- Track rail & progress fill -->
  <rect x="48" y="138" width="370" height="16" rx="8" fill="#e2e8f0"/>
  <rect x="48" y="138" width="${Math.max(4, Math.round(370 * progress))}" height="16" rx="8" fill="#2563EB"/>
  ${ticks}
  <text x="48" y="192" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">0</text>
  <text x="418" y="192" text-anchor="middle" font-size="12" font-weight="700" fill="#F59E0B">${esc(facts.S.text)} ${esc(u.dist)}</text>

  <!-- Moving vehicle marker -->
  <g transform="translate(${carX},114)">
    <rect x="-24" y="-16" width="48" height="24" rx="7" fill="#0F172A"/>
    <circle cx="-13" cy="10" r="5" fill="#F59E0B"/>
    <circle cx="13" cy="10" r="5" fill="#F59E0B"/>
    <text x="0" y="1" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">${esc(facts.v.text)}</text>
  </g>

  <!-- Per-unit strip -->
  <rect x="36" y="220" width="414" height="82" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="50" y="246" font-size="13" font-weight="700" fill="#2563EB">${esc(tx.perUnit)} ${esc(u.time)}: ${esc(facts.v.op)} ${esc(facts.v.text)} ${esc(u.dist)}</text>
  <text x="50" y="270" font-size="13" font-weight="700" fill="#0F172A">${esc(noteBadge)}${esc(approxText)}</text>
  <text x="50" y="292" font-size="12" fill="#475569">S = v × t   |   v = S ÷ t   |   t = S ÷ v</text>

  <!-- Right Formula Triangle Panel -->
  <rect x="480" y="20" width="300" height="300" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
  <text x="630" y="44" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">${esc(tx.formulaTri)}</text>
  <text x="630" y="62" text-anchor="middle" font-size="11" fill="#475569">${esc(tx.clickHint)}</text>

  <polygon points="630,74 522,202 738,202" fill="#ffffff" stroke="#0F172A" stroke-width="2"/>
  <line x1="576" y1="138" x2="684" y2="138" stroke="#0F172A" stroke-width="2"/>
  <line x1="630" y1="138" x2="630" y2="202" stroke="#0F172A" stroke-width="2"/>

  <!-- Clickable vertices: S (top), v (left), t (right) -->
  <g data-tri-mode="find_distance">
    <circle cx="630" cy="108" r="22" fill="#F59E0B" ${triHighlight("find_distance")}/>
    <text x="630" y="114" text-anchor="middle" font-size="18" font-weight="900" fill="#0F172A">S</text>
  </g>
  <g data-tri-mode="find_speed">
    <circle cx="578" cy="172" r="22" fill="#2563EB" ${triHighlight("find_speed")}/>
    <text x="578" y="178" text-anchor="middle" font-size="18" font-weight="900" fill="#ffffff">v</text>
  </g>
  <g data-tri-mode="find_time">
    <circle cx="682" cy="172" r="22" fill="#0D9488" ${triHighlight("find_time")}/>
    <text x="682" y="178" text-anchor="middle" font-size="18" font-weight="900" fill="#ffffff">t</text>
  </g>

  <rect x="494" y="212" width="272" height="92" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
  ${eqSvg}
</svg>`;
}

export function createSpeedTriangleModel(root, binding = {}, locale = "kaa", onChange = () => {}) {
  const doc = root.ownerDocument || document;
  let curLocale = TR[locale] ? locale : "kaa";
  const defaultState = normalizeSpeedParams(binding.initialParams || { mode: "find_speed", unit: "cm_s", S: 100, t: 40, v: 2.5, progress: 1 });
  let state = { ...defaultState };
  let errorCode = null;
  let timer = null;

  function stopAnim() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function makeEl(tag, text = "", cls = "", parent = null) {
    const e = doc.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }

  function applySafe(nextPartial, emit = true) {
    try {
      const candidate = normalizeSpeedParams({ ...state, ...nextPartial });
      const facts = computeSpeedFacts(candidate);
      state = {
        ...candidate,
        S: candidate.mode === "find_distance" ? facts.S.numeric : candidate.S,
        v: candidate.mode === "find_speed" ? facts.v.numeric : candidate.v,
        t: candidate.mode === "find_time" ? facts.t.numeric : candidate.t
      };
      errorCode = null;
      render();
      if (emit) onChange({ ...state });
      return true;
    } catch (err) {
      errorCode = err instanceof SpeedModelError ? err.code : "errInvalidNumber";
      render();
      return false;
    }
  }

  function render() {
    const tx = TR[curLocale] || TR.kaa;
    const u = SPEED_UNITS[state.unit];
    root.replaceChildren();
    const wrap = makeEl("div", "", "g6-speed-model", root);

    // Error banner if invalid zero division etc.
    if (errorCode) {
      const errBox = makeEl("div", tx[errorCode] || tx.errInvalidNumber, "g6-geo-err", wrap);
      errBox.setAttribute("role", "alert");
    }

    // SVG Stage FIRST so the animated track + formula triangle are always visible above the fold
    const stage = makeEl("div", "", "g6-speed-svg", wrap);
    try {
      stage.innerHTML = speedTriangleSvg(state, curLocale);
    } catch {
      stage.innerHTML = speedTriangleSvg(defaultState, curLocale);
    }

    // Mode bar
    if (state.allowModeSwitch) {
      const modeBar = makeEl("div", "", "g6-speed-modes", wrap);
      for (const m of SPEED_MODES) {
        const b = makeEl("button", tx[m], "", modeBar);
        b.type = "button";
        b.dataset.mode = m;
        b.setAttribute("aria-pressed", String(state.mode === m));
        b.onclick = () => { stopAnim(); applySafe({ mode: m }); };
      }
    }

    // Numeric + slider controls
    const sliders = makeEl("div", "", "g6-speed-sliders", wrap);
    const makeControl = (field, labelTxt, val, maxVal, stepVal, disabledInput) => {
      const box = makeEl("div", "", "g6-speed-grp", sliders);
      const lbl = makeEl("label", `${labelTxt}: `, "", box);
      const numIn = makeEl("input", "", "", lbl);
      numIn.type = "number";
      numIn.min = "0";
      numIn.max = String(maxVal * 4);
      numIn.step = String(stepVal);
      numIn.value = String(val);
      numIn.disabled = disabledInput;
      numIn.dataset.speedField = field;
      numIn.onchange = () => {
        stopAnim();
        applySafe({ [field]: Number(numIn.value) });
      };

      const rng = makeEl("input", "", "g6-perc-slider", box);
      rng.type = "range";
      rng.min = "0";
      rng.max = String(maxVal);
      rng.step = String(stepVal);
      rng.value = String(Math.min(maxVal, val));
      rng.disabled = disabledInput;
      rng.setAttribute("aria-label", labelTxt);
      rng.oninput = () => {
        stopAnim();
        applySafe({ [field]: Number(rng.value) });
      };
    };

    makeControl("S", `${tx.distance} (${u.dist})`, state.S, u.maxDist, 1, state.mode === "find_distance" || state.mode === "unit_convert");
    makeControl("v", `${tx.speed} (${u.label})`, state.v, u.maxSpeed, 0.5, state.mode === "find_speed");
    makeControl("t", `${tx.time} (${u.time})`, state.t, u.maxTime, 1, state.mode === "find_time" || state.mode === "unit_convert");

    // Progress + Play/Reset + Unit + Presets
    const animBar = makeEl("div", "", "g6-speed-ctrls", wrap);
    const progWrap = makeEl("div", "", "g6-speed-grp", animBar);
    makeEl("span", `${tx.progress}:`, "", progWrap);
    const pRng = makeEl("input", "", "g6-perc-slider", progWrap);
    pRng.type = "range";
    pRng.min = "0";
    pRng.max = "1";
    pRng.step = "0.05";
    pRng.value = String(state.progress);
    pRng.setAttribute("aria-label", tx.progress);
    pRng.oninput = () => { stopAnim(); applySafe({ progress: Number(pRng.value) }); };

    const playBtn = makeEl("button", timer ? tx.pause : tx.play, "", progWrap);
    playBtn.type = "button";
    playBtn.onclick = () => {
      if (timer) { stopAnim(); render(); return; }
      const reduced = Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
      if (reduced) { applySafe({ progress: 1 }); return; }
      let pr = state.progress >= 1 ? 0 : state.progress;
      timer = setInterval(() => {
        pr = Math.min(1, pr + 0.1);
        applySafe({ progress: pr });
        if (pr >= 1) stopAnim();
      }, 120);
      render();
    };

    const resetBtn = makeEl("button", tx.reset, "", progWrap);
    resetBtn.type = "button";
    resetBtn.onclick = () => reset();

    const uWrap = makeEl("div", "", "g6-speed-grp", animBar);
    const uLabel = makeEl("label", `${tx.unit}: `, "", uWrap);
    const uSel = makeEl("select", "", "", uLabel);
    for (const [k, info] of Object.entries(SPEED_UNITS)) {
      const opt = makeEl("option", info.label, "", uSel);
      opt.value = k;
    }
    uSel.value = state.unit;
    uSel.onchange = () => { stopAnim(); applySafe({ unit: uSel.value }); };

    if (state.allowPresets) {
      const pWrap = makeEl("div", "", "g6-speed-grp", animBar);
      makeEl("span", `${tx.preset}:`, "", pWrap);
      for (const pr of tx.presets) {
        const pb = makeEl("button", pr.label, "", pWrap);
        pb.type = "button";
        pb.onclick = () => { stopAnim(); applySafe(pr.params); };
      }
    }

    // Attach clickable vertex handlers safely
    for (const vtx of stage.querySelectorAll?.("[data-tri-mode]") || []) {
      vtx.style.cursor = "pointer";
      vtx.addEventListener("click", () => {
        const m = vtx.getAttribute("data-tri-mode");
        if (m) { stopAnim(); applySafe({ mode: m }); }
      });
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
    exportSvg: () => speedTriangleSvg(state, curLocale),
    destroy: () => {
      stopAnim();
      root.replaceChildren();
    }
  };
}

const AVG_TR = {
  kaa: {
    aria: "Ortasha tezlik hám eki dene háreketi interaktiv modeli",
    title: "Ortasha tezlik hám eki dene háreketi",
    average_speed: "Ortasha tezlik (S_jámi / t_jámi)",
    meet_opposite: "Qarama-qarsı (v₁ + v₂)",
    diverge_opposite: "Qarama-qarsı tarqalıw (v₁ + v₂)",
    catchup_headstart: "Quwıp jetiw (v₂ − v₁)",
    presets: [
      { id: "avg_ex", label: "180+120 km / 3+2 h", params: { mode: "average_speed", unit: "km_h", d1: 180, t1: 3, d2: 120, t2: 2, progress: 1 } },
      { id: "avg_trap", label: "100+100 km / 2+5 h", params: { mode: "average_speed", unit: "km_h", d1: 100, t1: 2, d2: 100, t2: 5, progress: 1 } },
      { id: "meet_ex", label: "Qarsı: 50+70 km/h, 360 km", params: { mode: "meet_opposite", unit: "km_h", v1: 50, v2: 70, gap: 360, t: 3, progress: 1 } },
      { id: "catch_ex", label: "Quwıp jetiw: 45 vs 75, ΔS=60", params: { mode: "catchup_headstart", unit: "km_h", v1: 45, v2: 75, gap: 60, t: 2, progress: 1 } }
    ]
  },
  uz: {
    aria: "O‘rtacha tezlik va ikki jism harakati interaktiv modeli",
    title: "O‘rtacha tezlik va ikki jism harakati",
    average_speed: "O‘rtacha tezlik (S_jami / t_jami)",
    meet_opposite: "Qarama-qarshi (v₁ + v₂)",
    diverge_opposite: "Qarama-qarshi uzoqlashish (v₁ + v₂)",
    catchup_headstart: "Quvib yetish (v₂ − v₁)",
    presets: [
      { id: "avg_ex", label: "180+120 km / 3+2 h", params: { mode: "average_speed", unit: "km_h", d1: 180, t1: 3, d2: 120, t2: 2, progress: 1 } },
      { id: "avg_trap", label: "100+100 km / 2+5 h", params: { mode: "average_speed", unit: "km_h", d1: 100, t1: 2, d2: 100, t2: 5, progress: 1 } },
      { id: "meet_ex", label: "Qarshi: 50+70 km/h, 360 km", params: { mode: "meet_opposite", unit: "km_h", v1: 50, v2: 70, gap: 360, t: 3, progress: 1 } },
      { id: "catch_ex", label: "Quvib yetish: 45 va 75, ΔS=60", params: { mode: "catchup_headstart", unit: "km_h", v1: 45, v2: 75, gap: 60, t: 2, progress: 1 } }
    ]
  },
  ru: {
    aria: "Интерактивная модель средней скорости и движения двух тел",
    title: "Средняя скорость и движение двух тел",
    average_speed: "Средняя скорость (S_общ / t_общ)",
    meet_opposite: "Встречное (v₁ + v₂)",
    diverge_opposite: "В разные стороны (v₁ + v₂)",
    catchup_headstart: "Движение вдогонку (v₂ − v₁)",
    presets: [
      { id: "avg_ex", label: "180+120 км / 3+2 ч", params: { mode: "average_speed", unit: "km_h", d1: 180, t1: 3, d2: 120, t2: 2, progress: 1 } },
      { id: "avg_trap", label: "100+100 км / 2+5 ч", params: { mode: "average_speed", unit: "km_h", d1: 100, t1: 2, d2: 100, t2: 5, progress: 1 } },
      { id: "meet_ex", label: "Встреча: 50+70 км/ч, 360 км", params: { mode: "meet_opposite", unit: "km_h", v1: 50, v2: 70, gap: 360, t: 3, progress: 1 } },
      { id: "catch_ex", label: "Погоня: 45 и 75, ΔS=60", params: { mode: "catchup_headstart", unit: "km_h", v1: 45, v2: 75, gap: 60, t: 2, progress: 1 } }
    ]
  }
};

export function normalizeAvgMotionParams(raw = {}) {
  const mode = raw.mode || "average_speed";
  if (!AVG_MOTION_MODES.includes(mode)) throw new SpeedModelError("errMode", `Unknown avg mode ${mode}`);
  const unit = raw.unit || "km_h";
  if (!SPEED_UNITS[unit]) throw new SpeedModelError("errUnit", `Unknown unit ${unit}`);

  const d1 = raw.d1 ?? 180;
  const t1 = raw.t1 ?? 3;
  const d2 = raw.d2 ?? 120;
  const t2 = raw.t2 ?? 2;
  const v1 = raw.v1 ?? 50;
  const v2 = raw.v2 ?? 70;
  const gap = raw.gap ?? 360;
  const t = raw.t ?? 3;
  const progress = raw.progress === undefined ? 1 : Number(raw.progress);
  for (const val of [d1, t1, d2, t2, v1, v2, gap, t, progress]) {
    if (!Number.isFinite(val)) throw new SpeedModelError("errInvalidNumber", "non-finite avg param");
    if (val < 0) throw new SpeedModelError("errNegative", "negative avg quantity");
  }
  return {
    mode,
    unit,
    d1,
    t1,
    d2,
    t2,
    v1,
    v2,
    gap,
    t,
    progress: Math.max(0, Math.min(1, progress)),
    allowModeSwitch: raw.allowModeSwitch !== false,
    allowPresets: raw.allowPresets !== false
  };
}

export function computeAvgMotionFacts(raw = {}) {
  const p = normalizeAvgMotionParams(raw);
  const u = SPEED_UNITS[p.unit];

  if (p.mode === "average_speed") {
    const rd1 = parseToRational(p.d1);
    const rt1 = parseToRational(p.t1);
    const rd2 = parseToRational(p.d2);
    const rt2 = parseToRational(p.t2);
    const totalD = addRat(rd1, rd2);
    const totalT = addRat(rt1, rt2);
    if (totalT.num === 0n || (p.d1 > 0 && p.t1 === 0) || (p.d2 > 0 && p.t2 === 0)) {
      throw new SpeedModelError("errZeroTime", "Zero segment/total time");
    }
    const avgRat = divRat(totalD, totalT);
    const v1Rat = rt1.num > 0n ? divRat(rd1, rt1) : { num: 0n, den: 1n };
    const v2Rat = rt2.num > 0n ? divRat(rd2, rt2) : { num: 0n, den: 1n };
    const naiveRat = divRat(addRat(v1Rat, v2Rat), { num: 2n, den: 1n });
    return {
      params: p,
      unitMeta: u,
      totalD: formatRationalResult(totalD),
      totalT: formatRationalResult(totalT),
      v1: formatRationalResult(v1Rat),
      v2: formatRationalResult(v2Rat),
      solved: formatRationalResult(avgRat),
      naiveMean: formatRationalResult(naiveRat),
      naiveDiffers: !(avgRat.num * naiveRat.den === naiveRat.num * avgRat.den),
      relSpeed: null,
      dA: formatRationalResult(rd1),
      dB: formatRationalResult(rd2)
    };
  }

  const rv1 = parseToRational(p.v1);
  const rv2 = parseToRational(p.v2);
  const rgap = parseToRational(p.gap);
  const rt = parseToRational(p.t);

  if (p.mode === "meet_opposite") {
    const vRel = addRat(rv1, rv2);
    if (vRel.num === 0n) throw new SpeedModelError("errZeroSpeed", "Both speeds are 0");
    const tMeet = divRat(rgap, vRel);
    return {
      params: p,
      unitMeta: u,
      relSpeed: formatRationalResult(vRel),
      solved: formatRationalResult(tMeet),
      gap: formatRationalResult(rgap),
      dA: formatRationalResult(mulRat(rv1, tMeet)),
      dB: formatRationalResult(mulRat(rv2, tMeet))
    };
  }

  if (p.mode === "diverge_opposite") {
    const vRel = addRat(rv1, rv2);
    if (vRel.num === 0n) throw new SpeedModelError("errZeroSpeed", "Both speeds are 0");
    const sep = addRat(rgap, mulRat(vRel, rt));
    return {
      params: p,
      unitMeta: u,
      relSpeed: formatRationalResult(vRel),
      solved: formatRationalResult(sep),
      gap: formatRationalResult(rgap),
      dA: formatRationalResult(mulRat(rv1, rt)),
      dB: formatRationalResult(mulRat(rv2, rt)),
      timeFmt: formatRationalResult(rt)
    };
  }

  // catchup_headstart: v2 chases v1 with initial gap
  if (p.v2 <= p.v1) {
    throw new SpeedModelError("errCatchup", "Chaser v2 must be strictly greater than leader v1");
  }
  const vDiff = subRat(rv2, rv1);
  const tCatch = divRat(rgap, vDiff);
  return {
    params: p,
    unitMeta: u,
    relSpeed: formatRationalResult(vDiff),
    solved: formatRationalResult(tCatch),
    gap: formatRationalResult(rgap),
    dA: formatRationalResult(mulRat(rv1, tCatch)),
    dB: formatRationalResult(mulRat(rv2, tCatch))
  };
}

export function avgMotionSvg(raw = {}, locale = "kaa") {
  const tx = TR[locale] || TR.kaa;
  const at = AVG_TR[locale] || AVG_TR.kaa;
  const facts = computeAvgMotionFacts(raw);
  const { mode, progress } = facts.params;
  const u = facts.unitMeta;

  let bodySvg = "";
  let fracTitle = "";
  let numStr = "";
  let denStr = "";
  let eqTail = "";

  if (mode === "average_speed") {
    const totD = facts.totalD.numeric || 1;
    const w1 = Math.max(20, Math.round((360 * facts.dA.numeric) / totD));
    const w2 = Math.max(20, 360 - w1);
    const carX = 48 + Math.round(360 * progress);
    fracTitle = tx.avgSpeedLbl;
    numStr = `${facts.params.d1} + ${facts.params.d2} = ${facts.totalD.text}`;
    denStr = `${facts.params.t1} + ${facts.params.t2} = ${facts.totalT.text}`;
    const resStr = facts.solved.op === "=" ? `= ${facts.solved.text}` : `= ${facts.solved.mixedText} ≈ ${facts.solved.text}`;
    eqTail = `${resStr} ${u.label}`;

    bodySvg = `
      <rect x="20" y="20" width="446" height="300" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2"/>
      <text x="36" y="46" font-size="15" font-weight="800" fill="#0F172A">${esc(tx.avgTotal)}: ${esc(facts.totalD.text)} ${esc(u.dist)} / ${esc(facts.totalT.text)} ${esc(u.time)}</text>
      <text x="36" y="68" font-size="13" font-weight="700" fill="#2563EB">${esc(tx.avgStage1)}: ${esc(facts.dA.text)} ${esc(u.dist)} (${esc(facts.v1.text)} ${esc(u.label)})</text>
      <text x="36" y="88" font-size="13" font-weight="700" fill="#0D9488">${esc(tx.avgStage2)}: ${esc(facts.dB.text)} ${esc(u.dist)} (${esc(facts.v2.text)} ${esc(u.label)})</text>

      <rect x="48" y="138" width="${w1}" height="18" rx="6" fill="#2563EB"/>
      <rect x="${48 + w1}" y="138" width="${w2}" height="18" rx="6" fill="#0D9488"/>
      <g transform="translate(${carX},116)">
        <rect x="-24" y="-15" width="48" height="22" rx="7" fill="#0F172A"/>
        <circle cx="-13" cy="9" r="5" fill="#F59E0B"/>
        <circle cx="13" cy="9" r="5" fill="#F59E0B"/>
      </g>

      <rect x="36" y="210" width="414" height="92" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
      <text x="50" y="236" font-size="13" font-weight="800" fill="#0F172A">${esc(tx.avgSpeedLbl)}: ${esc(eqTail)}</text>
      <text x="50" y="262" font-size="13" font-weight="700" fill="#dc2626">${esc(tx.avgTrap)}: (${esc(facts.v1.text)} + ${esc(facts.v2.text)}) ÷ 2 = ${esc(facts.naiveMean.text)} ${esc(u.label)} ${facts.naiveDiffers ? "≠" : "="}</text>
      <text x="50" y="286" font-size="12" fill="#475569">v_ort = (S₁ + S₂) ÷ (t₁ + t₂)</text>`;
  } else {
    const isCatch = mode === "catchup_headstart";
    const isDiverge = mode === "diverge_opposite";
    const axStart = isDiverge ? 228 : 48;
    const bxStart = isDiverge ? 228 : isCatch ? 48 : 408;
    const axEnd = isDiverge ? Math.max(48, 228 - 170) : isCatch ? 408 : 48 + Math.round(360 * (facts.dA.numeric / (facts.gap.numeric || 1)));
    const bxEnd = isDiverge ? Math.min(408, 228 + 170) : isCatch ? 408 : axEnd;
    const gapShift = isCatch ? Math.round(360 * (facts.params.gap / (facts.dB.numeric || 1))) : 0;
    const axCur = isCatch ? Math.round(48 + gapShift + (408 - (48 + gapShift)) * progress) : Math.round(axStart + (axEnd - axStart) * progress);
    const bxCur = Math.round(bxStart + (bxEnd - bxStart) * progress);

    fracTitle = isDiverge ? tx.relSpeedLbl : tx.meetTimeLbl;
    numStr = isDiverge
      ? (facts.params.gap > 0
          ? `${facts.gap.text} + (${facts.params.v1} + ${facts.params.v2}) × ${facts.timeFmt.text}`
          : `(${facts.params.v1} + ${facts.params.v2}) × ${facts.timeFmt.text}`)
      : `${facts.params.gap}`;
    denStr = isDiverge ? "1" : isCatch ? `${facts.params.v2} − ${facts.params.v1} = ${facts.relSpeed.text}` : `${facts.params.v1} + ${facts.params.v2} = ${facts.relSpeed.text}`;
    const unitOut = isDiverge ? u.dist : u.time;
    eqTail = `${facts.solved.op} ${facts.solved.text} ${unitOut}`;

    bodySvg = `
      <rect x="20" y="20" width="446" height="300" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2"/>
      <text x="36" y="46" font-size="15" font-weight="800" fill="#0F172A">${esc(at[mode])}</text>
      <text x="36" y="68" font-size="13" font-weight="700" fill="#2563EB">A: ${esc(formatDecimalComma(facts.params.v1))} ${esc(u.label)} · S_A = ${esc(facts.dA.text)} ${esc(u.dist)}</text>
      <text x="36" y="88" font-size="13" font-weight="700" fill="#0D9488">B: ${esc(formatDecimalComma(facts.params.v2))} ${esc(u.label)} · S_B = ${esc(facts.dB.text)} ${esc(u.dist)}</text>

      <rect x="48" y="142" width="360" height="12" rx="6" fill="#cbd5e1"/>
      <g transform="translate(${axCur},124)">
        <rect x="-18" y="-14" width="36" height="20" rx="6" fill="#2563EB"/>
        <text x="0" y="0" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">A</text>
      </g>
      <g transform="translate(${bxCur},170)">
        <rect x="-18" y="-14" width="36" height="20" rx="6" fill="#0D9488"/>
        <text x="0" y="0" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">B</text>
      </g>

      <rect x="36" y="210" width="414" height="92" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
      <text x="50" y="238" font-size="14" font-weight="800" fill="#0F172A">${esc(tx.relSpeedLbl)}: ${esc(facts.relSpeed.text)} ${esc(u.label)}</text>
      <text x="50" y="266" font-size="14" font-weight="800" fill="#F59E0B">${esc(fracTitle)} ${esc(eqTail)}</text>
      <text x="50" y="288" font-size="12" fill="#475569">d_A = ${esc(facts.dA.text)} ${esc(u.dist)} · d_B = ${esc(facts.dB.text)} ${esc(u.dist)}</text>`;
  }

  const label = esc(`${at.aria}: ${eqTail}`.slice(0, 220));
  return `<svg viewBox="0 0 800 340" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <title>${esc(at.title)}</title>
  <rect x="6" y="6" width="788" height="328" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
  ${bodySvg}
  <rect x="480" y="20" width="300" height="300" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
  <text x="630" y="54" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">${esc(fracTitle)}</text>
  <rect x="496" y="90" width="268" height="145" rx="12" fill="#ffffff" stroke="#e2e8f0"/>
  ${
    mode === "diverge_opposite"
      ? `<text x="630" y="156" text-anchor="middle" font-size="18" font-weight="800" fill="#2563EB">${esc(numStr)}</text>
         <text x="630" y="196" text-anchor="middle" font-size="22" font-weight="900" fill="#0F172A">${esc(eqTail)}</text>`
      : `<text x="630" y="128" text-anchor="middle" font-size="15" font-weight="800" fill="#2563EB">${esc(numStr)}</text>
         <line x1="528" y1="142" x2="732" y2="142" stroke="#0F172A" stroke-width="2.4"/>
         <text x="630" y="164" text-anchor="middle" font-size="15" font-weight="800" fill="#0D9488">${esc(denStr)}</text>
         <text x="630" y="206" text-anchor="middle" font-size="19" font-weight="900" fill="#0F172A">${esc(eqTail)}</text>`
  }
</svg>`;
}

export function createAvgMotionModel(root, binding = {}, locale = "kaa", onChange = () => {}) {
  const defaultState = normalizeAvgMotionParams(binding.initialParams || {});
  let state = { ...defaultState };
  let curLocale = AVG_TR[locale] ? locale : "kaa";
  let timer = null;
  let errorCode = null;
  const d = root.ownerDocument;

  const stopAnim = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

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
      const next = normalizeAvgMotionParams(merged);
      computeAvgMotionFacts(next);
      state = next;
      errorCode = null;
      render();
      if (notify) onChange({ ...state });
      return true;
    } catch (err) {
      errorCode = err instanceof SpeedModelError ? err.code : "errInvalidNumber";
      render();
      return false;
    }
  }

  function render() {
    const tx = TR[curLocale] || TR.kaa;
    const at = AVG_TR[curLocale] || AVG_TR.kaa;
    const u = SPEED_UNITS[state.unit];
    root.replaceChildren();
    const wrap = makeEl("div", "", "g6-speed-model", root);

    if (errorCode) {
      const errBox = makeEl("div", tx[errorCode] || tx.errInvalidNumber, "g6-geo-err", wrap);
      errBox.setAttribute("role", "alert");
    }

    // SVG diagram FIRST above controls
    const stage = makeEl("div", "", "g6-speed-svg", wrap);
    try {
      stage.innerHTML = avgMotionSvg(state, curLocale);
    } catch {
      stage.innerHTML = avgMotionSvg(defaultState, curLocale);
    }

    if (state.allowModeSwitch) {
      const modeBar = makeEl("div", "", "g6-speed-modes", wrap);
      for (const m of AVG_MOTION_MODES) {
        const b = makeEl("button", at[m], "", modeBar);
        b.type = "button";
        b.dataset.mode = m;
        b.setAttribute("aria-pressed", String(state.mode === m));
        b.onclick = () => { stopAnim(); applySafe({ mode: m }); };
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
      numIn.dataset.speedField = field;
      numIn.onchange = () => { stopAnim(); applySafe({ [field]: Number(numIn.value) }); };

      const rng = makeEl("input", "", "g6-perc-slider", box);
      rng.type = "range";
      rng.min = "0";
      rng.max = String(maxVal);
      rng.step = String(stepVal);
      rng.value = String(Math.min(maxVal, val));
      rng.setAttribute("aria-label", labelTxt);
      rng.oninput = () => { stopAnim(); applySafe({ [field]: Number(rng.value) }); };
    };

    if (state.mode === "average_speed") {
      makeControl("d1", `d₁ (${u.dist})`, state.d1, u.maxDist, 1);
      makeControl("t1", `t₁ (${u.time})`, state.t1, u.maxTime, 0.5);
      makeControl("d2", `d₂ (${u.dist})`, state.d2, u.maxDist, 1);
      makeControl("t2", `t₂ (${u.time})`, state.t2, u.maxTime, 0.5);
    } else {
      makeControl("v1", `v₁ (${u.label})`, state.v1, u.maxSpeed, 1);
      makeControl("v2", `v₂ (${u.label})`, state.v2, u.maxSpeed, 1);
      if (state.mode === "diverge_opposite") {
        makeControl("t", `${tx.time} (${u.time})`, state.t, u.maxTime, 0.5);
      } else {
        makeControl("gap", `${tx.headStartLbl} (${u.dist})`, state.gap, u.maxDist * 2, 5);
      }
    }

    const animBar = makeEl("div", "", "g6-speed-ctrls", wrap);
    const progWrap = makeEl("div", "", "g6-speed-grp", animBar);
    makeEl("span", `${tx.progress}:`, "", progWrap);
    const pRng = makeEl("input", "", "g6-perc-slider", progWrap);
    pRng.type = "range";
    pRng.min = "0";
    pRng.max = "1";
    pRng.step = "0.05";
    pRng.value = String(state.progress);
    pRng.setAttribute("aria-label", tx.progress);
    pRng.oninput = () => { stopAnim(); applySafe({ progress: Number(pRng.value) }); };

    const playBtn = makeEl("button", timer ? tx.pause : tx.play, "", progWrap);
    playBtn.type = "button";
    playBtn.onclick = () => {
      if (timer) { stopAnim(); render(); return; }
      const reduced = Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
      if (reduced) { applySafe({ progress: 1 }); return; }
      let pr = state.progress >= 1 ? 0 : state.progress;
      timer = setInterval(() => {
        pr = Math.min(1, pr + 0.1);
        applySafe({ progress: pr });
        if (pr >= 1) stopAnim();
      }, 120);
      render();
    };

    const resetBtn = makeEl("button", tx.reset, "", progWrap);
    resetBtn.type = "button";
    resetBtn.onclick = () => reset();

    if (state.allowPresets) {
      const pWrap = makeEl("div", "", "g6-speed-grp", animBar);
      makeEl("span", `${tx.preset}:`, "", pWrap);
      for (const pr of at.presets) {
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
      curLocale = AVG_TR[next] ? next : "kaa";
      render();
    },
    reset,
    exportSvg: () => avgMotionSvg(state, curLocale),
    destroy: () => {
      stopAnim();
      root.replaceChildren();
    }
  };
}
