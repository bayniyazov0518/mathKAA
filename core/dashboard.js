/**
 * MathKAA KAAOray — Interactive Dashboard Controller
 * Renders Hero, mathematically accurate y = kx + b SVG Showcase, Real Stats,
 * Registry-driven Module Cards & Real Recent Activity.
 */
(function () {
  "use strict";

  const RECENT_KEY = "mk_recent_activity_v1";
  let animRafId = 0;
  let kVal = 1;
  let bVal = 0;
  let showcaseFs = false;

  function loadRecentActivity() {
    return window.MathKAAStorage.readJSON(RECENT_KEY,
      value => Array.isArray(value) && value.every(item => item && typeof item.title === "string")) ?? [];
  }

  function recordActivity(entry) {
    if (!entry || !entry.title) return;
    const list = loadRecentActivity().filter((x) => !(x.type === entry.type && x.id === entry.id));
    list.unshift({
      id: entry.id || "",
      type: entry.type || "lesson",
      module: entry.module || "KAASabaq",
      title: entry.title,
      ts: Date.now()
    });
    window.MathKAAStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
  }

  // Titles come from lessons and games saved in this browser, so they are not trusted HTML.
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  }

  function fmtNum(n) {
    const num = Number(n);
    if (!Number.isFinite(num)) return "0";
    return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(2)));
  }

  function renderGraphShowcase() {
    const svg = document.getElementById("mkShowcaseSvg");
    const eqEl = document.getElementById("mkShowcaseEq");
    const kvEl = document.getElementById("mkShowcaseKv");
    const bvEl = document.getElementById("mkShowcaseBv");
    const coordsEl = document.getElementById("mkShowcaseCoords");
    if (!svg) return;

    const k = Number(kVal);
    const b = Number(bVal);
    if (kvEl) kvEl.textContent = fmtNum(k);
    if (bvEl) bvEl.textContent = fmtNum(b);

    // Mathematically exact formula string
    let eqStr = "";
    if (Math.abs(k) < 1e-9) {
      eqStr = `y = ${fmtNum(b)}`;
    } else {
      const kPart = k === 1 ? "x" : k === -1 ? "-x" : `${fmtNum(k)}x`;
      if (Math.abs(b) < 1e-9) eqStr = `y = ${kPart}`;
      else eqStr = `y = ${kPart} ${b > 0 ? "+" : "−"} ${fmtNum(Math.abs(b))}`;
    }
    if (eqEl) eqEl.textContent = eqStr;

    // SVG coordinate system: width 360, height 205, center (180, 102.5), scale 22px per unit
    const cx = 180;
    const cy = 102;
    const scale = 22;
    const xMin = -7.5;
    const xMax = 7.5;

    let grid = "";
    for (let gx = -7; gx <= 7; gx++) {
      const px = cx + gx * scale;
      grid += `<line x1="${px}" y1="8" x2="${px}" y2="196" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>`;
    }
    for (let gy = -4; gy <= 4; gy++) {
      const py = cy - gy * scale;
      grid += `<line x1="12" y1="${py}" x2="348" y2="${py}" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>`;
    }

    const x1Px = cx + xMin * scale;
    const y1Px = cy - (k * xMin + b) * scale;
    const x2Px = cx + xMax * scale;
    const y2Px = cy - (k * xMax + b) * scale;
    const oyPy = cy - b * scale;

    // OX intercept only when mathematically well-defined (k != 0)
    let oxMarker = "";
    let oxText = "OX: ∅";
    if (Math.abs(k) >= 1e-6) {
      const xZero = -b / k;
      const oxPx = cx + xZero * scale;
      oxText = `OX: (${fmtNum(xZero)}; 0)`;
      if (oxPx >= 12 && oxPx <= 348) {
        oxMarker = `<circle cx="${oxPx}" cy="${cy}" r="5" fill="#16A34A" stroke="#ffffff" stroke-width="1.8"/>`;
      }
    } else if (Math.abs(b) < 1e-6) {
      oxText = "OX: ∀x ∈ ℝ";
    }

    if (coordsEl) {
      coordsEl.textContent = `OY: (0; ${fmtNum(b)})  •  ${oxText}`;
    }

    svg.innerHTML = `
      <defs>
        <clipPath id="mkGraphClip"><rect x="12" y="8" width="336" height="188" rx="6"/></clipPath>
      </defs>
      ${grid}
      <line x1="12" y1="${cy}" x2="348" y2="${cy}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6"/>
      <line x1="${cx}" y1="8" x2="${cx}" y2="196" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6"/>
      <g clip-path="url(#mkGraphClip)">
        <line x1="${x1Px}" y1="${y1Px}" x2="${x2Px}" y2="${y2Px}" stroke="#2563EB" stroke-width="3.2" stroke-linecap="round"/>
        ${oxMarker}
        <circle cx="${cx}" cy="${oyPy}" r="5.5" fill="#F59E0B" stroke="#ffffff" stroke-width="1.8"/>
      </g>
      <text x="336" y="${cy - 7}" fill="currentColor" fill-opacity="0.7" font-size="11" font-weight="700">x</text>
      <text x="${cx + 7}" y="20" fill="currentColor" fill-opacity="0.7" font-size="11" font-weight="700">y</text>
    `;
  }

  function stopAnimation() {
    if (window.KAAOrayHero) {
      window.KAAOrayHero.stopAnimation();
    }
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = 0;
    }
    const btn = document.getElementById("mkShowcaseAnimBtn");
    if (!window.KAAOrayHero && btn && window.MathKAA_T) {
      btn.textContent = window.MathKAA_T("home.showcasePlay") || "▶ Animaciya";
    }
  }

  function toggleAnimation() {
    if (animRafId) {
      stopAnimation();
      return;
    }
    const btn = document.getElementById("mkShowcaseAnimBtn");
    if (btn && window.MathKAA_T) {
      btn.textContent = window.MathKAA_T("home.showcasePause") || "⏸ Toqtatıw";
    }
    const t0 = performance.now();
    const kInput = document.getElementById("mkShowcaseK");
    function step(now) {
      kVal = Number((2 * Math.sin((now - t0) / 1600)).toFixed(2));
      if (kInput) kInput.value = String(kVal);
      renderGraphShowcase();
      animRafId = requestAnimationFrame(step);
    }
    animRafId = requestAnimationFrame(step);
  }

  function toggleShowcaseFullscreen() {
    const card = document.getElementById("mkShowcaseCard");
    if (!card) return;
    if (document.fullscreenElement === card) {
      showcaseFs = false;
      document.exitFullscreen().catch(() => {});
      card.classList.remove("is-fullscreen");
      return;
    }
    showcaseFs = !showcaseFs;
    card.classList.toggle("is-fullscreen", showcaseFs);
    if (showcaseFs && card.requestFullscreen) {
      card.requestFullscreen().catch(() => {});
    } else if (!showcaseFs && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function renderDashboard({ lang, t, counts, openSection, openLessonById, openLabById, openToolById, openGameById }) {
    // 1. Real dynamic statistics (zero hardcoded values)
    const statsEl = document.getElementById("homeStatsGrid");
    if (statsEl) {
      const statDefs = [
        { val: counts.lessons, lbl: t("home.statLessons"), color: "#2563EB", icon: "lessons" },
        { val: counts.labs, lbl: t("home.statVisuals"), color: "#0D9488", icon: "visuals" },
        { val: counts.tools, lbl: t("home.statTools"), color: "#0284C7", icon: "tools" },
        { val: counts.games, lbl: t("constructor.games.heading"), color: "#8B5CF6", icon: "play" }
      ];
      statsEl.innerHTML = statDefs
        .map(
          (s) => `
          <div class="mk-stat-card">
            <div class="mk-tile-symbol" style="--tile-accent:${s.color}; width:44px; height:44px;">
              ${window.MathKAAIcons ? window.MathKAAIcons.render(s.icon) : ""}
            </div>
            <div>
              <div class="mk-stat-val">${s.val ?? "–"}</div>
              <div class="mk-stat-lbl">${s.lbl}</div>
            </div>
          </div>`
        )
        .join("");
    }

    // 2. Central Module Registry cards
    const tilesEl = document.getElementById("dashboardModuleTiles");
    const countEl = document.getElementById("dashboardModulesCount");
    if (tilesEl && window.ModuleRegistry) {
      const mods = window.ModuleRegistry.getAll().filter((m) => m.id !== "home");
      if (countEl) {
        countEl.textContent = `${mods.length} ${t("home.modulesSuffix") || "modul"}`;
      }
      const countLookup = {
        lessons: counts.lessons,
        visuals: counts.labs,
        tools: counts.tools,
        play: counts.games
      };
      tilesEl.innerHTML = mods
        .map((m) => {
          const mt = m.translations[lang] || m.translations.kaa;
          // KAASınaw has the ID "constructor", which every plain object already has.
          const cnt = Object.hasOwn(countLookup, m.id) ? countLookup[m.id] : undefined;
          const footText =
            m.status === "soon"
              ? t("home.statusSoon") || "Tez arada"
              : cnt !== undefined
              ? `${cnt} ${t("home.materialSuffix") || "material"}`
              : t("home.openAction") || "Ashıw";
          return `
            <button type="button" class="mk-tile-card${m.status === "soon" ? " is-soon" : ""}" data-mod-open="${m.id}">
              <svg class="mk-tile-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10M7 17 17 7"/></svg>
              <span class="mk-tile-symbol" style="--tile-accent:${m.color};">
                ${window.MathKAAIcons ? window.MathKAAIcons.render(m.icon) : ""}
              </span>
              <h3 class="mk-tile-title">${window.ModuleRegistry.formatBrandHtml(m)}</h3>
              <p class="mk-tile-desc">${mt.desc}</p>
              <span class="mk-tile-foot">${footText}</span>
            </button>`;
        })
        .join("");

      tilesEl.querySelectorAll("[data-mod-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          btn.classList.add("is-clicking");
          setTimeout(() => btn.classList.remove("is-clicking"), 320);
          openSection(btn.dataset.modOpen);
        });
      });
    }

    // 3. Recent Activity (real history only)
    const recentEl = document.getElementById("recentActivityList");
    if (recentEl) {
      const list = loadRecentActivity();
      if (!list.length) {
        recentEl.innerHTML = `<p class="section-desc" style="margin-top:0.5rem;">${t("home.recentEmpty")}</p>`;
      } else {
        recentEl.innerHTML = list
          .map(
            (item) => `
            <div class="mk-recent-item" data-rec-type="${escapeHtml(item.type)}" data-rec-id="${escapeHtml(item.id)}">
              <div>
                <div style="font-weight:700; font-size:0.86rem;">${escapeHtml(item.title)}</div>
                <div style="font-size:0.74rem; color:var(--text-muted);">${escapeHtml(item.module)}</div>
              </div>
              <span class="badge badge-blue">↗</span>
            </div>`
          )
          .join("");
        recentEl.querySelectorAll("[data-rec-type]").forEach((row) => {
          row.addEventListener("click", () => {
            const tp = row.dataset.recType;
            const id = row.dataset.recId;
            if (tp === "lesson" && openLessonById) openLessonById(id);
            else if (tp === "lab" && openLabById) openLabById(id);
            else if (tp === "game" && openGameById) openGameById(id);
            else openSection(id || "lessons");
          });
        });
      }
    }

    // 4. Compact Interactive Hero (ORAY-001) or linear fallback
    if (window.KAAOrayHero) {
      window.KAAOrayHero.sync({ lang, t, openLabById, openToolById });
      return;
    }

    const kSlider = document.getElementById("mkShowcaseK");
    const bSlider = document.getElementById("mkShowcaseB");
    if (kSlider && !kSlider.dataset.bound) {
      kSlider.dataset.bound = "1";
      kSlider.addEventListener("pointerdown", stopAnimation);
      kSlider.addEventListener("input", () => {
        kVal = Number(kSlider.value);
        renderGraphShowcase();
      });
    }
    if (bSlider && !bSlider.dataset.bound) {
      bSlider.dataset.bound = "1";
      bSlider.addEventListener("pointerdown", stopAnimation);
      bSlider.addEventListener("input", () => {
        bVal = Number(bSlider.value);
        renderGraphShowcase();
      });
    }
    const animBtn = document.getElementById("mkShowcaseAnimBtn");
    if (animBtn && !animBtn.dataset.bound) {
      animBtn.dataset.bound = "1";
      animBtn.addEventListener("click", toggleAnimation);
    }
    const resetBtn = document.getElementById("mkShowcaseResetBtn");
    if (resetBtn && !resetBtn.dataset.bound) {
      resetBtn.dataset.bound = "1";
      resetBtn.addEventListener("click", () => {
        stopAnimation();
        kVal = 1;
        bVal = 0;
        if (kSlider) kSlider.value = "1";
        if (bSlider) bSlider.value = "0";
        renderGraphShowcase();
      });
    }
    const fsBtn = document.getElementById("mkShowcaseFsBtn");
    if (fsBtn && !fsBtn.dataset.bound) {
      fsBtn.dataset.bound = "1";
      fsBtn.addEventListener("click", toggleShowcaseFullscreen);
    }

    renderGraphShowcase();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAnimation();
  });

  window.MathKAADashboard = {
    render: renderDashboard,
    recordActivity,
    stopAnimation
  };
})();
