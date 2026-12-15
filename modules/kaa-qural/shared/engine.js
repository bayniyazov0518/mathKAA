function startTool(n) {
  const app = document.getElementById("app");
  const current = KAA_TOOLS.find((entry) => entry.number === n);
  const tool = window.KAAQuralLegacyTools?.[current?.id] || current;
  if (!app || !tool) return;
  const q = new URLSearchParams(location.search);
  let lang = ["kaa", "uz", "ru"].includes(q.get("lang")) ? q.get("lang") : "kaa";
  document.documentElement.lang = lang;
  document.body.classList.toggle("dark", q.get("theme") === "dark");

  const tr = (a, b, c) => [a, b, c][["kaa", "uz", "ru"].indexOf(lang)];
  const inIframe = window.parent !== window;

  app.innerHTML = `
    <div class="bar">
      <div>
        <div class="brand"><b>K</b><b>A</b><b>A</b>${tool.name.slice(3)}</div>
        <small id="kqToolSub">${tool.title[lang]} · ${tool.id}</small>
      </div>
      <div class="row">
        ${inIframe ? "" : '<a href="../index.html">KAAQural</a>'}
        <button id="full" type="button" aria-label="Fullscreen">⛶</button>
      </div>
    </div>
    <section class="panel workspace" id="work"></section>`;

  app.querySelector("#full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.().catch(() => {});

  window.addEventListener("message", (e) => {
    const validOrigin = !e.origin || location.protocol === "file:" || e.origin === "null" || e.origin === location.origin;
    if (!validOrigin || !e.data || typeof e.data !== "object") return;
    if (e.data.type === "KAAQURAL_THEME" && ["light", "dark"].includes(e.data.theme)) {
      document.body.classList.toggle("dark", e.data.theme === "dark");
    } else if (e.data.type === "KAAQURAL_SET_LANG" && ["kaa", "uz", "ru"].includes(e.data.lang)) {
      lang = e.data.lang;
      document.documentElement.lang = lang;
      const sub = document.getElementById("kqToolSub");
      if (sub) sub.textContent = `${tool.title[lang]} · ${tool.id}`;
    }
  });

  const w = app.querySelector("#work");
  const el = (tag, txt, parent = w) => {
    const e = document.createElement(tag);
    if (txt !== undefined) e.textContent = txt;
    parent.append(e);
    return e;
  };
  const btn = (txt, fn, parent = w) => {
    const b = el("button", txt, parent);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const row = () => {
    const r = el("div");
    r.className = "row";
    return r;
  };
  const out = () => {
    const r = el("div");
    r.className = "output";
    r.setAttribute("aria-live", "polite");
    return r;
  };
  const num = (labelTxt, value, parent = w, step = "any") => {
    const l = el("label", labelTxt, parent);
    const i = el("input", undefined, l);
    i.type = "number";
    i.step = step;
    i.value = value;
    return i;
  };
  const txt = (value = "", parent = w) => {
    const e = el("textarea", undefined, parent);
    e.value = value;
    return e;
  };
  const lines = (e) => e.value.split("\n").map((s) => s.trim()).filter(Boolean);
  const go = tr("Baslaw", "Boshlash", "Начать");
  const reset = tr("Qayta baslaw", "Qayta boshlash", "Сброс");
  const add = tr("Qosıw", "Qo‘shish", "Добавить");
  const calc = tr("Esaplaw", "Hisoblash", "Вычислить");
  const check = tr("Tekseriw", "Tekshirish", "Проверить");
  const good = tr("Durıs!", "To‘g‘ri!", "Верно!");
  const bad = tr("Qayta sınap kóriń", "Qayta urinib ko‘ring", "Попробуйте ещё");
  const invalid = tr("Mánislerdi tekseriń", "Qiymatlarni tekshiring", "Проверьте значения");
  const sample = tr(
    "Aydos\nAziza\nDaniyar\nMadina",
    "Aziz\nAziza\nDoniyor\nMadina",
    "Алексей\nАнна\nДанияр\nМадина"
  );

  const nums = (...a) => a.every((i) => i.value.trim() !== "" && Number.isFinite(+i.value));
  const cleanNum = (v) => (Math.abs(v) < 1e-12 ? 0 : +v.toPrecision(12));
  const rng = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const mix = (a) => {
    const res = [...a];
    for (let i = res.length - 1; i > 0; i--) {
      const j = rng(0, i);
      [res[i], res[j]] = [res[j], res[i]];
    }
    return res;
  };

  function svg() {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 600 320");
    s.setAttribute("class", "drawing");
    w.append(s);
    return s;
  }
  function shape(s, t, a) {
    const e = document.createElementNS(s.namespaceURI, t);
    Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v));
    s.append(e);
    return e;
  }
  function line(s, x1, y1, x2, y2, c = "#64748b", sw = 2) {
    return shape(s, "line", { x1, y1, x2, y2, stroke: c, "stroke-width": sw });
  }
  function label(s, x, y, text) {
    const e = shape(s, "text", { x, y, fill: "currentColor", "font-size": 14, "text-anchor": "middle" });
    e.textContent = text;
  }
  function grid(s) {
    s.replaceChildren();
    for (let i = 0; i <= 600; i += 25) line(s, i, 0, i, 320, "#94a3b833", 1);
    for (let i = 10; i <= 320; i += 25) line(s, 0, i, 600, i, "#94a3b833", 1);
    line(s, 0, 160, 600, 160);
    line(s, 300, 0, 300, 320);
  }

  if (typeof upgradeTool === "function" && upgradeTool(n, w, tr)) return;

  // QR-001 (Timer & Stopwatch), QR-008 (45-min Lesson Timer)
  if (n === 1 || n === 8) {
    const r = row();
    const m = num(tr("Minut", "Daqiqa", "Минуты"), n === 8 ? 45 : 5, r);
    const mode = el("select", undefined, r);
    [tr("Keri sanaw", "Teskari sanoq", "Обратный отсчёт"), tr("Sekundomer", "Sekundomer", "Секундомер")].forEach((s, i) => {
      const o = el("option", s, mode);
      o.value = i;
    });
    const o = out();
    let start = null, elapsed = 0, limit = (n === 8 ? 45 : 5) * 60000, timer = null;

    function render() {
      const ms = elapsed + (start === null ? 0 : Date.now() - start);
      const left = mode.value === "0" ? Math.max(0, limit - ms) : ms;
      const t = Math.floor(left / 1000);
      o.textContent = String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
      if (mode.value === "0" && left === 0 && timer !== null) {
        clearInterval(timer);
        timer = null;
        start = null;
        elapsed = limit;
      }
    }
    function clear() {
      clearInterval(timer);
      timer = null;
      start = null;
      elapsed = 0;
      limit = Math.max(0, +m.value || 0) * 60000;
      render();
    }
    btn(go, () => {
      if (start !== null) return;
      if (mode.value === "0" && elapsed >= limit) clear();
      start = Date.now();
      timer = setInterval(render, 100);
    }, r);
    btn(tr("Toqtatıw", "To‘xtatish", "Пауза"), () => {
      if (start !== null) {
        elapsed += Date.now() - start;
        start = null;
        clearInterval(timer);
        timer = null;
        render();
      }
    }, r);
    btn(reset, clear, r);
    m.onchange = mode.onchange = clear;

    if (n === 8) {
      el("p", tr("Sabaq basqıshları (minut)", "Dars bosqichlari (daqiqa)", "Этапы урока (минуты)"));
      const a = txt("5\n10\n20\n10");
      const z = el("p");
      a.oninput = () => {
        z.textContent = "Σ = " + lines(a).reduce((s, x) => s + (+x || 0), 0) + " / 45";
      };
      a.oninput();
    }
    window.addEventListener("pagehide", () => { if (timer !== null) clearInterval(timer); }, { once: true });
    clear();
    return;
  }

  // QR-003 (Group Maker), QR-007 (Class Seating Grid)
  if (n === 3 || n === 7) {
    const a = txt(sample);
    const r = row();
    const k = num(tr("Toparlar sanı", "Guruhlar soni", "Число групп"), 2, r, 1);
    const o = el("div");
    btn(go, () => {
      const v = lines(a);
      const count = Math.min(v.length, Math.max(1, Math.floor(+k.value) || 1));
      o.replaceChildren();
      if (!count) return;
      const groups = Array.from({ length: count }, () => []);
      (n === 3 ? mix(v) : v).forEach((s, i) => groups[i % count].push(s));
      groups.forEach((g, i) => {
        const p = el("div", undefined, o);
        p.className = "panel";
        el("strong", (i + 1) + ": " + g.join(" · "), p);
      });
    }, r);
    return;
  }

  // QR-004 (Team Scoreboard)
  if (n === 4) {
    const a = txt("Algebra\nGeometriya\nPifagor\nEvklid");
    const o = el("div");
    function build() {
      o.replaceChildren();
      lines(a).forEach((t) => {
        const r = el("div", undefined, o);
        r.className = "panel row";
        let score = 0;
        el("strong", t, r);
        const v = el("strong", "0", r);
        [-1, 1, 5].forEach((d) =>
          btn((d > 0 ? "+" : "") + d, () => {
            score = Math.max(0, score + d);
            v.textContent = score;
          }, r)
        );
      });
    }
    btn(reset, build);
    build();
    return;
  }

  // QR-005 (Noise Level Meter)
  if (n === 5) {
    const o = out();
    let stream = null, ac = null, raf = null;
    const note = el("p", tr("Audio jazılmaydı. Tek salıstırmalı signal.", "Audio yozilmaydi. Faqat nisbiy signal.", "Без записи звука. Только относительный уровень."));
    function stop() {
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      ac?.close().catch(() => {});
      stream = null;
      ac = null;
      o.textContent = "—";
    }
    const r = row();
    btn(go, async () => {
      if (stream) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        ac = new AudioContext();
        const an = ac.createAnalyser();
        an.fftSize = 1024;
        ac.createMediaStreamSource(stream).connect(an);
        const data = new Float32Array(an.fftSize);
        function loop() {
          an.getFloatTimeDomainData(data);
          const rms = Math.sqrt(data.reduce((s, x) => s + x * x, 0) / data.length);
          o.textContent = Math.min(100, Math.round(rms * 200)) + " / 100";
          raf = requestAnimationFrame(loop);
        }
        loop();
      } catch {
        stop();
        note.textContent = tr("Mikrofon ruxsatı yamasa HTTPS kerek", "Mikrofon ruxsati yoki HTTPS kerak", "Нужно разрешение микрофона или HTTPS");
      }
    }, r);
    btn(tr("Toqtatıw", "To‘xtatish", "Стоп"), stop, r);
    window.addEventListener("pagehide", stop, { once: true });
    return;
  }

  // QR-009 (Scientific Calculator — fixed unary ops + float precision + division by zero)
  if (n === 9) {
    const r = row();
    const a = num("a", 2, r);
    const b = num("b", 3, r);
    const op = el("select", undefined, r);
    ["+", "−", "×", "÷", "aᵇ", "√a", "sin(a°)", "cos(a°)", "ln(a)"].forEach((t) => el("option", t, op));
    const o = out();
    const unaryIdx = new Set([5, 6, 7, 8]);
    function compute() {
      const idx = op.selectedIndex;
      if (!nums(a) || (!unaryIdx.has(idx) && !nums(b))) {
        o.textContent = invalid;
        return;
      }
      const x = +a.value, y = +b.value;
      if (idx === 3 && Math.abs(y) < 1e-15) {
        o.textContent = invalid + " (÷ 0)";
        return;
      }
      if (idx === 5 && x < 0) {
        o.textContent = invalid;
        return;
      }
      if (idx === 8 && x <= 0) {
        o.textContent = invalid;
        return;
      }
      const ops = [
        () => x + y,
        () => x - y,
        () => x * y,
        () => x / y,
        () => x ** y,
        () => Math.sqrt(x),
        () => Math.sin((x * Math.PI) / 180),
        () => Math.cos((x * Math.PI) / 180),
        () => Math.log(x)
      ];
      const v = ops[idx]();
      o.textContent = Number.isFinite(v) ? String(cleanNum(v)) : invalid;
    }
    btn(calc, compute, r);
    op.onchange = () => {
      b.parentElement.style.display = unaryIdx.has(op.selectedIndex) ? "none" : "inline-flex";
      compute();
    };
    compute();
    return;
  }

  // QR-010 (Unicode Math Formula Pad)
  if (n === 10) {
    const a = txt("a² + b² = c²");
    const r = row();
    const o = out();
    ["²", "³", "√", "∑", "∫", "π", "θ", "∞", "≤", "≥", "≠", "×", "÷", "α", "β", "Δ", "∈", "∅"].forEach((t) =>
      btn(t, () => {
        const i = a.selectionStart;
        a.setRangeText(t, i, a.selectionEnd, "end");
        a.focus();
        draw();
      }, r)
    );
    function draw() { o.textContent = a.value; }
    a.oninput = draw;
    draw();
    return;
  }

  // QR-011 (Linear Function Graph), QR-012 (Number Line), QR-022 (2D Vector)
  if (n === 11 || n === 12 || n === 22) {
    const r = row();
    const a = num(n === 11 ? "k" : "x", 2, r);
    const b = num(n === 11 ? "b" : "y", 1, r);
    if (n === 12) b.parentElement.style.display = "none";
    const s = svg();
    const o = el("p");
    function draw() {
      grid(s);
      if (!nums(a) || (n !== 12 && !nums(b))) {
        o.textContent = invalid;
        return;
      }
      const x = +a.value, y = +b.value;
      if (n === 11) {
        line(s, 0, 160 - 25 * (-12 * x + y), 600, 160 - 25 * (12 * x + y), "#2563eb", 3);
        const oxTxt = Math.abs(x) < 1e-9 ? (Math.abs(y) < 1e-9 ? "ℝ" : "∅") : `(${cleanNum(-y / x)}; 0)`;
        o.textContent = `y = ${x}x ${y < 0 ? "−" : "+"} ${Math.abs(y)} · OY: (0; ${y}) · OX: ${oxTxt}`;
      } else if (n === 12) {
        shape(s, "circle", { cx: 300 + 25 * x, cy: 160, r: 8, fill: "#2563eb" });
        o.textContent = `x = ${x}`;
      } else {
        line(s, 300, 160, 300 + 25 * x, 160 - 25 * y, "#0d9488", 4);
        shape(s, "circle", { cx: 300 + 25 * x, cy: 160 - 25 * y, r: 5, fill: "#0d9488" });
        o.textContent = `|v| = ${Math.hypot(x, y).toFixed(3)}`;
      }
      for (let j = -10; j <= 10; j += 2) label(s, 300 + j * 25, 180, j);
    }
    a.oninput = b.oninput = draw;
    draw();
    return;
  }

  // QR-013 (Fractions Bar Model)
  if (n === 13) {
    const r = row();
    const a = num("a", 3, r, 1);
    const b = num("b", 8, r, 1);
    const s = svg();
    const o = out();
    function draw() {
      s.replaceChildren();
      const x = +a.value, y = +b.value;
      if (!nums(a, b) || !Number.isInteger(x) || !Number.isInteger(y) || y < 1 || y > 40 || x < 0 || x > y) {
        o.textContent = invalid;
        return;
      }
      for (let i = 0; i < y; i++) {
        shape(s, "rect", {
          x: 30 + (i * 540) / y,
          y: 115,
          width: 540 / y - 2,
          height: 90,
          rx: 2,
          fill: i < x ? "#0d9488" : "#94a3b844"
        });
      }
      o.textContent = `${x}/${y} = ${((x / y) * 100).toFixed(2)}%`;
    }
    a.oninput = b.oninput = draw;
    draw();
    return;
  }

  // QR-014 (Length Converter — fixed IEEE-754 rounding)
  if (n === 14) {
    const r = row();
    const a = num("x", 1, r);
    const from = el("select", undefined, r);
    const to = el("select", undefined, r);
    const units = { mm: 0.001, cm: 0.01, m: 1, km: 1000 };
    Object.keys(units).forEach((u) => { el("option", u, from); el("option", u, to); });
    to.value = "m";
    from.value = "cm";
    const o = out();
    function draw() {
      o.textContent = nums(a) ? `${cleanNum((+a.value * units[from.value]) / units[to.value])} ${to.value}` : invalid;
    }
    a.oninput = from.onchange = to.onchange = draw;
    draw();
    return;
  }

  // QR-015, QR-046 (Linear Equation Solver)
  if (n === 15 || n === 46) {
    const r = row();
    const a = num("a", 2, r);
    const b = num("b", 3, r);
    const c = num("c", 9, r);
    const o = out();
    el("p", "ax + b = c");
    btn(calc, () => {
      if (!nums(a, b, c)) { o.textContent = invalid; return; }
      o.textContent = Math.abs(+a.value) < 1e-12
        ? (Math.abs(+b.value - +c.value) < 1e-12 ? "ℝ" : "∅")
        : `x = ${cleanNum((+c.value - +b.value) / +a.value)}`;
    }, r);
    return;
  }

  // QR-016 (2x2 Matrix Calculator)
  if (n === 16) {
    const a = txt("1 2\n3 4");
    const b = txt("5 6\n7 8");
    const o = out();
    function mat(t) {
      const z = lines(t).map((l) => l.split(/\s+/).map(Number));
      return z.length === 2 && z.every((r) => r.length === 2 && r.every(Number.isFinite)) ? z : null;
    }
    const r = row();
    ["A+B", "A×B", "det A"].forEach((s, k) =>
      btn(s, () => {
        const x = mat(a), y = mat(b);
        if (!x || (!y && k !== 2)) { o.textContent = invalid; return; }
        o.textContent = k === 2
          ? String(cleanNum(x[0][0] * x[1][1] - x[0][1] * x[1][0]))
          : x.map((v, i) => v.map((z, j) => cleanNum(k === 0 ? z + y[i][j] : v[0] * y[0][j] + v[1] * y[1][j])).join("    ")).join("\n");
      }, r)
    );
    return;
  }

  // QR-017, QR-018, QR-019, QR-020, QR-023 (Basic Geometry Tools)
  if ([17, 18, 19, 20, 23].includes(n)) {
    const r = row();
    const a = num(n === 19 ? "θ" : n === 18 ? "r" : "a", n === 19 ? 60 : n === 18 ? 4 : 5, r);
    const b = num(n === 23 ? "θ" : "b", n === 23 ? 35 : 3, r);
    if ([17, 18, 19].includes(n)) b.parentElement.style.display = "none";
    const s = svg();
    const o = el("p");
    function draw() {
      s.replaceChildren();
      if (!nums(a) || (![17, 18, 19].includes(n) && !nums(b))) {
        o.textContent = invalid;
        return;
      }
      const x = +a.value, y = +b.value;
      if (n === 17) {
        if (x < 0 || x > 20) { o.textContent = invalid; return; }
        shape(s, "rect", { x: 50, y: 120, width: 500, height: 60, rx: 5, fill: "#d9770633", stroke: "#d97706" });
        for (let i = 0; i <= 20; i++) {
          line(s, 50 + i * 25, 120, 50 + i * 25, 145);
          label(s, 50 + i * 25, 165, i);
        }
        line(s, 50, 95, 50 + x * 25, 95, "#2563eb", 5);
        o.textContent = "L = " + x;
      } else if (n === 18) {
        if (x <= 0 || x > 5) { o.textContent = invalid; return; }
        shape(s, "circle", { cx: 300, cy: 160, r: x * 25, fill: "#0d948811", stroke: "#0d9488", "stroke-width": 3 });
        line(s, 300, 160, 300 + x * 25, 160, "#2563eb", 3);
        o.textContent = `r = ${x} · C = ${(2 * Math.PI * x).toFixed(3)}`;
      } else if (n === 19) {
        if (x < 0 || x > 180) { o.textContent = invalid; return; }
        const t = (x * Math.PI) / 180;
        for (let i = 0; i <= 180; i += 10) {
          const ang = (i * Math.PI) / 180;
          line(s, 300 + 110 * Math.cos(ang), 240 - 110 * Math.sin(ang), 300 + 125 * Math.cos(ang), 240 - 125 * Math.sin(ang), "#64748b");
          if (i % 30 === 0) label(s, 300 + 145 * Math.cos(ang), 244 - 145 * Math.sin(ang), i);
        }
        line(s, 300, 240, 460, 240, "#2563eb", 3);
        line(s, 300, 240, 300 + 160 * Math.cos(t), 240 - 160 * Math.sin(t), "#0d9488", 4);
        o.textContent = x + "°";
      } else if (n === 20) {
        if (x <= 0 || y <= 0 || x > 12 || y > 8) { o.textContent = invalid; return; }
        shape(s, "rect", { x: 150, y: 55, width: x * 25, height: y * 25, fill: "#0d948833", stroke: "#0d9488", "stroke-width": 3 });
        o.textContent = `S = ${cleanNum(x * y)}; P = ${cleanNum(2 * (x + y))}`;
      } else {
        if (x <= 0 || x > 10) { o.textContent = invalid; return; }
        const t = (y * Math.PI) / 180, z = x * 12;
        const pts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([u,v,wc]) => [
          300 + z * (u * Math.cos(t) - wc * Math.sin(t)),
          160 + z * (v * 0.85 + (u * Math.sin(t) + wc * Math.cos(t)) * 0.4)
        ]);
        [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j]) => line(s, ...pts[i], ...pts[j], "#2563eb", 2));
        o.textContent = `V = ${cleanNum(x ** 3)}; S = ${cleanNum(6 * x * x)}`;
      }
    }
    a.oninput = b.oninput = draw;
    draw();
    return;
  }

  // QR-021 (Geoboard Polygon Lattice)
  if (n === 21) {
    const s = svg();
    let pts = [];
    function draw() {
      s.replaceChildren();
      for (let x = 50; x <= 550; x += 50) {
        for (let y = 35; y <= 285; y += 50) {
          shape(s, "circle", { cx: x, cy: y, r: 3, fill: "#94a3b8" });
        }
      }
      if (pts.length) {
        shape(s, "polygon", { points: pts.map((p) => p.join(",")).join(" "), fill: "#0d948833", stroke: "#0d9488", "stroke-width": 3 });
      }
      pts.forEach(([x, y]) => shape(s, "circle", { cx: x, cy: y, r: 6, fill: "#2563eb" }));
    }
    s.onclick = (e) => {
      const p = s.createSVGPoint();
      p.x = e.clientX;
      p.y = e.clientY;
      const z = p.matrixTransform(s.getScreenCTM().inverse());
      const x = Math.round(z.x / 50) * 50;
      const y = Math.round((z.y - 35) / 50) * 50 + 35;
      if (x >= 50 && x <= 550 && y >= 35 && y <= 285) {
        pts.push([x, y]);
        draw();
      }
    };
    btn(reset, () => { pts = []; draw(); });
    draw();
    return;
  }

  // QR-024 (Cuboid Surface & Volume)
  if (n === 24) {
    const r = row();
    const a = num("a", 5, r);
    const b = num("b", 3, r);
    const c = num("h", 4, r);
    const o = out();
    btn(calc, () => {
      o.textContent = nums(a, b, c) && [a, b, c].every((x) => +x.value > 0)
        ? `S = ${cleanNum(2 * (+a.value * +b.value + +b.value * +c.value + +a.value * +c.value))}\nV = ${cleanNum(+a.value * +b.value * +c.value)}`
        : invalid;
    }, r);
    return;
  }

  // QR-025 (Understanding Traffic Light)
  if (n === 25) {
    const o = el("div"), r = row();
    const names = [tr("Túsindim", "Tushundim", "Понял"), tr("Járdem kerek", "Yordam kerak", "Нужна помощь"), tr("Túsinbedim", "Tushunmadim", "Не понял")];
    const counts = names.map(() => 0);
    function draw() {
      o.replaceChildren();
      names.forEach((s, i) => {
        el("p", `${s}: ${counts[i]}`, o);
        const bar = el("div", undefined, o);
        bar.style.cssText = `height:12px;border-radius:8px;background:${["#0d9488", "#d97706", "#dc2626"][i]};width:${(counts[i] / Math.max(1, ...counts)) * 100}%`;
      });
    }
    names.forEach((s, i) => btn(s, () => { counts[i]++; draw(); }, r));
    btn(reset, () => { counts.fill(0); draw(); });
    draw();
    return;
  }

  // QR-031 (Word Cloud)
  if (n === 31) {
    const a = txt(tr("algebra geometriya funkciya matematika parabola algebra", "algebra geometriya funksiya matematika parabola algebra", "алгебра геометрия функция математика парабола алгебра"));
    const o = el("div");
    function draw() {
      o.replaceChildren();
      const words = a.value.toLowerCase().split(/\s+/).filter(Boolean);
      const m = new Map();
      words.forEach((x) => m.set(x, (m.get(x) || 0) + 1));
      m.forEach((v, k) => {
        const t = el("span", k + " ", o);
        t.style.fontSize = Math.min(48, 14 + v * 5) + "px";
        t.style.color = "#0d9488";
        t.style.fontWeight = "700";
      });
    }
    btn(add, draw);
    btn(reset, () => { o.replaceChildren(); });
    draw();
    return;
  }

  // QR-042 (Dice), QR-043 (Coin)
  if (n === 42 || n === 43) {
    const o = out(), p = el("p");
    const counts = n === 42 ? Array(6).fill(0) : [0, 0];
    btn(go, () => {
      const x = rng(0, counts.length - 1);
      counts[x]++;
      o.textContent = n === 42 ? ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][x] : [tr("Gerb", "Gerb", "Орёл"), tr("San", "Raqam", "Решка")][x];
      p.textContent = counts.map((v, i) => `${i + 1}: ${v}`).join("  ·  ");
    });
    btn(reset, () => { counts.fill(0); o.textContent = "—"; p.textContent = ""; });
    return;
  }

  // QR-044 (Math Function Machine)
  if (n === 44) {
    const r = row(), a = num("x", 3, r), k = num("k", 2, r), b = num("b", 5, r), o = out();
    const hide = el("input", undefined, r);
    hide.type = "checkbox";
    el("span", tr("Qaǵıydanı jasırıw", "Qoidani yashirish", "Скрыть правило"), r);
    function draw() {
      o.textContent = nums(a, k, b) ? `${a.value} → ${hide.checked ? "?" : k.value + "x + " + b.value} → ${cleanNum(+a.value * +k.value + +b.value)}` : invalid;
    }
    a.oninput = k.oninput = b.oninput = hide.onchange = draw;
    draw();
    return;
  }

  // QR-045 (Base-10 Math Blocks)
  if (n === 45) {
    const r = row(), a = num("100", 2, r, 1), b = num("10", 3, r, 1), c = num("1", 5, r, 1), s = svg(), o = out();
    function draw() {
      s.replaceChildren();
      if (!nums(a, b, c) || ![a, b, c].every((i) => Number.isInteger(+i.value) && +i.value >= 0 && +i.value <= 9)) {
        o.textContent = invalid;
        return;
      }
      for (let i = 0; i < +a.value; i++) shape(s, "rect", { x: 20 + (i % 3) * 48, y: 20 + Math.floor(i / 3) * 48, width: 42, height: 42, fill: "#2563eb" });
      for (let i = 0; i < +b.value; i++) shape(s, "rect", { x: 210 + i * 15, y: 20, width: 10, height: 85, fill: "#0d9488" });
      for (let i = 0; i < +c.value; i++) shape(s, "rect", { x: 400 + (i % 3) * 25, y: 20 + Math.floor(i / 3) * 25, width: 20, height: 20, fill: "#d97706" });
      o.textContent = 100 * +a.value + 10 * +b.value + +c.value;
    }
    a.oninput = b.oninput = c.oninput = draw;
    draw();
    return;
  }

  // QR-047 (Symmetry Ornament)
  if (n === 47) {
    const r = row(), a = num("n", 8, r, 1), s = svg();
    function draw() {
      s.replaceChildren();
      const v = +a.value;
      if (!Number.isInteger(v) || v < 3 || v > 30) return;
      for (let i = 0; i < v; i++) {
        const t = (i * 2 * Math.PI) / v;
        shape(s, "ellipse", { cx: 300, cy: 160, rx: 130, ry: 32, transform: `rotate(${(t * 180) / Math.PI} 300 160)`, stroke: i % 2 ? "#d97706" : "#0d9488", fill: "none", "stroke-width": 2 });
      }
    }
    a.oninput = draw;
    draw();
    return;
  }

  el("p", tr("Tez arada", "Tez orada", "Скоро"));
}
