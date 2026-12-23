/**
 * Juldızlı grafik: game page. All texts and levels come from levels.json.
 * Language: ?lang= and the platform's "setLang" message. Changing it keeps the current level.
 */
(async function () {
  "use strict";

  const G = window.GrafikMath;
  const $ = id => document.getElementById(id);
  const LANGS = ["kaa", "uz", "ru"];
  const SAVE_KEY = "mathkaa_oyin_grafik_v1";
  const query = new URLSearchParams(location.search);

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const systemTheme = () => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  function setTheme(theme) {
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  }
  if (!document.documentElement.dataset.theme) {
    setTheme([query.get("theme"), read("vm_theme")].find(v => v === "dark" || v === "light") || systemTheme());
  }

  let lang = LANGS.includes(query.get("lang")) ? query.get("lang") : "kaa";
  let data;
  try {
    const inline = $("game-data");
    data = inline ? JSON.parse(inline.textContent) : await (await fetch("levels.json")).json();
  } catch {
    $("feedback").textContent = {
      kaa: "Oyın maǵlıwmatı júklenbedi. Betti internet arqalı ashıp kóriń.",
      uz: "O‘yin ma’lumotlari yuklanmadi. Sahifani internet orqali ochib ko‘ring.",
      ru: "Данные игры не загрузились. Откройте страницу через интернет."
    }[lang];
    return;
  }

  const saved = (() => { try { return JSON.parse(read(SAVE_KEY)) || {}; } catch { return {}; } })();
  const best = saved.best && typeof saved.best === "object" ? saved.best : {};
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ best, last: level.id })); } catch { /* Progress is optional. */ } };

  let chapter, level, params;
  let tries = [];        // Parameter choices already launched on this level.
  let result = null;     // Result of the last finished launch.
  let flying = 0;        // Animation frame id.

  const escape = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const fill = (text, vars) => escape(text).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  // For innerHTML. Use raw() with textContent and setAttribute.
  const t = (key, vars = {}) => fill(data.ui[lang][key] ?? "", vars);
  const raw = (key, vars = {}) => (data.ui[lang][key] ?? "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  const key = p => JSON.stringify(p);

  /* ---------- Board ---------- */
  function starPath(cx, cy, r = 14) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
      d += `${i ? "L" : "M"}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`;
    }
    return `${d}Z`;
  }

  const clampY = y => Math.max(-30, Math.min(G.H + 30, y));
  const pathOf = pts => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${clampY(p.y).toFixed(1)}`).join("");

  function drawBoard() {
    const at = (x, y) => G.toBoard(chapter, G.starX(chapter, x), y);
    const pi = chapter.xUnit === "pi";
    const step = pi ? 0.5 : 1, edge = pi ? 2 : 8;
    let s = "";
    for (let x = -edge; x <= edge; x += step) {
      const p = at(x, 0);
      s += `<line class="grid" x1="${p.x}" x2="${p.x}" y1="0" y2="${G.H}"/>`;
      if (x && Math.abs(x) < edge && (pi || x % 2 === 0)) s += `<text class="tick" x="${p.x}" y="${p.y + 22}" text-anchor="middle">${G.xLabel(chapter, x)}</text>`;
    }
    for (let y = -G.Y_MAX; y <= G.Y_MAX; y++) {
      const p = at(0, y);
      s += `<line class="grid" x1="0" x2="${G.W}" y1="${p.y}" y2="${p.y}"/>`;
      if (y && Math.abs(y) < G.Y_MAX && y % 2 === 0) s += `<text class="tick" x="${p.x - 8}" y="${p.y + 5}" text-anchor="end">${G.num(y)}</text>`;
    }
    s += `<path class="axis" d="M0 240H638M629 234L638 240L629 246M320 480V2M314 11L320 2L326 11"/>
      <text x="${G.W - 16}" y="228"><tspan font-style="italic">x</tspan></text><text x="334" y="20"><tspan font-style="italic">y</tspan></text>`;

    tries.slice(0, result ? -1 : undefined).forEach(p => { s += `<path class="old" d="${pathOf(G.launch(chapter, level, p, 400).points)}"/>`; });

    level.obstacles.forEach(([x, y, r]) => {
      const c = at(x, y), R = r * G.UNIT;
      s += `<circle cx="${c.x}" cy="${c.y}" r="${R}" fill="var(--rock)"/>
        <path d="M${c.x + R * 0.5} ${c.y - R * 0.866}A${R} ${R} 0 1 1 ${c.x - R * 0.866} ${c.y + R * 0.5}A${R * 1.15} ${R * 1.15} 0 0 0 ${c.x + R * 0.5} ${c.y - R * 0.866}Z" fill="var(--rock-dark)"/>
        <circle cx="${c.x - R * 0.35}" cy="${c.y - R * 0.35}" r="${R * 0.2}" fill="var(--rock-dark)"/>
        <circle cx="${c.x + R * 0.12}" cy="${c.y + R * 0.02}" r="${R * 0.12}" fill="var(--rock-dark)"/>`;
    });

    s += `<path class="trail" id="trail" d="${result ? pathOf(result.points) : ""}"/>`;
    level.stars.forEach(([x, y], i) => {
      const c = at(x, y), st = result?.stars[i];
      s += `<path class="star${st ? (st.collected ? " got" : " missed") : ""}" data-star="${i}" d="${starPath(c.x, c.y)}"/>`;
      if ($("coords").checked) {
        const right = c.x < G.W - 150;
        s += `<text class="halo" x="${c.x + (right ? 18 : -18)}" y="${c.y - 12}" text-anchor="${right ? "start" : "end"}">(${G.xLabel(chapter, x)}; ${G.num(y)})</text>`;
      }
    });
    s += `<g id="ship" visibility="hidden"><path d="M16 0C8 -9 -4 -9 -11 -6L-6 0L-11 6C-4 9 8 9 16 0Z" fill="#fff"/><circle cx="4" cy="0" r="3" fill="#2563eb"/><path d="M-9 -4L-20 0L-9 4L-6 0Z" fill="#f59e0b"/></g>`;
    $("board").innerHTML = s;
    $("board").setAttribute("aria-label", raw("board", { s: level.stars.length, o: level.obstacles.length }));
  }

  /* ---------- Launch ---------- */
  function launch() {
    if (flying) return;
    if (tries.some(p => key(p) === key(params))) {
      $("feedback").innerHTML = `<p>${t("same")}</p>`;
      return;
    }
    result = null;
    drawBoard();
    const run = G.launch(chapter, level, params);
    tries.push({ ...params });

    // Constant speed along the visible curve, so steep graphs stay easy to follow.
    const pts = run.points.map(p => ({ x: p.x, y: clampY(p.y) }));
    const dist = [0];
    for (let i = 1; i < pts.length; i++) {
      const out = Math.abs(pts[i].y - 240) > 265;
      dist.push(dist[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) * (out ? 0.3 : 1));
    }
    const total = dist[dist.length - 1];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || total === 0) return finish(run);

    setControls(true);
    $("feedback").textContent = "";
    const ship = $("ship"), trail = $("trail");
    const duration = Math.min(3200, 900 + total * 2.2);
    ship.setAttribute("visibility", "visible");
    let begin = null, i = 0;
    const frame = now => {
      begin ??= now;
      const goal = Math.min(1, (now - begin) / duration) * total;
      while (i < pts.length - 1 && dist[i + 1] <= goal) i++;
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      trail.setAttribute("d", pathOf(pts.slice(0, i + 1)));
      ship.setAttribute("transform", `translate(${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
      run.stars.forEach((st, n) => {
        if (st.collected && G.toBoard(chapter, st.x, 0).x <= pts[i].x) document.querySelector(`[data-star="${n}"]`).classList.add("got");
      });
      if (goal < total) { flying = requestAnimationFrame(frame); return; }
      flying = 0;
      finish(run);
    };
    flying = requestAnimationFrame(frame);
  }

  function finish(run) {
    result = run;
    if (run.win) {
      best[level.id] = Math.max(best[level.id] || 0, Math.max(1, 4 - tries.length));
      save();
    }
    setControls(false);
    drawBoard();
    drawNav();
    drawFeedback();
  }

  function setControls(busy) {
    document.querySelectorAll("#params button, #params input, #launch").forEach(el => { el.disabled = busy; });
    const last = level === data.chapters.at(-1).levels.at(-1);
    $("launch").hidden = Boolean(result?.win);
    $("next").hidden = !result?.win || last;
  }

  /* ---------- Texts ---------- */
  /** One sentence on what the winning parameters mean; the wording is in levels.json. */
  function analysis() {
    const p = params, vars = {};
    Object.keys(p).forEach(id => { vars[id] = G.num(p[id]); });
    let kind = "any";
    if (chapter.type === "linear") {
      kind = p.k === 0 ? "flat" : p.k > 0 ? "up" : "down";
      vars.k = G.num(Math.abs(p.k));
    } else if (chapter.type === "vertex") {
      kind = p.a > 0 ? "up" : "down";
    } else if (chapter.type === "zeros") {
      vars.p = G.num(Math.min(p.p, p.q));
      vars.q = G.num(Math.max(p.p, p.q));
    } else if (chapter.type === "exponent") {
      kind = p.a > 1 ? "up" : "down";
    } else {
      vars.A = G.num(Math.abs(p.A));
      vars.T = G.piLabel(2 / p.k);
    }
    return fill(chapter.analysis[kind][lang], vars);
  }

  function drawFeedback() {
    const box = $("feedback");
    if (!result) { box.innerHTML = `<p>${t("ready")}</p>`; return; }
    if (result.win) {
      box.innerHTML = `<p class="good">${t("win")} ${t("earned", { n: Math.max(1, 4 - tries.length) })}.</p><p>${analysis()}</p>`;
      return;
    }
    let s = "";
    if (result.crashX !== null) {
      const shown = chapter.xUnit === "pi" ? `${G.num(result.crashX / Math.PI)}π` : G.num(result.crashX);
      s += `<p class="bad">${t("crash", { x: shown })}</p>`;
    }
    const miss = result.stars.find(st => !st.onGraph);
    if (miss) s += `<p${s ? "" : ' class="bad"'}>${t("miss", { x: G.xLabel(chapter, miss.rawX), y: G.num(miss.got), eq: G.isRounded(miss.got) ? "≈" : "=", sy: G.num(miss.y) })}</p>`;
    box.innerHTML = `${s}<p>${t("attempts", { n: tries.length })}</p>`;
  }

  function drawFormula() {
    $("formula").innerHTML = G.formula(chapter.type, params);
    chapter.params.forEach(def => { $(`out-${def.id}`).innerHTML = `<i>${def.id}</i> = ${G.num(params[def.id])}`; });
  }

  function drawParams() {
    $("general").innerHTML = chapter.general;
    $("params").innerHTML = chapter.params.map(def => {
      const list = G.paramValues(def);
      return `<div class="param"><output id="out-${def.id}" for="in-${def.id}"></output>
        <button type="button" data-step="-1" data-param="${def.id}" aria-label="${t("less", { p: def.id })}">−</button>
        <input type="range" id="in-${def.id}" data-param="${def.id}" min="0" max="${list.length - 1}" value="${list.indexOf(params[def.id])}" aria-label="${def.id}" aria-valuetext="${G.num(params[def.id])}" />
        <button type="button" data-step="1" data-param="${def.id}" aria-label="${t("more", { p: def.id })}">+</button></div>`;
    }).join("");
    drawFormula();
  }

  function setParam(id, index) {
    const list = G.paramValues(chapter.params.find(d => d.id === id));
    const i = Math.max(0, Math.min(list.length - 1, index));
    if (list[i] === params[id]) return;
    params[id] = list[i];
    const input = $(`in-${id}`);
    input.value = i;
    input.setAttribute("aria-valuetext", G.num(list[i]));
    drawFormula();
    if (result) {
      // The last graph becomes a faint dashed line to compare with.
      if (result.win) tries = [];
      result = null;
      setControls(false);
      drawBoard();
      drawFeedback();
    }
  }

  function drawNav() {
    $("chapters").innerHTML = data.chapters.map((c, i) =>
      `<button type="button" data-chapter="${i}" aria-pressed="${c === chapter}">${escape(c.name[lang])}<small>${escape(c.grade)}${t("gradeSuffix")}</small></button>`).join("");
    $("levels").innerHTML = chapter.levels.map((l, i) => {
      const n = best[l.id] || 0;
      return `<button type="button" data-level="${i}" aria-pressed="${l === level}" aria-label="${t("level")} ${i + 1}, ${t("earned", { n })}">${i + 1}<span class="pips">${[1, 2, 3].map(k => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span></button>`;
    }).join("");
    $("langs").innerHTML = LANGS.map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}">${{ kaa: "KAA", uz: "O‘Z", ru: "RU" }[l]}</button>`).join("");
    $("langs").setAttribute("aria-label", raw("language"));
  }

  function drawTexts() {
    document.documentElement.lang = lang;
    document.title = raw("title");
    document.querySelectorAll("[data-ui]").forEach(el => { el.textContent = raw(el.dataset.ui); });
    $("hint").textContent = chapter.hint[lang];
    drawNav();
    drawParams();
    setControls(Boolean(flying));
    if (!flying) { drawBoard(); drawFeedback(); }
  }

  function open(nextChapter, nextLevel) {
    if (flying) cancelAnimationFrame(flying);
    flying = 0;
    chapter = nextChapter;
    level = nextLevel;
    params = { ...chapter.start };
    tries = [];
    result = null;
    showHint(false);
    drawTexts();
    save();
  }

  function showHint(on) {
    $("hint").hidden = !on;
    $("hintBtn").setAttribute("aria-expanded", String(on));
  }

  /* ---------- Events ---------- */
  $("launch").addEventListener("click", launch);
  $("reset").addEventListener("click", () => open(chapter, level));
  $("hintBtn").addEventListener("click", () => showHint($("hint").hidden));
  $("coords").addEventListener("change", () => { if (!flying) drawBoard(); });
  $("next").addEventListener("click", () => {
    const i = chapter.levels.indexOf(level);
    const c = data.chapters.indexOf(chapter);
    if (chapter.levels[i + 1]) open(chapter, chapter.levels[i + 1]);
    else if (data.chapters[c + 1]) open(data.chapters[c + 1], data.chapters[c + 1].levels[0]);
    $("launch").focus();
  });
  $("chapters").addEventListener("click", e => {
    const b = e.target.closest("[data-chapter]");
    if (b) { const c = data.chapters[b.dataset.chapter]; open(c, c.levels.find(l => !best[l.id]) || c.levels[0]); }
  });
  $("levels").addEventListener("click", e => {
    const b = e.target.closest("[data-level]");
    if (b) open(chapter, chapter.levels[b.dataset.level]);
  });
  $("params").addEventListener("click", e => {
    const b = e.target.closest("[data-step]");
    if (b) setParam(b.dataset.param, Number($(`in-${b.dataset.param}`).value) + Number(b.dataset.step));
  });
  $("params").addEventListener("input", e => { if (e.target.dataset.param) setParam(e.target.dataset.param, Number(e.target.value)); });
  $("langs").addEventListener("click", e => {
    const b = e.target.closest("[data-lang]");
    if (b) setLang(b.dataset.lang);
  });

  function setLang(next) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    drawTexts();
  }
  addEventListener("message", e => {
    if (location.origin !== "null" && e.origin !== location.origin) return;
    if (e.data?.type === "setLang") setLang(e.data.lang);
    if (e.data?.type === "setTheme") setTheme(e.data.theme);
  });

  // The platform has its own language switch; show ours only when opened on its own.
  $("langs").hidden = query.has("lang");
  const lastChapter = data.chapters.find(c => c.levels.some(l => l.id === saved.last)) || data.chapters[0];
  open(lastChapter, lastChapter.levels.find(l => l.id === saved.last) || lastChapter.levels[0]);
})();
