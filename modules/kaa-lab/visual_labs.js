(function () {
  "use strict";

  const EMBED_STORAGE_KEY = "vm_lab_embeds_v1";

  const LAB_DEFS = [
    {
      id: "numbers",
      registryId: "LAB-001",
      legacyId: "numbers",
      categoryId: "cat-01-numbers",
      gradeLevels: ["5", "6"],
      difficulty: "basic",
      version: "3.1.0",
      route: "visuals/LAB-001",
      status: "active",
      icon: "🔢",
      platforms: ["scratch", "blockly"],
      capabilities: {
        dragDrop: false,
        svg: true,
        canvas: true,
        render3d: false,
        sliders: true,
        numericInputs: true,
        playPause: true,
        stepNav: true,
        speed: true,
        undoRedo: true,
        zoom: true,
        reset: true,
        fullscreen: true
      },
      learningObjectives: {
        kaa: ["Kóp xanalı natural sanlardı xana birliklerine ajıratıw", "Bólshek hám procent baylanısın kórsetiw"],
        uz: ["Ko‘p xonali natural sonlarni xonalarga ajratish", "Kasr va foiz bog‘lanishini ko‘rsatish"],
        ru: ["Разложение натуральных чисел на разряды", "Визуальная связь дроби и процента"]
      },
      presets: [
        { tool: "scratch", label: "Scratch Editor", url: "https://scratch.mit.edu/projects/editor/" },
        { tool: "blockly", label: "Blockly Workspace", url: "https://blockly-demo.appspot.com/static/demos/code/index.html" }
      ],
      defaults: { mode: "place", num: 325146, a: 3, b: 4, k: 2 }
    },
    {
      id: "geometry",
      registryId: "LAB-031",
      legacyId: "geometry",
      categoryId: "cat-07-triangles",
      gradeLevels: ["5", "7", "8"],
      difficulty: "basic",
      version: "3.1.0",
      route: "visuals/LAB-031",
      status: "active",
      icon: "📐",
      platforms: ["geogebra"],
      capabilities: {
        dragDrop: true,
        svg: true,
        canvas: true,
        render3d: false,
        sliders: true,
        numericInputs: true,
        playPause: true,
        stepNav: true,
        speed: true,
        undoRedo: true,
        zoom: true,
        reset: true,
        fullscreen: true
      },
      learningObjectives: {
        kaa: ["Úshmúyeshlik maydanınıń tóbe jıljıwına turaqlılıǵı", "Múyesh túrlerin (súyir, tik, keń) anıqlaw"],
        uz: ["Uchburchak yuzasining uch siljishiga nisbatan o‘zgarmasligi", "Burchak turlarini aniqlash"],
        ru: ["Инвариантность площади при сдвиге вершины", "Классификация углов (острый, прямой, тупой)"]
      },
      presets: [
        { tool: "geogebra", label: "GeoGebra Geometry", url: "https://www.geogebra.org/geometry?embed" },
        { tool: "geogebra", label: "GeoGebra Classic", url: "https://www.geogebra.org/classic?embed" }
      ],
      defaults: { mode: "triangle", base: 10, height: 6, shift: 3, angle: 60 }
    },
    {
      id: "space3d",
      registryId: "LAB-041",
      legacyId: "space3d",
      categoryId: "cat-10-solid-geo",
      gradeLevels: ["5", "6", "10", "11"],
      difficulty: "intermediate",
      version: "3.1.0",
      route: "visuals/LAB-041",
      status: "active",
      icon: "🧊",
      platforms: ["geogebra", "scratch"],
      capabilities: {
        dragDrop: true,
        svg: false,
        canvas: true,
        render3d: true,
        sliders: true,
        numericInputs: true,
        playPause: true,
        stepNav: true,
        speed: true,
        undoRedo: true,
        zoom: true,
        reset: true,
        fullscreen: true
      },
      learningObjectives: {
        kaa: ["Kuboid kólemin 1 sm³ kublar menen modellestiriw", "Tóliq bet maydanı hám qabırǵa uzınlıǵın esaplaw"],
        uz: ["Kuboid hajmini 1 sm³ kublar bilan modellashtirish", "To‘la sirt yuzasini hisoblash"],
        ru: ["Моделирование объёма единичными кубиками", "Вычисление площади полной поверхности"]
      },
      presets: [
        { tool: "geogebra", label: "GeoGebra 3D", url: "https://www.geogebra.org/3d?embed" },
        { tool: "scratch", label: "Scratch 3D Loop", url: "https://scratch.mit.edu/projects/editor/" }
      ],
      defaults: { a: 5, b: 4, c: 3 }
    },
    {
      id: "functions",
      registryId: "LAB-021",
      legacyId: "functions",
      categoryId: "cat-05-functions",
      gradeLevels: ["7", "8", "9"],
      difficulty: "intermediate",
      version: "3.1.0",
      route: "visuals/LAB-021",
      status: "active",
      icon: "📈",
      platforms: ["geogebra", "desmos"],
      capabilities: {
        dragDrop: true,
        svg: true,
        canvas: true,
        render3d: false,
        sliders: true,
        numericInputs: true,
        playPause: true,
        stepNav: true,
        speed: true,
        undoRedo: true,
        zoom: true,
        reset: true,
        fullscreen: true
      },
      learningObjectives: {
        kaa: ["k hám b parametrleriniń sızıqlı grafiktegi roli", "Parabola tóbesi hám diskriminant analizi"],
        uz: ["k va b parametrlarining chiziqli grafikdagi roli", "Parabola uchi va diskriminant tahlili"],
        ru: ["Влияние параметров k и b на прямую", "Вершина параболы и анализ дискриминанта"]
      },
      presets: [
        { tool: "geogebra", label: "GeoGebra Graphing", url: "https://www.geogebra.org/graphing?embed" },
        { tool: "desmos", label: "Desmos Calculator", url: "https://www.desmos.com/calculator?embed" }
      ],
      defaults: { mode: "linear", a: 1.5, b: 2, c: -3, x0: 2 }
    },
    {
      id: "probability",
      registryId: "LAB-051",
      legacyId: "probability",
      categoryId: "cat-13-stats-prob",
      gradeLevels: ["5", "6", "9", "11"],
      difficulty: "intermediate",
      version: "3.1.0",
      route: "visuals/LAB-051",
      status: "active",
      icon: "🎲",
      platforms: ["scratch", "blockly"],
      capabilities: {
        dragDrop: false,
        svg: true,
        canvas: true,
        render3d: false,
        sliders: true,
        numericInputs: true,
        playPause: true,
        stepNav: true,
        speed: true,
        undoRedo: true,
        zoom: true,
        reset: true,
        fullscreen: true
      },
      learningObjectives: {
        kaa: ["Teoriyalıq ítimallıq hám tájiriybelik jiyilikti salıstırıw", "Úlken sanlar nızamın baqlaw"],
        uz: ["Nazariy ehtimollik va tajribaviy chastotani taqqoslash", "Katta sonlar qonunini kuzatish"],
        ru: ["Сравнение теоретической вероятности и частоты", "Наблюдение закона больших чисел"]
      },
      presets: [
        { tool: "scratch", label: "Scratch Simulation", url: "https://scratch.mit.edu/projects/editor/" },
        { tool: "blockly", label: "Blockly Logic", url: "https://blockly-demo.appspot.com/static/demos/code/index.html" }
      ],
      defaults: { trials: 60, targetP: 50, hits: 31 }
    }
  ];

  const LEGACY_TO_LAB = {
    numbers: "numbers",
    g5ch1_place100k: "numbers",
    g5ch1_million: "numbers",
    g5ch1_tenMillion: "numbers",
    g5ch1_tableChart: "numbers",
    orderOps: "numbers",
    fractionRem: "numbers",
    ratioSplit: "numbers",
    geometry: "geometry",
    triangleArea: "geometry",
    pythagoras: "geometry",
    space3d: "space3d",
    cuboid3d: "space3d",
    functions: "functions",
    linear: "functions",
    quadratic: "functions",
    system: "functions",
    probability: "probability"
  };

  function loadEmbedUrls() {
    try {
      const raw = localStorage.getItem(EMBED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveEmbedUrls(map) {
    try {
      localStorage.setItem(EMBED_STORAGE_KEY, JSON.stringify(map));
    } catch (_) {
      // Ignore storage quota issues
    }
  }

  const labState = {
    filter: "all",
    categoryFilter: "all",
    activeLab: "numbers",
    embedOpen: false,
    fullscreen: false,
    answerHidden: false,
    params: {
      numbers: { ...LAB_DEFS[0].defaults },
      geometry: { ...LAB_DEFS[1].defaults },
      space3d: { ...LAB_DEFS[2].defaults },
      functions: { ...LAB_DEFS[3].defaults },
      probability: { ...LAB_DEFS[4].defaults }
    },
    embedUrls: loadEmbedUrls()
  };

  let translateFn = (k) => k;
  let escapeFn = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let onReturnOriginFn = null;
  let onSendEboardFn = null;
  let initialized = false;

  function fmt(n) {
    const num = Number(n);
    if (!Number.isFinite(num)) return "0";
    return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(2)));
  }

  function clamp(val, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function getDef(labId = labState.activeLab) {
    return LAB_DEFS.find((d) => d.id === labId) || LAB_DEFS[0];
  }

  function resolveLabKey(envKey) {
    if (window.CentralLabRegistry) {
      const reg = window.CentralLabRegistry.resolveLab(envKey);
      if (reg && reg.status === "active") return reg.legacyId || reg.id;
    }
    return LEGACY_TO_LAB[envKey] || "numbers";
  }

  function selectLabFromLegacy(envKey, originCtx) {
    const ULE = window.UniversalLabEngine;
    if (ULE) {
      ULE.AnimationController.stop();
      if (originCtx) ULE.setOriginContext(originCtx);
    }
    if (window.CentralLabRegistry) {
      const reg = window.CentralLabRegistry.resolveLab(envKey);
      if (reg && reg.status === "soon") {
        labState.categoryFilter = reg.categoryId || "cat-01-numbers";
        labState.embedOpen = false;
        render();
        return;
      }
    }
    const resolved = resolveLabKey(envKey);
    labState.activeLab = resolved;
    if (envKey === "fractionRem" || envKey === "ratioSplit") {
      labState.params.numbers.mode = "fraction";
    } else if (envKey === "g5ch1_place100k" || envKey === "g5ch1_million" || envKey === "g5ch1_tenMillion" || envKey === "LAB-001") {
      labState.params.numbers.mode = "place";
    } else if (envKey === "quadratic") {
      labState.params.functions.mode = "quadratic";
    } else if (envKey === "linear" || envKey === "system") {
      labState.params.functions.mode = "linear";
    } else if (envKey === "triangleArea") {
      labState.params.geometry.mode = "triangle";
    }
    labState.embedOpen = false;
    render();
  }

  function normalizeEmbedUrl(rawUrl) {
    const clean = String(rawUrl || "").trim();
    if (!/^https?:\/\//i.test(clean)) return "";
    // Convert standard Scratch project URL to /embed
    const scratchMatch = clean.match(/^https?:\/\/scratch\.mit\.edu\/projects\/(\d+)/i);
    if (scratchMatch && !clean.includes("/embed")) {
      return `https://scratch.mit.edu/projects/${scratchMatch[1]}/embed`;
    }
    // Convert standard GeoGebra material link /m/<id> to /material/iframe/id/<id>
    const ggbMatch = clean.match(/^https?:\/\/(?:www\.)?geogebra\.org\/m\/([a-zA-Z0-9]+)/i);
    if (ggbMatch) {
      return `https://www.geogebra.org/material/iframe/id/${ggbMatch[1]}`;
    }
    return clean;
  }

  function getActiveEmbedUrl() {
    const def = getDef();
    return labState.embedUrls[def.id] || (def.presets[0] ? def.presets[0].url : "");
  }

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function setupCanvas() {
    const canvas = document.getElementById("mathCanvas");
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 760;
    const h = 440;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = isDark() ? "#0f172a" : "#ffffff";
    ctx.fillRect(0, 0, w, h);
    const zoom = window.UniversalLabEngine ? window.UniversalLabEngine.state.zoom || 1 : 1;
    if (Math.abs(zoom - 1) > 1e-4) {
      ctx.translate(w / 2, h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-w / 2, -h / 2);
    }
    return { ctx, w, h };
  }

  function getLiveSummary() {
    const badge = document.getElementById("liveEquationBadge");
    return badge ? badge.textContent.trim() : labState.activeLab;
  }

  function applyAnimationStep(stepIdx) {
    const def = getDef();
    const p = labState.params[def.id];
    if (def.id === "numbers") {
      if (p.mode === "place") {
        const bases = [125430, 325146, 540820, 789012, 905310, 462195];
        p.num = bases[stepIdx % bases.length];
      } else {
        p.a = (stepIdx % Math.max(1, p.b)) + 1;
      }
    } else if (def.id === "geometry") {
      if (p.mode === "triangle") {
        const shifts = [-4, -1, 2, 5, 8, 11, 8, 5, 2, -1, 0, 3];
        p.shift = shifts[stepIdx % shifts.length];
      } else {
        p.angle = 30 + (stepIdx % 10) * 15;
      }
    } else if (def.id === "space3d") {
      p.c = (stepIdx % 10) + 1;
    } else if (def.id === "functions") {
      p.x0 = Number((-5 + (stepIdx % 11)).toFixed(1));
    } else if (def.id === "probability") {
      let hits = 0;
      for (let i = 0; i < p.trials; i++) {
        if (Math.random() * 100 < p.targetP) hits++;
      }
      p.hits = hits;
    }
    renderControls();
    drawCanvas();
    syncMask();
    renderDock();
  }

  function renderCatalogBrowsers() {
    const catGrid = document.getElementById("labCategoriesGrid");
    const itemsPanel = document.getElementById("labCategoryItemsPanel");
    if (!catGrid || !window.CentralLabRegistry) return;

    const lang = (document.documentElement && document.documentElement.lang) || "kaa";
    const cats = window.CentralLabRegistry.getCategories();
    const allLabel = translateFn("visuals.engine.allCategories") || "Barlıq baǵdarlar (15)";
    const activeTxt = translateFn("visuals.engine.activeShort") || "belsendi";
    const soonTxt = translateFn("common.soonBadge") || (lang === "ru" ? "Скоро" : lang === "uz" ? "Tez orada" : "Tez arada");

    const catButtons = [
      `<button type="button" class="lab-cat-chip${labState.categoryFilter === "all" ? " active" : ""}" data-lab-cat="all">
        <span class="lab-cat-ico">${window.MathKAAIcons ? window.MathKAAIcons.render("visuals") : "🧪"}</span>
        <span>${escapeFn(allLabel)}</span>
      </button>`
    ];

    cats.forEach((cat) => {
      const catLabs = window.CentralLabRegistry.getLabsByCategory(cat.id);
      const actCount = catLabs.filter((l) => l.status === "active").length;
      const totCount = catLabs.length;
      const ico = window.MathKAAIcons ? window.MathKAAIcons.renderCategory(cat.id) : "";
      const countBadge = totCount > 0 ? `<span class="lab-cat-count">${actCount}/${totCount}</span>` : `<span class="lab-cat-count">0</span>`;
      catButtons.push(`
        <button type="button" class="lab-cat-chip${labState.categoryFilter === cat.id ? " active" : ""}" data-lab-cat="${cat.id}" style="--cat-accent:${cat.color};">
          <span class="lab-cat-ico">${ico}</span>
          <span class="lab-cat-name">${escapeFn(cat[lang] || cat.kaa)}</span>
          ${countBadge}
        </button>`);
    });
    catGrid.innerHTML = catButtons.join("");

    catGrid.querySelectorAll("[data-lab-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        labState.categoryFilter = btn.dataset.labCat;
        renderCatalogBrowsers();
        renderFilterAndCards();
      });
    });

    if (itemsPanel) {
      if (labState.categoryFilter === "all") {
        itemsPanel.style.display = "none";
        itemsPanel.innerHTML = "";
      } else {
        const catObj = window.CentralLabRegistry.getCategoryById(labState.categoryFilter);
        const catLabs = window.CentralLabRegistry.getLabsByCategory(labState.categoryFilter);
        itemsPanel.style.display = "block";
        if (!catLabs.length) {
          itemsPanel.innerHTML = `
            <div class="lab-cat-empty">
              <strong>${escapeFn(catObj ? (catObj[lang] || catObj.kaa) : labState.categoryFilter)}</strong>
              <span class="badge badge-amber">${escapeFn(soonTxt)}</span>
              <p>${escapeFn(translateFn("visuals.engine.categorySoonDesc") || "Bul matematikalıq baǵdar ushın laboratoriyalar keleshekte qosıladı.")}</p>
            </div>`;
        } else {
          itemsPanel.innerHTML = `
            <div class="lab-cat-panel-head">
              <strong>${escapeFn(catObj ? (catObj[lang] || catObj.kaa) : "")}</strong>
              <span class="badge badge-blue">${catLabs.filter((l) => l.status === "active").length} ${escapeFn(activeTxt)} / ${catLabs.length}</span>
            </div>
            <div class="lab-cat-items-grid">
              ${catLabs
                .map((lab) => {
                  const isSoon = lab.status === "soon";
                  const trObj = (lab.translations && (lab.translations[lang] || lab.translations.kaa)) || {};
                  const itemTitle = trObj.title || translateFn(`visuals.labs.items.${lab.id}.title`) || lab.id;
                  const itemDesc = trObj.description || translateFn(`visuals.labs.items.${lab.id}.desc`) || "";
                  const idDisp = lab.registryId || lab.id;
                  const objs = (lab.learningObjectives && (lab.learningObjectives[lang] || lab.learningObjectives.kaa)) || [];
                  const grades = Array.isArray(lab.gradeLevels) && lab.gradeLevels.length ? `${lab.gradeLevels.join(", ")}-kl.` : "";
                  return `
                    <div class="lab-reg-item${isSoon ? " is-soon" : " is-active"}">
                      <div class="lab-reg-top">
                        <span class="badge badge-blue">${escapeFn(idDisp)}</span>
                        ${grades ? `<span class="badge badge-emerald">${escapeFn(grades)}</span>` : ""}
                        <span class="badge ${isSoon ? "badge-amber" : "badge-emerald"}">${escapeFn(
                    isSoon ? soonTxt : (translateFn("visuals.engine.readyBadge") || "Aktiv")
                  )}</span>
                      </div>
                      <div class="lab-reg-title">${escapeFn(itemTitle)}</div>
                      <div class="lab-reg-desc">${escapeFn(itemDesc)}</div>
                      ${objs[0] ? `<div class="lab-reg-obj">🎯 ${escapeFn(objs[0])}</div>` : ""}
                      ${
                        isSoon
                          ? `<div class="lab-reg-soon-note">${escapeFn(trObj.badge || soonTxt)}</div>`
                          : `<button type="button" class="btn btn-sm btn-primary" data-open-reg-lab="${escapeFn(lab.id)}">${escapeFn(
                              translateFn("visuals.engine.openLabBtn") || "Ashıw"
                            )}</button>`
                      }
                    </div>`;
                })
                .join("")}
            </div>`;

          itemsPanel.querySelectorAll("[data-open-reg-lab]").forEach((btn) => {
            btn.addEventListener("click", () => {
              labState.activeLab = btn.dataset.openRegLab;
              labState.embedOpen = false;
              render();
            });
          });
        }
      }
    }
  }

  function renderFilterAndCards() {
    const filterEl = document.getElementById("labPlatformFilter");
    if (filterEl) {
      filterEl.querySelectorAll(".env-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.platform === labState.filter);
      });
    }

    const visibleDefs = LAB_DEFS.filter(
      (d) =>
        (labState.filter === "all" || d.platforms.includes(labState.filter)) &&
        (labState.categoryFilter === "all" || d.categoryId === labState.categoryFilter)
    );
    if (visibleDefs.length && !visibleDefs.some((d) => d.id === labState.activeLab)) {
      labState.activeLab = visibleDefs[0].id;
      labState.embedOpen = false;
    }

    const grid = document.getElementById("labCardsGrid");
    if (!grid) return;
    grid.innerHTML = LAB_DEFS.map((def) => {
      const matchPlatform = labState.filter === "all" || def.platforms.includes(labState.filter);
      const matchCat = labState.categoryFilter === "all" || def.categoryId === labState.categoryFilter;
      const show = matchPlatform && matchCat;
      const isActive = def.id === labState.activeLab;
      const title = translateFn(`visuals.labs.items.${def.id}.title`);
      const desc = translateFn(`visuals.labs.items.${def.id}.desc`);
      const badge = translateFn(`visuals.labs.items.${def.id}.badge`);
      return `
        <button type="button" class="lab-card${isActive ? " active" : ""}${show ? "" : " is-dimmed"}" data-lab-id="${def.id}" data-registry-id="${def.registryId || def.id}">
          <div class="lab-card-top">
            <span class="lab-card-icon">${def.icon}</span>
            <div style="display:flex;gap:0.3rem;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
              ${def.registryId ? `<span class="badge badge-emerald">${escapeFn(def.registryId)}</span>` : ""}
              <span class="badge badge-blue">${escapeFn(badge)}</span>
            </div>
          </div>
          <div class="lab-card-title">${escapeFn(title)}</div>
          <div class="lab-card-desc">${escapeFn(desc)}</div>
        </button>`;
    }).join("");

    grid.querySelectorAll(".lab-card").forEach((card) => {
      card.addEventListener("click", () => {
        if (window.UniversalLabEngine) window.UniversalLabEngine.AnimationController.stop();
        labState.activeLab = card.dataset.labId;
        labState.embedOpen = false;
        if (window.MathKAADashboard) {
          window.MathKAADashboard.recordActivity({
            id: card.dataset.labId,
            type: "lab",
            module: "KAALab",
            title: translateFn(`visuals.labs.items.${card.dataset.labId}.title`)
          });
        }
        render();
      });
    });
  }

  function paramFieldHtml(key, label, value, min, max, step) {
    return `
      <div class="lab-param-row">
        <div class="slider-header">
          <span class="slider-label">${escapeFn(label)}</span>
          <span class="slider-val" data-lab-val="${key}">${fmt(value)}</span>
        </div>
        <div class="lab-param-inputs">
          <input type="range" data-lab-range="${key}" min="${min}" max="${max}" step="${step}" value="${value}" />
          <input type="number" class="lab-num-input" data-lab-num="${key}" min="${min}" max="${max}" step="${step}" value="${value}" />
        </div>
      </div>`;
  }

  function bindParamInputs(onParamChange) {
    const panel = document.getElementById("visualControlsPanel");
    if (!panel) return;
    const p = labState.params[labState.activeLab];

    panel.querySelectorAll("[data-lab-range]").forEach((rangeEl) => {
      const key = rangeEl.dataset.labRange;
      const numEl = panel.querySelector(`[data-lab-num="${key}"]`);
      const valEl = panel.querySelector(`[data-lab-val="${key}"]`);
      rangeEl.addEventListener("pointerdown", () => {
        if (window.UniversalLabEngine) window.UniversalLabEngine.HistoryManager.push(labState.activeLab, p);
      });
      rangeEl.addEventListener("input", () => {
        const v = Number(rangeEl.value);
        p[key] = v;
        if (numEl) numEl.value = v;
        if (valEl) valEl.textContent = fmt(v);
        onParamChange(key, v);
      });
    });

    panel.querySelectorAll("[data-lab-num]").forEach((numEl) => {
      const key = numEl.dataset.labNum;
      const rangeEl = panel.querySelector(`[data-lab-range="${key}"]`);
      const valEl = panel.querySelector(`[data-lab-val="${key}"]`);
      const min = Number(numEl.min);
      const max = Number(numEl.max);
      numEl.addEventListener("focus", () => {
        if (window.UniversalLabEngine) window.UniversalLabEngine.HistoryManager.push(labState.activeLab, p);
      });
      numEl.addEventListener("input", () => {
        if (numEl.value === "" || numEl.value === "-") return;
        const v = clamp(numEl.value, min, max);
        p[key] = v;
        if (rangeEl) rangeEl.value = v;
        if (valEl) valEl.textContent = fmt(v);
        onParamChange(key, v);
      });
      numEl.addEventListener("blur", () => {
        const v = clamp(numEl.value, min, max);
        p[key] = v;
        numEl.value = v;
        if (rangeEl) rangeEl.value = v;
        if (valEl) valEl.textContent = fmt(v);
        onParamChange(key, v);
      });
    });
  }

  function buildBlocksMarkup(lines) {
    return lines
      .map((item) => `<div class="lab-block-pill ${item.kind}">${escapeFn(item.text)}</div>`)
      .join("");
  }

  function renderControls() {
    const panel = document.getElementById("visualControlsPanel");
    if (!panel) return;
    const lab = labState.activeLab;
    const p = labState.params[lab];
    const t = translateFn;
    const prefix = `visuals.labs.items.${lab}`;

    let modeHtml = "";
    let paramsHtml = "";
    let extraBtnHtml = "";
    let metricsHtml = "";
    let blocksHtml = "";
    let insightText = "";

    if (lab === "numbers") {
      modeHtml = `
        <div class="lab-mode-pills">
          <button type="button" class="env-tab${p.mode === "place" ? " active" : ""}" data-lab-mode="place">${escapeFn(t(`${prefix}.modePlace`))}</button>
          <button type="button" class="env-tab${p.mode === "fraction" ? " active" : ""}" data-lab-mode="fraction">${escapeFn(t(`${prefix}.modeFraction`))}</button>
        </div>`;
      paramsHtml = p.mode === "place"
        ? paramFieldHtml("num", t(`${prefix}.paramNum`), p.num, 10, 999999, 1)
        : [
            paramFieldHtml("a", t(`${prefix}.paramA`), p.a, 1, 24, 1),
            paramFieldHtml("b", t(`${prefix}.paramB`), p.b, 1, 24, 1),
            paramFieldHtml("k", t(`${prefix}.paramK`), p.k, 1, 10, 1)
          ].join("");

      const numDigits = String(Math.round(clamp(p.num, 10, 999999))).split("");
      const expandedParts = [];
      numDigits.forEach((d, idx) => {
        const place = Math.pow(10, numDigits.length - 1 - idx);
        if (Number(d) > 0) expandedParts.push(`${Number(d) * place}`);
      });
      const expanded = expandedParts.join(" + ") || "0";
      const dec = (p.a / p.b).toFixed(2);
      const pct = Math.round((p.a / p.b) * 100);
      const ak = p.a * p.k;

      metricsHtml = `
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.expandedLbl`))}</div>
          <div class="metric-mini-value" style="font-size:0.86rem;">${escapeFn(expanded)}</div>
        </div>
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.fractionLbl`))} / ${escapeFn(t(`${prefix}.scaledLbl`))}</div>
          <div class="metric-mini-value">${p.a}/${p.b} ≈ ${dec} (${ak}/${p.b})</div>
        </div>`;
      blocksHtml = buildBlocksMarkup(
        p.mode === "place"
          ? [
              { kind: "hat", text: "when [Green Flag] clicked" },
              { kind: "var", text: `set [N] to (${Math.round(p.num)})` },
              { kind: "loop", text: `repeat (length of [N]) -> decompose place value` },
              { kind: "math", text: `say (${expanded})` }
            ]
          : [
              { kind: "hat", text: "Blockly / Scratch Fraction" },
              { kind: "var", text: `set [a] to (${p.a}), [b] to (${p.b}), [k] to (${p.k})` },
              { kind: "math", text: `value = (${p.a} / ${p.b}) = ${dec} | scaled = (${ak} / ${p.b})` }
            ]
      );
      insightText = t(`${prefix}.insight`)
        .replace("{expanded}", expanded)
        .replace(/\{a\}/g, p.a)
        .replace(/\{b\}/g, p.b)
        .replace(/\{k\}/g, p.k)
        .replace("{ak}", ak)
        .replace("{dec}", dec)
        .replace("{pct}", pct);
    } else if (lab === "geometry") {
      modeHtml = `
        <div class="lab-mode-pills">
          <button type="button" class="env-tab${p.mode === "triangle" ? " active" : ""}" data-lab-mode="triangle">${escapeFn(t(`${prefix}.modeTriangle`))}</button>
          <button type="button" class="env-tab${p.mode === "angle" ? " active" : ""}" data-lab-mode="angle">${escapeFn(t(`${prefix}.modeAngle`))}</button>
        </div>`;
      paramsHtml = p.mode === "triangle"
        ? [
            paramFieldHtml("base", t(`${prefix}.paramBase`), p.base, 2, 20, 1),
            paramFieldHtml("height", t(`${prefix}.paramHeight`), p.height, 2, 16, 1),
            paramFieldHtml("shift", t(`${prefix}.paramShift`), p.shift, -6, 14, 1)
          ].join("")
        : paramFieldHtml("angle", t(`${prefix}.paramAngle`), p.angle, 15, 165, 5);

      const area = fmt(0.5 * p.base * p.height);
      const rectArea = fmt(p.base * p.height);
      const angType = p.angle < 90 ? t(`${prefix}.acute`) : p.angle === 90 ? t(`${prefix}.right`) : t(`${prefix}.obtuse`);

      metricsHtml = `
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.areaLbl`))}</div>
          <div class="metric-mini-value">${area} sm²</div>
        </div>
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(p.mode === "triangle" ? t(`${prefix}.rectLbl`) : t(`${prefix}.angleTypeLbl`))}</div>
          <div class="metric-mini-value">${escapeFn(p.mode === "triangle" ? `${rectArea} sm²` : angType)}</div>
        </div>`;
      blocksHtml = buildBlocksMarkup(
        p.mode === "triangle"
          ? [
              { kind: "geo", text: `A = (0, 0), B = (${p.base}, 0), C = (${p.shift}, ${p.height})` },
              { kind: "geo", text: `Polygon(A, B, C) -> Area = ${area}` },
              { kind: "geo", text: `Altitude h = PerpendicularLine(C, Segment(A, B))` }
            ]
          : [
              { kind: "geo", text: `O = (0, 0), A = (6, 0)` },
              { kind: "geo", text: `B = Rotate(A, ${p.angle}°, O)` },
              { kind: "geo", text: `Angle(A, O, B) = ${p.angle}°` }
            ]
      );
      insightText = t(`${prefix}.insight`)
        .replace("{shift}", p.shift)
        .replace(/\{a\}/g, p.base)
        .replace(/\{h\}/g, p.height)
        .replace("{area}", area);
    } else if (lab === "space3d") {
      paramsHtml = [
        paramFieldHtml("a", t(`${prefix}.paramA`), p.a, 1, 12, 1),
        paramFieldHtml("b", t(`${prefix}.paramB`), p.b, 1, 10, 1),
        paramFieldHtml("c", t(`${prefix}.paramC`), p.c, 1, 10, 1)
      ].join("");

      const vol = p.a * p.b * p.c;
      const surf = 2 * (p.a * p.b + p.b * p.c + p.a * p.c);
      const edge = 4 * (p.a + p.b + p.c);

      metricsHtml = `
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.volLbl`))}</div>
          <div class="metric-mini-value">${vol} sm³</div>
        </div>
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.surfLbl`))} / L</div>
          <div class="metric-mini-value">${surf} sm² (${edge} sm)</div>
        </div>`;
      blocksHtml = buildBlocksMarkup([
        { kind: "geo", text: `GeoGebra 3D: Prism(Polygon((0,0,0),(${p.a},0,0),(${p.a},${p.b},0),(0,${p.b},0)), ${p.c})` },
        { kind: "loop", text: `Scratch: repeat (${p.c}) [ repeat (${p.b}) [ repeat (${p.a}) [ place 1cm³ cube ] ] ]` }
      ]);
      insightText = t(`${prefix}.insight`)
        .replace("{a}", p.a)
        .replace("{b}", p.b)
        .replace("{c}", p.c)
        .replace("{vol}", vol)
        .replace("{surf}", surf);
    } else if (lab === "functions") {
      modeHtml = `
        <div class="lab-mode-pills">
          <button type="button" class="env-tab${p.mode === "linear" ? " active" : ""}" data-lab-mode="linear">${escapeFn(t(`${prefix}.modeLinear`))}</button>
          <button type="button" class="env-tab${p.mode === "quadratic" ? " active" : ""}" data-lab-mode="quadratic">${escapeFn(t(`${prefix}.modeQuadratic`))}</button>
        </div>`;
      paramsHtml = [
        paramFieldHtml("a", t(`${prefix}.paramA`), p.a, -5, 5, 0.5),
        paramFieldHtml("b", t(`${prefix}.paramB`), p.b, -10, 10, 0.5),
        p.mode === "quadratic" ? paramFieldHtml("c", t(`${prefix}.paramC`), p.c, -10, 10, 0.5) : "",
        paramFieldHtml("x0", t(`${prefix}.paramX0`), p.x0, -6, 6, 0.5)
      ].join("");

      const fx0 = p.mode === "linear" ? p.a * p.x0 + p.b : p.a * p.x0 * p.x0 + p.b * p.x0 + p.c;
      const oy = p.mode === "linear" ? p.b : p.c;
      const extraVal = p.mode === "linear"
        ? (Math.abs(p.a) < 1e-6 ? "∞" : `(${fmt(-p.b / p.a)}; 0)`)
        : `D = ${fmt(p.b * p.b - 4 * p.a * p.c)}`;
      const eqDesmos = p.mode === "linear"
        ? `y = ${fmt(p.a)}x ${p.b >= 0 ? "+" : "-"} ${fmt(Math.abs(p.b))}`
        : `y = ${fmt(p.a)}x^2 ${p.b >= 0 ? "+" : "-"} ${fmt(Math.abs(p.b))}x ${p.c >= 0 ? "+" : "-"} ${fmt(Math.abs(p.c))}`;

      metricsHtml = `
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.fx0Lbl`))}</div>
          <div class="metric-mini-value">f(${fmt(p.x0)}) = ${fmt(fx0)}</div>
        </div>
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.oyLbl`))} / ${escapeFn(t(`${prefix}.extraLbl`))}</div>
          <div class="metric-mini-value">(0; ${fmt(oy)}) • ${extraVal}</div>
        </div>`;
      blocksHtml = buildBlocksMarkup([
        { kind: "geo", text: `Desmos / GeoGebra: ${eqDesmos}` },
        { kind: "math", text: `Probe Point: P = (${fmt(p.x0)}, ${fmt(fx0)})` }
      ]);
      insightText = t(`${prefix}.insight`)
        .replace(/\{x0\}/g, fmt(p.x0))
        .replace("{fx0}", fmt(fx0))
        .replace("{oy}", fmt(oy));
    } else {
      paramsHtml = [
        paramFieldHtml("trials", t(`${prefix}.paramN`), p.trials, 10, 500, 10),
        paramFieldHtml("targetP", t(`${prefix}.paramP`), p.targetP, 5, 95, 5)
      ].join("");
      extraBtnHtml = `<button type="button" class="btn btn-primary btn-sm" id="btnRunLabSim" style="margin-top:0.25rem;">${escapeFn(t(`${prefix}.runBtn`))}</button>`;

      const expPct = p.trials > 0 ? Math.round((p.hits / p.trials) * 100) : 0;
      metricsHtml = `
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.theoLbl`))}</div>
          <div class="metric-mini-value">${p.targetP}%</div>
        </div>
        <div class="metric-mini">
          <div class="metric-mini-label">${escapeFn(t(`${prefix}.expLbl`))}</div>
          <div class="metric-mini-value">${p.hits}/${p.trials} (${expPct}%)</div>
        </div>`;
      blocksHtml = buildBlocksMarkup([
        { kind: "hat", text: "when [Green Flag] clicked -> set [hits] to 0" },
        { kind: "loop", text: `repeat (${p.trials}) times` },
        { kind: "math", text: `if <(pick random 1 to 100) <= (${p.targetP})> then change [hits] by 1` }
      ]);
      insightText = t(`${prefix}.insight`)
        .replace("{n}", p.trials)
        .replace("{hits}", p.hits)
        .replace("{exp}", expPct)
        .replace("{theo}", p.targetP);
    }

    panel.innerHTML = `
      <div class="control-block">
        <div class="slider-label" style="margin-bottom:0.45rem;">${escapeFn(t("visuals.labs.paramsTitle"))}</div>
        ${modeHtml}
        ${paramsHtml}
        ${extraBtnHtml}
      </div>
      <div class="control-block">
        <div class="slider-label" style="margin-bottom:0.45rem;">${escapeFn(t("visuals.labs.resultTitle"))}</div>
        <div class="metrics-row">${metricsHtml}</div>
        <div class="insight-box" style="margin-top:0.75rem;">
          ${escapeFn(insightText)}
        </div>
      </div>
      <div class="control-block">
        <div class="slider-label" style="margin-bottom:0.4rem;">${escapeFn(t("visuals.labs.blocksTitle"))}</div>
        <div class="lab-blocks-preview">${blocksHtml}</div>
      </div>`;

    panel.querySelectorAll("[data-lab-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.mode = btn.dataset.labMode;
        renderControls();
        drawCanvas();
        syncMask();
      });
    });

    const simBtn = document.getElementById("btnRunLabSim");
    if (simBtn) {
      simBtn.addEventListener("click", () => {
        let hits = 0;
        for (let i = 0; i < p.trials; i++) {
          if (Math.random() * 100 < p.targetP) hits++;
        }
        p.hits = hits;
        renderControls();
        drawCanvas();
        syncMask();
      });
    }

    bindParamInputs(() => {
      // Refresh metrics/blocks dynamically without rebuilding the slider being dragged
      drawCanvas();
      refreshDynamicOutputs();
      syncMask();
      renderWorkspaceToolbar();
      if (window.UniversalLabEngine && window.UniversalLabEngine.state.dockTab === "challenge") {
        renderDock();
      }
    });
  }

  function refreshDynamicOutputs() {
    const panel = document.getElementById("visualControlsPanel");
    if (!panel) return;
    const lab = labState.activeLab;
    const p = labState.params[lab];
    const t = translateFn;
    const prefix = `visuals.labs.items.${lab}`;
    const metrics = panel.querySelectorAll(".metric-mini-value");
    const insight = panel.querySelector(".insight-box");
    const blocks = panel.querySelector(".lab-blocks-preview");

    if (lab === "numbers") {
      const digits = String(Math.round(clamp(p.num, 10, 999999))).split("");
      const parts = [];
      digits.forEach((d, idx) => {
        const place = Math.pow(10, digits.length - 1 - idx);
        if (Number(d) > 0) parts.push(`${Number(d) * place}`);
      });
      const expanded = parts.join(" + ") || "0";
      const dec = (p.a / p.b).toFixed(2);
      const pct = Math.round((p.a / p.b) * 100);
      const ak = p.a * p.k;
      if (metrics[0]) metrics[0].textContent = expanded;
      if (metrics[1]) metrics[1].textContent = `${p.a}/${p.b} ≈ ${dec} (${ak}/${p.b})`;
      if (insight) {
        insight.textContent = t(`${prefix}.insight`)
          .replace("{expanded}", expanded).replace(/\{a\}/g, p.a).replace(/\{b\}/g, p.b)
          .replace(/\{k\}/g, p.k).replace("{ak}", ak).replace("{dec}", dec).replace("{pct}", pct);
      }
      if (blocks) {
        blocks.innerHTML = buildBlocksMarkup(
          p.mode === "place"
            ? [
                { kind: "hat", text: "when [Green Flag] clicked" },
                { kind: "var", text: `set [N] to (${Math.round(p.num)})` },
                { kind: "loop", text: `repeat (length of [N]) -> decompose place value` },
                { kind: "math", text: `say (${expanded})` }
              ]
            : [
                { kind: "hat", text: "Blockly / Scratch Fraction" },
                { kind: "var", text: `set [a] to (${p.a}), [b] to (${p.b}), [k] to (${p.k})` },
                { kind: "math", text: `value = (${p.a} / ${p.b}) = ${dec} | scaled = (${ak} / ${p.b})` }
              ]
        );
      }
    } else if (lab === "geometry") {
      const area = fmt(0.5 * p.base * p.height);
      const rectArea = fmt(p.base * p.height);
      const angType = p.angle < 90 ? t(`${prefix}.acute`) : p.angle === 90 ? t(`${prefix}.right`) : t(`${prefix}.obtuse`);
      if (metrics[0]) metrics[0].textContent = `${area} sm²`;
      if (metrics[1]) metrics[1].textContent = p.mode === "triangle" ? `${rectArea} sm²` : angType;
      if (insight) {
        insight.textContent = t(`${prefix}.insight`)
          .replace("{shift}", p.shift).replace(/\{a\}/g, p.base).replace(/\{h\}/g, p.height).replace("{area}", area);
      }
      if (blocks) {
        blocks.innerHTML = buildBlocksMarkup(
          p.mode === "triangle"
            ? [
                { kind: "geo", text: `A = (0, 0), B = (${p.base}, 0), C = (${p.shift}, ${p.height})` },
                { kind: "geo", text: `Polygon(A, B, C) -> Area = ${area}` },
                { kind: "geo", text: `Altitude h = PerpendicularLine(C, Segment(A, B))` }
              ]
            : [
                { kind: "geo", text: `O = (0, 0), A = (6, 0)` },
                { kind: "geo", text: `B = Rotate(A, ${p.angle}°, O)` },
                { kind: "geo", text: `Angle(A, O, B) = ${p.angle}°` }
              ]
        );
      }
    } else if (lab === "space3d") {
      const vol = p.a * p.b * p.c;
      const surf = 2 * (p.a * p.b + p.b * p.c + p.a * p.c);
      const edge = 4 * (p.a + p.b + p.c);
      if (metrics[0]) metrics[0].textContent = `${vol} sm³`;
      if (metrics[1]) metrics[1].textContent = `${surf} sm² (${edge} sm)`;
      if (insight) {
        insight.textContent = t(`${prefix}.insight`)
          .replace("{a}", p.a).replace("{b}", p.b).replace("{c}", p.c).replace("{vol}", vol).replace("{surf}", surf);
      }
      if (blocks) {
        blocks.innerHTML = buildBlocksMarkup([
          { kind: "geo", text: `GeoGebra 3D: Prism(Polygon((0,0,0),(${p.a},0,0),(${p.a},${p.b},0),(0,${p.b},0)), ${p.c})` },
          { kind: "loop", text: `Scratch: repeat (${p.c}) [ repeat (${p.b}) [ repeat (${p.a}) [ place 1cm³ cube ] ] ]` }
        ]);
      }
    } else if (lab === "functions") {
      const fx0 = p.mode === "linear" ? p.a * p.x0 + p.b : p.a * p.x0 * p.x0 + p.b * p.x0 + p.c;
      const oy = p.mode === "linear" ? p.b : p.c;
      const extraVal = p.mode === "linear"
        ? (Math.abs(p.a) < 1e-6 ? "∞" : `(${fmt(-p.b / p.a)}; 0)`)
        : `D = ${fmt(p.b * p.b - 4 * p.a * p.c)}`;
      const eqDesmos = p.mode === "linear"
        ? `y = ${fmt(p.a)}x ${p.b >= 0 ? "+" : "-"} ${fmt(Math.abs(p.b))}`
        : `y = ${fmt(p.a)}x^2 ${p.b >= 0 ? "+" : "-"} ${fmt(Math.abs(p.b))}x ${p.c >= 0 ? "+" : "-"} ${fmt(Math.abs(p.c))}`;
      if (metrics[0]) metrics[0].textContent = `f(${fmt(p.x0)}) = ${fmt(fx0)}`;
      if (metrics[1]) metrics[1].textContent = `(0; ${fmt(oy)}) • ${extraVal}`;
      if (insight) {
        insight.textContent = t(`${prefix}.insight`)
          .replace(/\{x0\}/g, fmt(p.x0)).replace("{fx0}", fmt(fx0)).replace("{oy}", fmt(oy));
      }
      if (blocks) {
        blocks.innerHTML = buildBlocksMarkup([
          { kind: "geo", text: `Desmos / GeoGebra: ${eqDesmos}` },
          { kind: "math", text: `Probe Point: P = (${fmt(p.x0)}, ${fmt(fx0)})` }
        ]);
      }
    } else if (lab === "probability") {
      if (p.hits > p.trials) p.hits = Math.round((p.targetP / 100) * p.trials);
      const expPct = p.trials > 0 ? Math.round((p.hits / p.trials) * 100) : 0;
      if (metrics[0]) metrics[0].textContent = `${p.targetP}%`;
      if (metrics[1]) metrics[1].textContent = `${p.hits}/${p.trials} (${expPct}%)`;
      if (insight) {
        insight.textContent = t(`${prefix}.insight`)
          .replace("{n}", p.trials).replace("{hits}", p.hits).replace("{exp}", expPct).replace("{theo}", p.targetP);
      }
      if (blocks) {
        blocks.innerHTML = buildBlocksMarkup([
          { kind: "hat", text: "when [Green Flag] clicked -> set [hits] to 0" },
          { kind: "loop", text: `repeat (${p.trials}) times` },
          { kind: "math", text: `if <(pick random 1 to 100) <= (${p.targetP})> then change [hits] by 1` }
        ]);
      }
    }
  }

  function renderEmbedBar() {
    const bar = document.getElementById("labEmbedBar");
    if (!bar) return;
    const def = getDef();
    const t = translateFn;
    const activeUrl = getActiveEmbedUrl();

    const presetButtons = def.presets
      .map((pr) => `<button type="button" class="preset-chip" data-embed-preset="${escapeFn(pr.url)}">${escapeFn(pr.label)}</button>`)
      .join("");

    bar.innerHTML = `
      <div class="lab-embed-head">
        <span>🌐 ${escapeFn(t("visuals.labs.embedTitle"))}</span>
        <div class="lab-embed-presets">${presetButtons}</div>
      </div>
      <div class="lab-embed-row">
        <input type="url" id="labEmbedUrlInput" class="form-control" value="${escapeFn(activeUrl)}" placeholder="${escapeFn(t("visuals.labs.embedPlaceholder"))}" />
        <button type="button" class="btn btn-sm btn-outline" id="btnLabEmbedApply">${escapeFn(t("visuals.labs.embedApply"))}</button>
        <button type="button" class="btn btn-sm btn-primary" id="btnLabEmbedToggle">${escapeFn(labState.embedOpen ? t("visuals.labs.embedHide") : t("visuals.labs.embedShow"))}</button>
        <button type="button" class="btn btn-sm btn-outline" id="btnLabEmbedOpenTab">${escapeFn(t("visuals.labs.embedOpenTab"))}</button>
      </div>
      <div class="form-hint" style="margin:0;">${escapeFn(labState.embedOpen ? t("visuals.labs.embedActiveNote") : t("visuals.labs.embedPresetHint"))}</div>`;

    const urlInput = document.getElementById("labEmbedUrlInput");
    bar.querySelectorAll("[data-embed-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextUrl = btn.dataset.embedPreset;
        labState.embedUrls[def.id] = nextUrl;
        saveEmbedUrls(labState.embedUrls);
        if (urlInput) urlInput.value = nextUrl;
        labState.embedOpen = true;
        syncEmbedViewport();
        renderEmbedBar();
      });
    });

    document.getElementById("btnLabEmbedApply").addEventListener("click", () => {
      const normalized = normalizeEmbedUrl(urlInput ? urlInput.value : "");
      if (!normalized) return;
      labState.embedUrls[def.id] = normalized;
      saveEmbedUrls(labState.embedUrls);
      if (urlInput) urlInput.value = normalized;
      labState.embedOpen = true;
      syncEmbedViewport();
      renderEmbedBar();
    });

    document.getElementById("btnLabEmbedToggle").addEventListener("click", () => {
      if (!labState.embedOpen && urlInput && urlInput.value.trim()) {
        const normalized = normalizeEmbedUrl(urlInput.value);
        if (normalized) {
          labState.embedUrls[def.id] = normalized;
          saveEmbedUrls(labState.embedUrls);
        }
      }
      labState.embedOpen = !labState.embedOpen;
      syncEmbedViewport();
      renderEmbedBar();
    });

    document.getElementById("btnLabEmbedOpenTab").addEventListener("click", () => {
      const target = normalizeEmbedUrl(urlInput ? urlInput.value : "") || getActiveEmbedUrl();
      if (target) window.open(target, "_blank", "noopener,noreferrer");
    });
  }

  function syncEmbedViewport() {
    const canvasWrap = document.getElementById("labCanvasWrap");
    const embedWrap = document.getElementById("labEmbedWrap");
    const iframe = document.getElementById("labExternalIframe");
    if (!canvasWrap || !embedWrap || !iframe) return;
    if (labState.embedOpen) {
      const target = getActiveEmbedUrl();
      canvasWrap.style.display = "none";
      embedWrap.style.display = "block";
      if (target && iframe.src !== target) {
        iframe.src = target;
      }
    } else {
      embedWrap.style.display = "none";
      canvasWrap.style.display = "block";
    }
  }

  function drawCanvas() {
    const s = setupCanvas();
    if (!s) return;
    const { ctx, w, h } = s;
    const dark = isDark();
    const ink = dark ? "#e2e8f0" : "#0f172a";
    const subInk = dark ? "#94a3b8" : "#64748b";
    const gridCol = dark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.07)";
    const badge = document.getElementById("liveEquationBadge");
    const platformBadge = document.getElementById("labPlatformBadge");
    const legendEl = document.getElementById("canvasLegend");
    const lab = labState.activeLab;
    const p = labState.params[lab];
    const t = translateFn;

    if (platformBadge) {
      platformBadge.textContent = t(`visuals.labs.items.${lab}.badge`);
    }

    if (lab === "numbers") {
      if (p.mode === "place") {
        const val = Math.round(clamp(p.num, 10, 999999));
        if (badge) badge.textContent = `N = ${val.toLocaleString("en-US").replace(/,/g, " ")}`;
        const places = [
          { label: "100 000", d: Math.floor(val / 100000) % 10, color: "#4f46e5" },
          { label: "10 000", d: Math.floor(val / 10000) % 10, color: "#0284c7" },
          { label: "1 000", d: Math.floor(val / 1000) % 10, color: "#0d9488" },
          { label: "100", d: Math.floor(val / 100) % 10, color: "#059669" },
          { label: "10", d: Math.floor(val / 10) % 10, color: "#d97706" },
          { label: "1", d: val % 10, color: "#e11d48" }
        ];
        const colW = (w - 80) / 6;
        places.forEach((pl, idx) => {
          const x = 40 + idx * colW + 8;
          const bw = colW - 16;
          ctx.fillStyle = gridCol;
          ctx.fillRect(x, 45, bw, 310);
          ctx.strokeStyle = pl.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(x, 45, bw, 310);

          ctx.fillStyle = pl.color;
          ctx.font = "700 13px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(pl.label, x + bw / 2, 70);

          for (let i = 0; i < pl.d; i++) {
            const cy = 335 - i * 26;
            ctx.beginPath();
            ctx.arc(x + bw / 2, cy, 10, 0, Math.PI * 2);
            ctx.fillStyle = pl.color;
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.font = "700 10px Inter, sans-serif";
            ctx.fillText(String(i + 1), x + bw / 2, cy + 3.5);
          }

          ctx.fillStyle = ink;
          ctx.font = "800 22px JetBrains Mono, monospace";
          ctx.fillText(String(pl.d), x + bw / 2, 392);
        });
      } else {
        const a = Math.round(clamp(p.a, 1, 24));
        const b = Math.round(clamp(p.b, 1, 24));
        const k = Math.round(clamp(p.k, 1, 10));
        if (badge) badge.textContent = `${a}/${b} × ${k} = ${a * k}/${b}`;

        // Draw Bar Model for a/b
        ctx.font = "700 15px Inter, sans-serif";
        ctx.fillStyle = ink;
        ctx.textAlign = "left";
        ctx.fillText(`${a}/${b}  (≈ ${(a / b).toFixed(2)})`, 50, 56);
        const barW = w - 100;
        const unitW = barW / Math.max(b, a);
        for (let i = 0; i < Math.max(b, a); i++) {
          const x = 50 + i * unitW;
          ctx.fillStyle = i < a ? "#0284c7" : gridCol;
          ctx.fillRect(x + 2, 72, Math.max(2, unitW - 4), 56);
          ctx.strokeStyle = dark ? "#334155" : "#94a3b8";
          ctx.strokeRect(x + 2, 72, Math.max(2, unitW - 4), 56);
        }

        // Draw scaled (a*k)/b
        ctx.fillStyle = ink;
        ctx.fillText(`× ${k}  →  ${a * k}/${b}  (${Math.floor((a * k) / b)} + ${(a * k) % b}/${b})`, 50, 178);
        const totalSegs = Math.max(b, a * k);
        const unit2 = barW / totalSegs;
        for (let i = 0; i < totalSegs; i++) {
          const x = 50 + i * unit2;
          ctx.fillStyle = i < a * k ? "#10b981" : gridCol;
          ctx.fillRect(x + 1, 196, Math.max(2, unit2 - 2), 48);
        }

        // Circle fraction model at bottom center
        const cx = w / 2;
        const cy = 342;
        const r = 74;
        const sliceCount = Math.min(b, 24);
        for (let i = 0; i < sliceCount; i++) {
          const start = -Math.PI / 2 + (i * Math.PI * 2) / sliceCount;
          const end = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / sliceCount;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, start, end);
          ctx.closePath();
          ctx.fillStyle = i < a ? "rgba(2, 132, 199, 0.78)" : gridCol;
          ctx.fill();
          ctx.strokeStyle = dark ? "#1e293b" : "#ffffff";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      if (legendEl) {
        legendEl.innerHTML = `<span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>Scratch / Blockly Model</span>`;
      }
    } else if (lab === "geometry") {
      // Draw subtle grid
      ctx.strokeStyle = gridCol;
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 30) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = 30; gy < h; gy += 30) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      if (p.mode === "triangle") {
        const area = 0.5 * p.base * p.height;
        if (badge) badge.textContent = `S = ½ × ${p.base} × ${p.height} = ${fmt(area)} sm²`;
        const scale = 18;
        const ox = 160;
        const oy = 365;
        const ax = ox;
        const ay = oy;
        const bx = ox + p.base * scale;
        const by = oy;
        const cx = ox + p.shift * scale;
        const cy = oy - p.height * scale;

        // Enclosing rectangle (a * h)
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 2;
        ctx.strokeRect(ox, cy, p.base * scale, p.height * scale);
        ctx.setLineDash([]);

        // Extension line if vertex C falls outside AB
        if (cx < ax || cx > bx) {
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = subInk;
          ctx.beginPath();
          ctx.moveTo(cx < ax ? ax : bx, oy);
          ctx.lineTo(cx, oy);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Triangle fill
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.closePath();
        ctx.fillStyle = "rgba(37, 99, 235, 0.22)";
        ctx.fill();
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Altitude segment h
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, oy);
        ctx.stroke();
        ctx.setLineDash([]);

        // Right-angle marker at foot of height
        const sq = 12;
        const dir = cx > ox + 20 ? -1 : 1;
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 2;
        ctx.strokeRect(cx + (dir < 0 ? -sq : 0), oy - sq, sq, sq);

        ctx.fillStyle = "#059669";
        ctx.font = "800 15px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`a = ${p.base} sm`, (ax + bx) / 2, oy + 26);

        ctx.fillStyle = "#e11d48";
        ctx.textAlign = "left";
        ctx.fillText(`h = ${p.height} sm`, cx + 10, (cy + oy) / 2);

        [[ax, ay, "A"], [bx, by, "B"], [cx, cy, "C"]].forEach(([px, py, lbl]) => {
          ctx.beginPath();
          ctx.arc(px, py, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = "#2563eb";
          ctx.fill();
          ctx.fillStyle = ink;
          ctx.font = "700 13px Inter, sans-serif";
          ctx.fillText(lbl, px - 4, py - 11);
        });
      } else {
        if (badge) badge.textContent = `α = ${p.angle}°`;
        const ox = 360;
        const oy = 325;
        const r = 195;
        // Protractor arc
        ctx.beginPath();
        ctx.arc(ox, oy, r, Math.PI, 0);
        ctx.strokeStyle = subInk;
        ctx.lineWidth = 2;
        ctx.stroke();

        const rad = (p.angle * Math.PI) / 180;
        // Filled angle sector
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.arc(ox, oy, 75, 0, -rad, true);
        ctx.closePath();
        ctx.fillStyle = p.angle === 90 ? "rgba(16, 185, 129, 0.35)" : "rgba(37, 99, 235, 0.26)";
        ctx.fill();

        // Rays
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + r, oy);
        ctx.stroke();

        ctx.strokeStyle = "#e11d48";
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(rad) * r, oy - Math.sin(rad) * r);
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.font = "800 20px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${p.angle}°`, ox + Math.cos(rad / 2) * 105, oy - Math.sin(rad / 2) * 105);
      }
      if (legendEl) {
        legendEl.innerHTML = `<span class="legend-item"><span class="legend-swatch" style="background:#2563eb;"></span>GeoGebra Polygon / Angle</span><span class="legend-item"><span class="legend-swatch" style="background:#e11d48;"></span>h / 90°</span>`;
      }
    } else if (lab === "space3d") {
      const a = Math.round(clamp(p.a, 1, 12));
      const b = Math.round(clamp(p.b, 1, 10));
      const c = Math.round(clamp(p.c, 1, 10));
      const vol = a * b * c;
      if (badge) badge.textContent = `V = ${a} × ${b} × ${c} = ${vol} sm³`;

      const unit = Math.min(28, Math.floor(220 / Math.max(a + b * 0.5, c + b * 0.5)));
      const dx = unit * 0.55;
      const dy = unit * 0.36;
      const ox = 250 - (a * unit - b * dx) / 2;
      const oy = 350;

      const proj = (x, y, z) => [ox + x * unit + y * dx, oy - z * unit - y * dy];

      const drawFace = (pts, fill, stroke) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      };

      // Outer isometric prism
      drawFace([proj(0, 0, c), proj(a, 0, c), proj(a, b, c), proj(0, b, c)], "rgba(56, 189, 248, 0.35)", "#0284c7");
      drawFace([proj(a, 0, 0), proj(a, b, 0), proj(a, b, c), proj(a, 0, c)], "rgba(16, 185, 129, 0.32)", "#059669");
      drawFace([proj(0, 0, 0), proj(a, 0, 0), proj(a, 0, c), proj(0, 0, c)], "rgba(37, 99, 235, 0.28)", "#2563eb");

      // Unit cube grid subdivisions on visible faces
      ctx.strokeStyle = dark ? "rgba(226,232,240,0.45)" : "rgba(15,23,42,0.35)";
      ctx.lineWidth = 1;
      for (let i = 1; i < a; i++) {
        const [x1, y1] = proj(i, 0, 0); const [x2, y2] = proj(i, 0, c);
        const [x3, y3] = proj(i, b, c);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
      }
      for (let j = 1; j < b; j++) {
        const [x1, y1] = proj(0, j, c); const [x2, y2] = proj(a, j, c);
        const [x3, y3] = proj(a, j, 0);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
      }
      for (let k = 1; k < c; k++) {
        const [x1, y1] = proj(0, 0, k); const [x2, y2] = proj(a, 0, k);
        const [x3, y3] = proj(a, b, k);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
      }

      ctx.fillStyle = ink;
      ctx.font = "800 15px Inter, sans-serif";
      const [axm, aym] = proj(a / 2, 0, 0);
      ctx.fillText(`a = ${a} sm`, axm - 24, aym + 24);
      const [bxm, bym] = proj(a, b / 2, 0);
      ctx.fillText(`b = ${b} sm`, bxm + 12, bym + 12);
      const [cxm, cym] = proj(0, 0, c / 2);
      ctx.fillText(`c = ${c} sm`, cxm - 68, cym);

      if (legendEl) {
        legendEl.innerHTML = `<span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>3D Prism (1 sm³ units: ${vol})</span>`;
      }
    } else if (lab === "functions") {
      const cx = w / 2;
      const cy = h / 2;
      const scale = 30;
      // Grid & axes
      ctx.strokeStyle = gridCol;
      ctx.lineWidth = 1;
      for (let gx = cx % scale; gx < w; gx += scale) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = cy % scale; gy < h; gy += scale) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }
      ctx.strokeStyle = subInk;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();

      const f = (x) => (p.mode === "linear" ? p.a * x + p.b : p.a * x * x + p.b * x + p.c);
      if (badge) {
        badge.textContent = p.mode === "linear"
          ? `y = ${fmt(p.a)}x ${p.b >= 0 ? "+" : "-"} ${fmt(Math.abs(p.b))}`
          : `y = ${fmt(p.a)}x² ${p.b >= 0 ? "+" : "-"} ${fmt(Math.abs(p.b))}x ${p.c >= 0 ? "+" : "-"} ${fmt(Math.abs(p.c))}`;
      }

      // Curve
      ctx.beginPath();
      let started = false;
      for (let px = 0; px <= w; px += 2) {
        const x = (px - cx) / scale;
        const y = f(x);
        const py = cy - y * scale;
        if (py < -200 || py > h + 200) {
          started = false;
          continue;
        }
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Probe point (x0, f(x0))
      const fx0 = f(p.x0);
      const px0 = cx + p.x0 * scale;
      const py0 = cy - fx0 * scale;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px0, cy);
      ctx.lineTo(px0, py0);
      ctx.lineTo(cx, py0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(px0, py0, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = "#e11d48";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = "800 13px JetBrains Mono, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`(${fmt(p.x0)}; ${fmt(fx0)})`, px0 + 10, py0 - 10);

      if (legendEl) {
        legendEl.innerHTML = `<span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>f(x)</span><span class="legend-item"><span class="legend-swatch" style="background:#e11d48;"></span>(${fmt(p.x0)}; ${fmt(fx0)})</span>`;
      }
    } else if (lab === "probability") {
      if (p.hits > p.trials) p.hits = Math.round((p.targetP / 100) * p.trials);
      const expPct = p.trials > 0 ? Math.round((p.hits / p.trials) * 100) : 0;
      if (badge) badge.textContent = `N=${p.trials} | P=${p.targetP}% | Exp=${expPct}%`;

      const barAreaH = 280;
      const baseLineY = 360;
      // Theoretical bar
      const theoH = (p.targetP / 100) * barAreaH;
      const expH = (expPct / 100) * barAreaH;
      const failPct = 100 - expPct;
      const failH = (failPct / 100) * barAreaH;

      const bars = [
        { x: 150, h: theoH, pct: p.targetP, color: "#0284c7", label: "Teoriya P(A)" },
        { x: 340, h: expH, pct: expPct, color: "#10b981", label: `Hits (${p.hits})` },
        { x: 530, h: failH, pct: failPct, color: "#94a3b8", label: `Miss (${p.trials - p.hits})` }
      ];

      // Target dashed line
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(80, baseLineY - theoH);
      ctx.lineTo(680, baseLineY - theoH);
      ctx.stroke();
      ctx.setLineDash([]);

      bars.forEach((b) => {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, baseLineY - b.h, 90, b.h);
        ctx.fillStyle = ink;
        ctx.font = "800 18px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${b.pct}%`, b.x + 45, baseLineY - b.h - 10);
        ctx.font = "700 13px Inter, sans-serif";
        ctx.fillText(b.label, b.x + 45, baseLineY + 24);
      });

      if (legendEl) {
        legendEl.innerHTML = `<span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>P(A)</span><span class="legend-item"><span class="legend-swatch" style="background:#10b981;"></span>Simulation</span>`;
      }
    }
  }

  function syncMask() {
    const panel = document.getElementById("visualControlsPanel");
    const insight = panel ? panel.querySelector(".insight-box") : null;
    const badge = document.getElementById("liveEquationBadge");
    const btn = document.getElementById("btnVisualToggleAns");
    if (insight) insight.classList.toggle("answer-masked", labState.answerHidden);
    if (badge) badge.classList.toggle("answer-masked", labState.answerHidden);
    if (btn) btn.textContent = labState.answerHidden ? translateFn("visuals.toggleShow") : translateFn("visuals.toggleHide");
  }

  function syncFullscreenButton() {
    const shell = document.getElementById("visualLabShell");
    const btn = document.getElementById("btnLabFullscreen");
    const activeFs = Boolean(document.fullscreenElement === shell || labState.fullscreen);
    if (shell) shell.classList.toggle("is-lab-fullscreen", labState.fullscreen && document.fullscreenElement !== shell);
    if (btn) {
      btn.textContent = activeFs
        ? translateFn("visuals.labExitFullscreenBtn")
        : translateFn("visuals.labFullscreenBtn");
    }
  }

  function toggleFullscreen() {
    const shell = document.getElementById("visualLabShell");
    if (!shell) return;
    if (document.fullscreenElement === shell) {
      labState.fullscreen = false;
      document.exitFullscreen().catch(() => {});
      syncFullscreenButton();
      return;
    }
    if (labState.fullscreen) {
      labState.fullscreen = false;
      syncFullscreenButton();
      return;
    }
    if (shell.requestFullscreen) {
      shell.requestFullscreen().then(() => {
        labState.fullscreen = true;
        syncFullscreenButton();
      }).catch(() => {
        labState.fullscreen = true;
        syncFullscreenButton();
      });
    } else {
      labState.fullscreen = true;
      syncFullscreenButton();
    }
  }

  function renderEngineHeader() {
    const hdr = document.getElementById("labEngineHeader");
    if (!hdr || !window.UniversalLabEngine) return;
    const def = getDef();
    const regEntry = window.CentralLabRegistry ? window.CentralLabRegistry.resolveLab(def.registryId || def.id) : def;
    window.UniversalLabEngine.LabHeader.render(hdr, {
      regEntry,
      activeLabId: def.id,
      tFn: translateFn,
      escFn: escapeFn,
      onModeChange: () => {
        renderEngineHeader();
        renderDock();
      },
      onReturnOrigin: (ctx) => {
        if (onReturnOriginFn) onReturnOriginFn(ctx);
      }
    });
  }

  function renderWorkspaceToolbar() {
    const tb = document.getElementById("labWorkspaceControls");
    const ULE = window.UniversalLabEngine;
    if (!tb || !ULE) return;
    const def = getDef();
    ULE.SimulationWorkspace.renderToolbar(tb, {
      activeLabId: def.id,
      caps: def.capabilities,
      tFn: translateFn,
      escFn: escapeFn,
      onUndo: () => {
        const prev = ULE.HistoryManager.undo(def.id, labState.params[def.id]);
        if (prev) {
          labState.params[def.id] = prev;
          render();
        }
      },
      onRedo: () => {
        const next = ULE.HistoryManager.redo(def.id, labState.params[def.id]);
        if (next) {
          labState.params[def.id] = next;
          render();
        }
      },
      onPlayToggle: () => ULE.AnimationController.toggle(applyAnimationStep, renderWorkspaceToolbar),
      onPrevStep: () => ULE.AnimationController.step(-1, applyAnimationStep, renderWorkspaceToolbar),
      onNextStep: () => ULE.AnimationController.step(1, applyAnimationStep, renderWorkspaceToolbar),
      onSpeedChange: (spd) => ULE.AnimationController.setSpeed(spd),
      onZoomDelta: (delta) => {
        ULE.state.zoom = Math.min(1.6, Math.max(0.75, Number((ULE.state.zoom + delta).toFixed(2))));
        drawCanvas();
        renderWorkspaceToolbar();
      },
      onExportPng: () => ULE.ExportController.exportPng("mathCanvas", def.id)
    });
  }

  function renderDock() {
    const dock = document.getElementById("labPedagogyDock");
    if (!dock || !window.UniversalLabEngine) return;
    const def = getDef();
    window.UniversalLabEngine.LabLayout.renderPedagogyDock(dock, {
      activeLabId: def.id,
      params: labState.params[def.id],
      liveSummary: getLiveSummary(),
      tFn: translateFn,
      escFn: escapeFn,
      onSendEboard: () => {
        if (onSendEboardFn) onSendEboardFn();
      }
    });
  }

  function bindCanvasDragDrop() {
    const canvas = document.getElementById("mathCanvas");
    if (!canvas) return;
    let dragging = false;

    const toLogical = (e) => {
      const rect = canvas.getBoundingClientRect();
      const rawX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 760;
      const rawY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 440;
      const z = window.UniversalLabEngine ? window.UniversalLabEngine.state.zoom || 1 : 1;
      return {
        x: (rawX - 380) / z + 380,
        y: (rawY - 220) / z + 220
      };
    };

    canvas.addEventListener("pointerdown", (e) => {
      const def = getDef();
      if (!def.capabilities || !def.capabilities.dragDrop) return;
      dragging = true;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (window.UniversalLabEngine) {
        window.UniversalLabEngine.HistoryManager.push(def.id, labState.params[def.id]);
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const pt = toLogical(e);
      const lab = labState.activeLab;
      const p = labState.params[lab];
      if (lab === "geometry") {
        if (p.mode === "triangle") {
          p.shift = Math.round(clamp((pt.x - 160) / 18, -6, 14));
          p.height = Math.round(clamp((365 - pt.y) / 18, 2, 16));
        } else {
          const deg = Math.round((Math.atan2(325 - pt.y, pt.x - 360) * 180) / Math.PI);
          p.angle = Math.round(clamp(deg, 15, 165) / 5) * 5;
        }
      } else if (lab === "functions") {
        p.x0 = Number((Math.round(clamp((pt.x - 380) / 30, -6, 6) * 2) / 2).toFixed(1));
      } else if (lab === "space3d") {
        p.a = Math.round(clamp((pt.x - 160) / 26, 1, 12));
        p.c = Math.round(clamp((360 - pt.y) / 24, 1, 10));
      }
      renderControls();
      drawCanvas();
      syncMask();
      if (window.UniversalLabEngine && window.UniversalLabEngine.state.dockTab === "challenge") renderDock();
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      renderWorkspaceToolbar();
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
  }

  function resetActiveLab() {
    const def = getDef();
    if (window.UniversalLabEngine) {
      window.UniversalLabEngine.AnimationController.stop();
      window.UniversalLabEngine.state.zoom = 1;
      window.UniversalLabEngine.HistoryManager.push(def.id, labState.params[def.id]);
    }
    labState.params[def.id] = { ...def.defaults };
    labState.embedOpen = false;
    delete labState.embedUrls[def.id];
    saveEmbedUrls(labState.embedUrls);
    render();
  }

  function bindGlobalEvents() {
    if (initialized) return;
    initialized = true;
    bindCanvasDragDrop();

    const filterBar = document.getElementById("labPlatformFilter");
    if (filterBar) {
      filterBar.querySelectorAll(".env-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          labState.filter = btn.dataset.platform;
          render();
        });
      });
    }

    const fsBtn = document.getElementById("btnLabFullscreen");
    if (fsBtn) fsBtn.addEventListener("click", toggleFullscreen);

    document.addEventListener("fullscreenchange", () => {
      const shell = document.getElementById("visualLabShell");
      if (document.fullscreenElement !== shell && labState.fullscreen && !shell.classList.contains("is-lab-fullscreen")) {
        labState.fullscreen = false;
      }
      syncFullscreenButton();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && labState.fullscreen) {
        labState.fullscreen = false;
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        syncFullscreenButton();
      }
    });
  }

  function init(tFn, escFn, hooks) {
    if (typeof tFn === "function") translateFn = tFn;
    if (typeof escFn === "function") escapeFn = escFn;
    if (hooks && typeof hooks === "object") {
      if (typeof hooks.onReturnOrigin === "function") onReturnOriginFn = hooks.onReturnOrigin;
      if (typeof hooks.onSendEboard === "function") onSendEboardFn = hooks.onSendEboard;
    }
    bindGlobalEvents();
    render();
  }

  function render() {
    const shell = document.getElementById("visualLabShell");
    const runMount = () => {
      renderCatalogBrowsers();
      renderFilterAndCards();
      renderEngineHeader();
      renderWorkspaceToolbar();
      renderControls();
      renderEmbedBar();
      syncEmbedViewport();
      drawCanvas();
      syncMask();
      syncFullscreenButton();
      renderDock();
    };
    if (window.UniversalLabEngine) {
      window.UniversalLabEngine.ErrorHandler.mountSafe(runMount, shell);
    } else {
      runMount();
    }
  }

  window.VisualLabs = {
    LAB_DEFS,
    state: labState,
    init,
    render,
    drawCanvas,
    resetActiveLab,
    toggleFullscreen,
    resolveLabKey,
    selectLabFromLegacy,
    toggleAnswerMask: () => {
      labState.answerHidden = !labState.answerHidden;
      syncMask();
    }
  };
})();
