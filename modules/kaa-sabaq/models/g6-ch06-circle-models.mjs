// MathKAA SAB-032: Grade 6 Chapter VI Circle & Disk Interactive Models
// Exports MOD-CIRCLE-ELEMENTS, MOD-CIRCLE-MEASURE, MOD-CIRCLE-COMPOSITE.
// Pure BigInt rational pi-coefficients + Euclidean geometry, wheel unroll & sector rearrangement
// animations with Play/Pause/Reset + prefers-reduced-motion, mouse/touch drag, keyboard controls,
// KAADoska-safe SVG export. Zero eval/Function.

export class CircleModelError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code;
  }
}

const SVG_NS = "http://www.w3.org/2000/svg";
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const PI_DEC = [314n, 100n]; // School approx 3.14
const PI_FRAC = [22n, 7n];  // School approx 22/7

function bigAbs(n) { return n < 0n ? -n : n; }
function bigGcd(a, b) {
  let x = bigAbs(a), y = bigAbs(b);
  while (y !== 0n) { [x, y] = [y, x % y]; }
  return x || 1n;
}

export function rat(n, d = 1) {
  let bn = typeof n === "bigint" ? n : null;
  let bd = typeof d === "bigint" ? d : BigInt(d);
  if (bn === null) {
    if (!Number.isFinite(n)) throw new CircleModelError("errInvalidDim", "Invalid numeric input");
    const str = String(n);
    if (!str.includes(".") && !str.includes("e") && !str.includes("E")) {
      bn = BigInt(Math.round(n));
    } else {
      const s = n.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
      const [intPart, frac = ""] = s.split(".");
      const scale = 10n ** BigInt(frac.length);
      bn = BigInt(intPart + frac);
      bd *= scale;
    }
  }
  if (bd === 0n) throw new CircleModelError("errDivZero", "Division by zero");
  if (bd < 0n) { bn = -bn; bd = -bd; }
  const g = bigGcd(bn, bd);
  return [bn / g, bd / g];
}

