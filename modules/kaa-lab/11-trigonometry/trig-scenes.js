/**
 * MathKAA KAALab — trigonometry laboratory: the three scenes.
 * shanaraq: the crown of a yurt is the unit circle and the sun runs round it;
 * qala: the height of a desert fortress is found with tg; tolqin: a boat rides y = a sin(kx + φ).
 * Every scene has five missions; the numbers in them are new each time.
 */
(function (root) {
  "use strict";

  const T = root.KAALabTrig;
  const PI = Math.PI;
  const RAD = PI / 180;
  const $ = (id) => document.getElementById(id);
  const STORE = "mathkaa-trig-stars";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TEXT = {
    kaa: {
      shanaraq: "Shańaraq", qala: "Qala", tolqin: "Tolqın", check: "Tayar", right: "Durıs!", all: "Bes juldız! Jarayısań!", sound: "Dawıs", height: "h, m", again: "Jańadan",
      turn: (a) => `Quyashtı ${a} qa qoy`, find: (a) => `${a} bolatuǵın orındı tap`, and: "hám",
      stand: (a) => `${a}° penen kórinetuǵın orınǵa bar`, measure: "Qalanıń biyikligin tap: h = ?", wave: "Tolqındı altın sızıqqa túsir"
    },
    uz: {
      shanaraq: "Chang‘aroq", qala: "Qal’a", tolqin: "To‘lqin", check: "Tayyor", right: "To‘g‘ri!", all: "Besh yulduz! Barakalla!", sound: "Ovoz", height: "h, m", again: "Qaytadan",
      turn: (a) => `Quyoshni ${a} ga qo‘y`, find: (a) => `${a} bo‘ladigan joyni top`, and: "va",
      stand: (a) => `${a}° ostida ko‘rinadigan joyga bor`, measure: "Qal’aning balandligini top: h = ?", wave: "To‘lqinni oltin chiziqqa tushir"
    },
    ru: {
      shanaraq: "Шанырак", qala: "Крепость", tolqin: "Волна", check: "Готово", right: "Верно!", all: "Пять звёзд! Молодец!", sound: "Звук", height: "h, м", again: "Заново",
      turn: (a) => `Поставь солнце на ${a}`, find: (a) => `Найди место, где ${a}`, and: "и",
      stand: (a) => `Встань там, где крепость видна под углом ${a}°`, measure: "Найди высоту крепости: h = ?", wave: "Наложи волну на золотую линию"
    }
  };
  const COUNT = 5;

  let lang = "kaa";
  let degrees = true;
  let name = ""; // the open scene
  let scene = null;
  let mission = null;
  let done = {}; // stars of each scene
  let waiting = 0; // the next mission is on its way
  let wide = 0;
  let high = 0;
  let drag = null;
  let last = 0;
  let clock = 0;
  let running = 0;
  let loud = true;
  let audio = null;
  try { done = JSON.parse(localStorage.getItem(STORE)) ?? {}; } catch { /* Private window: stars last until the page closes. */ }
  const stars = () => { const n = Number(done?.[name]); return Number.isInteger(n) && n > 0 ? Math.min(COUNT, n) : 0; };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const f = (v) => v.toFixed(1);
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * clamp(t, 0, 1))).join()})`;
  const angleText = (deg) => (degrees ? `${Math.round(deg)}°` : T.piText(T.fraction(Math.round(deg), 180)));
  const near = (a, b, by = 1e-6) => Math.abs(a - b) < by;

  function chime(notes) {
    if (!loud) return;
    try {
      audio ??= new AudioContext();
      notes.forEach((pitch, i) => {
        const [tone, gain] = [audio.createOscillator(), audio.createGain()];
        const start = audio.currentTime + i * 0.11;
        tone.type = "triangle";
        tone.frequency.value = pitch;
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        tone.connect(gain).connect(audio.destination);
        tone.start(start);
        tone.stop(start + 0.36);
      });
    } catch { /* No sound here. */ }
  }

  /* ==================== Shańaraq: the unit circle ==================== */
  const EXACT = [["1/2", 0.5], ["√2/2", Math.SQRT1_2], ["√3/2", Math.sqrt(3) / 2]];
  const circle = {
    deg: 30,
    base: "",
    missions: [
      () => { let a; do a = 15 * Math.floor(Math.random() * 24); while (near(a, circle.deg)); return { say: (t) => t.turn(angleText(a)), ok: (d) => near(d, a) }; },
      () => { const [text, v] = pick(EXACT); return { say: (t) => t.find(`sin α = ${text}`), ok: (d) => near(Math.sin(d * RAD), v) }; },
      () => { const [text, v] = pick(EXACT); return { say: (t) => t.find(`cos α = −${text}`), ok: (d) => near(Math.cos(d * RAD), -v) }; },
      () => { const [a, b] = pick([[1, -1], [-1, 1], [-1, -1]]); const sign = (v) => (v > 0 ? "> 0" : "< 0"); return { say: (t) => t.find(`sin α ${sign(a)} ${t.and} cos α ${sign(b)}`), ok: (d) => Math.sin(d * RAD) * a > 1e-6 && Math.cos(d * RAD) * b > 1e-6 }; },
      () => { const v = pick([1, -1]); return { say: (t) => t.find(`tg α = ${v < 0 ? "−1" : "1"}`), ok: (d) => near(Math.tan(d * RAD), v) }; }
    ],
    size() {
      const tall = wide < 760 || wide < high;
      const r = tall ? Math.min(wide * 0.36, high * 0.24) : Math.min(high * 0.335, wide * 0.24);
      return { tall, r, cx: tall ? wide / 2 : wide * 0.39, cy: tall ? high * 0.42 : high * 0.5 };
    },
    // The yurt seen from inside: red poles run to the crown, the sky stands in the middle.
    build() {
      const { r, cx, cy } = circle.size();
      const far = Math.hypot(wide, high);
      const at = (radius, t) => `${f(cx + radius * Math.cos(t))} ${f(cy - radius * Math.sin(t))}`;
      const poles = Array.from({ length: 48 }, (_, i) => {
        const [t, w] = [(i + 0.5) * (PI / 24), 0.026];
        return `<path d="M${at(r * 1.2, t - w)}L${at(far, t - w * 1.15)}L${at(far, t + w * 1.15)}L${at(r * 1.2, t + w)}Z" fill="${i % 2 ? "#a8321f" : "#8f2717"}"/><path d="M${at(r * 1.2, t + w * 0.45)}L${at(far, t + w * 0.5)}" stroke="#e0694c" stroke-width="2" stroke-opacity=".55"/>`;
      }).join("");
      const bands = [1.62, 2.35].map((k) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * k)}" fill="none" stroke="#10213e" stroke-width="${f(r * 0.13)}" stroke-opacity=".9"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * k)}" fill="none" stroke="#f59e0b" stroke-width="${f(r * 0.05)}" stroke-dasharray="${f(r * 0.05)} ${f(r * 0.055)}"/>`).join("");
      // The carved diamonds of the rim are the marks of every 15°.
      const marks = Array.from({ length: 24 }, (_, i) => {
        const t = i * 15 * RAD;
        const big = i % 2 === 0;
        const w = big ? 0.052 : 0.03;
        return `<path d="M${at(r * 1.035, t)}L${at(r * 1.105, t + w)}L${at(r * 1.175, t)}L${at(r * 1.105, t - w)}Z" fill="${big ? "#fbbf24" : "#f6e3bd"}"/>`;
      }).join("");
      circle.base = `<defs><radialGradient id="felt" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="${f(far * 0.62)}"><stop offset=".3" stop-color="#fff1d6"/><stop offset="1" stop-color="#cfa974"/></radialGradient>
        <radialGradient id="shade" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="${f(far * 0.62)}"><stop offset=".35" stop-color="#2b0f08" stop-opacity="0"/><stop offset="1" stop-color="#2b0f08" stop-opacity=".62"/></radialGradient>
        <radialGradient id="sun"><stop offset="0" stop-color="#fff7d6"/><stop offset=".35" stop-color="#fde047" stop-opacity=".85"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient></defs>
        <rect width="${wide}" height="${high}" fill="url(#felt)"/>${poles}${bands}<rect width="${wide}" height="${high}" fill="url(#shade)"/>
        <circle cx="${f(cx)}" cy="${f(cy + r * 0.05)}" r="${f(r * 1.22)}" fill="#2b0f08" fill-opacity=".45"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.21)}" fill="#6d2413"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.19)}" fill="none" stroke="#a8482f" stroke-width="3"/>${marks}`;
      circle.sky = Array.from({ length: 46 }, (_, i) => { const [t, q] = [i * 2.39996, Math.sqrt((i + 0.6) / 47) * 0.95]; return `<circle cx="${f(cx + r * q * Math.cos(t))}" cy="${f(cy + r * q * Math.sin(t))}" r="${(0.8 + ((i * 7) % 5) * 0.32).toFixed(2)}"/>`; }).join("");
      const bar = (a, b, bend) => `M${at(r, a)}Q${f(cx + bend[0] * r)} ${f(cy + bend[1] * r)} ${at(r, b)}`;
      circle.ribs = [-0.16, 0, 0.16].flatMap((o) => [bar(0.785 + o, 3.927 - o, [0.12, 0.12]), bar(2.356 + o, 5.498 - o, [-0.12, 0.12])]).join("");
    },
    draw() {
      const { r, cx, cy } = circle.size();
      const t = circle.deg * RAD;
      const [sin, cos] = [Math.sin(t), Math.cos(t)];
      const [x, y] = [cx + r * cos, cy - r * sin];
      const day = (sin + 0.55) / 1.1; // the sky follows the sun: midday at 90°, night at 270°
      const large = circle.deg > 180 ? 1 : 0;
      const [ax, ay] = [cx + r * 0.27 * cos, cy - r * 0.27 * sin];
      const mid = (circle.deg / 2) * RAD;
      const size = Math.max(16, r * 0.105);
      return `${circle.base}
        <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${mix([12, 26, 58], [56, 152, 236], day)}"/>
        <g fill="#fff" opacity="${(1 - clamp(day * 1.6, 0, 1)).toFixed(2)}">${circle.sky}</g>
        <path d="${circle.ribs}" fill="none" stroke="#4a1a0e" stroke-opacity=".34" stroke-width="${f(r * 0.03)}"/>
        <path d="M${f(cx - r)} ${f(cy)}H${f(cx + r)}M${f(cx)} ${f(cy - r)}V${f(cy + r)}" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
        ${circle.deg ? `<path d="M${f(cx)} ${f(cy)}H${f(cx + r * 0.27)}A${f(r * 0.27)} ${f(r * 0.27)} 0 ${large} 0 ${f(ax)} ${f(ay)}Z" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-width="2"/>` : ""}
        <path d="M${f(cx)} ${f(cy)}L${f(x)} ${f(y)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
        <path d="M${f(cx)} ${f(cy)}H${f(x)}" stroke="#fbbf24" stroke-width="9" stroke-linecap="round"/>
        <path d="M${f(x)} ${f(cy)}V${f(y)}" stroke="#5eead4" stroke-width="9" stroke-linecap="round"/>
        ${Math.abs(sin) > 0.2 ? `<text x="${f(x + (cos < 0 ? -14 : 14))}" y="${f((cy + y) / 2 + 6)}" text-anchor="${cos < 0 ? "end" : "start"}" font-size="${f(size)}" fill="#99f6e4" stroke="#10213e" stroke-width="6">sin</text>` : ""}
        ${Math.abs(cos) > 0.2 ? `<text x="${f((cx + x) / 2)}" y="${f(cy + (sin < 0 ? -14 : size + 12))}" text-anchor="middle" font-size="${f(size)}" fill="#fde68a" stroke="#10213e" stroke-width="6">cos</text>` : ""}
        ${circle.deg > 20 ? `<text x="${f(cx + r * 0.43 * Math.cos(mid))}" y="${f(cy - r * 0.43 * Math.sin(mid) + 6)}" text-anchor="middle" font-size="${f(size)}" fill="#fff" stroke="#10213e" stroke-width="6">α</text>` : ""}
        <circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.3)}" fill="url(#sun)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(15, r * 0.1))}" fill="#fde047" stroke="#fff" stroke-width="4"/>`;
    },
    facts() {
      const t = circle.deg * RAD;
      const say = (fn, v) => (Math.abs(v) > 1e6 ? "∄" : /[/√]|^−?\d$/.test(T.exactText(fn, v)) ? T.exactText(fn, v) : T.number(v));
      return [["α", angleText(circle.deg)], ["sin α", say("sin", Math.sin(t)), "#0f766e"], ["cos α", say("cos", Math.cos(t)), "#b45309"], ["tg α", say("tg", Math.tan(t)), "#c2410c"]];
    },
    place(card) {
      const { tall, cx, cy, r } = circle.size();
      if (tall) Object.assign(card.style, { left: "50%", right: "auto", top: `${cy + r * 1.3}px`, transform: "translateX(-50%)" });
      else Object.assign(card.style, { left: `${Math.min(cx + r * 1.55, wide - 270)}px`, right: "auto", top: `${cy}px`, transform: "translateY(-50%)" });
    },
    move(x, y) {
      const { cx, cy } = circle.size();
      circle.set(Math.atan2(cy - y, x - cx) / RAD);
    },
    set(deg) {
      const next = (((Math.round(deg / 5) * 5) % 360) + 360) % 360;
      const step = Math.round(deg / 15) * 15;
      circle.deg = Math.abs(step - deg) < 4 ? (step + 360) % 360 : next;
    },
    controls: () => `<button type="button" data-turn="-15">−${angleText(15)}</button><button type="button" data-turn="15">+${angleText(15)}</button>`,
    press(button) { circle.set(circle.deg + Number(button.dataset.turn)); },
    ok: () => mission.ok(circle.deg)
  };

  /* ==================== Qala: the right triangle ==================== */
  const fortress = {
    h: 30,
    d: 60,
    base: "",
    missions: [
      () => fortress.angle(45), () => fortress.height(), () => fortress.angle(30), () => fortress.height(), () => fortress.angle(60)
    ],
    angle(a) {
      // Only heights that are seen under this angle from some whole number of metres.
      const seen = (h, d) => Math.round(Math.atan(h / d) / RAD) === a;
      fortress.h = pick([24, 26, 28, 30, 32, 34, 36, 38, 40].filter((h) => Array.from({ length: 71 }, (_, i) => i + 10).some((d) => seen(h, d))));
      fortress.d = a === 60 ? 70 : 20;
      return { say: (t) => t.stand(a), ok: () => seen(fortress.h, fortress.d) };
    },
    height() {
      fortress.h = pick([21, 24, 27, 33, 36, 39, 42]);
      fortress.d = pick([30, 40, 50, 60]);
      return { say: (t) => t.measure, ask: true, ok: () => { const typed = Number($("reply")?.value.trim().replace(",", ".") || NaN); return Math.abs(typed - fortress.h) <= 0.6; } };
    },
    size() {
      const tall = wide < 760 || wide < high;
      const ground = high * (tall ? 0.66 : 0.76);
      const foot = wide * (tall ? 0.7 : 0.72);
      return { tall, ground, foot, unit: Math.min((foot - 26) / 82, (ground - high * (tall ? 0.27 : 0.2)) / 44) };
    },
    build() {
      const { ground, foot, unit } = fortress.size();
      const [w, top] = [wide - foot + 40, ground - fortress.h * unit];
      const dune = (y, rise, color, shift) => `<path d="M0 ${f(y)}Q${f(wide * (0.2 + shift))} ${f(y - rise)} ${f(wide * (0.45 + shift))} ${f(y)}T${wide} ${f(y - rise * 0.3)}V${high}H0Z" fill="${color}"/>`;
      // Clay walls in ribs, narrow windows and a toothed top, as in the fortresses of ancient Khorezm.
      const tooth = Math.max(10, unit * 2.6);
      const teeth = Array.from({ length: Math.ceil(w / tooth / 2) }, (_, i) => `M${f(foot + i * tooth * 2)} ${f(top + tooth)}v${f(-tooth)}h${f(tooth)}v${f(tooth)}z`).join("");
      const ribs = Array.from({ length: Math.ceil(w / (tooth * 1.5)) }, (_, i) => `<rect x="${f(foot + i * tooth * 1.5)}" y="${f(top + tooth * 1.9)}" width="${f(tooth * 0.7)}" height="${f(ground - top - tooth * 1.9)}" fill="#a86430" fill-opacity=".5"/>`).join("");
      const holes = Array.from({ length: Math.ceil(w / (tooth * 3)) }, (_, i) => `<path d="M${f(foot + tooth * (1.1 + i * 3))} ${f(top + tooth * 4.6)}v${f(-tooth * 1.1)}l${f(tooth * 0.3)} ${f(-tooth * 0.5)}l${f(tooth * 0.3)} ${f(tooth * 0.5)}v${f(tooth * 1.1)}z" fill="#4a2411"/>`).join("");
      fortress.base = `<defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#1d4ed8"/><stop offset=".45" stop-color="#7cb8f5"/><stop offset=".78" stop-color="#ffe2ae"/></linearGradient><linearGradient id="clay" x2="1" y2="0"><stop stop-color="#d99a5b"/><stop offset="1" stop-color="#b0692f"/></linearGradient></defs>
        <rect width="${wide}" height="${high}" fill="url(#dusk)"/><circle cx="${f(wide * 0.17)}" cy="${f(ground - high * 0.2)}" r="${f(high * 0.075)}" fill="#fff3c4"/><circle cx="${f(wide * 0.17)}" cy="${f(ground - high * 0.2)}" r="${f(high * 0.12)}" fill="#fff3c4" fill-opacity=".3"/>
        ${dune(ground - 4, high * 0.13, "#eab776", 0)}${dune(ground, high * 0.06, "#e0a35c", 0.2)}
        <rect x="${f(foot)}" y="${f(top + tooth * 0.98)}" width="${f(w)}" height="${f(ground - top - tooth * 0.98)}" fill="url(#clay)"/><path d="${teeth}" fill="#d99a5b"/>${ribs}<rect x="${f(foot)}" y="${f(top + tooth * 1.5)}" width="${f(w)}" height="${f(tooth * 0.32)}" fill="#7c431d"/>${holes}
        <rect y="${f(ground)}" width="${wide}" height="${f(high - ground)}" fill="#cf8b45"/><path d="M0 ${f(ground + 26)}Q${f(wide * 0.3)} ${f(ground + 8)} ${f(wide * 0.6)} ${f(ground + 30)}T${wide} ${f(ground + 24)}V${high}H0Z" fill="#bd7836"/>`;
      fortress.drawn = fortress.h;
    },
    draw() {
      if (fortress.drawn !== fortress.h) fortress.build();
      const { ground, foot, unit } = fortress.size();
      const [x, top] = [foot - fortress.d * unit, ground - fortress.h * unit];
      const a = Math.atan(fortress.h / fortress.d);
      const arc = Math.min(74, fortress.d * unit * 0.5);
      const size = clamp(wide * 0.02, 17, 26);
      const tag = (tx, ty, text, color, anchor = "middle") => `<text x="${f(tx)}" y="${f(ty)}" text-anchor="${anchor}" font-size="${f(size)}" fill="${color}" stroke="#10213e" stroke-width="7">${text}</text>`;
      const person = size * 2.1;
      return `${fortress.base}
        <path d="M${f(x)} ${f(ground)}L${f(foot)} ${f(top)}V${f(ground)}Z" fill="#2563eb" fill-opacity=".2"/>
        <path d="M${f(x)} ${f(ground)}L${f(foot)} ${f(top)}" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/>
        <path d="M${f(foot)} ${f(ground)}V${f(top)}" stroke="#5eead4" stroke-width="8" stroke-linecap="round"/>
        <path d="M${f(x)} ${f(ground)}H${f(foot)}" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/>
        <path d="M${f(foot - 18)} ${f(ground)}v-18h18" fill="none" stroke="#fff" stroke-width="3"/>
        <path d="M${f(x + arc)} ${f(ground)}A${f(arc)} ${f(arc)} 0 0 0 ${f(x + arc * Math.cos(a))} ${f(ground - arc * Math.sin(a))}L${f(x)} ${f(ground)}Z" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="3"/>
        ${tag(x + (arc + 34) * Math.cos(a / 2), ground - (arc + 34) * Math.sin(a / 2) + 8, `${Math.round(a / RAD)}°`, "#fff")}
        ${tag((x + foot) / 2, ground + size + 14, `d = ${fortress.d} m`, "#fde68a")}
        ${tag(foot + 14, (ground + top) / 2 + 8, mission?.ask && !waiting ? "h = ?" : `h = ${fortress.h} m`, "#99f6e4", "start")}
        <g transform="translate(${f(x)} ${f(ground)}) scale(${(person / 44).toFixed(3)})"><ellipse cy="1" rx="22" ry="4" fill="#5b2f12" fill-opacity=".35"/>
          <path d="M-17 0-13-21M-9 0-13-21" stroke="#10213e" stroke-width="3.5" stroke-linecap="round"/><path d="M-20-20q0-17 7-17t7 17z" fill="#1d4ed8"/><path d="M-13-31 1-25" stroke="#1d4ed8" stroke-width="4.5" stroke-linecap="round"/><path d="M-19.5-21h13" stroke="#fbbf24" stroke-width="2.5"/>
          <circle cx="-13" cy="-41" r="5.5" fill="#f2c79b"/><path d="M-19-42.5q0-8 6-8t6 8z" fill="#10213e"/><path d="M-18.5-43.5h11" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="2 1.5"/>
          <path d="M4-24 0 0M4-24 9 0M4-24 4 0" stroke="#4a2411" stroke-width="2.2" stroke-linecap="round"/><path d="M-1-28 10-${f(28 + 11 * Math.sin(a))}" stroke="#10213e" stroke-width="5" stroke-linecap="round"/></g>
        <circle cx="${f(x)}" cy="${f(ground)}" r="24" fill="#fff" fill-opacity=".22"/><circle cx="${f(x)}" cy="${f(ground)}" r="10" fill="#fff" stroke="#f59e0b" stroke-width="5"/>`;
    },
    facts() {
      const a = Math.atan(fortress.h / fortress.d);
      const list = [["α", `${Math.round(a / RAD)}°`], ["d", `${fortress.d} m`, "#b45309"], ["tg α", `${near((fortress.h / fortress.d) * 100, Math.round((fortress.h / fortress.d) * 100)) ? "" : "≈ "}${T.number(fortress.h / fortress.d)}`, "#c2410c"]];
      if (!mission?.ask || waiting) list.push(["d · tg α", `${fortress.h} m`, "#0f766e"]);
      return list;
    },
    place(card) {
      Object.assign(card.style, fortress.size().tall ? { left: "8px", right: "auto", top: "118px", transform: "none" } : { left: "14px", right: "auto", top: "92px", transform: "none" });
    },
    move(x) {
      const { foot, unit } = fortress.size();
      fortress.d = clamp(Math.round((foot - x) / unit), 10, 80);
    },
    controls: () => `<button type="button" data-step="1">←</button><button type="button" data-step="-1">→</button>${mission?.ask ? `<input type="text" id="reply" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="${TEXT[lang].height}" aria-label="${TEXT[lang].height}">` : ""}`,
    press(button) { fortress.d = clamp(fortress.d + Number(button.dataset.step), 10, 80); },
    ok: () => mission.ok()
  };

  /* ==================== Tolqın: y = a sin(kx + φ) ==================== */
  const height = ({ a, k, c }, x) => a * Math.sin(k * x + (c * PI) / 12);
  const sameWave = (p, q) => Array.from({ length: 25 }, (_, i) => i / 4).every((x) => near(height(p, x), height(q, x)));
  const sea = {
    wave: { a: 1, k: 1, c: 0 },
    aim: null,
    boat: 0,
    base: "",
    missions: [["a"], ["k"], ["c"], ["a", "k"], ["a", "k", "c"]].map((free) => () => {
      sea.wave = { a: 1, k: 1, c: 0 };
      do {
        sea.aim = { a: 1, k: 1, c: 0 };
        if (free.includes("a")) sea.aim.a = pick([0.5, 1.5, 2, 2.5]);
        if (free.includes("k")) sea.aim.k = pick([2, 3]);
        if (free.includes("c")) sea.aim.c = pick([-6, -4, -3, 3, 4, 6]);
      } while (sameWave(sea.wave, sea.aim));
      return { say: (t) => t.wave, ok: () => sameWave(sea.wave, sea.aim) };
    }),
    size() {
      const tall = wide < 760 || wide < high;
      const left = tall ? -0.85 : -PI / 2;
      const right = tall ? 2 * PI + 0.2 : 3 * PI;
      return { tall, left, right, sx: wide / (right - left), y0: high * (tall ? 0.46 : 0.55), sy: Math.min(high * (tall ? 0.075 : 0.105), 92) };
    },
    build() {
      const { y0 } = sea.size();
      const bird = (x, y, s) => `<path d="M${f(x)} ${f(y)}q${8 * s}-${8 * s} ${14 * s} 0q${6 * s}-${8 * s} ${14 * s} 0" fill="none" stroke="#10213e" stroke-width="3" stroke-linecap="round"/>`;
      sea.base = `<defs><linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#1e3a8a"/><stop offset=".4" stop-color="#7c6fd0"/><stop offset=".72" stop-color="#fda57d"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#14b8a6"/><stop offset="1" stop-color="#0b2f52"/></linearGradient></defs>
        <rect width="${wide}" height="${high}" fill="url(#dawn)"/><circle cx="${f(wide * 0.74)}" cy="${f(y0 - high * 0.13)}" r="${f(high * 0.18)}" fill="#ffe9b8" fill-opacity=".3"/><circle cx="${f(wide * 0.74)}" cy="${f(y0 - high * 0.13)}" r="${f(high * 0.105)}" fill="#fff1c9"/>
        ${bird(wide * 0.55, high * 0.24, 1)}${bird(wide * 0.6, high * 0.29, 0.7)}${bird(wide * 0.3, high * 0.27, 0.8)}
        <path d="M0 ${f(y0 - 8)}q${f(wide * 0.12)}-${f(high * 0.07)} ${f(wide * 0.24)} 0t${f(wide * 0.3)} 0H0z" fill="#6b5b95" fill-opacity=".65"/>`;
    },
    draw() {
      const { left, right, sx, sy, y0 } = sea.size();
      const px = (x) => (x - left) * sx;
      const path = (wave, step = 6) => Array.from({ length: Math.ceil(wide / step) + 1 }, (_, i) => `${i * step} ${f(y0 - sy * height(wave, left + (i * step) / sx))}`).join("L");
      const swell = (up, speed, long, high0) => `M${Array.from({ length: Math.ceil(wide / 16) + 1 }, (_, i) => `${i * 16} ${f(y0 + up + high0 * Math.sin(i * 16 * long + clock * speed))}`).join("L")}L${wide + 16} ${high}H0Z`;
      const bx = px(sea.boat);
      const by = y0 - sy * height(sea.wave, sea.boat);
      const slope = Math.atan((sy * sea.wave.a * sea.wave.k * Math.cos(sea.wave.k * sea.boat + (sea.wave.c * PI) / 12)) / sx) / RAD;
      const own = path(sea.wave);
      const size = clamp(wide * 0.014, 14, 19);
      const marks = Array.from({ length: 9 }, (_, i) => (i - 1) * (PI / 2)).filter((x) => px(x) > 16 && px(x) < wide - 16).map((x) => `<path d="M${f(px(x))} ${f(y0 - 6)}v12" stroke="#fff" stroke-width="3"/>${near(x, 0) ? "" : `<text x="${f(px(x))}" y="${f(y0 + 28)}" text-anchor="middle" font-size="${f(size)}" fill="#fff" stroke="#0b2f52" stroke-width="5">${angleText(x / RAD)}</text>`}`).join("");
      const rows = [-2, -1, 1, 2].map((v) => `<path d="M${f(px(0) - 6)} ${f(y0 - v * sy)}h12" stroke="#fff" stroke-width="3"/><text x="${f(px(0) - 12)}" y="${f(y0 - v * sy + 6)}" text-anchor="end" font-size="${f(size)}" fill="#fff" stroke="#0b2f52" stroke-width="5">${T.number(v)}</text>`).join("");
      return `${sea.base}<path d="${swell(4, 0.5, 0.012, 9)}" fill="#0f766e" fill-opacity=".55"/>
        <path d="M${own}L${wide + 6} ${high}H0Z" fill="url(#water)" fill-opacity=".93"/><path d="${swell(sy * 2.9, 0.8, 0.017, 8)}" fill="#0b3a5e" fill-opacity=".5"/>
        <path d="M0 ${f(y0)}H${wide}M${f(px(0))} ${f(y0 - sy * 2.9)}V${f(y0 + sy * 2.9)}" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>${marks}${rows}
        <path d="M${path(sea.aim)}" fill="none" stroke="#10213e" stroke-opacity=".35" stroke-width="9"/><path d="M${path(sea.aim)}" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/>
        <path d="M${own}" fill="none" stroke="#fff" stroke-width="5"/>
        <g transform="translate(${f(bx)} ${f(by)}) rotate(${f(-slope * 0.75)}) scale(${clamp(sy / 62, 0.62, 1.15).toFixed(2)})"><path d="M0-12V-86" stroke="#4a2411" stroke-width="5"/><path d="M5-84Q52-56 40-20H5z" fill="#fff"/><path d="M5-62Q36-50 44-40" fill="none" stroke="#2563eb" stroke-width="6"/><path d="M-5-74Q-34-44-30-20h25z" fill="#fef3c7"/><path d="M0-86l20-7-20-7z" fill="#f59e0b"/>
          <path d="M-48-14H52Q42 12 20 12H-26Q-42 10-48-14Z" fill="#8f2717"/><path d="M-46-9H49" stroke="#fbbf24" stroke-width="4" stroke-dasharray="7 5"/></g>`;
    },
    facts() {
      const { a, k, c } = sea.wave;
      const shift = c ? ` ${c < 0 ? "−" : "+"} ${angleText(Math.abs(c) * 15)}` : "";
      const speed = k === 1 ? "x" : `${k}x`;
      return [["y =", `${a === 1 ? "" : `${T.number(a)} `}sin${shift ? `(${speed}${shift})` : ` ${speed}`}`]];
    },
    place(card) {
      Object.assign(card.style, sea.size().tall ? { left: "8px", right: "auto", top: "104px", transform: "none" } : { left: "14px", right: "auto", top: "92px", transform: "none" });
    },
    tick(dt) {
      const { left, right } = sea.size();
      sea.boat += dt * 0.55;
      if (sea.boat > right + 0.4) sea.boat = left - 0.4;
    },
    move(x) {
      const { left, sx } = sea.size();
      sea.boat = left + x / sx;
    },
    controls: () => `<div class="sliders">${[["a", "a", 0.5, 3, 0.5], ["k", "k", 1, 3, 1], ["c", "φ", -12, 12, 1]].map(([key, sign, min, max, step]) => `<label class="s-${key}"><span>${sign}</span><output></output><input type="range" data-wave="${key}" min="${min}" max="${max}" step="${step}" value="${sea.wave[key]}" aria-label="${sign}"></label>`).join("")}</div>`,
    slide(input) { sea.wave[input.dataset.wave] = Number(input.value); },
    after() {
      for (const input of $("playbar").querySelectorAll("input[data-wave]")) {
        const { wave } = input.dataset;
        input.style.setProperty("--done", `${((input.value - input.min) / (input.max - input.min)) * 100}%`);
        input.previousElementSibling.textContent = wave === "c" ? angleText(sea.wave.c * 15) : T.number(sea.wave[wave]);
      }
    },
    ok: () => mission.ok()
  };

  /* ==================== Shared by the scenes ==================== */
  const SCENES = { shanaraq: circle, qala: fortress, tolqin: sea };
  const STAR = '<path d="m12 1.8 3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/>';

  function paint() {
    if (!scene || !wide) return;
    $("world").innerHTML = scene.draw();
    const facts = scene.facts();
    const text = facts.map(([label, value, color]) => `<dt${color ? ` style="--c:${color}"` : ""}>${label}</dt><dd${color ? ` style="--c:${color}"` : ""}>${value}</dd>`).join("");
    if ($("facts").innerHTML !== text) $("facts").innerHTML = text;
    scene.after?.();
  }
  function frame(now) {
    running = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    clock += dt;
    if (!drag) scene?.tick?.(dt);
    paint();
    if (scene?.tick && !still) wake();
  }
  function wake() {
    if (!running && scene) running = requestAnimationFrame(frame);
  }
  function resize() {
    if (!scene) return;
    [wide, high] = [$("scene").clientWidth, $("scene").clientHeight];
    if (!wide) return;
    $("world").setAttribute("viewBox", `0 0 ${wide} ${high}`);
    scene.build();
    scene.place($("facts"));
    wake();
  }
  function words(state = "") {
    const t = TEXT[lang];
    $("mission").className = `mission ${state}`;
    $("goal").textContent = state === "right" ? (stars() === COUNT ? t.all : t.right) : mission.say(t);
    $("world").setAttribute("aria-label", t[name]);
    $("stars").setAttribute("aria-label", `${stars()} / ${COUNT}`);
    $("stars").innerHTML = Array.from({ length: COUNT }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < stars() ? "on" : ""}${state === "right" && i === stars() - 1 ? " new" : ""}">${STAR}</svg>`).join("");
  }
  function bar() {
    const t = TEXT[lang];
    $("playbar").innerHTML = `${scene.controls()}<button type="button" class="check" data-check>${t.check}</button>`;
  }
  function next() {
    waiting = 0;
    // After five stars the missions go on, in any order.
    mission = scene.missions[stars() < COUNT ? stars() : Math.floor(Math.random() * COUNT)]();
    words();
    bar();
    wake();
  }
  function confetti() {
    if (still) return;
    const colors = ["#2563eb", "#0d9488", "#f59e0b", "#db2777", "#fde047"];
    const box = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    box.setAttribute("style", "position:absolute;inset:0;width:100%;height:100%;pointer-events:none");
    box.innerHTML = Array.from({ length: 70 }, (_, i) => `<rect class="confetti" style="animation-delay:${(Math.random() * 0.7).toFixed(2)}s" x="${f(Math.random() * wide)}" y="-30" width="${8 + (i % 3) * 4}" height="14" rx="2" fill="${colors[i % 5]}"/>`).join("");
    $("scene").append(box);
    setTimeout(() => box.remove(), 3300);
  }
  function check() {
    if (waiting) return;
    if (!scene.ok()) {
      chime([220, 185]);
      words();
      void $("mission").offsetWidth; // restarts the shake
      words("wrong");
      return;
    }
    const before = stars();
    if (before < COUNT) {
      done = { ...done, [name]: before + 1 };
      try { localStorage.setItem(STORE, JSON.stringify(done)); } catch { /* Not kept. */ }
    }
    const last5 = before === COUNT - 1;
    waiting = setTimeout(next, last5 ? 3400 : 1700);
    chime(last5 ? [523, 659, 784, 1047, 1319] : [523, 659, 784]);
    words("right");
    if (last5) confetti();
    wake();
  }

  function place(event) {
    const box = $("world").getBoundingClientRect();
    scene.move(event.clientX - box.left, event.clientY - box.top);
    wake();
  }
  $("world").addEventListener("pointerdown", (event) => {
    if (drag || event.button !== 0 || waiting) return;
    event.preventDefault();
    drag = event.pointerId;
    try { $("world").setPointerCapture(drag); } catch { /* The pointer is already gone. */ }
    place(event);
  });
  $("world").addEventListener("pointermove", (event) => { if (drag === event.pointerId) place(event); });
  for (const type of ["pointerup", "pointercancel"]) $("world").addEventListener(type, (event) => { if (drag === event.pointerId) drag = null; });
  $("playbar").addEventListener("click", ({ target }) => {
    const button = target.closest("button");
    if (!button) return;
    if ("check" in button.dataset) check();
    else if (!waiting) { scene.press(button); wake(); }
  });
  $("playbar").addEventListener("input", ({ target }) => { if (target.dataset.wave && !waiting) { scene.slide(target); wake(); } });
  $("playbar").addEventListener("keydown", (event) => { if (event.key === "Enter" && event.target.id === "reply") check(); });
  $("sound").addEventListener("click", () => {
    loud = !loud;
    $("sound").setAttribute("aria-pressed", String(loud));
    chime([659]);
  });
  new ResizeObserver(resize).observe($("scene"));

  root.KAALabTrigScenes = {
    has: (key) => key in SCENES,
    title: (key, language) => TEXT[language][key],
    open(key) {
      clearTimeout(waiting);
      name = key;
      scene = SCENES[key];
      next();
      requestAnimationFrame(resize);
    },
    close() { clearTimeout(waiting); waiting = 0; scene = null; drag = null; },
    language(language) {
      lang = language;
      $("sound").title = TEXT[lang].sound;
      $("sound").setAttribute("aria-label", TEXT[lang].sound);
      if (scene) { words(); bar(); wake(); }
    },
    get degrees() { return degrees; },
    turnUnit() { degrees = !degrees; words(); bar(); wake(); },
    peek: () => ({ circle, fortress, sea, mission })
  };
})(window);
