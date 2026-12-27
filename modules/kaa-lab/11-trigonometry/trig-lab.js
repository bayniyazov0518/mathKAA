/**
 * MathKAA KAALab — trigonometry laboratory: the board.
 * One picture for everything: the circle on the left and the graph on the right share the
 * vertical axis, so a height on the circle is the same height on the graph.
 * Everything on the board can be dragged; sliders and the play button move the same numbers.
 */
(function () {
  "use strict";

  const T = window.KAALabTrig;
  const PI = Math.PI;
  const $ = (id) => document.getElementById(id);
  const [lab, stage, board] = [$("lab"), $("stage"), $("board")];
  const TEXT = {
    kaa: { title: "Trigonometriya", function: "Funkciya", equation: "Teńleme", inequality: "Teńsizlik", play: "Háreketlendiriw", reset: "Baslanǵısh hal", full: "Tolıq ekran", unit: "Gradus yamasa radian", board: "Birlik sheńber hám grafik", k: "x aldındaǵı san", a: "Amplituda", c: "Oń-shepke jılısıw", d: "Joqarı-tómenge jılısıw", m: "Salıstırılatuǵın san" },
    uz: { title: "Trigonometriya", function: "Funksiya", equation: "Tenglama", inequality: "Tengsizlik", play: "Harakatlantirish", reset: "Boshlang‘ich holat", full: "To‘liq ekran", unit: "Gradus yoki radian", board: "Birlik aylana va grafik", k: "x oldidagi son", a: "Amplituda", c: "O‘ngga-chapga siljish", d: "Yuqoriga-pastga siljish", m: "Solishtiriladigan son" },
    ru: { title: "Тригонометрия", function: "Функция", equation: "Уравнение", inequality: "Неравенство", play: "Оживить", reset: "Вернуть в начало", full: "Во весь экран", unit: "Градусы или радианы", board: "Единичная окружность и график", k: "Число перед x", a: "Амплитуда", c: "Сдвиг вправо-влево", d: "Сдвиг вверх-вниз", m: "Число для сравнения" }
  };
  const KS = [[1, 2], [1, 1], [2, 1], [3, 1]];
  const START = { a: 1, k: 1, c: 0, d: 0, m: 0.5, x: PI / 6 };

  const s = { mode: "function", fn: "sin", sign: ">", degrees: false, playing: false, ...START };
  let lang = "kaa";
  let view = null; // sizes of the current picture, used by dragging too
  let range = 1.4; // half of the visible height, in units; glides to its goal
  let sweep = 0;
  let last = 0;
  let queued = false;
  let drag = null;

  const isLine = () => s.fn === "tg" || s.fn === "ctg";
  const limit = () => (isLine() ? 2 : 1.25); // how far m goes
  const k = () => KS[s.k];
  const kx = (x) => (x * k()[0]) / k()[1];
  const free = () => s.mode === "function";
  const angle = () => kx(s.x) + s.c * PI;
  const y = (x) => (free() ? s.a * T.value(s.fn, kx(x) + s.c * PI) + s.d : T.value(s.fn, kx(x)));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ---------- Text of numbers ---------- */
  function angleText(t) {
    if (s.degrees) return `${T.number((t * 180) / PI, 0)}°`;
    for (const d of [1, 2, 3, 4, 6, 12]) {
      const n = Math.round((t / PI) * d);
      if (Math.abs((n / d) * PI - t) < 1e-6) return T.piText(T.fraction(n, d));
    }
    return T.number(t);
  }
  const kText = () => ["½x", "x", "2x", "3x"][s.k];
  function signed(value, text) {
    return value === 0 ? "" : ` ${value < 0 ? "−" : "+"} ${text}`;
  }
  function taskText() {
    if (!free()) return `${s.fn} ${kText()} ${s.mode === "equation" ? "=" : s.sign} ${T.exactText(s.fn, s.m)}`;
    const shift = signed(s.c, angleText(Math.abs(s.c) * PI));
    const inside = shift ? `(${kText()}${shift})` : ` ${kText()}`;
    return `y = ${s.a === 1 ? "" : `${T.number(s.a)} `}${s.fn}${inside}${signed(s.d, T.number(Math.abs(s.d)))}`;
  }
  // The value at the moving point: "sin π/6 = 1/2".
  function valueText() {
    const plain = s.a === 1 && s.d === 0;
    const value = plain ? T.value(s.fn, angle()) : y(s.x);
    if (Math.abs(T.value(s.fn, angle())) > 1e6) return `${s.fn} ${angleText(angle())}: ∄`;
    const text = plain ? T.exactText(s.fn, value) : T.number(value);
    const exact = /[/√]/.test(text) || Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
    return `${plain ? `${s.fn} ${angleText(angle())}` : `x = ${angleText(s.x)}, y`} ${exact ? "=" : "≈"} ${text}`;
  }
  // In degrees π becomes 180°, so the written answer changes too.
  function answerText(text) {
    if (!s.degrees) return `${text}${/πn/.test(text) ? ", n ∈ ℤ" : ""}`;
    const degrees = text.replace(/(\d*)π(n?)(?:\/(\d+))?/g, (_, n, letter, d) => `${T.number(((n || 1) * 180) / (d || 1), 1)}°${letter && "·n"}`);
    return `${degrees}${/n/.test(degrees.replace(/arcsin/g, "")) ? ", n ∈ ℤ" : ""}`;
  }

  /* ---------- The picture ---------- */
  const f = (v) => v.toFixed(1);
  const line = (x1, y1, x2, y2, cls) => `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}"/>`;
  const dot = (x, y0, r, cls = "dot") => `<circle class="${cls}" cx="${f(x)}" cy="${f(y0)}" r="${r}"/>`;
  const label = (x, y0, text, cls = "", anchor = "middle") => `<text class="${cls}" x="${f(x)}" y="${f(y0)}" text-anchor="${anchor}">${text}</text>`;
  function arc(cx, cy, r, from, to, close = false) {
    const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 0.06));
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const t = from + ((to - from) * i) / steps;
      return `${f(cx + r * Math.cos(t))} ${f(cy - r * Math.sin(t))}`;
    });
    return `${close ? `M${f(cx)} ${f(cy)}L` : "M"}${points.join("L")}${close ? "Z" : ""}`;
  }

  // Writes next to the circle. Tangent's own line leaves the circle at the same angle, so its labels step aside.
  function outside(t, gap, text, cls) {
    const v = view;
    const at = t + (isLine() ? 26 / v.radius : 0);
    const side = Math.cos(at);
    const far = v.radius + gap;
    const wide = text.length * 9;
    const x = v.cx + far * side;
    const [least, most] = side > 0.2 ? [4, v.W - wide - 4] : side < -0.2 ? [wide + 4, v.W] : [wide / 2, v.W - wide / 2];
    return label(clamp(x, least, most), v.cy - v.shift - far * Math.sin(at) + 6, text, cls, side > 0.2 ? "start" : side < -0.2 ? "end" : "middle");
  }

  function layout() {
    const [W, H] = [stage.clientWidth, stage.clientHeight];
    const tall = W < 1000 && H > W * 0.85;
    const [top, bottom] = [tall ? 50 : 66, 58];
    if (tall) {
      const part = (H - top - bottom) * 0.54;
      const r = Math.min(part / 2 - 14, W / 2 - 34);
      return { W, H, tall, cx: W / 2, cy: top + part / 2, circle: r, box: W / 2 - 6, x0: 12, x1: W - 12, y0: top + part + (H - top - bottom - part) / 2 + 2, half: (H - top - bottom - part) / 2 - 14 };
    }
    // The circle's radius is the height divided by the range, and must stay left of the graph.
    const half = Math.min((H - top - bottom) / 2, W * 0.27);
    const box = Math.min(half, W * 0.21);
    const middle = top + (H - top - bottom) / 2;
    return { W, H, tall, cx: box + 20, cy: middle, circle: half, box, x0: box * 2 + 56, x1: W - 18, y0: middle, half };
  }
  const goal = () => {
    if (isLine()) return free() ? Math.max(2.2, Math.min(3.4, Math.abs(s.d) + 2.2)) : 2.25;
    return free() ? Math.max(1.3, s.a + Math.abs(s.d) + 0.2) : 1.4;
  };

  function measure() {
    const v = layout();
    v.unit = v.half / range;
    // On a wide screen the circle and the graph have one scale, on a phone each has its own.
    v.radius = v.tall ? Math.min(v.circle / (isLine() ? 2 : free() ? 1.05 : 1.25), v.circle) : Math.min(v.unit * (free() ? s.a : 1), 9999);
    v.shift = free() && !v.tall ? s.d * v.unit : 0;
    const width = v.x1 - v.x0;
    const span = clamp((width / 150) * PI, 2.5 * PI, 5 * PI);
    v.left = span < 3.2 * PI ? -PI / 4 : -span / 2;
    v.scale = width / span;
    v.px = (x) => v.x0 + (x - v.left) * v.scale;
    v.py = (value) => v.y0 - value * v.unit;
    v.right = v.left + span;
    return v;
  }

  // A piece of the graph from x = a to x = b, broken where tangent runs away.
  function curve(a, b, fn = y) {
    const v = view;
    const steps = Math.max(2, Math.ceil(((b - a) * v.scale) / 2));
    const edge = range * 1.6;
    let path = "";
    let pen = false;
    let before = 0;
    for (let i = 0; i <= steps; i++) {
      const x = a + ((b - a) * i) / steps;
      const value = fn(x);
      const jump = pen && isLine() && value * before < 0 && Math.abs(value - before) > range;
      if (!Number.isFinite(value) || Math.abs(value) > edge * 6 || jump) pen = false;
      else {
        const shown = clamp(value, -edge, edge);
        path += `${pen ? "L" : "M"}${f(v.px(x))} ${f(v.py(shown))}`;
        pen = true;
      }
      before = value;
    }
    return path;
  }

  function axes() {
    const v = view;
    const parts = [];
    const quarter = PI / 2;
    const roomy = v.scale * quarter > 46;
    for (let i = Math.ceil(v.left / quarter); i * quarter <= v.right; i++) {
      const x = v.px(i * quarter);
      parts.push(line(x, v.y0 - v.half, x, v.y0 + v.half, i === 0 ? "axis" : "grid"));
      if (i !== 0 && (roomy || i % 2 === 0) && x < v.x1 - 12 && x > v.x0 + 12) parts.push(label(x, v.y0 + 20, angleText(i * quarter)));
    }
    const step = range > 2.6 ? 2 : 1;
    for (let i = -Math.floor(range); i <= range; i++) {
      if (i === 0 || i % step) continue;
      parts.push(line(v.x0, v.py(i), v.x1, v.py(i), "grid"));
      parts.push(label(v.px(0) - 8, v.py(i) + 5, T.number(i), "", "end"));
    }
    parts.push(line(v.x0, v.y0, v.x1, v.y0, "axis"));
    const cy = v.cy - v.shift;
    parts.push(line(v.cx - v.box, cy, v.cx + v.box, cy, "axis"), line(v.cx, v.cy - Math.min(v.circle, v.box), v.cx, v.cy + Math.min(v.circle, v.box), "axis"));
    parts.push(`<circle class="round" cx="${f(v.cx)}" cy="${f(cy)}" r="${f(v.radius)}"/>`);
    if (s.fn === "tg") parts.push(line(v.cx + v.radius, v.cy - v.circle, v.cx + v.radius, v.cy + v.circle, "thin"));
    if (s.fn === "ctg") parts.push(line(v.cx - v.box, cy - v.radius, v.cx + v.box, cy - v.radius, "thin"));
    return parts.join("");
  }

  function drawFunction() {
    const v = view;
    const t = angle();
    const [cx, cy, r] = [v.cx, v.cy - v.shift, v.radius];
    const [px, py] = [cx + r * Math.cos(t), cy - r * Math.sin(t)];
    const value = T.value(s.fn, t);
    const out = [`<path class="angle" d="${arc(cx, cy, r * 0.24, 0, t % (2 * PI), true)}"/>`];
    const seen = Math.abs(value) < 12;
    const [mx, my] = [v.px(s.x), v.py(clamp(y(s.x), -range * 1.6, range * 1.6))];
    let from = null; // where the height leaves the circle for the graph

    if (s.fn === "sin") {
      out.push(line(cx, cy, px, cy, "thin"), line(px, cy, px, py, "value"));
      from = [px, py];
    } else if (s.fn === "cos") {
      out.push(line(px, cy, px, py, "thin"), line(cx, cy, px, cy, "value"));
      const turn = value >= 0 ? [0, PI / 2] : [PI, 1.5 * PI];
      if (!v.tall) out.push(`<path class="link" d="${arc(cx, cy, Math.abs(px - cx), ...turn)}"/>`);
      from = [cx, cy - r * value];
    } else if (seen && s.fn === "tg") {
      out.push(line(cx, cy, cx + r, cy - r * value, "thin"), line(px, py, cx, cy, "thin"), line(cx + r, cy, cx + r, cy - r * value, "value"));
      from = [cx + r, cy - r * value];
    } else if (seen) {
      const end = cx + r * value;
      out.push(line(cx, cy, end, cy - r, "thin"), line(px, py, cx, cy, "thin"), line(cx, cy - r, end, cy - r, "value"));
      const turn = value >= 0 ? [0, PI / 2] : [PI, 1.5 * PI];
      if (!v.tall) out.push(line(end, cy - r, end, cy, "link"), `<path class="link" d="${arc(cx, cy, Math.abs(r * value), ...turn)}"/>`);
      from = [cx, cy - r * value];
    }

    const changed = s.a !== 1 || s.k !== 1 || s.c !== 0 || s.d !== 0;
    if (changed) out.push(`<path class="ghost" clip-path="url(#graph)" d="${curve(v.left, v.right, (x) => T.value(s.fn, x))}"/>`);
    out.push(`<path class="curve" clip-path="url(#graph)" d="${curve(v.left, v.right)}"/>`, `<path class="strong" clip-path="url(#graph)" d="${curve(Math.min(0, s.x), Math.max(0, s.x))}"/>`);
    if (from && !v.tall && Math.abs(y(s.x)) < range * 1.5) out.push(line(...from, mx, my, "link"));
    out.push(line(mx, v.y0, mx, my, "thin"));
    out.push(dot(cx + 0, cy, 4, "handle"), line(cx, cy, px, py, "ray"), dot(px, py, 22, "halo"), dot(px, py, 11, "handle"));
    if (Math.abs(y(s.x)) < range * 1.5) out.push(dot(mx, my, 9));
    // The labels stay outside the circle, next to the point.
    out.push(outside(t, 24, angleText(t), "big"));
    return out.join("");
  }

  // Where the line "= m" meets the circle: the angles between 0 and 2π.
  function turns(answer) {
    const all = [];
    for (const root of answer.roots) {
      const t = kx(root);
      const turn = T.period(s.fn) === 1 || Math.abs(kx(answer.step) - PI) < 1e-6 ? PI : 2 * PI;
      for (let i = 0; i < (2 * PI) / turn - 1e-9; i++) all.push(t + i * turn);
    }
    return all;
  }
  function levelLines() {
    const v = view;
    const [cx, cy, r] = [v.cx, v.cy, v.radius];
    const parts = [line(v.x0, v.py(s.m), v.x1, v.py(s.m), "level")];
    if (s.fn === "sin") parts.push(line(cx - v.box, cy - r * s.m, v.tall ? cx + v.box : v.x0, cy - r * s.m, "level"));
    if (s.fn === "cos") parts.push(line(cx + r * s.m, cy - Math.min(v.circle, r * 1.4), cx + r * s.m, cy + Math.min(v.circle, r * 1.4), "level"));
    if (isLine()) {
      const [ex, ey] = s.fn === "tg" ? [r, -r * s.m] : [r * s.m, -r];
      const long = r / Math.hypot(ex, ey);
      parts.push(line(cx + ex, cy + ey, cx - ex * long, cy - ey * long, "level"));
      parts.push(s.fn === "tg" ? line(cx + r, cy, cx + ex, cy + ey, "value") : line(cx, cy - r, cx + ex, cy + ey, "value"));
    }
    return parts.join("");
  }
  function knob() {
    const v = view;
    const r = v.radius;
    const at = { sin: [v.cx, v.cy - r * s.m], cos: [v.cx + r * s.m, v.cy], tg: [v.cx + r, v.cy - r * s.m], ctg: [v.cx + r * s.m, v.cy - r] }[s.fn];
    return [at, [v.x1 - 16, v.py(s.m)]].map(([x, y0]) => dot(x, y0, 20, "halo") + dot(x, y0, 10, "handle")).join("");
  }
  function repeats(answer, run) {
    const v = view;
    const points = answer.roots ?? [answer.from];
    const wide = (answer.to ?? 0) - (answer.from ?? 0);
    for (const point of points) {
      const first = Math.ceil((v.left - point - wide) / answer.step - 1e-6);
      for (let n = first; point + n * answer.step <= v.right + 1e-6; n++) run(point + n * answer.step, n);
    }
  }
  function rootMarks(answer, cls = "dot") {
    const v = view;
    const [marks, labels] = [[], []];
    const xs = [];
    repeats(answer, (x) => {
      if (x < v.left) return;
      xs.push(x);
      marks.push(line(v.px(x), v.py(s.m), v.px(x), v.y0, "thin"), dot(v.px(x), v.py(s.m), 9, cls), dot(v.px(x), v.y0, 5, cls));
    });
    xs.sort((a, b) => a - b);
    // A label only where it is a round angle and has room.
    let end = -Infinity;
    for (const x of xs) {
      const text = angleText(x);
      const wide = text.length * 9 + 8;
      const px = v.px(x);
      if ((!s.degrees && !/π|^0$/.test(text)) || px - wide / 2 < end || px + wide / 2 > v.W) continue;
      labels.push(label(px, s.m >= 0 ? v.y0 + 40 : v.y0 - 14, text, "named"));
      end = px + wide / 2;
    }
    return marks.join("") + labels.join("");
  }
  function circleMarks(angles, cls = "dot") {
    const v = view;
    return angles.map((t) => {
      const [x, y0] = [v.cx + v.radius * Math.cos(t), v.cy - v.radius * Math.sin(t)];
      const inTurn = ((t % (2 * PI)) + 2 * PI) % (2 * PI);
      const text = angleText(inTurn);
      const named = s.degrees || /π|^0$/.test(text);
      return line(v.cx, v.cy, x, y0, "ray") + dot(x, y0, 10, cls) + (named ? outside(t, 20, text, "named") : "");
    }).join("");
  }
  function drawEquation(answer) {
    const v = view;
    return `<path class="curve" clip-path="url(#graph)" d="${curve(v.left, v.right)}"/>` + levelLines() + circleMarks(turns(answer)) + rootMarks(answer) + knob();
  }
  function drawInequality(answer) {
    const v = view;
    const out = [`<path class="curve" clip-path="url(#graph)" d="${curve(v.left, v.right)}"/>`];
    const marks = [];
    const full = answer.kind === "all" || answer.kind === "except";
    const pieces = [];
    if (full) pieces.push([v.left, v.right]);
    if (answer.kind === "interval") repeats(answer, (x) => pieces.push([x, x + answer.to - answer.from]));
    for (const [a, b] of pieces) {
      const [from, to] = [Math.max(a, v.left), Math.min(b, v.right)];
      if (to <= from) continue;
      out.push(`<rect class="area" x="${f(v.px(from))}" y="${f(v.y0 - v.half)}" width="${f(v.px(to) - v.px(from))}" height="${f(v.half * 2)}"/>`);
      const inner = isLine() ? 1e-4 : 0;
      out.push(`<path class="strong" clip-path="url(#graph)" d="${curve(from + inner, to - inner)}"/>`, line(v.px(from), v.y0, v.px(to), v.y0, "strong"));
      if (full) continue;
      [[a, answer.closed[0]], [b, answer.closed[1]]].forEach(([x, closed]) => {
        if (x >= v.left && x <= v.right) marks.push(dot(v.px(x), v.y0, 7, closed ? "dot" : "open"));
      });
    }
    const [cx, cy, r] = [v.cx, v.cy, v.radius];
    if (full) out.push(`<circle class="strong" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>`);
    if (answer.kind === "interval") {
      const [a, b] = [kx(answer.from), kx(answer.to)];
      for (const turn of T.period(s.fn) === 1 ? [0, PI] : [0]) {
        out.push(`<path class="area" d="${arc(cx, cy, r, a + turn, b + turn, true)}"/>`, `<path class="strong" d="${arc(cx, cy, r, a + turn, b + turn)}"/>`);
        marks.push(circleMarks([a + turn], answer.closed[0] ? "dot" : "open"), circleMarks([b + turn], answer.closed[1] ? "dot" : "open"));
      }
    }
    if (answer.roots) marks.push(circleMarks(turns(answer), answer.kind === "points" ? "dot" : "open"), rootMarks(answer, answer.kind === "points" ? "dot" : "open"));
    return out.join("") + levelLines() + marks.join("") + knob();
  }

  function draw() {
    if (!stage.clientWidth) return;
    view = measure();
    let picture;
    let answer = "";
    if (free()) { picture = drawFunction(); answer = valueText(); }
    else {
      const solved = s.mode === "equation" ? T.solveEquation(s.fn, s.m, k()) : T.solveInequality(s.fn, s.sign, s.m, k());
      picture = s.mode === "equation" ? drawEquation(solved) : drawInequality(solved);
      answer = answerText(solved.text);
    }
    board.setAttribute("viewBox", `0 0 ${view.W} ${view.H}`);
    board.innerHTML = `<clipPath id="graph"><rect x="0" y="${f(view.y0 - view.half)}" width="${view.W}" height="${f(view.half * 2)}"/></clipPath>${axes()}${picture}`;
    $("task").textContent = taskText();
    $("answer").textContent = answer;
    for (const input of $("sliders").querySelectorAll("input")) {
      const name = input.dataset.name;
      if (Number(input.value) !== s[name]) input.value = s[name];
      input.previousElementSibling.textContent = { a: T.number(s.a), k: ["½", "1", "2", "3"][s.k], c: angleText(s.c * PI), d: T.number(s.d), m: T.exactText(s.fn, s.m) }[name];
    }
  }

  /* ---------- Movement ---------- */
  function frame(now) {
    queued = false;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const away = goal() - range;
    range = Math.abs(away) < 0.004 ? goal() : range + away * Math.min(1, dt * 9 + 0.02);
    if (s.playing && !drag) {
      if (free()) {
        s.x += (dt * 1.3 * k()[1]) / k()[0];
        if (view && s.x > view.right) s.x = view.left;
      } else {
        sweep += dt * 0.7;
        s.m = limit() * Math.sin(sweep);
      }
    }
    draw();
    if (s.playing || range !== goal()) ask();
  }
  function ask() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  function play(on) {
    s.playing = on;
    if (on) sweep = Math.asin(clamp(s.m / limit(), -1, 1));
    $("play").setAttribute("aria-pressed", String(on));
    ask();
  }
  // Pulls a number to the round values, so exact answers are easy to reach.
  function snapLevel(m) {
    const hit = T.exactValues(s.fn).find(([v]) => Math.abs(v - m) < (isLine() ? 0.05 : 0.025));
    return clamp(hit ? hit[0] : Math.round(m * 100) / 100, -limit(), limit());
  }
  function snapAngle(t) {
    const near = Math.round(t / (PI / 12)) * (PI / 12);
    return Math.abs(near - t) < 0.045 ? near : t;
  }

  /* ---------- Dragging on the board ---------- */
  function place(event) {
    const box = board.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  }
  function move(event) {
    const v = view;
    const [x, y0] = place(event);
    if (free()) {
      if (drag.circle) {
        const t = Math.atan2(v.cy - v.shift - y0, x - v.cx);
        let step = t - drag.t;
        step -= 2 * PI * Math.round(step / (2 * PI));
        drag.t = t;
        drag.angle += step;
        s.x = ((snapAngle(drag.angle) - s.c * PI) * k()[1]) / k()[0];
        // Past the edge of the graph the point goes on from the other side.
        const turn = (2 * PI * k()[1]) / k()[0];
        while (s.x > v.right) { s.x -= turn; drag.angle -= 2 * PI; }
        while (s.x < v.left) { s.x += turn; drag.angle += 2 * PI; }
      } else s.x = clamp(snapAngle(v.left + (x - v.x0) / v.scale), v.left, v.right);
    } else if (!drag.circle) s.m = snapLevel((v.y0 - y0) / v.unit);
    else s.m = snapLevel(s.fn === "sin" || s.fn === "tg" ? (v.cy - y0) / v.radius : (x - v.cx) / v.radius);
    ask();
  }
  board.addEventListener("pointerdown", (event) => {
    if (drag || !view || event.button !== 0) return;
    event.preventDefault();
    const [x, y0] = place(event);
    const circle = view.tall ? y0 < view.y0 - view.half - 8 : x < view.x0 - 12;
    if (s.playing) play(false);
    drag = { id: event.pointerId, circle, t: angle(), angle: angle() };
    try { board.setPointerCapture(event.pointerId); } catch { /* The pointer is already gone. */ }
    move(event);
  });
  board.addEventListener("pointermove", (event) => { if (drag?.id === event.pointerId) move(event); });
  for (const name of ["pointerup", "pointercancel"]) {
    board.addEventListener(name, (event) => { if (drag?.id === event.pointerId) drag = null; });
  }

  /* ---------- Controls ---------- */
  const SLIDERS = {
    a: { min: 0.5, max: 3, step: 0.5 }, k: { min: 0, max: 3, step: 1 },
    c: { min: -1, max: 1, step: 1 / 12 }, d: { min: -2, max: 2, step: 0.5 }, m: { step: 0.01 }
  };
  const SYMBOL = { a: "a", k: "k", c: "φ", d: "d", m: "m" };
  function controls() {
    const t = TEXT[lang];
    document.title = t.title;
    lab.dataset.fn = s.fn;
    board.setAttribute("aria-label", t.board);
    for (const button of $("modes").children) {
      button.textContent = t[button.dataset.mode];
      button.setAttribute("aria-pressed", String(button.dataset.mode === s.mode));
    }
    for (const button of $("functions").children) button.setAttribute("aria-pressed", String(button.dataset.fn === s.fn));
    for (const button of $("signs").children) button.setAttribute("aria-pressed", String(button.dataset.sign === s.sign));
    $("signs").hidden = s.mode !== "inequality";
    $("unit").textContent = s.degrees ? "°" : "π";
    for (const id of ["play", "reset", "full", "unit"]) {
      $(id).title = t[id];
      $(id).setAttribute("aria-label", t[id]);
    }
    const names = free() ? ["a", "k", "c", "d"] : ["m", "k"];
    $("sliders").innerHTML = names.map((name) => {
      const { min = -limit(), max = limit(), step } = SLIDERS[name];
      return `<label title="${t[name]}"><span>${SYMBOL[name]}</span><output></output><input type="range" data-name="${name}" min="${min}" max="${max}" step="${step}" aria-label="${t[name]}"></label>`;
    }).join("");
    for (const input of $("sliders").querySelectorAll("input")) input.value = s[input.dataset.name];
    ask();
  }
  $("sliders").addEventListener("input", ({ target }) => {
    const name = target.dataset.name;
    const value = Number(target.value);
    if (name === "m") {
      if (s.playing) play(false);
      s.m = snapLevel(value);
    } else s[name] = name === "c" ? Math.round(value * 12) / 12 : value;
    ask();
  });
  function choose(id, key) {
    $(id).addEventListener("click", ({ target }) => {
      const next = target.closest("button")?.dataset[key === "fn" ? "fn" : key];
      if (!next) return;
      s[key] = next;
      s.m = clamp(s.m, -limit(), limit());
      if (key !== "sign" && s.playing) sweep = Math.asin(clamp(s.m / limit(), -1, 1));
      controls();
    });
  }
  choose("modes", "mode");
  choose("functions", "fn");
  choose("signs", "sign");
  $("play").addEventListener("click", () => play(!s.playing));
  $("reset").addEventListener("click", () => { Object.assign(s, START); play(false); controls(); });
  $("unit").addEventListener("click", () => { s.degrees = !s.degrees; controls(); });
  $("full").addEventListener("click", () => {
    const done = document.fullscreenElement ? document.exitFullscreen() : lab.requestFullscreen?.();
    done?.catch(() => {});
  });

  new ResizeObserver(ask).observe(stage);
  window.KAALabShared.init((state) => { lang = state.lang; controls(); });
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play(true);
  window.KAALabTrigBoard = { state: s, redraw: ask };
})();