export function ratAdd(a, b) { return rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
export function ratSub(a, b) { return rat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
export function ratMul(a, b) { return rat(a[0] * b[0], a[1] * b[1]); }
export function ratToNum(a) { return Number(a[0]) / Number(a[1]); }

export function fmtNum(n, dec = 2) {
  if (!Number.isFinite(n)) return "0";
  const f = 10 ** dec;
  const r = Math.round((n + Number.EPSILON) * f) / f;
  if (Math.abs(r) < 1e-9) return "0";
  return String(r).replace(".", ",");
}

export function fmtRatDec(r) {
  const neg = r[0] < 0n;
  const n = bigAbs(r[0]), d = r[1];
  const whole = n / d;
  const rem = n % d;
  if (rem === 0n) return `${neg ? "−" : ""}${whole}`;
  // Check exact terminating base-10 expansion up to 6 digits
  let tmp = d, p2 = 0, p5 = 0;
  while (tmp % 2n === 0n) { tmp /= 2n; p2++; }
  while (tmp % 5n === 0n) { tmp /= 5n; p5++; }
  if (tmp === 1n && Math.max(p2, p5) <= 6) {
    const val = (Number(n) / Number(d)).toFixed(Math.max(p2, p5)).replace(/0+$/, "").replace(".", ",");
    return `${neg ? "−" : ""}${val}`;
  }
  return `${neg ? "−" : ""}${n}/${d}`;
}

export function evalPiCombo(piR, constR = [0n, 1n], piMode = "exact") {
  const piApprox = piMode === "frac" ? PI_FRAC : PI_DEC;
  const exactNum = ratToNum(piR) * Math.PI + ratToNum(constR);
  if (piMode === "exact") {
    const parts = [];
    if (piR[0] !== 0n) {
      const absPi = [bigAbs(piR[0]), piR[1]];
      const sgn = piR[0] < 0n ? "−" : "";
      const cStr = absPi[0] === 1n && absPi[1] === 1n ? "" : fmtRatDec(absPi);
      parts.push(`${sgn}${cStr}π`);
    }
    if (constR[0] !== 0n || !parts.length) {
      const cStr = fmtRatDec([bigAbs(constR[0]), constR[1]]);
      if (parts.length) parts.push(constR[0] < 0n ? `− ${cStr}` : `+ ${cStr}`);
      else parts.push(`${constR[0] < 0n ? "−" : ""}${cStr}`);
    }
    return {
      text: parts.join(" "),
      isExact: true,
      numericApprox: exactNum,
      approxText: fmtNum(exactNum, 2)
    };
  }
  const combined = ratAdd(ratMul(piR, piApprox), constR);
  return {
    text: fmtRatDec(combined),
    isExact: false,
    piUsed: piMode === "frac" ? "22/7" : "3,14",
    numericApprox: ratToNum(combined),
    approxText: fmtRatDec(combined)
  };
}

const T = {
  kaa: {
    sheńber: "Sheńber (shegara sızıǵı)",
    dóńgelek: "Dóńgelek (shegara + ishki bólek)",
    bothView: "Ekewin salıstırıw",
    elementsView: "Elementler",
    foldsView: "Búklew (yarım/sherek)",
    center: "Oray (O)",
    radius: "Radius (r)",
    diameter: "Diametr (d = 2r)",
    chord: "Xorda (AB)",
    arc: "Doǵa",
    centralAngle: "Oraylıq múyesh",
    labels: "Belgi/jazıwlar",
    foldStep: "Búklew qádemi",
    foldLabels: ["Tolıq dóńgelek", "1-búklew: Yarım dóńgelek (d)", "2-búklew: Sherek dóńgelek (90°)", "Ashılǵan: 2 perpendikulyar diametr"],
    ptInside: "Noqat P — ishinde (OP < r): tek DÓŃGELEKke kiredi!",
    ptOn: "Noqat P — ústinde (OP = r): SHEŃBERge de, DÓŃGELEKke de kiredi!",
    ptOutside: "Noqat P — sırtında (OP > r): ekewine de kirmeydi.",
    chordCheck: (ab, d) => ab + 1e-6 >= d
      ? `AB = ${fmtNum(ab)} = d (oraydan ótse — diametr!)`
      : `AB = ${fmtNum(ab)} < d = ${fmtNum(d)} (oraydan ótpegen xorda qısqaraq)`,
    dragElem: "A yamasa B noqatın sheńber boylap súyreń yamasa slaydardi jıljıtıń:",
    pointA: "A noqatı (°)",
    pointB: "B noqatı (°)",
    pointP: "Tekseriw noqatı P",
    angleTheta: "Múyesh θ (°)",
    sectorsN: "Sektor sanı N",
    piMode: "π mánisi",
    piModes: { exact: "Anıq (π menen)", dec: "Shama (π ≈ 3,14)", frac: "Shama (π ≈ 22/7)" },
    measureScope: "Esaplaw túri",
    arcOnly: "Tek iymek doǵa",
    closedPerim: "Jabıq figura perimetri (+ 2r)",
    play: "Baslaw",
    pause: "Toqtatıw",
    reset: "Qayta",
    progress: "Progres (%)",
    exactBadge: "Anıq formula / mánis",
    approxBadge: "≈ Shama menen (turaqlı emes)",
    rearrangeHonest: (n) => `Eskertiw (N=${n}): joqarǵı hám tómengi shetleri tolqınlı — shekli N da anıq tuwrı tórtmúyeshlik EMES; N ósken sayın πr × r ge jaqınlasadı.`,
    wheelNote: (d) => `Dóńgelek 1 tolıq aylansa, uzınlıǵı C = πd ≈ ${fmtNum(Math.PI * d, 2)} (3d dan azǵana úlken!)`,
    semiNote: "Esletpe: yarım dóńgelek perimetri = doǵa (πr) + diametr (2r)!",
    zeroAngleNote: "θ = 0° — doǵa hám sektor maydanı nolge teń.",
    fullAngleNote: "θ = 360° — tolıq sheńber! Ishki kesilgen radiuslar joq (+2r qosılmaydı).",
    preset: "Mısal",
    step: "Qádem",
    dimA: "Tárep a",
    dimB: "Uzınlıq b",
    dimR: "Radius r",
    dimR2: "Ishki r₂",
    outerEdgeNote: "Tek sırtqı shegara (úlken sızıq) — ishki úzik sızıqlar perimetrge QOSILMAYDI!",
    areaFormula: "Maydan (S)",
    perimFormula: "Perimetr (P)",
    errRadius: "Qáte: Radius r > 0 bolıwı shárt!",
    errInvalidDim: "Qáte: Ólshem oń san (> 0) bolıwı shárt!",
    errOverlapRadius: "Qáte: Ishki radius sırtqı radiustan kishi bolıwı shárt (r < R)!",
    errNegativeArea: "Qáte: Alınatuǵın maydan sırtqı maydannan úlken (teris maydan múmkin emes)!",
    modes: {
      distinction: "Sheńber vs Dóńgelek",
      elements: "Oray, r, d, xorda hám doǵa",
      folds: "Yarım hám sherekke búklew",
      circumference: "Dóńgelekti jayıw (C = πd)",
      sector_perimeter: "Doǵa hám jabıq perimetr",
      area_rearrange: "Sektorlar arqalı maydan (S = πr²)",
      sector_area: "Dóńgelek, sektor hám saqıyna maydanı",
      rect_plus_semi: "Tuwrı tórtmúyeshlik + Yarım dóńgelek",
      square_cut_corners: "Kvadrat − 4 sherek dóńgelek",
      stadium_track: "Stadion jolı (halqalı trek)",
      annulus_ring: "Konsentrik saqıyna",
      sector_minus_triangle: "Sherek dóńgelek − Úshmúyeshlik",
      half_leaf_move: "Qıyıp kóshiriw (simmetriya)"
    }
  },
  uz: {
    sheńber: "Aylana (chegara chizig‘i)",
    dóńgelek: "Doira (chegara + ichki soha)",
    bothView: "Ikkalasini solishtirish",
    elementsView: "Elementlar",
    foldsView: "Buklash (yarim/chorak)",
    center: "Markaz (O)",
    radius: "Radius (r)",
    diameter: "Diametr (d = 2r)",
    chord: "Vatar (AB)",
    arc: "Yoy",
    centralAngle: "Markaziy burchak",
    labels: "Yozuvlar",
    foldStep: "Buklash qadami",
    foldLabels: ["To‘liq doira", "1-buklash: Yarim doira (d)", "2-buklash: Chorak doira (90°)", "Ochilgan: 2 perpendikulyar diametr"],
    ptInside: "P nuqta — ichida (OP < r): faqat DOIRAga tegishli!",
    ptOn: "P nuqta — ustida (OP = r): ham AYLANAga, ham DOIRAga tegishli!",
    ptOutside: "P nuqta — tashqarida (OP > r): ikkalasiga ham kirmaydi.",
    chordCheck: (ab, d) => ab + 1e-6 >= d
      ? `AB = ${fmtNum(ab)} = d (markazdan o‘tsa — diametr!)`
      : `AB = ${fmtNum(ab)} < d = ${fmtNum(d)} (markazdan o‘tmagan vatar qisqaroq)`,
    dragElem: "A yoki B nuqtani aylana bo‘ylab suring yoki slayderdan foydalaning:",
    pointA: "A nuqta (°)",
    pointB: "B nuqta (°)",
    pointP: "Tekshiruv P nuqtasi",
    angleTheta: "Burchak θ (°)",
    sectorsN: "Sektorlar soni N",
    piMode: "π qiymati",
    piModes: { exact: "Aniq (π bilan)", dec: "Taqribiy (π ≈ 3,14)", frac: "Taqribiy (π ≈ 22/7)" },
    measureScope: "Hisoblash turi",
    arcOnly: "Faqat egri yoy",
    closedPerim: "Yopiq shakl perimetri (+ 2r)",
    play: "Boshlash",
    pause: "To‘xtatish",
    reset: "Qayta",
    progress: "Jarayon (%)",
    exactBadge: "Aniq formula / qiymat",
    approxBadge: "≈ Taxminiy qiymat",
    rearrangeHonest: (n) => `Izoh (N=${n}): chetlari to‘lqinsimon — chekli N da aniq to‘g‘ri to‘rtburchak EMAS; N ortganda πr × r ga yaqinlashadi.`,
    wheelNote: (d) => `G‘ildirak 1 marta aylanganda C = πd ≈ ${fmtNum(Math.PI * d, 2)} (3d dan biroz katta!)`,
    semiNote: "Eslatma: yarim doira perimetri = yoy (πr) + diametr (2r)!",
    zeroAngleNote: "θ = 0° — yoy va sektor yuzi nolga teng.",
    fullAngleNote: "θ = 360° — to‘liq aylana! Ichki radiuslar qo‘shilmaydi.",
    preset: "Misol",
    step: "Qadam",
    dimA: "Tomon a",
    dimB: "Uzunlik b",
    dimR: "Radius r",
    dimR2: "Ichki r₂",
    outerEdgeNote: "Faqat tashqi chegara (to‘q chiziq) — ichki uzuq chiziqlar perimetrga QO‘SHILMAYDI!",
    areaFormula: "Yuza (S)",
    perimFormula: "Perimetr (P)",
    errRadius: "Xato: Radius r > 0 bo‘lishi kerak!",
    errInvalidDim: "Xato: O‘lcham musbat (> 0) bo‘lishi kerak!",
    errOverlapRadius: "Xato: Ichki radius tashqi radiusdan kichik bo‘lishi kerak (r < R)!",
    errNegativeArea: "Xato: Ayiriladigan yuza tashqi yuzadan katta (manfiy yuza mumkin emas)!",
    modes: {
      distinction: "Aylana vs Doira",
      elements: "Markaz, r, d, vatar va yoy",
      folds: "Yarim va chorakka buklash",
      circumference: "Aylanani yoyish (C = πd)",
      sector_perimeter: "Yoy va yopiq perimetr",
      area_rearrange: "Sektorlar orqali yuza (S = πr²)",
      sector_area: "Doira, sektor va halqa yuzi",
      rect_plus_semi: "To‘g‘ri to‘rtburchak + Yarim doira",
      square_cut_corners: "Kvadrat − 4 chorak doira",
      stadium_track: "Stadion yo‘lagi",
      annulus_ring: "Konsentrik halqa",
      sector_minus_triangle: "Chorak doira − Uchburchak",
      half_leaf_move: "Qirqib ko‘chirish (simmetriya)"
    }
  },
  ru: {
    sheńber: "Окружность (только граница)",
    dóńgelek: "Круг (граница + внутренняя область)",
    bothView: "Сравнение",
    elementsView: "Элементы",
    foldsView: "Складывание (половина/четверть)",
    center: "Центр (O)",
    radius: "Радиус (r)",
    diameter: "Диаметр (d = 2r)",
    chord: "Хорда (AB)",
    arc: "Дуга",
    centralAngle: "Центральный угол",
    labels: "Подписи",
    foldStep: "Шаг сгиба",
    foldLabels: ["Полный круг", "1-й сгиб: Полукруг (d)", "2-й сгиб: Четверть круга (90°)", "Развёртка: 2 перпендикулярных диаметра"],
    ptInside: "Точка P — внутри (OP < r): принадлежит только КРУГУ!",
    ptOn: "Точка P — на границе (OP = r): принадлежит и ОКРУЖНОСТИ, и КРУГУ!",
    ptOutside: "Точка P — снаружи (OP > r): не принадлежит ни кругу, ни окружности.",
    chordCheck: (ab, d) => ab + 1e-6 >= d
      ? `AB = ${fmtNum(ab)} = d (проходит через центр — диаметр!)`
      : `AB = ${fmtNum(ab)} < d = ${fmtNum(d)} (любая нецентральная хорда короче диаметра)`,
    dragElem: "Перетаскивайте точки A и B по окружности или используйте ползунки:",
    pointA: "Точка A (°)",
    pointB: "Точка B (°)",
    pointP: "Тестовая точка P",
    angleTheta: "Угол θ (°)",
    sectorsN: "Число секторов N",
    piMode: "Значение π",
    piModes: { exact: "Точно (с π)", dec: "Прибл. (π ≈ 3,14)", frac: "Прибл. (π ≈ 22/7)" },
    measureScope: "Что вычисляем",
    arcOnly: "Только длина дуги",
    closedPerim: "Периметр замкнутой фигуры (+ 2r)",
    play: "Старт",
    pause: "Пауза",
    reset: "Сброс",
    progress: "Прогресс (%)",
    exactBadge: "Точная формула / запись",
    approxBadge: "≈ Приближённое значение",
    rearrangeHonest: (n) => `Замечание (N=${n}): верхний и нижний края волнистые — это НЕ точный прямоугольник при конечном N, но при росте N стремится к πr × r.`,
    wheelNote: (d) => `За 1 оборот колесо проходит C = πd ≈ ${fmtNum(Math.PI * d, 2)} (чуть больше 3d!)`,
    semiNote: "Важно: периметр полукруга = дуга (πr) + диаметр (2r)!",
    zeroAngleNote: "θ = 0° — дуга и площадь сектора равны нулю.",
    fullAngleNote: "θ = 360° — полная окружность! Внутренние радиусы не добавляются.",
    preset: "Пример",
    step: "Шаг",
    dimA: "Сторона a",
    dimB: "Длина b",
    dimR: "Радиус r",
    dimR2: "Внутр. r₂",
    outerEdgeNote: "Только внешний контур (жирная линия) — внутренние пунктирные границы в периметр НЕ входят!",
    areaFormula: "Площадь (S)",
    perimFormula: "Периметр (P)",
    errRadius: "Ошибка: Радиус r должен быть > 0!",
    errInvalidDim: "Ошибка: Размеры должны быть положительными (> 0)!",
    errOverlapRadius: "Ошибка: Внутренний радиус должен быть меньше внешнего (r < R)!",
    errNegativeArea: "Ошибка: Вычитаемая площадь превышает внешнюю (отрицательная площадь невозможна)!",
    modes: {
      distinction: "Окружность vs Круг",
      elements: "Центр, r, d, хорда и дуга",
      folds: "Сгибы пополам и в четверть",
      circumference: "Развёртка колеса (C = πd)",
      sector_perimeter: "Дуга и периметр сектора",
      area_rearrange: "Площадь через секторы (S = πr²)",
      sector_area: "Площадь круга, сектора и кольца",
      rect_plus_semi: "Прямоугольник + Полукруг",
      square_cut_corners: "Квадрат − 4 четверти круга",
      stadium_track: "Дорожка стадиона",
      annulus_ring: "Концентрическое кольцо",
      sector_minus_triangle: "Четверть круга − Треугольник",
      half_leaf_move: "Разрезание и перенос (симметрия)"
    }
  }
};

function escXml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function el(root, tag, text = "", cls = "", fallbackDoc = null) {
  const doc = root.ownerDocument || fallbackDoc;
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null && text !== "") n.textContent = text;
  root.append(n);
  return n;
}

function clampDeg(deg) {
  const d = ((Number(deg) % 360) + 360) % 360;
  return Math.round(d);
}

function polar(cx, cy, r, deg) {
  const a = deg * RAD;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
}

function arcPath(cx, cy, r, startDeg, endDeg, sweepDeg) {
  const s = clampDeg(startDeg);
  const sw = Math.max(0, Math.min(360, sweepDeg));
  if (sw <= 0.01) return "";
  if (sw >= 359.99) {
    const p1 = polar(cx, cy, r, 0), p2 = polar(cx, cy, r, 180);
    return `M ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} A ${r} ${r} 0 1 0 ${p2[0].toFixed(2)} ${p2[1].toFixed(2)} A ${r} ${r} 0 1 0 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
  }
  const e = s + sw;
  const [x1, y1] = polar(cx, cy, r, s);
  const [x2, y2] = polar(cx, cy, r, e);
  const large = sw > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 0 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function sectorPath(cx, cy, r, startDeg, sweepDeg) {
  const sw = Math.max(0, Math.min(360, sweepDeg));
  if (sw <= 0.01) return "";
  if (sw >= 359.99) {
    return `${arcPath(cx, cy, r, 0, 360, 360)} Z`;
  }
  const ap = arcPath(cx, cy, r, startDeg, startDeg + sw, sw);
  return `M ${cx.toFixed(2)} ${cy.toFixed(2)} L ${ap.slice(2)} Z`;
}

// =========================================================================
// 1. MOD-CIRCLE-ELEMENTS
// =========================================================================

export function computeCircleElementFacts(params = {}) {
  const r = Number(params.r ?? 7);
  if (!Number.isFinite(r) || r <= 0 || r > 200) {
    throw new CircleModelError("errRadius", "Radius must be positive (0 < r <= 200)");
  }
  const d = 2 * r;
  const angleA = clampDeg(params.angleA ?? 35);
  const angleB = clampDeg(params.angleB ?? 145);
  const ax = r * Math.cos(angleA * RAD), ay = r * Math.sin(angleA * RAD);
  const bx = r * Math.cos(angleB * RAD), by = r * Math.sin(angleB * RAD);
  const chordLen = Math.hypot(bx - ax, by - ay);
  let centralDeg = ((angleB - angleA) % 360 + 360) % 360;
  if (centralDeg > 180) centralDeg = 360 - centralDeg;
  const px = Number(params.px ?? 0.55); // normalized in radii [-1.4..1.4]
  const py = Number(params.py ?? 0.35);
  const distNorm = Math.hypot(px, py);
  const ptZone = Math.abs(distNorm - 1) <= 0.06 ? "on" : (distNorm < 1 ? "inside" : "outside");
  return {
    r, d, angleA, angleB,
    chordLen: Math.round(chordLen * 1000) / 1000,
    chordIsDiameter: Math.abs(chordLen - d) < 1e-4,
    centralDeg: Math.round(centralDeg),
    distP: Math.round(distNorm * r * 100) / 100,
    ptZone
  };
}

export function circleElementsSvg(params = {}, state = {}, locale = "kaa", { interactive = false } = {}) {
  const tr = T[locale] || T.kaa;
  const mode = state.mode ?? params.mode ?? "elements";
  const merged = {
    r: state.r ?? params.r ?? 7,
    angleA: state.angleA ?? params.angleA ?? 35,
    angleB: state.angleB ?? params.angleB ?? 145,
    px: state.px ?? params.px ?? 0.5,
    py: state.py ?? params.py ?? 0.25
  };
  const facts = computeCircleElementFacts(merged);
  const showLabels = state.showLabels ?? params.showLabels ?? true;
  const show = state.show ?? params.show ?? { radius: true, diameter: true, chord: true, arc: true, centralAngle: true };
  const foldStep = Math.max(0, Math.min(3, Number(state.foldStep ?? params.foldStep ?? 0)));
  const unit = params.unit || "cm";
  const title = `${tr.modes[mode] || tr.elementsView} · r = ${fmtNum(facts.r)} ${unit}`;

  const parts = [];
  if (mode === "distinction") {
    // Left circle: Sheńber (hollow boundary). Right circle: Dóńgelek (filled disk)
    const rPx = 92;
    const c1 = [210, 165], c2 = [590, 165];
    parts.push(`<circle cx="${c1[0]}" cy="${c1[1]}" r="${rPx}" fill="none" stroke="#2563EB" stroke-width="5"/>`);
    parts.push(`<circle cx="${c1[0]}" cy="${c1[1]}" r="4.5" fill="#0F172A"/>`);
    parts.push(`<text x="${c1[0]}" y="46" text-anchor="middle" font-size="18" font-weight="700" fill="#2563EB">${escXml(tr.sheńber)}</text>`);
    parts.push(`<text x="${c1[0]}" y="170" text-anchor="middle" font-size="14" fill="#64748B">OP = r</text>`);

    parts.push(`<circle cx="${c2[0]}" cy="${c2[1]}" r="${rPx}" fill="#0D948833" stroke="#0D9488" stroke-width="5"/>`);
    parts.push(`<circle cx="${c2[0]}" cy="${c2[1]}" r="4.5" fill="#0F172A"/>`);
    parts.push(`<text x="${c2[0]}" y="46" text-anchor="middle" font-size="18" font-weight="700" fill="#0D9488">${escXml(tr.dóńgelek)}</text>`);
    parts.push(`<text x="${c2[0]}" y="170" text-anchor="middle" font-size="14" fill="#0D9488">OP ≤ r</text>`);

    // Test point P on both sides to illustrate membership!
    const dx = Math.max(-1.35, Math.min(1.35, merged.px)) * rPx;
    const dy = -Math.max(-1.2, Math.min(1.2, merged.py)) * rPx;
    const p1 = [c1[0] + dx, c1[1] + dy];
    const p2 = [c2[0] + dx, c2[1] + dy];
    const pColor = facts.ptZone === "on" ? "#D97706" : (facts.ptZone === "inside" ? "#0D9488" : "#DC2626");
    parts.push(`<line x1="${c2[0]}" y1="${c2[1]}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${pColor}" stroke-width="2" stroke-dasharray="5 4"/>`);
    parts.push(`<circle cx="${p1[0].toFixed(1)}" cy="${p1[1].toFixed(1)}" r="7" fill="${facts.ptZone === "on" ? pColor : "#FFFFFF"}" stroke="${pColor}" stroke-width="3"${interactive ? ' data-drag-target="pointP" style="cursor:grab"' : ""}/>`);
    parts.push(`<circle cx="${p2[0].toFixed(1)}" cy="${p2[1].toFixed(1)}" r="7" fill="${pColor}" stroke="#FFFFFF" stroke-width="2"${interactive ? ' data-drag-target="pointP2" style="cursor:grab"' : ""}/>`);
    if (showLabels) {
      parts.push(`<text x="${(p1[0] + 12).toFixed(1)}" y="${(p1[1] - 10).toFixed(1)}" font-size="15" font-weight="700" fill="${pColor}">P</text>`);
      parts.push(`<text x="${(p2[0] + 12).toFixed(1)}" y="${(p2[1] - 10).toFixed(1)}" font-size="15" font-weight="700" fill="${pColor}">P</text>`);
    }
    const statusMsg = facts.ptZone === "on" ? tr.ptOn : (facts.ptZone === "inside" ? tr.ptInside : tr.ptOutside);
    parts.push(`<text x="400" y="316" text-anchor="middle" font-size="15" font-weight="700" fill="${pColor}">${escXml(statusMsg)}</text>`);
  } else if (mode === "folds") {
    const cx = 400, cy = 165, rPx = 112;
    const label = tr.foldLabels[foldStep] || tr.foldLabels[0];
    parts.push(`<text x="400" y="32" text-anchor="middle" font-size="17" font-weight="700" fill="#0F172A">${escXml(label)}</text>`);
    if (foldStep === 0) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="#2563EB22" stroke="#2563EB" stroke-width="4"/>`);
    } else if (foldStep === 1) {
      parts.push(`<path d="${sectorPath(cx, cy, rPx, 0, 180)}" fill="#0D948833" stroke="#0D9488" stroke-width="4"/>`);
      parts.push(`<path d="${sectorPath(cx, cy, rPx, 180, 180)}" fill="#94A3B815" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4"/>`);
      parts.push(`<line x1="${cx - rPx}" y1="${cy}" x2="${cx + rPx}" y2="${cy}" stroke="#D97706" stroke-width="4"/>`);
      if (showLabels) parts.push(`<text x="${cx}" y="${cy + 24}" text-anchor="middle" font-size="15" font-weight="700" fill="#D97706">d = 2r = ${fmtNum(facts.d)} ${unit}</text>`);
    } else if (foldStep === 2) {
      parts.push(`<path d="${sectorPath(cx, cy, rPx, 0, 90)}" fill="#F59E0B44" stroke="#D97706" stroke-width="4"/>`);
      parts.push(`<path d="${sectorPath(cx, cy, rPx, 90, 270)}" fill="#94A3B814" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4"/>`);
      parts.push(`<rect x="${cx}" y="${cy - 18}" width="18" height="18" fill="none" stroke="#D97706" stroke-width="2.5"/>`);
      if (showLabels) parts.push(`<text x="${cx + 55}" y="${cy - 36}" font-size="15" font-weight="700" fill="#D97706">90° (1/4)</text>`);
    } else {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="#0D948820" stroke="#2563EB" stroke-width="3.5"/>`);
      parts.push(`<line x1="${cx - rPx}" y1="${cy}" x2="${cx + rPx}" y2="${cy}" stroke="#D97706" stroke-width="3" stroke-dasharray="7 4"/>`);
      parts.push(`<line x1="${cx}" y1="${cy - rPx}" x2="${cx}" y2="${cy + rPx}" stroke="#0D9488" stroke-width="3" stroke-dasharray="7 4"/>`);
      parts.push(`<rect x="${cx}" y="${cy - 16}" width="16" height="16" fill="none" stroke="#0F172A" stroke-width="2"/>`);
      if (showLabels) {
        parts.push(`<text x="${cx + 58}" y="${cy - 8}" font-size="14" font-weight="700" fill="#D97706">r</text>`);
        parts.push(`<text x="${cx + 12}" y="${cy - 58}" font-size="14" font-weight="700" fill="#0D9488">r</text>`);
      }
    }
    parts.push(`<circle cx="${cx}" cy="${cy}" r="5" fill="#0F172A"/>`);
    if (showLabels) parts.push(`<text x="${cx - 14}" y="${cy + 18}" font-size="15" font-weight="700" fill="#0F172A">O</text>`);
  } else {
    // Full interactive elements mode
    const cx = 290, cy = 165, rPx = 115;
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="#2563EB14" stroke="#2563EB" stroke-width="3.5"/>`);
    const pA = polar(cx, cy, rPx, facts.angleA);
    const pB = polar(cx, cy, rPx, facts.angleB);
    const pC = polar(cx, cy, rPx, 195);
    const pD = polar(cx, cy, rPx, 15);
    const diff = ((facts.angleB - facts.angleA) % 360 + 360) % 360;
    const sweepStart = diff <= 180 ? facts.angleA : facts.angleB;
    const sweepVal = diff <= 180 ? diff : 360 - diff;

    if (show.centralAngle && sweepVal > 1) {
      parts.push(`<path d="${sectorPath(cx, cy, rPx, sweepStart, sweepVal)}" fill="#F59E0B22" stroke="none"/>`);
      parts.push(`<path d="${arcPath(cx, cy, 32, sweepStart, sweepStart + sweepVal, sweepVal)}" fill="none" stroke="#D97706" stroke-width="3"/>`);
    }
    if (show.arc && sweepVal > 1) {
      parts.push(`<path d="${arcPath(cx, cy, rPx, sweepStart, sweepStart + sweepVal, sweepVal)}" fill="none" stroke="#0D9488" stroke-width="6" stroke-linecap="round"/>`);
    }
    if (show.diameter) {
      parts.push(`<line x1="${pC[0].toFixed(1)}" y1="${pC[1].toFixed(1)}" x2="${pD[0].toFixed(1)}" y2="${pD[1].toFixed(1)}" stroke="#7C3AED" stroke-width="3" stroke-dasharray="7 4"/>`);
      if (showLabels) {
        parts.push(`<circle cx="${pC[0].toFixed(1)}" cy="${pC[1].toFixed(1)}" r="4" fill="#7C3AED"/>`);
        parts.push(`<circle cx="${pD[0].toFixed(1)}" cy="${pD[1].toFixed(1)}" r="4" fill="#7C3AED"/>`);
        parts.push(`<text x="${(pC[0] - 14).toFixed(1)}" y="${(pC[1] + 5).toFixed(1)}" font-size="14" font-weight="700" fill="#7C3AED">C</text>`);
        parts.push(`<text x="${(pD[0] + 14).toFixed(1)}" y="${(pD[1] + 4).toFixed(1)}" font-size="14" font-weight="700" fill="#7C3AED">D</text>`);
      }
    }
    if (show.radius) {
      parts.push(`<line x1="${cx}" y1="${cy}" x2="${pA[0].toFixed(1)}" y2="${pA[1].toFixed(1)}" stroke="#2563EB" stroke-width="3"/>`);
      if (show.centralAngle) {
        parts.push(`<line x1="${cx}" y1="${cy}" x2="${pB[0].toFixed(1)}" y2="${pB[1].toFixed(1)}" stroke="#2563EB" stroke-width="2.5" stroke-dasharray="4 3"/>`);
      }
      if (showLabels) {
        const midR = [(cx + pA[0]) / 2, (cy + pA[1]) / 2];
        parts.push(`<text x="${midR[0].toFixed(1)}" y="${(midR[1] - 8).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#2563EB">r = ${fmtNum(facts.r)}</text>`);
      }
    }
    if (show.chord) {
      parts.push(`<line x1="${pA[0].toFixed(1)}" y1="${pA[1].toFixed(1)}" x2="${pB[0].toFixed(1)}" y2="${pB[1].toFixed(1)}" stroke="#DC2626" stroke-width="3.5"/>`);
      if (showLabels) {
        const midChord = [(pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2];
        parts.push(`<text x="${midChord[0].toFixed(1)}" y="${(midChord[1] - 8).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#DC2626">AB = ${fmtNum(facts.chordLen, 1)}</text>`);
      }
    }

    parts.push(`<circle cx="${cx}" cy="${cy}" r="5" fill="#0F172A"/>`);
    if (showLabels) parts.push(`<text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="15" font-weight="700" fill="#0F172A">O</text>`);

    // Draggable handles A and B on circumference
    parts.push(`<circle cx="${pA[0].toFixed(1)}" cy="${pA[1].toFixed(1)}" r="8" fill="#2563EB" stroke="#FFFFFF" stroke-width="2.5"${interactive ? ' data-drag-target="angleA" style="cursor:grab"' : ""}/>`);
    parts.push(`<circle cx="${pB[0].toFixed(1)}" cy="${pB[1].toFixed(1)}" r="8" fill="#0D9488" stroke="#FFFFFF" stroke-width="2.5"${interactive ? ' data-drag-target="angleB" style="cursor:grab"' : ""}/>`);
    if (showLabels) {
      const lA = polar(cx, cy, rPx + 18, facts.angleA);
      const lB = polar(cx, cy, rPx + 18, facts.angleB);
      parts.push(`<text x="${lA[0].toFixed(1)}" y="${(lA[1] + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="#2563EB">A</text>`);
      parts.push(`<text x="${lB[0].toFixed(1)}" y="${(lB[1] + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="#0D9488">B</text>`);
    }

    // Info legend panel on the right
    parts.push(`<rect x="470" y="34" width="305" height="240" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>`);
    const rows = [
      ["#0F172A", `${tr.center}: O`],
      ["#2563EB", `${tr.radius}: r = ${fmtNum(facts.r)} ${unit}`],
      ["#7C3AED", `${tr.diameter}: d = ${fmtNum(facts.d)} ${unit}`],
      ["#DC2626", `${tr.chord}: ${fmtNum(facts.chordLen, 1)} ${unit}`],
      ["#0D9488", `${tr.centralAngle}: ${facts.centralDeg}°`]
    ];
    rows.forEach(([col, txt], idx) => {
      const yy = 68 + idx * 42;
      parts.push(`<circle cx="494" cy="${yy - 5}" r="6" fill="${col}"/>`);
      parts.push(`<text x="512" y="${yy}" font-size="15" font-weight="600" fill="#0F172A">${escXml(txt)}</text>`);
    });
    parts.push(`<text x="400" y="318" text-anchor="middle" font-size="14" font-weight="700" fill="${facts.chordIsDiameter ? "#7C3AED" : "#0D9488"}">${escXml(tr.chordCheck(facts.chordLen, facts.d))}</text>`);
  }

  return `<svg xmlns="${SVG_NS}" viewBox="0 0 800 340" role="img" aria-label="${escXml(title)}"><title>${escXml(title)}</title><rect x="0" y="0" width="800" height="340" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>${parts.join("")}</svg>`;
}

export function createCircleElementsModel(root, binding, locale = "kaa", onChange = () => {}) {
  const tr = T[locale] || T.kaa;
  const p = binding.initialParams || {};
  const init = () => ({
    mode: p.mode ?? "elements",
    r: Number(p.r ?? 7),
    angleA: clampDeg(p.angleA ?? 35),
    angleB: clampDeg(p.angleB ?? 145),
    px: Number(p.px ?? 0.5),
    py: Number(p.py ?? 0.25),
    foldStep: Number(p.foldStep ?? 0),
    showLabels: p.showLabels ?? true,
    show: { radius: true, diameter: true, chord: true, arc: true, centralAngle: true, ...(p.show || {}) }
  });
  let st = init();
  let errText = "";
  let dragging = null;

  const isValid = (s) => {
    if (!s || typeof s !== "object") return false;
    if (!["distinction", "elements", "folds"].includes(s.mode)) return false;
    if (!Number.isFinite(s.r) || s.r <= 0 || s.r > 200) return false;
    if (!Number.isFinite(s.angleA) || !Number.isFinite(s.angleB)) return false;
    if (!Number.isFinite(s.px) || !Number.isFinite(s.py)) return false;
    return true;
  };

  function clientToAngle(clientX, clientY) {
    const svgEl = root.querySelector("svg");
    if (!svgEl) return null;
    const rect = svgEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const vx = ((clientX - rect.left) / rect.width) * 800;
    const vy = ((clientY - rect.top) / rect.height) * 340;
    return { vx, vy };
  }

  const onMove = (ev) => {
    if (!dragging) return;
    const pt = ev.touches ? ev.touches[0] : ev;
    const pos = clientToAngle(pt.clientX, pt.clientY);
    if (!pos) return;
    if (dragging === "angleA" || dragging === "angleB") {
      const deg = clampDeg(Math.atan2(165 - pos.vy, pos.vx - 290) * DEG);
      st[dragging] = deg;
      render();
      onChange(structuredClone(st));
    } else if (dragging === "pointP" || dragging === "pointP2") {
      const cx = dragging === "pointP" ? 210 : 590;
      const rPx = 92;
      st.px = Math.max(-1.35, Math.min(1.35, Math.round(((pos.vx - cx) / rPx) * 20) / 20));
      st.py = Math.max(-1.2, Math.min(1.2, Math.round(((165 - pos.vy) / rPx) * 20) / 20));
      render();
      onChange(structuredClone(st));
    }
  };
  const onUp = () => { dragging = null; };
  const doc = root.ownerDocument;
  doc.addEventListener?.("pointermove", onMove);
  doc.addEventListener?.("pointerup", onUp);
  doc.addEventListener?.("touchmove", onMove, { passive: true });
  doc.addEventListener?.("touchend", onUp);

  function render() {
    root.replaceChildren();
    root.className = "model g6-geo-model g6-circle-model";
    const cEl = (parent, tag, txt = "", cls = "") => el(parent, tag, txt, cls, doc);
    const svgWrap = cEl(root, "div", "", "geo-svg-wrap");
    svgWrap.innerHTML = circleElementsSvg(p, st, locale, { interactive: true });
    for (const h of svgWrap.querySelectorAll?.("[data-drag-target]") || []) {
      h.addEventListener?.("pointerdown", (e) => { e.preventDefault?.(); dragging = h.getAttribute("data-drag-target"); });
      h.addEventListener?.("touchstart", () => { dragging = h.getAttribute("data-drag-target"); }, { passive: true });
    }
    if (errText) cEl(root, "div", errText, "g6-geo-err").setAttribute("role", "alert");

    const ctrls = cEl(root, "div", "", "geo-controls");
    if (p.allowModeSwitch !== false) {
      const lbl = cEl(ctrls, "label", "");
      const sel = doc.createElement("select");
      sel.setAttribute("aria-label", tr.elementsView);
      for (const m of ["distinction", "elements", "folds"]) {
        const opt = doc.createElement("option");
        opt.value = m;
        opt.textContent = tr.modes[m];
        if (m === st.mode) opt.selected = true;
        sel.append(opt);
      }
      sel.onchange = () => { errText = ""; st.mode = sel.value; render(); onChange(structuredClone(st)); };
      lbl.append(sel);
    }

    if (st.mode === "elements") {
      if (p.allowCustomInputs !== false) {
        const rWrap = cEl(ctrls, "label", `${tr.radius}: `);
        const rIn = doc.createElement("input");
        rIn.type = "number"; rIn.min = "1"; rIn.max = "50"; rIn.step = "0.5"; rIn.value = String(st.r);
        rIn.setAttribute("aria-label", tr.radius);
        rIn.onchange = () => {
          const val = Number(rIn.value);
          if (!Number.isFinite(val) || val <= 0 || val > 200) {
            errText = tr.errRadius;
            render();
            return;
          }
          errText = ""; st.r = val; render(); onChange(structuredClone(st));
        };
        rWrap.append(rIn);
      }
      const addDegSlider = (key, title) => {
        const w = cEl(ctrls, "label", `${title}: ${st[key]}° `);
        const sl = doc.createElement("input");
        sl.type = "range"; sl.min = "0"; sl.max = "359"; sl.value = String(st[key]);
        sl.className = "g6-perc-slider";
        sl.setAttribute("aria-label", title);
        sl.oninput = () => { st[key] = Number(sl.value); render(); onChange(structuredClone(st)); };
        w.append(sl);
      };
      addDegSlider("angleA", tr.pointA);
      addDegSlider("angleB", tr.pointB);
      for (const k of ["radius", "diameter", "chord", "arc"]) {
        const b = cEl(ctrls, "button", tr[k]);
        b.type = "button";
        b.setAttribute("aria-pressed", String(Boolean(st.show[k])));
        b.onclick = () => { st.show[k] = !st.show[k]; render(); onChange(structuredClone(st)); };
      }
    } else if (st.mode === "folds") {
      for (let i = 0; i <= 3; i++) {
        const b = cEl(ctrls, "button", `${tr.step} ${i + 1}/4`);
        b.type = "button";
        b.setAttribute("aria-pressed", String(st.foldStep === i));
        b.onclick = () => { st.foldStep = i; render(); onChange(structuredClone(st)); };
      }
    } else if (st.mode === "distinction") {
      for (const [label, px, py] of [[tr.ptInside.split(":")[0], 0.4, 0.25], [tr.ptOn.split(":")[0], 1.0, 0], [tr.ptOutside.split(":")[0], 1.25, 0.35]]) {
        const b = cEl(ctrls, "button", label);
        b.type = "button";
        b.onclick = () => { st.px = px; st.py = py; render(); onChange(structuredClone(st)); };
      }
    }

    const lblBtn = cEl(ctrls, "button", tr.labels);
    lblBtn.type = "button";
    lblBtn.setAttribute("aria-pressed", String(Boolean(st.showLabels)));
    lblBtn.onclick = () => { st.showLabels = !st.showLabels; render(); onChange(structuredClone(st)); };

    const rst = cEl(ctrls, "button", tr.reset);
    rst.type = "button";
    rst.onclick = () => { errText = ""; st = init(); render(); onChange(structuredClone(st)); };
  }

  render();
  return {
    getState: () => structuredClone(st),
    setState(next) {
      if (!isValid(next)) return false;
      errText = "";
      st = { ...init(), ...structuredClone(next), show: { ...init().show, ...(next.show || {}) } };
      render();
      return true;
    },
    reset() { errText = ""; st = init(); render(); onChange(structuredClone(st)); },
    exportSvg: () => circleElementsSvg(p, st, locale, { interactive: false }),
    destroy() {
      doc.removeEventListener?.("pointermove", onMove);
      doc.removeEventListener?.("pointerup", onUp);
      doc.removeEventListener?.("touchmove", onMove);
      doc.removeEventListener?.("touchend", onUp);
      root.replaceChildren();
    }
  };
}

// =========================================================================
// 2. MOD-CIRCLE-MEASURE
// =========================================================================

export function computeCircleMeasureFacts(params = {}) {
  const rVal = Number(params.r ?? 7);
  if (!Number.isFinite(rVal) || rVal <= 0 || rVal > 200) {
    throw new CircleModelError("errRadius", "Radius must be positive (0 < r <= 200)");
  }
  const r = rat(rVal);
  const d = ratMul(r, [2n, 1n]);
  const r2Val = Number(params.r2 ?? 0);
  if (!Number.isFinite(r2Val) || r2Val < 0 || r2Val >= rVal) {
    if (r2Val > 0 && r2Val >= rVal) {
      throw new CircleModelError("errOverlapRadius", "Inner radius r2 must be < outer radius r");
    }
  }
  const r2 = rat(r2Val > 0 ? r2Val : 0);
  const thetaVal = Number(params.theta ?? 360);
  if (!Number.isFinite(thetaVal) || thetaVal < 0 || thetaVal > 360) {
    throw new CircleModelError("errInvalidDim", "Central angle theta must be 0..360");
  }
  const theta = rat(thetaVal);
  const fracCircle = ratMul(theta, [1n, 360n]);
  const piMode = ["exact", "dec", "frac"].includes(params.piMode) ? params.piMode : "exact";

  const fullCircPi = ratMul([2n, 1n], r);
  const arcPi = ratMul(fracCircle, fullCircPi);
  // Closed perimeter: if 0° -> 0; if 360° -> 2πr (no cut seam!); otherwise arc + 2r
  const straightAdd = (thetaVal === 0 || thetaVal === 360) ? [0n, 1n] : d;
  const closedPerimPi = arcPi;
  const closedPerimConst = straightAdd;

  const fullAreaPi = ratMul(r, r);
  const innerAreaPi = ratMul(r2, r2);
  const netCircleAreaPi = r2Val > 0 ? ratSub(fullAreaPi, innerAreaPi) : fullAreaPi;
  const sectorAreaPi = ratMul(fracCircle, netCircleAreaPi);

  return {
    r: rVal,
    d: ratToNum(d),
    r2: r2Val,
    theta: thetaVal,
    piMode,
    circumference: evalPiCombo(fullCircPi, [0n, 1n], piMode),
    arcLength: evalPiCombo(arcPi, [0n, 1n], piMode),
    closedPerimeter: evalPiCombo(closedPerimPi, closedPerimConst, piMode),
    diskArea: evalPiCombo(netCircleAreaPi, [0n, 1n], piMode),
    sectorArea: evalPiCombo(sectorAreaPi, [0n, 1n], piMode),
    straightEdgeAdded: ratToNum(straightAdd)
  };
}

export function circleMeasureSvg(params = {}, state = {}, locale = "kaa") {
  const tr = T[locale] || T.kaa;
  const mode = state.mode ?? params.mode ?? "circumference";
  const merged = {
    r: state.r ?? params.r ?? 7,
    r2: state.r2 ?? params.r2 ?? 0,
    theta: state.theta ?? params.theta ?? (mode === "circumference" || mode === "area_rearrange" ? 360 : 180),
    piMode: state.piMode ?? params.piMode ?? "exact"
  };
  const facts = computeCircleMeasureFacts(merged);
  const prog = Math.max(0, Math.min(1, Number(state.progress ?? params.progress ?? 1)));
  const sectorsN = Math.max(4, Math.min(36, Math.round(Number(state.sectors ?? params.sectors ?? 16))));
  const measureScope = state.measureScope ?? params.measureScope ?? "closed";
  const unit = params.unit || "cm";
  const title = `${tr.modes[mode] || mode} · r = ${fmtNum(facts.r)} ${unit}`;
  const parts = [];

  if (mode === "circumference") {
    // Unrolling wheel along ruler 0 .. 4d
    const rPx = 46;
    const dPx = 2 * rPx; // 92 px
    const circPx = Math.PI * dPx; // ~289 px
    const startX = 135;
    const baseY = 212;
    const curX = startX + prog * circPx;
    const wheelCy = baseY - rPx;

    // Straight track 0..3.5d
    for (let k = 0; k <= 3; k++) {
      const tx = startX + k * dPx;
      const labelX = k === 3 ? tx - 8 : tx;
      parts.push(`<line x1="${tx}" y1="${baseY - 8}" x2="${tx}" y2="${baseY + 14}" stroke="#64748B" stroke-width="2"/>`);
      parts.push(`<text x="${labelX}" y="${baseY + 32}" text-anchor="middle" font-size="14" font-weight="700" fill="#475569">${k === 0 ? "0" : `${k}d`}</text>`);
    }
    const piEndX = startX + circPx;
    parts.push(`<line x1="${startX}" y1="${baseY}" x2="${startX + 3.4 * dPx}" y2="${baseY}" stroke="#94A3B8" stroke-width="3"/>`);
    // Unrolled bright segment up to curX
    parts.push(`<line x1="${startX}" y1="${baseY}" x2="${curX.toFixed(1)}" y2="${baseY}" stroke="#D97706" stroke-width="7" stroke-linecap="round"/>`);
    if (prog > 0.96) {
      parts.push(`<line x1="${piEndX.toFixed(1)}" y1="${baseY - 12}" x2="${piEndX.toFixed(1)}" y2="${baseY + 14}" stroke="#0D9488" stroke-width="3"/>`);
      parts.push(`<text x="${(piEndX + 8).toFixed(1)}" y="${baseY + 32}" text-anchor="start" font-size="15" font-weight="800" fill="#0D9488">πd ≈ 3,14d</text>`);
    }

    // Wheel at (curX, wheelCy)
    parts.push(`<circle cx="${curX.toFixed(1)}" cy="${wheelCy}" r="${rPx}" fill="#2563EB18" stroke="#2563EB" stroke-width="4"/>`);
    // Remaining un-unrolled highlight arc on wheel
    const remFrac = 1 - prog;
    if (remFrac > 0.02) {
      const rotDeg = -prog * 360;
      const startDeg = 270 - rotDeg;
      parts.push(`<path d="${arcPath(curX, wheelCy, rPx, startDeg, startDeg + remFrac * 360, remFrac * 360)}" fill="none" stroke="#F59E0B" stroke-width="5"/>`);
    }
    const spokeAng = 270 - prog * 360;
    const sp = polar(curX, wheelCy, rPx, spokeAng);
    parts.push(`<line x1="${curX.toFixed(1)}" y1="${wheelCy}" x2="${sp[0].toFixed(1)}" y2="${sp[1].toFixed(1)}" stroke="#2563EB" stroke-width="2.5"/>`);
    parts.push(`<circle cx="${curX.toFixed(1)}" cy="${wheelCy}" r="4.5" fill="#0F172A"/>`);
    parts.push(`<circle cx="${sp[0].toFixed(1)}" cy="${sp[1].toFixed(1)}" r="5.5" fill="#DC2626"/>`);

    parts.push(`<text x="400" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#0F172A">d = ${fmtNum(facts.d)} ${unit}  |  C = ${escXml(facts.circumference.text)} ${unit}</text>`);
    parts.push(`<text x="400" y="294" text-anchor="middle" font-size="14" font-weight="600" fill="#0D9488">${escXml(tr.wheelNote(facts.d))}</text>`);
  } else if (mode === "area_rearrange") {
    const cx = 190, cy = 172, rPx = 88;
    const half = Math.floor(sectorsN / 2);
    const dAng = 360 / sectorsN;
    // Disk sectors on left (fading as prog->1) or transitioning into alternating wave row on right!
    for (let i = 0; i < sectorsN; i++) {
      const col = i % 2 === 0 ? "#2563EB" : "#0D9488";
      const s = sectorPath(cx, cy, rPx, i * dAng, dAng);
      parts.push(`<path d="${s}" fill="${col}${prog > 0.8 ? "28" : "55"}" stroke="#FFFFFF" stroke-width="1"/>`);
    }
    // Arrow
    parts.push(`<line x1="304" y1="${cy}" x2="346" y2="${cy}" stroke="#64748B" stroke-width="3"/>`);
    parts.push(`<polygon points="346,${cy - 7} 360,${cy} 346,${cy + 7}" fill="#64748B"/>`);

    // Interlocking wedges on right around x = 385 .. 385 + pi*rPx
    const startRx = 385;
    const wedgeW = (Math.PI * rPx) / half;
    const topY = cy - rPx / 2;
    const botY = cy + rPx / 2;
    const spread = 24 * (1 - prog);
    for (let i = 0; i < half; i++) {
      const xTipTop = startRx + i * wedgeW + wedgeW / 2;
      const yOffTop = topY - spread;
      const sweepRad = (dAng * RAD) / 2;
      const pL1 = [xTipTop - rPx * Math.sin(sweepRad), yOffTop + rPx * Math.cos(sweepRad)];
      const pR1 = [xTipTop + rPx * Math.sin(sweepRad), yOffTop + rPx * Math.cos(sweepRad)];
      parts.push(`<path d="M ${xTipTop.toFixed(1)} ${yOffTop.toFixed(1)} L ${pL1[0].toFixed(1)} ${pL1[1].toFixed(1)} A ${rPx} ${rPx} 0 0 0 ${pR1[0].toFixed(1)} ${pR1[1].toFixed(1)} Z" fill="#2563EBAA" stroke="#FFFFFF" stroke-width="1"/>`);

      const xTipBot = startRx + (i + 0.5) * wedgeW + wedgeW / 2;
      const yOffBot = botY + spread;
      const pL2 = [xTipBot - rPx * Math.sin(sweepRad), yOffBot - rPx * Math.cos(sweepRad)];
      const pR2 = [xTipBot + rPx * Math.sin(sweepRad), yOffBot - rPx * Math.cos(sweepRad)];
      parts.push(`<path d="M ${xTipBot.toFixed(1)} ${yOffBot.toFixed(1)} L ${pL2[0].toFixed(1)} ${pL2[1].toFixed(1)} A ${rPx} ${rPx} 0 0 1 ${pR2[0].toFixed(1)} ${pR2[1].toFixed(1)} Z" fill="#0D9488AA" stroke="#FFFFFF" stroke-width="1"/>`);
    }
    if (prog > 0.7) {
      parts.push(`<rect x="${startRx - 2}" y="${topY}" width="${(Math.PI * rPx + wedgeW / 2).toFixed(1)}" height="${rPx}" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>`);
      parts.push(`<text x="${(startRx + (Math.PI * rPx) / 2).toFixed(1)}" y="${topY - 12}" text-anchor="middle" font-size="16" font-weight="700" fill="#D97706">≈ πr</text>`);
      parts.push(`<text x="${(startRx + Math.PI * rPx + wedgeW / 2 + 18).toFixed(1)}" y="${cy + 5}" font-size="16" font-weight="700" fill="#0D9488">r</text>`);
    }
    parts.push(`<text x="400" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#0F172A">N = ${sectorsN}  |  S = π × r² = ${escXml(facts.diskArea.text)} ${unit}²</text>`);
    parts.push(`<text x="400" y="315" text-anchor="middle" font-size="12.5" font-weight="600" fill="#B45309">${escXml(tr.rearrangeHonest(sectorsN))}</text>`);
  } else {
    // sector_perimeter or sector_area (supports annulus when r2 > 0)
    const cx = 250, cy = 165, rPx = 110;
    const sw = facts.theta;
    // Ghost full circle
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="#94A3B815" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 4"/>`);
    if (sw > 0) {
      parts.push(`<path d="${sectorPath(cx, cy, rPx, 0, sw)}" fill="${mode === "sector_area" ? "#0D948838" : "#2563EB20"}" stroke="none"/>`);
      if (facts.r2 > 0 && mode === "sector_area") {
        const r2Px = rPx * (facts.r2 / facts.r);
        parts.push(`<path d="${sectorPath(cx, cy, r2Px, 0, sw)}" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5" stroke-dasharray="5 4"/>`);
      }
      // Curved arc highlighted in blue
      parts.push(`<path d="${arcPath(cx, cy, rPx, 0, sw, sw)}" fill="none" stroke="#2563EB" stroke-width="5" stroke-linecap="round"/>`);
      // Straight radii in amber if 0 < theta < 360
      if (sw < 360) {
        const p1 = polar(cx, cy, rPx, 0), p2 = polar(cx, cy, rPx, sw);
        const col = measureScope === "closed" ? "#D97706" : "#94A3B8";
        const dash = measureScope === "closed" ? "" : ' stroke-dasharray="6 4"';
        parts.push(`<line x1="${cx}" y1="${cy}" x2="${p1[0].toFixed(1)}" y2="${p1[1].toFixed(1)}" stroke="${col}" stroke-width="${measureScope === "closed" ? 4.5 : 2}"${dash}/>`);
        parts.push(`<line x1="${cx}" y1="${cy}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${col}" stroke-width="${measureScope === "closed" ? 4.5 : 2}"${dash}/>`);
      }
    }
    parts.push(`<circle cx="${cx}" cy="${cy}" r="4.5" fill="#0F172A"/>`);
    parts.push(`<text x="412" y="74" font-size="16" font-weight="700" fill="#0F172A">r = ${fmtNum(facts.r)} ${unit}${facts.r2 > 0 ? `, r₂ = ${fmtNum(facts.r2)} ${unit}` : ""}  |  θ = ${fmtNum(facts.theta)}°</text>`);
    if (mode === "sector_perimeter") {
      parts.push(`<text x="412" y="122" font-size="15" font-weight="700" fill="#2563EB">${escXml(tr.arcOnly)}: ${escXml(facts.arcLength.text)} ${unit}</text>`);
      const showClosed = measureScope === "closed";
      parts.push(`<text x="412" y="164" font-size="17" font-weight="800" fill="${showClosed ? "#D97706" : "#64748B"}">${escXml(tr.closedPerim)}: ${escXml(facts.closedPerimeter.text)} ${unit}</text>`);
      const note = facts.theta === 0 ? tr.zeroAngleNote : (facts.theta === 360 ? tr.fullAngleNote : tr.semiNote);
      parts.push(`<text x="412" y="218" font-size="13.5" font-weight="600" fill="#0D9488">${escXml(note)}</text>`);
    } else {
      parts.push(`<text x="412" y="128" font-size="16" font-weight="700" fill="#475569">${escXml(tr.areaFormula)} (360°): ${escXml(facts.diskArea.text)} ${unit}²</text>`);
      parts.push(`<text x="412" y="176" font-size="19" font-weight="800" fill="#0D9488">S (${fmtNum(facts.theta)}°) = ${escXml(facts.sectorArea.text)} ${unit}²</text>`);
    }
    const badgeCol = facts.arcLength.isExact ? "#0D9488" : "#D97706";
    const badgeTxt = facts.arcLength.isExact ? tr.exactBadge : `${tr.approxBadge} (π ≈ ${facts.piMode === "frac" ? "22/7" : "3,14"})`;
    parts.push(`<text x="412" y="278" font-size="14" font-weight="700" fill="${badgeCol}">${escXml(badgeTxt)}</text>`);
  }

  return `<svg xmlns="${SVG_NS}" viewBox="0 0 800 340" role="img" aria-label="${escXml(title)}"><title>${escXml(title)}</title><rect x="0" y="0" width="800" height="340" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>${parts.join("")}</svg>`;
}

export function createCircleMeasureModel(root, binding, locale = "kaa", onChange = () => {}) {
  const tr = T[locale] || T.kaa;
  const p = binding.initialParams || {};
  const init = () => ({
    mode: p.mode ?? "circumference",
    r: Number(p.r ?? 7),
    r2: Number(p.r2 ?? 0),
    theta: Number(p.theta ?? (p.mode === "sector_perimeter" || p.mode === "sector_area" ? 180 : 360)),
    piMode: p.piMode ?? "exact",
    measureScope: p.measureScope ?? "closed",
    progress: Number(p.progress ?? 1),
    sectors: Number(p.sectors ?? 16),
    playing: false
  });
  let st = init();
  let errText = "";
  let rafId = null;

  const isReducedMotion = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  const stopAnim = () => {
    if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    rafId = null;
    st.playing = false;
  };
  const isValid = (s) => {
    try {
      computeCircleMeasureFacts(s);
      return ["circumference", "sector_perimeter", "area_rearrange", "sector_area"].includes(s.mode);
    } catch { return false; }
  };

  const doc = root.ownerDocument;
  function startPlay() {
    if (isReducedMotion()) {
      st.progress = 1;
      st.playing = false;
      render();
      onChange(structuredClone(st));
      return;
    }
    if (st.progress >= 0.99) st.progress = 0;
    st.playing = true;
    render();
    let lastTs = null;
    const step = (ts) => {
      if (!st.playing) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      st.progress = Math.min(1, st.progress + dt * 0.42);
      if (st.progress >= 1) {
        st.playing = false;
        render();
        onChange(structuredClone(st));
        return;
      }
      const svgWrap = root.querySelector?.(".geo-svg-wrap");
      if (svgWrap) svgWrap.innerHTML = circleMeasureSvg(p, st, locale);
      if (typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(step);
    };
    if (typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(step);
    else { st.progress = 1; st.playing = false; render(); }
  }

  function render() {
    root.replaceChildren();
    root.className = "model g6-geo-model g6-circle-model";
    const cEl = (parent, tag, txt = "", cls = "") => el(parent, tag, txt, cls, doc);
    const svgWrap = cEl(root, "div", "", "geo-svg-wrap");
    svgWrap.innerHTML = circleMeasureSvg(p, st, locale);
    if (errText) cEl(root, "div", errText, "g6-geo-err").setAttribute("role", "alert");

    const ctrls = cEl(root, "div", "", "geo-controls");
    if (p.allowModeSwitch !== false) {
      const lbl = cEl(ctrls, "label", "");
      const sel = doc.createElement("select");
      sel.setAttribute("aria-label", tr.measureScope);
      for (const m of ["circumference", "sector_perimeter", "area_rearrange", "sector_area"]) {
        const o = doc.createElement("option");
        o.value = m; o.textContent = tr.modes[m];
        if (m === st.mode) o.selected = true;
        sel.append(o);
      }
      sel.onchange = () => { stopAnim(); errText = ""; st.mode = sel.value; render(); onChange(structuredClone(st)); };
      lbl.append(sel);
    }

    if (p.allowCustomInputs !== false) {
      const rW = cEl(ctrls, "label", `${tr.radius}: `);
      const rIn = doc.createElement("input");
      rIn.type = "number"; rIn.min = "1"; rIn.max = "100"; rIn.step = "0.5"; rIn.value = String(st.r);
      rIn.setAttribute("aria-label", tr.radius);
      rIn.onchange = () => {
        const v = Number(rIn.value);
        if (!Number.isFinite(v) || v <= 0 || v > 200 || (st.r2 > 0 && st.r2 >= v)) {
          errText = st.r2 > 0 && st.r2 >= v ? tr.errOverlapRadius : tr.errRadius;
          render();
          return;
        }
        errText = ""; st.r = v; render(); onChange(structuredClone(st));
      };
      rW.append(rIn);
    }

    if (st.mode === "sector_perimeter" || st.mode === "sector_area") {
      for (const ang of [0, 90, 120, 180, 270, 360]) {
        const b = cEl(ctrls, "button", `${ang}°`);
        b.type = "button";
        b.setAttribute("aria-pressed", String(st.theta === ang));
        b.onclick = () => { errText = ""; st.theta = ang; render(); onChange(structuredClone(st)); };
      }
      if (st.mode === "sector_perimeter") {
        const scBtn = cEl(ctrls, "button", st.measureScope === "closed" ? tr.closedPerim : tr.arcOnly);
        scBtn.type = "button";
        scBtn.setAttribute("aria-pressed", String(st.measureScope === "closed"));
        scBtn.onclick = () => {
          st.measureScope = st.measureScope === "closed" ? "arc" : "closed";
          render(); onChange(structuredClone(st));
        };
      }
    }

    if (st.mode === "circumference" || st.mode === "area_rearrange") {
      const playBtn = cEl(ctrls, "button", st.playing ? tr.pause : tr.play);
      playBtn.type = "button";
      playBtn.onclick = () => { if (st.playing) { stopAnim(); render(); } else startPlay(); };

      const pW = cEl(ctrls, "label", `${tr.progress}: ${Math.round(st.progress * 100)}% `);
      const sl = doc.createElement("input");
      sl.type = "range"; sl.min = "0"; sl.max = "100"; sl.value = String(Math.round(st.progress * 100));
      sl.className = "g6-perc-slider";
      sl.setAttribute("aria-label", tr.progress);
      sl.oninput = () => { stopAnim(); st.progress = Number(sl.value) / 100; render(); onChange(structuredClone(st)); };
      pW.append(sl);

      if (st.mode === "area_rearrange") {
        const nW = cEl(ctrls, "label", `${tr.sectorsN}: `);
        const nSel = doc.createElement("select");
        nSel.setAttribute("aria-label", tr.sectorsN);
        for (const nOpt of [4, 8, 12, 16, 24, 32]) {
          const o = doc.createElement("option");
          o.value = String(nOpt); o.textContent = String(nOpt);
          if (st.sectors === nOpt) o.selected = true;
          nSel.append(o);
        }
        nSel.onchange = () => { st.sectors = Number(nSel.value); render(); onChange(structuredClone(st)); };
        nW.append(nSel);
      }
    }

    // Pi mode selector (exact π vs 3,14 vs 22/7)
    const piSel = doc.createElement("select");
    piSel.setAttribute("aria-label", tr.piMode);
    for (const pm of ["exact", "dec", "frac"]) {
      const o = doc.createElement("option");
      o.value = pm; o.textContent = tr.piModes[pm];
      if (st.piMode === pm) o.selected = true;
      piSel.append(o);
    }
    piSel.onchange = () => { st.piMode = piSel.value; render(); onChange(structuredClone(st)); };
    const piWrap = cEl(ctrls, "label", `${tr.piMode}: `);
    piWrap.append(piSel);

    const rst = cEl(ctrls, "button", tr.reset);
    rst.type = "button";
    rst.onclick = () => { stopAnim(); errText = ""; st = init(); render(); onChange(structuredClone(st)); };
  }

  render();
  return {
    getState: () => structuredClone(st),
    setState(next) {
      if (!isValid(next)) return false;
      stopAnim(); errText = "";
      st = { ...init(), ...structuredClone(next), playing: false };
      render();
      return true;
    },
    reset() { stopAnim(); errText = ""; st = init(); render(); onChange(structuredClone(st)); },
    exportSvg: () => circleMeasureSvg(p, st, locale),
    destroy() { stopAnim(); root.replaceChildren(); }
  };
}

// =========================================================================
// 3. MOD-CIRCLE-COMPOSITE
// =========================================================================

export function computeCompositeCircleFacts(params = {}) {
  const mode = params.mode ?? "rect_plus_semi";
  const piMode = ["exact", "dec", "frac"].includes(params.piMode) ? params.piMode : "exact";
  const aVal = Number(params.a ?? (mode === "square_cut_corners" ? 14 : 12));
  const bVal = Number(params.b ?? (mode === "stadium_track" ? 20 : 8));
  const rVal = Number(params.r ?? (mode === "rect_plus_semi" ? bVal / 2 : (mode === "square_cut_corners" ? aVal / 2 : 7)));
  const r2Val = Number(params.r2 ?? (mode === "stadium_track" || mode === "annulus_ring" ? Math.max(1, rVal - 3) : 0));

  if (!Number.isFinite(aVal) || aVal <= 0 || !Number.isFinite(bVal) || bVal <= 0 || !Number.isFinite(rVal) || rVal <= 0) {
    throw new CircleModelError("errInvalidDim", "All composite dimensions must be > 0");
  }

  let areaPi = [0n, 1n], areaConst = [0n, 1n];
  let perimPi = [0n, 1n], perimConst = [0n, 1n];
  let excludedEdge = 0;

  if (mode === "rect_plus_semi") {
    // Rectangle a × b attached on right edge (length b) to semicircle r = b/2
    const rSemi = rat(bVal, 2);
    areaConst = ratMul(rat(aVal), rat(bVal));
    areaPi = ratMul(rat(1, 2), ratMul(rSemi, rSemi));
    // Outer perimeter: top a + left b + bottom a + curved semicircle arc (pi * rSemi) — shared edge b EXCLUDED!
    perimConst = ratAdd(ratMul([2n, 1n], rat(aVal)), rat(bVal));
    perimPi = rSemi;
    excludedEdge = bVal;
  } else if (mode === "square_cut_corners") {
    // Square of side a minus 4 quarter-circles of radius r at corners (requires 2r <= a so no overlap!)
    if (2 * rVal > aVal + 1e-9) {
      throw new CircleModelError("errOverlapRadius", "Quarter-circle radius overlap: 2r must not exceed square side a");
    }
    const sqArea = ratMul(rat(aVal), rat(aVal));
    const cutPi = ratMul(rat(rVal), rat(rVal)); // 4 * (1/4) pi r^2 = pi r^2
    if (ratToNum(sqArea) - Math.PI * ratToNum(cutPi) <= 0) {
      throw new CircleModelError("errNegativeArea", "Cut-out circular area exceeds outer square area");
    }
    areaConst = sqArea;
    areaPi = [-cutPi[0], cutPi[1]];
    // Exterior boundary: 4 quarter-arcs (= 2πr) + 4 remaining edge segments 4*(a - 2r)
    perimPi = ratMul([2n, 1n], rat(rVal));
    perimConst = ratMul([4n, 1n], ratSub(rat(aVal), ratMul([2n, 1n], rat(rVal))));
    excludedEdge = 4 * rVal * 2;
  } else if (mode === "stadium_track") {
    if (r2Val <= 0 || r2Val >= rVal) {
      throw new CircleModelError("errOverlapRadius", "Inner track radius r2 must satisfy 0 < r2 < R");
    }
    // Track between outer stadium (straight b, radius rVal) and inner stadium (straight b, radius r2Val)
    const R = rat(rVal), R2 = rat(r2Val), B = rat(bVal);
    areaConst = ratMul([2n, 1n], ratMul(B, ratSub(R, R2)));
    areaPi = ratSub(ratMul(R, R), ratMul(R2, R2));
    // Outer perimeter + inner perimeter
    perimConst = ratMul([4n, 1n], B);
    perimPi = ratAdd(ratMul([2n, 1n], R), ratMul([2n, 1n], R2));
    excludedEdge = 2 * (rVal + r2Val);
  } else if (mode === "annulus_ring") {
    if (r2Val <= 0 || r2Val >= rVal) {
      throw new CircleModelError("errOverlapRadius", "Inner radius r2 must satisfy 0 < r2 < R");
    }
    const R = rat(rVal), R2 = rat(r2Val);
    areaPi = ratSub(ratMul(R, R), ratMul(R2, R2));
    perimPi = ratAdd(ratMul([2n, 1n], R), ratMul([2n, 1n], R2));
  } else if (mode === "sector_minus_triangle") {
    // Quarter circle of radius r minus inscribed right triangle legs r × r
    const R = rat(rVal);
    areaPi = ratMul([1n, 4n], ratMul(R, R));
    const triA = ratMul([1n, 2n], ratMul(R, R));
    areaConst = [-triA[0], triA[1]];
    // Curved quarter arc + chord r*sqrt(2)
    perimPi = ratMul([1n, 2n], R);
    excludedEdge = 2 * rVal;
  } else {
    // half_leaf_move: square side a, two quarter circles overlap -> lens/leaf = 1/2 pi a^2 - a^2, or 1/2 of it
    const A = rat(aVal);
    const AA = ratMul(A, A);
    areaPi = ratMul([1n, 2n], AA);
    areaConst = [-AA[0], AA[1]];
    perimPi = A;
    excludedEdge = 2 * aVal;
  }

  const area = evalPiCombo(areaPi, areaConst, piMode);
  if (area.numericApprox <= 0) {
    throw new CircleModelError("errNegativeArea", "Net composite area must remain positive");
  }
  const perimeter = mode === "sector_minus_triangle"
    ? {
        ...evalPiCombo(perimPi, [0n, 1n], piMode),
        text: piMode === "exact"
          ? `${evalPiCombo(perimPi, [0n, 1n], "exact").text} + ${fmtNum(rVal)}√2`
          : fmtNum(evalPiCombo(perimPi, [0n, 1n], piMode).numericApprox + rVal * Math.SQRT2, 2),
        numericApprox: evalPiCombo(perimPi, [0n, 1n], piMode).numericApprox + rVal * Math.SQRT2
      }
    : evalPiCombo(perimPi, perimConst, piMode);

  return { mode, a: aVal, b: bVal, r: rVal, r2: r2Val, piMode, area, perimeter, excludedEdge };
}

export function circleCompositeSvg(params = {}, state = {}, locale = "kaa") {
  const tr = T[locale] || T.kaa;
  const merged = {
    mode: state.mode ?? params.mode ?? "rect_plus_semi",
    a: state.a ?? params.a ?? ((state.mode ?? params.mode) === "square_cut_corners" ? 14 : 12),
    b: state.b ?? params.b ?? 8,
    r: state.r ?? params.r ?? 7,
    r2: state.r2 ?? params.r2 ?? 4,
    piMode: state.piMode ?? params.piMode ?? "exact"
  };
  const facts = computeCompositeCircleFacts(merged);
  const step = Math.max(0, Math.min(3, Number(state.step ?? params.step ?? 2)));
  const unit = params.unit || "cm";
  const title = `${tr.modes[facts.mode] || facts.mode}`;
  const parts = [];
  const showOuter = step >= 3;

  if (facts.mode === "rect_plus_semi") {
    const rw = 165, rh = 130, rx = 145, ry = 105, sr = rh / 2;
    const scx = rx + rw, scy = ry + sr;
    parts.push(`<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#2563EB26" stroke="${showOuter ? "#94A3B8" : "#2563EB"}" stroke-width="2" ${showOuter ? "" : ""}/>`);
    parts.push(`<path d="M ${scx} ${ry} A ${sr} ${sr} 0 0 1 ${scx} ${ry + rh} Z" fill="#0D948836" stroke="none"/>`);
    // Internal shared vertical edge strictly dashed when showing outer perimeter!
    parts.push(`<line x1="${scx}" y1="${ry}" x2="${scx}" y2="${ry + rh}" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="6 5"/>`);
    if (showOuter) {
      parts.push(`<path d="M ${scx} ${ry} L ${rx} ${ry} L ${rx} ${ry + rh} L ${scx} ${ry + rh} A ${sr} ${sr} 0 0 0 ${scx} ${ry}" fill="none" stroke="#D97706" stroke-width="5"/>`);
    } else {
      parts.push(`<path d="M ${scx} ${ry} A ${sr} ${sr} 0 0 1 ${scx} ${ry + rh}" fill="none" stroke="#0D9488" stroke-width="3.5"/>`);
    }
    parts.push(`<text x="${rx + rw / 2}" y="${ry - 12}" text-anchor="middle" font-size="14" font-weight="700" fill="#2563EB">${fmtNum(facts.a)} ${unit}</text>`);
    parts.push(`<text x="${rx - 26}" y="${scy + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#2563EB">${fmtNum(facts.b)} ${unit}</text>`);
    if (step >= 1) {
      parts.push(`<text x="${rx + rw / 2}" y="${scy + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="#2563EB">S₁</text>`);
      parts.push(`<text x="${scx + sr / 2}" y="${scy + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="#0D9488">S₂</text>`);
    }
  } else if (facts.mode === "square_cut_corners") {
    const sz = 168, x0 = 155, y0 = 86;
    const kr = sz * (facts.r / facts.a);
    parts.push(`<rect x="${x0}" y="${y0}" width="${sz}" height="${sz}" fill="#2563EB28" stroke="${showOuter ? "#D97706" : "#2563EB"}" stroke-width="${showOuter ? 4 : 3}"/>`);
    const corners = [
      [x0, y0, 270, 90],
      [x0 + sz, y0, 180, 90],
      [x0 + sz, y0 + sz, 90, 90],
      [x0, y0 + sz, 0, 90]
    ];
    for (const [cx, cy, sDeg, sw] of corners) {
      parts.push(`<path d="${sectorPath(cx, cy, kr, sDeg, sw)}" fill="#FFFFFF" stroke="${showOuter ? "#D97706" : "#64748B"}" stroke-width="${showOuter ? 4 : 2}"/>`);
    }
    parts.push(`<text x="${x0 + sz / 2}" y="${y0 - 14}" text-anchor="middle" font-size="14" font-weight="700" fill="#2563EB">a = ${fmtNum(facts.a)} ${unit}, r = ${fmtNum(facts.r)} ${unit}</text>`);
  } else if (facts.mode === "stadium_track") {
    const scx = 240, scy = 170, lw = 110, R = 74, r2 = Math.max(22, R * (facts.r2 / facts.r));
    parts.push(`<path d="M ${scx - lw / 2} ${scy - R} L ${scx + lw / 2} ${scy - R} A ${R} ${R} 0 0 1 ${scx + lw / 2} ${scy + R} L ${scx - lw / 2} ${scy + R} A ${R} ${R} 0 0 1 ${scx - lw / 2} ${scy - R} Z" fill="#0D948838" stroke="${showOuter ? "#D97706" : "#0D9488"}" stroke-width="${showOuter ? 4.5 : 3}"/>`);
    parts.push(`<path d="M ${scx - lw / 2} ${scy - r2} L ${scx + lw / 2} ${scy - r2} A ${r2} ${r2} 0 0 1 ${scx + lw / 2} ${scy + r2} L ${scx - lw / 2} ${scy + r2} A ${r2} ${r2} 0 0 1 ${scx - lw / 2} ${scy - r2} Z" fill="#FFFFFF" stroke="${showOuter ? "#D97706" : "#2563EB"}" stroke-width="${showOuter ? 3.5 : 2}"/>`);
    // Internal vertical construction separators dashed
    parts.push(`<line x1="${scx - lw / 2}" y1="${scy - R}" x2="${scx - lw / 2}" y2="${scy + R}" stroke="#DC2626" stroke-width="2" stroke-dasharray="5 4"/>`);
    parts.push(`<line x1="${scx + lw / 2}" y1="${scy - R}" x2="${scx + lw / 2}" y2="${scy + R}" stroke="#DC2626" stroke-width="2" stroke-dasharray="5 4"/>`);
    parts.push(`<text x="${scx}" y="${scy + 5}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F172A">b = ${fmtNum(facts.b)} ${unit}, R = ${fmtNum(facts.r)}, r₂ = ${fmtNum(facts.r2)}</text>`);
  } else if (facts.mode === "annulus_ring") {
    const cx = 240, cy = 170, R = 95, r2 = Math.max(18, R * (facts.r2 / facts.r));
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#0D948838" stroke="${showOuter ? "#D97706" : "#0D9488"}" stroke-width="${showOuter ? 4.5 : 3}"/>`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r2.toFixed(1)}" fill="#FFFFFF" stroke="${showOuter ? "#D97706" : "#2563EB"}" stroke-width="${showOuter ? 3.5 : 2.5}"/>`);
    parts.push(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#0F172A">R=${fmtNum(facts.r)}, r₂=${fmtNum(facts.r2)}</text>`);
  } else if (facts.mode === "sector_minus_triangle") {
    const x0 = 165, y0 = 245, rPx = 148;
    parts.push(`<path d="M ${x0} ${y0} L ${x0 + rPx} ${y0} A ${rPx} ${rPx} 0 0 0 ${x0} ${y0 - rPx} Z" fill="#2563EB33" stroke="#2563EB" stroke-width="3"/>`);
    parts.push(`<polygon points="${x0},${y0} ${x0 + rPx},${y0} ${x0},${y0 - rPx}" fill="#FFFFFF" stroke="#DC2626" stroke-width="2" stroke-dasharray="6 4"/>`);
    if (showOuter) {
      parts.push(`<path d="M ${x0 + rPx} ${y0} A ${rPx} ${rPx} 0 0 0 ${x0} ${y0 - rPx} L ${x0 + rPx} ${y0}" fill="none" stroke="#D97706" stroke-width="4.5"/>`);
    }
    parts.push(`<text x="${x0 + rPx / 2}" y="${y0 + 22}" text-anchor="middle" font-size="14" font-weight="700" fill="#0F172A">r = ${fmtNum(facts.r)} ${unit}</text>`);
  } else {
    // half_leaf_move
    const x0 = 155, y0 = 90, sz = 155;
    parts.push(`<rect x="${x0}" y="${y0}" width="${sz}" height="${sz}" fill="#F8FAFC" stroke="#64748B" stroke-width="2"/>`);
    parts.push(`<path d="M ${x0} ${y0} A ${sz} ${sz} 0 0 1 ${x0 + sz} ${y0 + sz} A ${sz} ${sz} 0 0 1 ${x0} ${y0} Z" fill="#0D948844" stroke="#0D9488" stroke-width="3"/>`);
    parts.push(`<line x1="${x0}" y1="${y0}" x2="${x0 + sz}" y2="${y0 + sz}" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="6 4"/>`);
    parts.push(`<text x="${x0 + sz / 2}" y="${y0 + sz + 22}" text-anchor="middle" font-size="14" font-weight="700" fill="#0F172A">a = ${fmtNum(facts.a)} ${unit}</text>`);
  }

  // Equation readout box on right
  parts.push(`<rect x="425" y="42" width="350" height="224" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>`);
  parts.push(`<text x="445" y="78" font-size="16" font-weight="800" fill="#0F172A">${escXml(tr.modes[facts.mode])}</text>`);
  parts.push(`<text x="445" y="132" font-size="17" font-weight="800" fill="#0D9488">${escXml(tr.areaFormula)}: ${step >= 2 ? escXml(facts.area.text) + " " + unit + "²" : "?"}</text>`);
  parts.push(`<text x="445" y="182" font-size="17" font-weight="800" fill="#D97706">${escXml(tr.perimFormula)}: ${step >= 3 ? escXml(facts.perimeter.text) + " " + unit : "?"}</text>`);
  parts.push(`<text x="400" y="316" text-anchor="middle" font-size="13.5" font-weight="700" fill="${showOuter ? "#D97706" : "#64748B"}">${escXml(tr.outerEdgeNote)}</text>`);

  return `<svg xmlns="${SVG_NS}" viewBox="0 0 800 340" role="img" aria-label="${escXml(title)}"><title>${escXml(title)}</title><rect x="0" y="0" width="800" height="340" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>${parts.join("")}</svg>`;
}

export function createCircleCompositeModel(root, binding, locale = "kaa", onChange = () => {}) {
  const tr = T[locale] || T.kaa;
  const p = binding.initialParams || {};
  const init = () => ({
    mode: p.mode ?? "rect_plus_semi",
    a: Number(p.a ?? (p.mode === "square_cut_corners" ? 14 : 12)),
    b: Number(p.b ?? 8),
    r: Number(p.r ?? 7),
    r2: Number(p.r2 ?? 4),
    piMode: p.piMode ?? "exact",
    step: Number(p.step ?? 2)
  });
  let st = init();
  let errText = "";
  const doc = root.ownerDocument;

  const isValid = (s) => {
    try {
      computeCompositeCircleFacts(s);
      return Number.isInteger(s.step) && s.step >= 0 && s.step <= 3;
    } catch { return false; }
  };

  function render() {
    root.replaceChildren();
    root.className = "model g6-geo-model g6-circle-model";
    const cEl = (parent, tag, txt = "", cls = "") => el(parent, tag, txt, cls, doc);
    const svgWrap = cEl(root, "div", "", "geo-svg-wrap");
    svgWrap.innerHTML = circleCompositeSvg(p, st, locale);
    if (errText) cEl(root, "div", errText, "g6-geo-err").setAttribute("role", "alert");

    const ctrls = cEl(root, "div", "", "geo-controls");
    if (p.allowModeSwitch !== false) {
      const lbl = cEl(ctrls, "label", "");
      const sel = doc.createElement("select");
      sel.setAttribute("aria-label", tr.preset);
      for (const m of ["rect_plus_semi", "square_cut_corners", "stadium_track", "annulus_ring", "sector_minus_triangle", "half_leaf_move"]) {
        const o = doc.createElement("option");
        o.value = m; o.textContent = tr.modes[m];
        if (m === st.mode) o.selected = true;
        sel.append(o);
      }
      sel.onchange = () => {
        const next = { ...st, mode: sel.value };
        if (next.mode === "square_cut_corners" && 2 * next.r > next.a) next.r = next.a / 2;
        if ((next.mode === "stadium_track" || next.mode === "annulus_ring") && next.r2 >= next.r) next.r2 = Math.max(1, next.r - 2);
        errText = ""; st = next; render(); onChange(structuredClone(st));
      };
      lbl.append(sel);
    }

    if (p.allowCustomInputs !== false) {
      const addNum = (label, key, min = 1, max = 100) => {
        const w = cEl(ctrls, "label", `${label}: `);
        const inp = doc.createElement("input");
        inp.type = "number"; inp.min = String(min); inp.max = String(max); inp.step = "1"; inp.value = String(st[key]);
        inp.setAttribute("aria-label", label);
        inp.onchange = () => {
          const cand = { ...st, [key]: Number(inp.value) };
          try {
            computeCompositeCircleFacts(cand);
            errText = ""; st = cand; render(); onChange(structuredClone(st));
          } catch (e) {
            errText = tr[e.code] || tr.errInvalidDim;
            render();
          }
        };
        w.append(inp);
      };
      if (["rect_plus_semi", "square_cut_corners", "half_leaf_move"].includes(st.mode)) addNum(tr.dimA, "a");
      if (["rect_plus_semi", "stadium_track"].includes(st.mode)) addNum(tr.dimB, "b");
      if (!["rect_plus_semi", "half_leaf_move"].includes(st.mode)) addNum(tr.dimR, "r");
      if (["stadium_track", "annulus_ring"].includes(st.mode)) addNum(tr.dimR2, "r2");
    }

    const piSel = doc.createElement("select");
    piSel.setAttribute("aria-label", tr.piMode);
    for (const pm of ["exact", "dec", "frac"]) {
      const o = doc.createElement("option");
      o.value = pm; o.textContent = tr.piModes[pm];
      if (st.piMode === pm) o.selected = true;
      piSel.append(o);
    }
    piSel.onchange = () => { st.piMode = piSel.value; render(); onChange(structuredClone(st)); };
    cEl(ctrls, "label", `${tr.piMode}: `).append(piSel);

    for (let s = 0; s <= 3; s++) {
      const b = cEl(ctrls, "button", `${tr.step} ${s + 1}/4`);
      b.type = "button";
      b.setAttribute("aria-pressed", String(st.step === s));
      b.onclick = () => { st.step = s; render(); onChange(structuredClone(st)); };
    }

    const rst = cEl(ctrls, "button", tr.reset);
    rst.type = "button";
    rst.onclick = () => { errText = ""; st = init(); render(); onChange(structuredClone(st)); };
  }

  render();
  return {
    getState: () => structuredClone(st),
    setState(next) {
      if (!isValid(next)) return false;
      errText = "";
      st = { ...init(), ...structuredClone(next) };
      render();
      return true;
    },
    reset() { errText = ""; st = init(); render(); onChange(structuredClone(st)); },
    exportSvg: () => circleCompositeSvg(p, st, locale),
    destroy() { root.replaceChildren(); }
  };
}
