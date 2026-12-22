/**
 * VizualMatematika — Metodik Konstruktor
 * Asosiy ilova mantiqi, til boshqaruvi (KAA / O‘Z / RU), vizual laboratoriyalar,
 * diagnostika va metodik konstruktor.
 */
(function () {
  "use strict";

  const storage = window.MathKAAStorage;
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const records = value => Array.isArray(value) && value.every(isRecord);

  const STORAGE_KEYS = {
    LANG: "vm_lang",
    THEME: "vm_theme",
    CUSTOM_LESSONS: "vm_custom_lessons",
    DIAG_HISTORY: "vm_diag_history",
    CURRICULUM: "vm_curriculum_v1",
    ADMIN_PIN: "vm_admin_pin",
    GAMES: "vm_practice_games_v1"
  };

  function loadSavedTheme() {
    const t = storage.getItem(STORAGE_KEYS.THEME, value => ["light", "dark"].includes(value));
    return t === "dark" ? "dark" : "light";
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function buildDefaultCurriculum() {
    const rawHier = window.APP_DATA.hierarchy || [];
    const grades = rawHier.map((g) => {
      const gStr = String(g.grade);
      const books = g.textbooks || [];
      const sections = books.map((tb, sIdx) => {
        const sNum = sIdx + 1;
        const tbKaa = tb.i18n && tb.i18n.kaa ? tb.i18n.kaa : { title: `${sNum}-bólim`, subtitle: "" };
        const tbUz = tb.i18n && tb.i18n.uz ? tb.i18n.uz : { title: `${sNum}-bo‘lim`, subtitle: "" };
        const tbRu = tb.i18n && tb.i18n.ru ? tb.i18n.ru : { title: `Раздел ${sNum}`, subtitle: "" };
        return {
          id: tb.id || `g${gStr}-sec-${sNum}`,
          num: String(sNum),
          i18n: {
            kaa: { title: `${sNum}-bólim • ${tbKaa.title}`, subtitle: tbKaa.subtitle || "" },
            uz: { title: `${sNum}-bo‘lim • ${tbUz.title}`, subtitle: tbUz.subtitle || "" },
            ru: { title: `Раздел ${sNum} • ${tbRu.title}`, subtitle: tbRu.subtitle || "" }
          },
          chapters: deepClone(tb.chapters || [])
        };
      });
      return {
        id: `grade-${gStr}`,
        num: gStr,
        i18n: {
          kaa: { title: `${gStr}-klass`, subtitle: sections[0] ? sections[0].i18n.kaa.title : "" },
          uz: { title: `${gStr}-sinf`, subtitle: sections[0] ? sections[0].i18n.uz.title : "" },
          ru: { title: `${gStr} класс`, subtitle: sections[0] ? sections[0].i18n.ru.title : "" }
        },
        sections
      };
    });

    return {
      grades,
      lessons: deepClone(window.APP_DATA.lessons || [])
    };
  }

  function resolveModuleResourcePath(rawPath, kind) {
    if (!rawPath || typeof rawPath !== "string") return rawPath;
    const trimmed = rawPath.trim();
    if (/^https?:/i.test(trimmed)) return trimmed;
    const clean = trimmed.replace(/^\.\//, "");
    if (kind === "game" && clean.startsWith("games/")) {
      return `./modules/kaa-sinaw/${clean}`;
    }
    if (kind === "lesson" && clean.startsWith("lessons/")) {
      return `./modules/kaa-sabaq/${clean}`;
    }
    return trimmed;
  }

  // Lesson and game addresses can come from the Admin form or an imported curriculum file.
  // Returns the decoded and re-encoded address, or null unless it loads over http(s)
  // (or file: when the platform itself is opened from disk).
  function toSafeFrameUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return null;
    try {
      const encoded = encodeURI(decodeURI(rawUrl.trim()));
      // Check after decoding: "%6Aavascript:" becomes a script address only then.
      const { protocol } = new URL(encoded, window.location.href);
      const allowed = protocol === "http:" || protocol === "https:"
        || (protocol === "file:" && window.location.protocol === "file:");
      return allowed ? encoded : null;
    } catch {
      return null;
    }
  }

  // Uploaded HTML runs without access to platform storage. Give it temporary in-memory
  // storage so lessons that call localStorage directly keep working.
  const SANDBOX_STORAGE_SHIM = `<script>(() => {
  for (const name of ["localStorage", "sessionStorage"]) {
    try { window[name].length; continue; } catch { /* Blocked by the sandbox. */ }
    const values = new Map();
    Object.defineProperty(window, name, { configurable: true, value: {
      getItem: key => values.has(String(key)) ? values.get(String(key)) : null,
      setItem: (key, value) => { values.set(String(key), String(value)); },
      removeItem: key => { values.delete(String(key)); },
      clear: () => values.clear(),
      key: index => [...values.keys()][index] ?? null,
      get length() { return values.size; }
    } });
  }
})();</script>`;

  function withSandboxStorage(html) {
    // Keep the doctype first, otherwise the page falls into quirks mode.
    const doctype = /^\uFEFF?(?:\s|<!--[\s\S]*?-->)*<!doctype[^>]*>/i.exec(html);
    const at = doctype ? doctype[0].length : 0;
    return html.slice(0, at) + SANDBOX_STORAGE_SHIM + html.slice(at);
  }

  function normalizeCurriculum(raw) {
    if (!raw || !Array.isArray(raw.grades) || !Array.isArray(raw.lessons)) return null;
    const grades = raw.grades.map((g, gi) => {
      const num = String(g.num !== undefined ? g.num : g.grade || gi + 1);
      const rawSecs = Array.isArray(g.sections) ? g.sections : Array.isArray(g.textbooks) ? g.textbooks : [];
      const sections = rawSecs.map((sec, si) => ({
        id: sec.id || `g${num}-sec-${si + 1}`,
        num: String(sec.num !== undefined ? sec.num : si + 1),
        i18n: sec.i18n || { kaa: { title: `${si + 1}-bólim`, subtitle: "" }, uz: { title: `${si + 1}-bo‘lim`, subtitle: "" }, ru: { title: `Раздел ${si + 1}`, subtitle: "" } },
        chapters: Array.isArray(sec.chapters) ? sec.chapters : []
      }));
      return {
        id: g.id || `grade-${num}`,
        num,
        i18n: g.i18n || { kaa: { title: `${num}-klass`, subtitle: "" }, uz: { title: `${num}-sinf`, subtitle: "" }, ru: { title: `${num} класс`, subtitle: "" } },
        sections
      };
    });
    const lessons = raw.lessons.map((l) => (l && l.lessonUrl ? { ...l, lessonUrl: resolveModuleResourcePath(l.lessonUrl, "lesson") } : l));
    return { grades, lessons };
  }

  function loadCurriculum() {
    const saved = storage.readJSON(STORAGE_KEYS.CURRICULUM, value =>
      isRecord(value) && records(value.grades) && records(value.lessons) && value.grades.every(grade =>
        records(grade.sections ?? grade.textbooks ?? []) && (grade.sections ?? grade.textbooks ?? []).every(section =>
          records(section.chapters ?? []))));
    return saved ? normalizeCurriculum(saved) : buildDefaultCurriculum();
  }

  function saveCurriculum() {
    storage.setItem(STORAGE_KEYS.CURRICULUM, JSON.stringify(state.curriculum));
  }

  function getAdminPin() {
    const pin = storage.getItem(STORAGE_KEYS.ADMIN_PIN, value => value.trim().length >= 4);
    return pin ?? (storage.status(STORAGE_KEYS.ADMIN_PIN) === "persistent" ? "2026" : null);
  }

  const state = {
    lang: loadSavedLang(),
    theme: loadSavedTheme(),
    visualAnswerHidden: false,
    activeSection: "home",
    adminMode: false,
    adminModalContext: null,
    pendingAdminHtml: null,
    activeBlobUrl: null,
    curriculum: loadCurriculum(),
    practiceGames: loadPracticeGames(),
    customLessons: loadCustomLessons(),
    filters: { grade: "all", branch: "all", source: "all", search: "" },
    catalogNav: { viewMode: "library", gradeId: null, sectionId: null, chapterId: null },
    iframeOpen: false,
    openIframeLessonId: null,
    openIframeGameId: null,
    openLessonId: null,
    activeEnv: "linear",
    visualParams: {
      linear: { k: 1.5, b: 1, showSlope: true, showParallel: false, b2: -2 },
      quadratic: { a: 1, b: -2, c: -3 },
      system: { k1: 1, b1: 1, k2: -1, b2: 3 },
      pythagoras: { a: 3, b: 4 },
      probability: { trials: 50, targetP: 50, hits: 26, stepLevel: 3, quizAns: null },
      orderOps: { a: 3, b: 4, c: 2, useParens: false },
      fractionRem: { total: 60, n1: 1, d1: 3, n2: 1, d2: 2 },
      triangleArea: { a: 8, h: 5, showRect: true },
      cuboid3d: { a: 4, b: 3, c: 2 },
      ratioSplit: { total: 50, m: 2, n: 3 },
      g5ch1_place100k: { number: 325146, mode: "discs", step: 1, roundTarget: 100 },
      g5ch1_million: { steps: 10, sample: "325146" },
      g5ch1_tenMillion: { milSteps: 10, sample: "3594627", cards: [7, 2, 9, 1, 4, 0, 6] },
      g5ch1_tableChart: { threshold: 5000000, sorted: false }
    },
    quiz: {
      topic: "all",
      index: 0,
      selectedIndex: null,
      checked: false,
      answers: []
    },
    diagHistory: loadDiagHistory(),
    pendingAttachment: null,
    activeFormulaField: "cFormula",
    activeAutoFormulaField: "gParams",
    constructorMode: "games",
    generatedPlan: null,
    board: {
      open: false,
      payload: null,
      stageIndex: 0,
      questionIndex: 0,
      secondsLeft: 45 * 60,
      timerId: null,
      running: false
    }
  };

  /* ================= STORAGE & I18N HELPERS ================= */
  function loadSavedLang() {
    const saved = storage.getItem(STORAGE_KEYS.LANG, value => ["kaa", "uz", "ru"].includes(value));
    return saved ?? "kaa";
  }

  function normalizePracticeGame(g) {
    if (!g || typeof g !== "object") return g;
    const next = g.filePath ? { ...g, filePath: resolveModuleResourcePath(g.filePath, "game") } : { ...g };
    if (next.i18n && next.i18n.kaa && typeof next.i18n.kaa.title === "string" && next.i18n.kaa.title.includes("Bólshekler Jarıspası")) {
      next.i18n = {
        ...next.i18n,
        kaa: { ...next.i18n.kaa, title: next.i18n.kaa.title.replace(/Bólshekler Jarıspası/g, "Bólshekler Jarısı") }
      };
    }
    return next;
  }

  function loadPracticeGames() {
    const saved = storage.readJSON(STORAGE_KEYS.GAMES, records);
    return (saved ?? deepClone(window.APP_DATA?.games || [])).map(normalizePracticeGame);
  }

  function savePracticeGames() {
    storage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(state.practiceGames || []));
  }

  function loadCustomLessons() {
    return storage.readJSON(STORAGE_KEYS.CUSTOM_LESSONS, records) ?? [];
  }

  function saveCustomLessons() {
    storage.setItem(STORAGE_KEYS.CUSTOM_LESSONS, JSON.stringify(state.customLessons));
  }

  function loadDiagHistory() {
    return storage.readJSON(STORAGE_KEYS.DIAG_HISTORY, value => records(value) && value.every(row =>
      row.pct === undefined || Number.isFinite(row.pct))) ?? [];
  }

  function saveDiagHistory() {
    storage.setItem(STORAGE_KEYS.DIAG_HISTORY, JSON.stringify(state.diagHistory.slice(0, 6)));
  }

  function t(path) {
    const dict = window.TRANSLATIONS[state.lang] || window.TRANSLATIONS.uz;
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMath(text) {
    if (window.MathEngine) return window.MathEngine.renderMathInText(text);
    return escapeHtml(text);
  }

  function renderFormula(expr, displayMode = false) {
    if (window.MathEngine) return window.MathEngine.renderFormulaHtml(expr, displayMode);
    return escapeHtml(expr);
  }

  function formatNum(n) {
    const rounded = Math.round(n * 100) / 100;
    return Object.is(rounded, -0) ? "0" : String(rounded);
  }

  function getAllLessons() {
    const base = (state.curriculum && state.curriculum.lessons) || window.APP_DATA.lessons || [];
    return [...state.customLessons, ...base];
  }

  function getLessonContent(lesson) {
    if (lesson.i18n && lesson.i18n[state.lang]) {
      return lesson.i18n[state.lang];
    }
    if (lesson.rawContent) {
      return lesson.rawContent;
    }
    return (lesson.i18n && (lesson.i18n.uz || lesson.i18n.kaa || lesson.i18n.ru)) || {};
  }

  window.KAADoskaLibrary?.configure(() => getAllLessons().map(lesson => {
    const content = getLessonContent(lesson);
    const notes = [content.objective,
      ...(Array.isArray(content.stages) ? content.stages.flatMap(part => [part.stage, part.teacher]) : []),
      content.tips].filter(value => typeof value === "string" && value.trim())
      .slice(0, 24).map(value => value.slice(0, 1400));
    return { id: lesson.id, title: content.title || lesson.id, notes,
      file: lesson.isCustom ? null : resolveModuleResourcePath(lesson.lessonUrl, "lesson") };
  }));

  function getEnvLabel(envKey) {
    const map = {
      numbers: t("visuals.envNumbers"),
      geometry: t("visuals.envGeometry"),
      space3d: t("visuals.envSpace3d"),
      functions: t("visuals.envFunctions"),
      linear: t("visuals.envLinear"),
      quadratic: t("visuals.envQuadratic"),
      system: t("visuals.envSystem"),
      pythagoras: t("visuals.envPythagoras"),
      probability: t("visuals.envProbability"),
      orderOps: t("visuals.envOrderOps"),
      fractionRem: t("visuals.envFractionRem"),
      triangleArea: t("visuals.envTriangleArea"),
      cuboid3d: t("visuals.envCuboid3d"),
      ratioSplit: t("visuals.envRatioSplit"),
      g5ch1_place100k: t("visuals.envCh1Place100k"),
      g5ch1_million: t("visuals.envCh1Million"),
      g5ch1_tenMillion: t("visuals.envCh1TenMillion"),
      g5ch1_tableChart: t("visuals.envCh1TableChart")
    };
    return map[envKey] || envKey;
  }

  /* ================= LANGUAGE SWITCHER ================= */
  function setLanguage(lang) {
    if (!window.TRANSLATIONS[lang]) return;
    state.lang = lang;
    storage.setItem(STORAGE_KEYS.LANG, lang);
    applyLanguage();
    syncEmbeddedModuleFrame("kaaaqilFrame", "modules/kaa-aqil/app/index.html", false);
    syncEmbeddedModuleFrame("kaatapsirmaFrame", "modules/kaa-tapsirma/app/index.html", false);
    syncEmbeddedModuleFrame("kaaformulaFrame", "modules/kaa-formula/app/index.html", false);
    syncEmbeddedModuleFrame("kaaturmisFrame", "modules/kaa-turmis/app/index.html", false);
    if (state.iframeOpen) {
      const frame = document.getElementById("lessonIframe");
      const langBadge = document.getElementById("iframeLessonLangBadge");
      const titleEl = document.getElementById("iframeLessonTitle");
      if (langBadge) langBadge.textContent = lang === "uz" ? "O‘Z" : lang.toUpperCase();
      if (state.openIframeLessonId && titleEl) {
        const curLesson = getAllLessons().find((l) => l.id === state.openIframeLessonId);
        if (curLesson) titleEl.innerHTML = renderMath(getLessonContent(curLesson).title || curLesson.id);
      } else if (state.openIframeGameId && titleEl) {
        const curGame = (state.practiceGames || []).find((g) => g.id === state.openIframeGameId);
        if (curGame) {
          const gt = (curGame.i18n && (curGame.i18n[lang] || curGame.i18n.kaa || curGame.i18n.uz)) || {};
          titleEl.textContent = gt.title || curGame.id;
        }
      }
      const backBtn = document.getElementById("btnCloseIframeLesson");
      if (backBtn) {
        backBtn.textContent = state.openIframeGameId ? t("lessons.returnToSection") : t("lessons.returnToPlatform");
      }
      try {
        if (frame && frame.contentWindow) {
          frame.contentWindow.postMessage({ type: "setLang", lang }, "*");
        }
      } catch (_err) {
        // Fallback when cross-origin
      }
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const btn = document.getElementById("btnToggleTheme");
    if (btn) {
      btn.textContent = state.theme === "dark" ? "☀️" : "🌙";
      btn.setAttribute("data-tooltip", state.theme === "dark" ? t("theme.lightLabel") : t("theme.darkLabel"));
    }
    if (window.KAALabCatalogUI) window.KAALabCatalogUI.syncViewerContext();
    if (window.KAAQuralHost) window.KAAQuralHost.configure({ lang: state.lang, theme: state.theme });
    if (window.KAAQuralCatalog) window.KAAQuralCatalog.syncContext();
    if (window.KAASabaqV040) window.KAASabaqV040.syncShellContext({ lang: state.lang, theme: state.theme });
    syncEmbeddedModuleFrame("kaaaqilFrame", "modules/kaa-aqil/app/index.html", false);
    syncEmbeddedModuleFrame("kaatapsirmaFrame", "modules/kaa-tapsirma/app/index.html", false);
    syncEmbeddedModuleFrame("kaaformulaFrame", "modules/kaa-formula/app/index.html", false);
    syncEmbeddedModuleFrame("kaaturmisFrame", "modules/kaa-turmis/app/index.html", false);
  }

  function syncEmbeddedModuleFrame(frameId, baseSrc, ensureLoaded) {
    const frame = document.getElementById(frameId);
    if (!frame) return;
    if (!frame.getAttribute("src")) {
      if (!ensureLoaded) return;
      const params = new URLSearchParams({
        lang: state.lang || "kaa",
        theme: state.theme || "light",
        embed: "1"
      });
      const proxyUrl = typeof window.MATHKAA_AI_PROXY_URL === "string" ? window.MATHKAA_AI_PROXY_URL.trim() : "";
      if (proxyUrl) params.set("aiProxy", proxyUrl);
      frame.setAttribute("src", `${baseSrc}?${params.toString()}`);
      return;
    }
    try {
      if (frame.contentWindow) {
        const targetOrigin = location.origin === "null" ? "*" : location.origin;
        frame.contentWindow.postMessage({ type: "setLang", lang: state.lang }, targetOrigin);
        frame.contentWindow.postMessage({ type: "setTheme", theme: state.theme }, targetOrigin);
      }
    } catch (_err) {
      // Ignore cross-origin frame errors
    }
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    storage.setItem(STORAGE_KEYS.THEME, state.theme);
    applyTheme();
    if (window.VisualLabs && state.activeSection === "visuals") {
      window.VisualLabs.drawCanvas();
    }
  }

  function applyLanguage() {
    const htmlLangMap = { kaa: "kaa", uz: "uz", ru: "ru" };
    document.documentElement.lang = htmlLangMap[state.lang] || "uz";
    document.title = t("app.pageTitle");
    applyTheme();

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });

    const adminBtn = document.getElementById("btnToggleAdmin");
    const adminBar = document.getElementById("adminControlBar");
    if (adminBtn) {
      adminBtn.classList.toggle("active", state.adminMode);
      adminBtn.textContent = state.adminMode ? t("admin.topBtnActive") : t("admin.topBtn");
    }
    if (adminBar) {
      adminBar.style.display = state.adminMode ? "flex" : "none";
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = t(el.dataset.i18nPlaceholder);
      if (typeof val === "string") {
        el.placeholder = val;
      }
    });

    ["filterGrade", "cGrade", "gGrade"].forEach((selectId) => {
      const sel = document.getElementById(selectId);
      if (!sel) return;
      Array.from(sel.options).forEach((opt) => {
        if (opt.value !== "all") {
          opt.textContent = `${opt.value}${t("common.gradeSuffix")}`;
        }
      });
    });

    document.querySelectorAll("#lessonGradeTabs .grade-tab").forEach((tab) => {
      if (tab.dataset.grade !== "all") {
        tab.textContent = `${tab.dataset.grade}${t("common.gradeSuffix")}`;
      }
      tab.classList.toggle("active", tab.dataset.grade === state.filters.grade);
    });

    if (!state.pendingAttachment) {
      const hintEl = document.getElementById("fileUploadHint");
      if (hintEl) hintEl.textContent = t("constructor.uploadHint");
    }

    const heroEq = document.getElementById("heroMiniEq");
    if (heroEq) heroEq.innerHTML = renderFormula("y = kx + b");
    window.MathKAA_T = t;

    renderSidebar();
    syncSectionLogos();
    updateHeaderCrumb(state.activeSection);
    renderGeneratorDtsOptions();
    renderPracticeGames();
    renderHome();
    renderLessons();
    renderVisualWorkspace();
    renderDiagnostics();
    renderFormulaToolbar();
    updateFormulaPreview();
    renderConstructorPreview();
    renderPilotChecklist();
    if (state.activeSoonModuleId && state.activeSection === "soon") {
      renderSoonModule(state.activeSoonModuleId);
    }

    if (state.generatedPlan) {
      document.getElementById("generatedPlanHeading").textContent = state.generatedPlan.tpl.planTitle;
    }

    if (state.openLessonId) {
      openLessonModal(state.openLessonId);
    }

    if (state.board.open) {
      renderBoardView();
    }

    if (window.EBoard && state.activeSection === "eboard") {
      window.EBoard.init(t);
    }

    if (window.KAAQuralHost) {
      window.KAAQuralHost.configure({ lang: state.lang, theme: state.theme });
    }
    if (window.KAAQuralCatalog) {
      if (state.activeSection === "tools") window.KAAQuralCatalog.render();
      window.KAAQuralCatalog.syncContext();
    }
    if (window.KAASabaqV040) {
      window.KAASabaqV040.syncShellContext({ lang: state.lang, theme: state.theme });
    }
  }

  /* ================= SIDEBAR, REGISTRY & GLOBAL SEARCH ================= */
  function syncSectionLogos() {
    if (!window.MathKAAIcons) return;
    const map = [
      ["#section-lessons .section-logo-badge", "lessons"],
      ["#section-visuals .section-logo-badge", "visuals"],
      ["#section-eboard .section-logo-badge", "eboard"],
      ["#section-diagnostics .section-logo-badge", "diagnostics"],
      ["#section-play .section-logo-badge", "play"]
    ];
    map.forEach(([sel, iconId]) => {
      const el = document.querySelector(sel);
      if (el) el.innerHTML = window.MathKAAIcons.render(iconId);
    });
  }

  function updateHeaderCrumb(modId) {
    const crumbEl = document.getElementById("headerModuleCrumb");
    if (!crumbEl || !window.ModuleRegistry) return;
    const mod = window.ModuleRegistry.getById(modId) || window.ModuleRegistry.getById("home");
    if (!mod) return;
    const mt = mod.translations[state.lang] || mod.translations.kaa;
    crumbEl.innerHTML = `${window.ModuleRegistry.formatBrandHtml(mod)} <span style="font-weight:500;color:var(--text-muted);font-size:0.86rem;">· ${escapeHtml(mt.label)}</span>`;
  }

  function renderSidebar() {
    const navEl = document.getElementById("mkSidebarNav");
    if (!navEl || !window.ModuleRegistry) return;
    const mods = window.ModuleRegistry.getAll();
    const core = mods.filter((m) => m.group === "core");
    const future = mods.filter((m) => m.group === "future");
    const activeModId = state.activeSection === "soon" ? state.activeSoonModuleId : state.activeSection;

    const buildNavBtn = (m) => {
      const mt = m.translations[state.lang] || m.translations.kaa;
      const isActive = activeModId === m.id;
      const iconHtml = window.MathKAAIcons ? window.MathKAAIcons.render(m.icon) : "";
      const soonHtml = m.status === "soon" ? `<span class="mk-soon-pill">${escapeHtml(t("home.statusSoon") || "Tez arada")}</span>` : "";
      return `
        <button type="button" class="mk-nav-item${isActive ? " active" : ""}${m.status === "soon" ? " is-soon" : ""}" data-mod-nav="${m.id}" title="${escapeHtml(m.brandName + " — " + mt.label)}">
          <span class="mk-nav-ico" style="color:${m.color};">${iconHtml}</span>
          <span class="mk-nav-text">
            <span class="mk-nav-brand">${window.ModuleRegistry.formatBrandHtml(m)}</span>
            <span class="mk-nav-sub">${escapeHtml(mt.label)}</span>
          </span>
          ${soonHtml}
        </button>`;
    };

    navEl.innerHTML = `
      <div class="mk-nav-group-label">${escapeHtml(t("app.sidebarGroupCore") || "TIYKARǴÍ")}</div>
      ${core.map(buildNavBtn).join("")}
      <div class="mk-nav-group-label">${escapeHtml(t("app.sidebarGroupFuture") || "RAWAJLANÍW")}</div>
      ${future.map(buildNavBtn).join("")}
    `;

    navEl.querySelectorAll("[data-mod-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.classList.add("is-clicking");
        setTimeout(() => btn.classList.remove("is-clicking"), 320);
        switchSection(btn.dataset.modNav);
      });
    });
  }

  function renderSoonModule(modId) {
    if (!window.ModuleRegistry) return;
    const mod = window.ModuleRegistry.getById(modId);
    if (!mod) return;
    const mt = mod.translations[state.lang] || mod.translations.kaa;
    const iconEl = document.getElementById("soonModuleIcon");
    const titleEl = document.getElementById("soonModuleTitle");
    const descEl = document.getElementById("soonModuleDesc");
    if (iconEl && window.MathKAAIcons) {
      iconEl.style.color = mod.color;
      iconEl.innerHTML = window.MathKAAIcons.render(mod.icon);
    }
    if (titleEl) titleEl.innerHTML = `${window.ModuleRegistry.formatBrandHtml(mod)} — ${escapeHtml(mt.label)}`;
    if (descEl) descEl.textContent = `${mt.desc}. ${t("home.soonDesc") || ""}`;
  }

  function runGlobalSearch(query) {
    const dd = document.getElementById("globalSearchDropdown");
    if (!dd) return;
    const q = String(query || "").trim().toLowerCase();
    if (!q) {
      dd.classList.remove("open");
      dd.innerHTML = "";
      return;
    }

    const hits = [];
    // 1. Modules
    if (window.ModuleRegistry) {
      window.ModuleRegistry.getAll().forEach((m) => {
        const mt = m.translations[state.lang] || m.translations.kaa;
        if (`${m.brandName} ${mt.label} ${mt.desc}`.toLowerCase().includes(q)) {
          hits.push({
            type: "module",
            id: m.id,
            title: `${m.brandName} — ${mt.label}`,
            meta: m.status === "soon" ? t("home.statusSoon") : mt.desc
          });
        }
      });
    }
    // 2. Lessons
    if (window.KAASabaqV040 && typeof window.KAASabaqV040.searchTopics === "function") {
      window.KAASabaqV040.searchTopics(q, state.lang).forEach((topic) => {
        hits.push({
          type: "lesson-v040",
          id: topic.id,
          title: topic.title,
          meta: `KAASabaq • ${topic.id}`
        });
      });
    }
    getAllLessons().forEach((l) => {
      const c = getLessonContent(l);
      if (`${c.title || ""} ${c.objective || ""} ${l.grade}`.toLowerCase().includes(q)) {
        hits.push({
          type: l.lessonUrl || l.htmlContent ? "lesson-iframe" : "lesson",
          id: l.id,
          title: c.title || l.id,
          meta: `KAASabaq • ${l.grade}${t("common.gradeSuffix")}`
        });
      }
    });
    // 3. Visual Labs (15-category registry)
    const regLabs = window.CentralLabRegistry
      ? window.CentralLabRegistry.searchLabs(q, state.lang)
      : [];
    regLabs.forEach((lab) => {
      const lt = (lab.title && (lab.title[state.lang] || lab.title.kaa)) || lab.id;
      const catObj = window.CentralLabRegistry && window.CentralLabRegistry.getCategoryById(lab.categoryId);
      const catLabel = catObj ? (catObj[state.lang] || catObj.kaa) : "";
      hits.push({
        type: "lab",
        id: lab.id,
        title: `${lab.registryId || lab.id} — ${lt}`,
        meta: `KAALab • ${catLabel}${lab.status !== "active" ? ` • ${t("visuals.catalog.statusSoon") || "Tez arada"}` : ""}`
      });
    });
    // 4. Practice Games
    (state.practiceGames || []).forEach((g) => {
      const gt = (g.i18n && (g.i18n[state.lang] || g.i18n.kaa)) || {};
      if (`${gt.title || ""} ${gt.desc || ""}`.toLowerCase().includes(q)) {
        hits.push({
          type: "game",
          id: g.id,
          title: gt.title || g.id,
          meta: `KAAOyın • ${g.grade || "5–11"}`
        });
      }
    });
    // Use the catalog matcher for localized titles, aliases and compact tool IDs.
    const tools = window.KAAQuralSearch.filter(window.KAA_TOOLS ?? [], {
      search: q, category: "all", status: "all", favOnly: false, favorites: []
    });
    for (const tool of tools) {
      const title = tool.title?.[state.lang] || tool.title?.kaa || "";
      hits.push({
        type: "tool",
        id: tool.id,
        status: tool.status,
        title: `${tool.id} — ${tool.name}`,
        meta: `KAAQural • ${title}${tool.status !== "active" ? ` • ${t("visuals.catalog.statusSoon") || "Tez arada"}` : ""}`
      });
    }

    const top = hits.slice(0, 10);
    if (!top.length) {
      dd.innerHTML = `<div style="padding:0.65rem 0.8rem; color:var(--text-muted); font-size:0.84rem;">${escapeHtml(t("app.searchNoResults") || "Nothing found")}</div>`;
      dd.classList.add("open");
      return;
    }

    dd.innerHTML = top
      .map(
        (h, i) => `
        <button type="button" class="mk-search-hit" data-hit-idx="${i}">
          <div>
            <div class="mk-search-hit-title">${escapeHtml(h.title)}</div>
            <div class="mk-search-hit-meta">${escapeHtml(h.meta)}</div>
          </div>
          <span>↗</span>
        </button>`
      )
      .join("");
    dd.classList.add("open");

    dd.querySelectorAll("[data-hit-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const h = top[Number(btn.dataset.hitIdx)];
        dd.classList.remove("open");
        const inp = document.getElementById("globalSearchInput");
        if (inp) inp.value = "";
        if (!h) return;
        if (h.type === "module") switchSection(h.id);
        else if (h.type === "lesson-v040" && window.KAASabaqV040) window.KAASabaqV040.openLessonById(h.id);
        else if (h.type === "lesson-iframe") openIframeLessonById(h.id);
        else if (h.type === "lesson") openLessonModal(h.id);
        else if (h.type === "lab") {
          switchSection("visuals");
          if (window.KAALabCatalogUI) window.KAALabCatalogUI.openByKey(h.id);
        } else if (h.type === "game") {
          openIframeGameById(h.id);
        } else if (h.type === "tool") {
          switchSection("tools");
          if (h.status === "active" && window.KAAQuralCatalog) {
            requestAnimationFrame(() => window.KAAQuralCatalog.openToolModal(h.id));
          }
        }
      });
    });
  }

  function setModuleFullscreen(moduleId, active) {
    document.querySelectorAll(".view-section.is-module-fullscreen").forEach((sec) => {
      if (!active || sec.id !== `section-${moduleId}`) {
        sec.classList.remove("is-module-fullscreen");
      }
    });
    const targetSec = moduleId ? document.getElementById(`section-${moduleId}`) : null;
    if (active && targetSec) {
      targetSec.classList.add("is-module-fullscreen");
      document.body.classList.add("module-fullscreen-open");
    } else {
      document.body.classList.remove("module-fullscreen-open");
    }
  }

  /* ================= NAVIGATION ================= */
  function switchSection(sectionName) {
    setModuleFullscreen(null, false);
    if (sectionName === "motion" || sectionName === "soon:motion") {
      sectionName = "formula";
    } else if (sectionName === "turmis" || sectionName === "kaaturmis" || sectionName === "soon:life") {
      sectionName = "life";
    }
    const mod = window.ModuleRegistry ? window.ModuleRegistry.getById(sectionName) : null;
    if (mod && mod.status === "soon") {
      state.activeSection = "soon";
      state.activeSoonModuleId = mod.id;
      renderSoonModule(mod.id);
      updateHeaderCrumb(mod.id);
    } else {
      state.activeSection = sectionName;
      state.activeSoonModuleId = null;
      updateHeaderCrumb(sectionName);
    }

    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `section-${state.activeSection}`);
    });
    renderSidebar();
    document.body.classList.remove("drawer-open");
    document.getElementById("mkDrawerBackdrop")?.classList.remove("open");

    if (state.activeSection !== "home" && window.MathKAADashboard) {
      window.MathKAADashboard.stopAnimation();
    }

    if (state.activeSection === "home") {
      renderHome();
    } else if (state.activeSection === "visuals") {
      if (window.KAALabCatalogUI) {
        requestAnimationFrame(renderVisualWorkspace);
      }
    } else if (state.activeSection === "tools" && window.KAAQuralCatalog) {
      requestAnimationFrame(() => window.KAAQuralCatalog.init());
    } else if (state.activeSection === "eboard" && window.EBoard) {
      requestAnimationFrame(() => window.EBoard.init(t));
    } else if (state.activeSection === "ai") {
      syncEmbeddedModuleFrame("kaaaqilFrame", "modules/kaa-aqil/app/index.html", true);
    } else if (state.activeSection === "task") {
      syncEmbeddedModuleFrame("kaatapsirmaFrame", "modules/kaa-tapsirma/app/index.html", true);
    } else if (state.activeSection === "formula") {
      syncEmbeddedModuleFrame("kaaformulaFrame", "modules/kaa-formula/app/index.html", true);
    } else if (state.activeSection === "life") {
      syncEmbeddedModuleFrame("kaaturmisFrame", "modules/kaa-turmis/app/index.html", true);
    }
  }

  /* ================= SECTION 1: KAAOray DASHBOARD ================= */
  function renderHome() {
    const allLessons = getAllLessons();
    if (window.MathKAADashboard) {
      window.MathKAADashboard.render({
        lang: state.lang,
        t,
        counts: {
          lessons: (window.KAASabaqV040 && window.KAASabaqV040.getTopicCount()) || allLessons.length,
          labs: window.CentralLabRegistry ? window.CentralLabRegistry.getActiveLabs().length : 0,
          tools: Array.isArray(window.KAA_TOOLS) ? window.KAA_TOOLS.filter((x) => x.status === "active").length : 0,
          diagnostics: window.APP_DATA.questions.length,
          games: state.practiceGames.length
        },
        openSection: switchSection,
        openLessonById: (id) => {
          if (window.KAASabaqV040 && window.KAASabaqV040.hasLesson(id)) {
            window.KAASabaqV040.openLessonById(id);
            return;
          }
          const found = getAllLessons().find((l) => l.id === id);
          if (found && (found.lessonUrl || found.htmlContent)) openIframeLessonById(id);
          else openLessonModal(id);
        },
        openLabById: (id) => {
          switchSection("visuals");
          if (window.KAALabCatalogUI) window.KAALabCatalogUI.openByKey(id);
        },
        openToolById: (id) => {
          switchSection("tools");
          if (window.KAAQuralCatalog) {
            window.KAAQuralCatalog.init();
            window.KAAQuralCatalog.openToolModal(id);
          }
        },
        openGameById: openIframeGameById
      });
    }
  }

  /* ================= SECTION 2: LESSONS CATALOG (HIERARCHY + ALL) ================= */
  function resolveLessonChapterId(lesson) {
    if (lesson.chapterKey) return lesson.chapterKey;
    const sk = lesson.sectionKey || "";
    if (sk.startsWith("ch1-") || sk === "natural-numbers") return "g5-ch1";
    if (sk === "fractions") return "g5-ch2";
    if (sk === "triangle-area") return "g5-ch3";
    if (sk === "volume") return "g5-ch4";
    if (sk === "ratios") return "g5-ch5";
    const gEntry = (state.curriculum.grades || []).find((g) => String(g.num) === String(lesson.grade));
    if (gEntry && gEntry.sections[0] && gEntry.sections[0].chapters[0]) {
      return gEntry.sections[0].chapters[0].id;
    }
    return null;
  }

  function countLessonsForChapter(gradeNum, chId, allLessons) {
    return allLessons.filter((l) => String(l.grade) === String(gradeNum) && resolveLessonChapterId(l) === chId).length;
  }

  function countLessonsForSection(gradeNum, secObj, allLessons) {
    const chIds = new Set((secObj.chapters || []).map((c) => c.id));
    return allLessons.filter((l) => String(l.grade) === String(gradeNum) && chIds.has(resolveLessonChapterId(l))).length;
  }

  function bindLessonCardActions(container) {
    container.querySelectorAll("[data-open-iframe]").forEach((btn) => {
      btn.addEventListener("click", () => openIframeLessonById(btn.dataset.openIframe));
    });
    container.querySelectorAll("[data-open-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => openLessonModal(btn.dataset.openLesson));
    });
    container.querySelectorAll("[data-open-board]").forEach((btn) => {
      btn.addEventListener("click", () => openLessonBoardById(btn.dataset.openBoard));
    });
    container.querySelectorAll("[data-export-word]").forEach((btn) => {
      btn.addEventListener("click", () => exportLessonWordById(btn.dataset.exportWord));
    });
    container.querySelectorAll("[data-open-visual]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeEnv = btn.dataset.openVisual;
        switchSection("visuals");
        if (window.KAALabCatalogUI) {
          window.KAALabCatalogUI.openByKey(btn.dataset.openVisual, { type: "lessons" });
        }
      });
    });
    container.querySelectorAll("[data-delete-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => deleteCustomLesson(btn.dataset.deleteLesson));
    });
    container.querySelectorAll("[data-admin-del-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => deleteCurriculumLesson(btn.dataset.adminDelLesson));
    });
  }

  function openIframeLessonById(lessonId, enterFullscreen = false) {
    const lesson = getAllLessons().find((l) => l.id === lessonId);
    if (!lesson || (!lesson.lessonUrl && !lesson.htmlContent)) return;
    const content = getLessonContent(lesson);
    const title = content.title || lesson.id;
    state.openIframeLessonId = lesson.id;
    state.openIframeGameId = null;
    if (window.MathKAADashboard) {
      window.MathKAADashboard.recordActivity({ id: lesson.id, type: "lesson", module: "KAASabaq", title });
    }
    const useInline = Boolean(lesson.preferInlineHtml && lesson.htmlContent);
    const resolvedUrl = resolveModuleResourcePath(lesson.lessonUrl, "lesson");
    openIframeLesson(useInline ? lesson.htmlContent : resolvedUrl, title, enterFullscreen, useInline, false);
  }

  function openIframeGameById(gameId) {
    const game = (state.practiceGames || []).find((g) => g.id === gameId);
    if (!game || (!game.filePath && !game.htmlContent)) return;
    const gt = (game.i18n && (game.i18n[state.lang] || game.i18n.kaa || game.i18n.uz)) || {};
    const title = gt.title || game.id;
    state.openIframeGameId = game.id;
    state.openIframeLessonId = null;
    if (window.MathKAADashboard) {
      window.MathKAADashboard.recordActivity({ id: game.id, type: "game", module: "KAAOyın", title });
    }
    const useInline = Boolean(game.preferInlineHtml && game.htmlContent);
    const resolvedPath = resolveModuleResourcePath(game.filePath, "game");
    openIframeLesson(useInline ? game.htmlContent : resolvedPath, title, false, useInline, true);
  }

  function openIframeLesson(urlOrHtml, title, enterFullscreen = false, isInlineHtml = false, isGame = false) {
    const overlay = document.getElementById("iframeLessonOverlay");
    const frame = document.getElementById("lessonIframe");
    const titleEl = document.getElementById("iframeLessonTitle");
    const langBadge = document.getElementById("iframeLessonLangBadge");
    const backBtn = document.getElementById("btnCloseIframeLesson");
    if (!overlay || !frame) return;

    const safeBaseUrl = isInlineHtml ? null : toSafeFrameUrl(urlOrHtml);
    if (!isInlineHtml && !safeBaseUrl) {
      state.openIframeLessonId = null;
      state.openIframeGameId = null;
      showToast(t("visuals.catalog.invalidFileToast"));
      return;
    }

    if (backBtn) {
      backBtn.textContent = isGame ? t("lessons.returnToSection") : t("lessons.returnToPlatform");
    }
    const openLabBtn = document.getElementById("btnIframeOpenLab");
    if (openLabBtn) {
      openLabBtn.style.display = !isGame && state.openIframeLessonId ? "inline-flex" : "none";
    }

    if (state.activeBlobUrl) {
      URL.revokeObjectURL(state.activeBlobUrl);
      state.activeBlobUrl = null;
    }

    frame.onload = () => {
      try {
        if (frame.contentWindow) {
          frame.contentWindow.postMessage({ type: "setLang", lang: state.lang }, "*");
        }
      } catch (_err) {
        // Fallback covered by URL ?lang= parameter
      }
    };

    if (isInlineHtml) {
      // Uploaded HTML must not read the PIN, results or lessons saved by the platform.
      // Never add allow-same-origin here: a blob: page shares the platform's origin.
      frame.setAttribute("sandbox", "allow-scripts allow-forms allow-modals allow-downloads");
      const blob = new Blob([withSandboxStorage(urlOrHtml)], { type: "text/html;charset=utf-8" });
      state.activeBlobUrl = URL.createObjectURL(blob);
      frame.src = state.activeBlobUrl;
    } else {
      frame.removeAttribute("sandbox");
      const sep = safeBaseUrl.includes("?") ? "&" : "?";
      frame.src = `${safeBaseUrl}${sep}lang=${encodeURIComponent(state.lang)}`;
    }

    if (titleEl) titleEl.innerHTML = renderMath(title);
    if (langBadge) langBadge.textContent = state.lang === "uz" ? "O‘Z" : state.lang.toUpperCase();

    state.iframeOpen = true;
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    if (enterFullscreen && overlay.requestFullscreen) {
      overlay.requestFullscreen().catch(() => {});
    }
  }

  function closeIframeLesson() {
    const overlay = document.getElementById("iframeLessonOverlay");
    const frame = document.getElementById("lessonIframe");
    state.iframeOpen = false;
    state.openIframeLessonId = null;
    state.openIframeGameId = null;
    if (state.activeBlobUrl) {
      URL.revokeObjectURL(state.activeBlobUrl);
      state.activeBlobUrl = null;
    }
    if (overlay) {
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
    }
    if (frame) {
      frame.src = "about:blank";
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function renderHierarchyCatalog() {
    const bcEl = document.getElementById("catalogBreadcrumb");
    const contentEl = document.getElementById("hierarchyContent");
    if (!bcEl || !contentEl) return;

    const grades = state.curriculum.grades || [];
    const nav = state.catalogNav;
    const allLessons = getAllLessons();
    const gObj = nav.gradeId ? grades.find((g) => g.id === nav.gradeId || String(g.num) === String(nav.gradeId)) : null;
    const secObj = gObj && nav.sectionId ? (gObj.sections || []).find((s) => s.id === nav.sectionId) : null;
    const chObj = secObj && nav.chapterId ? (secObj.chapters || []).find((c) => c.id === nav.chapterId) : null;

    // 4-level Breadcrumb: Klass -> Bólim -> Bap -> Sabaq/Slayd
    const crumbs = [];
    if (!gObj) {
      crumbs.push(`<span class="crumb-current">${escapeHtml(t("lessons.breadcrumbRoot"))}</span>`);
    } else {
      crumbs.push(`<button type="button" class="crumb-btn" data-nav-root="1">${escapeHtml(t("lessons.breadcrumbRoot"))}</button>`);
      crumbs.push(`<span class="crumb-sep">›</span>`);
      const gTitle = (gObj.i18n[state.lang] || gObj.i18n.uz).title;
      if (!secObj) {
        crumbs.push(`<span class="crumb-current">${escapeHtml(gTitle)}</span>`);
      } else {
        crumbs.push(`<button type="button" class="crumb-btn" data-nav-grade="${escapeHtml(gObj.id)}">${escapeHtml(gTitle)}</button>`);
        crumbs.push(`<span class="crumb-sep">›</span>`);
        const secTitle = (secObj.i18n[state.lang] || secObj.i18n.uz).title;
        if (!chObj) {
          crumbs.push(`<span class="crumb-current">${escapeHtml(secTitle)}</span>`);
        } else {
          crumbs.push(`<button type="button" class="crumb-btn" data-nav-section="${escapeHtml(secObj.id)}">${escapeHtml(secTitle)}</button>`);
          crumbs.push(`<span class="crumb-sep">›</span>`);
          const chTitle = (chObj.i18n[state.lang] || chObj.i18n.uz).title;
          crumbs.push(`<span class="crumb-current">${escapeHtml(chTitle)}</span>`);
        }
      }
    }
    bcEl.innerHTML = crumbs.join("");
    bcEl.querySelectorAll("[data-nav-root]").forEach((btn) => {
      btn.addEventListener("click", () => {
        nav.gradeId = null;
        nav.sectionId = null;
        nav.chapterId = null;
        renderHierarchyCatalog();
      });
    });
    bcEl.querySelectorAll("[data-nav-grade]").forEach((btn) => {
      btn.addEventListener("click", () => {
        nav.gradeId = btn.dataset.navGrade;
        nav.sectionId = null;
        nav.chapterId = null;
        renderHierarchyCatalog();
      });
    });
    bcEl.querySelectorAll("[data-nav-section]").forEach((btn) => {
      btn.addEventListener("click", () => {
        nav.sectionId = btn.dataset.navSection;
        nav.chapterId = null;
        renderHierarchyCatalog();
      });
    });

    // Step 1: Select Klass (Grade)
    if (!gObj) {
      contentEl.innerHTML = `
        ${
          state.adminMode
            ? `<div class="hierarchy-subhead"><h3>${escapeHtml(t("lessons.breadcrumbRoot"))}</h3><button type="button" class="btn btn-sm btn-emerald" id="btnAdminAddGrade">${escapeHtml(t("admin.addGradeBtn"))}</button></div>`
            : ""
        }
        <div class="hierarchy-grid">
          ${grades
            .map((g) => {
              const gText = g.i18n[state.lang] || g.i18n.uz;
              const secCount = (g.sections || []).length;
              const topicCount = allLessons.filter((l) => String(l.grade) === String(g.num)).length;
              return `
                <div class="hierarchy-card-wrap">
                  ${state.adminMode ? `<button type="button" class="btn btn-danger-ghost admin-card-del" data-del-grade="${escapeHtml(g.id)}">${escapeHtml(t("admin.deleteItemBtn"))}</button>` : ""}
                  <button type="button" class="hierarchy-card" data-pick-grade="${escapeHtml(g.id)}">
                    <div>
                      <div class="lesson-badges" style="margin-bottom:0.4rem;">
                        <span class="badge badge-blue">${escapeHtml(gText.title)}</span>
                        <span class="badge badge-slate">${secCount} ${escapeHtml(t("admin.sectionsCountSuffix"))}</span>
                        <span class="badge badge-emerald">${topicCount} ${escapeHtml(t("lessons.topicsCountSuffix"))}</span>
                      </div>
                      <div class="hierarchy-card-title">${escapeHtml(gText.title)}</div>
                      <div class="hierarchy-card-sub">${escapeHtml(gText.subtitle || "")}</div>
                    </div>
                  </button>
                </div>`;
            })
            .join("")}
        </div>`;

      const addGradeBtn = document.getElementById("btnAdminAddGrade");
      if (addGradeBtn) {
        addGradeBtn.addEventListener("click", () => openAdminFormModal({ type: "grade" }));
      }
      contentEl.querySelectorAll("[data-del-grade]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteGrade(btn.dataset.delGrade);
        });
      });
      contentEl.querySelectorAll("[data-pick-grade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          nav.gradeId = btn.dataset.pickGrade;
          nav.sectionId = null;
          nav.chapterId = null;
          renderHierarchyCatalog();
        });
      });
      return;
    }

    // Step 2: Select Bólim (Section / Part)
    if (!secObj) {
      const gInfo = gObj.i18n[state.lang] || gObj.i18n.uz;
      const sections = gObj.sections || [];
      contentEl.innerHTML = `
        <div class="textbook-banner">
          <div>
            <span class="badge badge-emerald" style="margin-bottom:0.35rem;">${escapeHtml(gInfo.title)}</span>
            <h2>${escapeHtml(t("admin.sectionsHeading"))}</h2>
            <p>${escapeHtml(gInfo.subtitle || "")}</p>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            ${state.adminMode ? `<button type="button" class="btn btn-sm btn-emerald" id="btnAdminAddSection">${escapeHtml(t("admin.addSectionBtn"))}</button>` : ""}
            <button type="button" class="btn btn-sm btn-outline" data-back-grades="1">${escapeHtml(t("lessons.backBtn"))}</button>
          </div>
        </div>
        ${
          sections.length
            ? `<div class="hierarchy-grid">
                ${sections
                  .map((sec) => {
                    const secText = sec.i18n[state.lang] || sec.i18n.uz;
                    const chapCount = (sec.chapters || []).length;
                    const topicCount = countLessonsForSection(gObj.num, sec, allLessons);
                    return `
                      <div class="hierarchy-card-wrap">
                        ${state.adminMode ? `<button type="button" class="btn btn-danger-ghost admin-card-del" data-del-section="${escapeHtml(sec.id)}">${escapeHtml(t("admin.deleteItemBtn"))}</button>` : ""}
                        <button type="button" class="hierarchy-card" data-pick-section="${escapeHtml(sec.id)}">
                          <div>
                            <div class="lesson-badges" style="margin-bottom:0.4rem;">
                              <span class="badge badge-blue">${chapCount} ${escapeHtml(t("lessons.chaptersCountSuffix"))}</span>
                              <span class="badge badge-emerald">${topicCount} ${escapeHtml(t("lessons.topicsCountSuffix"))}</span>
                            </div>
                            <div class="hierarchy-card-title">${escapeHtml(secText.title)}</div>
                            <div class="hierarchy-card-sub">${escapeHtml(secText.subtitle || "")}</div>
                          </div>
                        </button>
                      </div>`;
                  })
                  .join("")}
              </div>`
            : `<div class="panel-card" style="text-align:center; padding:1.6rem;"><p class="section-desc">${escapeHtml(t("admin.emptyGradeDesc"))}</p></div>`
        }`;

      const addSecBtn = document.getElementById("btnAdminAddSection");
      if (addSecBtn) {
        addSecBtn.addEventListener("click", () => openAdminFormModal({ type: "section", gradeId: gObj.id }));
      }
      contentEl.querySelector('[data-back-grades="1"]').addEventListener("click", () => {
        nav.gradeId = null;
        nav.sectionId = null;
        nav.chapterId = null;
        renderHierarchyCatalog();
      });
      contentEl.querySelectorAll("[data-del-section]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteSection(gObj.id, btn.dataset.delSection);
        });
      });
      contentEl.querySelectorAll("[data-pick-section]").forEach((btn) => {
        btn.addEventListener("click", () => {
          nav.sectionId = btn.dataset.pickSection;
          nav.chapterId = null;
          renderHierarchyCatalog();
        });
      });
      return;
    }

    // Step 3: Select Bap (Chapter)
    if (!chObj) {
      const gInfo = gObj.i18n[state.lang] || gObj.i18n.uz;
      const secInfo = secObj.i18n[state.lang] || secObj.i18n.uz;
      const chapters = secObj.chapters || [];
      contentEl.innerHTML = `
        <div class="textbook-banner">
          <div>
            <span class="badge badge-emerald" style="margin-bottom:0.35rem;">${escapeHtml(gInfo.title)}</span>
            <h2>${escapeHtml(secInfo.title)}</h2>
            <p>${escapeHtml(secInfo.subtitle || "")}</p>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            ${state.adminMode ? `<button type="button" class="btn btn-sm btn-emerald" id="btnAdminAddChapter">${escapeHtml(t("admin.addChapterBtn"))}</button>` : ""}
            <button type="button" class="btn btn-sm btn-outline" data-back-sections="1">${escapeHtml(t("lessons.backBtn"))}</button>
          </div>
        </div>
        <div class="hierarchy-subhead">
          <h3>${escapeHtml(t("lessons.chaptersHeading"))}</h3>
        </div>
        ${
          chapters.length
            ? `<div class="hierarchy-grid">
                ${chapters
                  .map((ch) => {
                    const chText = ch.i18n[state.lang] || ch.i18n.uz;
                    const topicCount = countLessonsForChapter(gObj.num, ch.id, allLessons);
                    return `
                      <div class="hierarchy-card-wrap">
                        ${state.adminMode ? `<button type="button" class="btn btn-danger-ghost admin-card-del" data-del-chapter="${escapeHtml(ch.id)}">${escapeHtml(t("admin.deleteItemBtn"))}</button>` : ""}
                        <button type="button" class="hierarchy-card" data-pick-chapter="${escapeHtml(ch.id)}">
                          <div>
                            <div class="lesson-badges" style="margin-bottom:0.4rem;">
                              <span class="badge badge-blue">${escapeHtml(ch.num)}-${escapeHtml(t("lessons.chaptersCountSuffix"))}</span>
                              <span class="badge badge-emerald">${topicCount} ${escapeHtml(t("lessons.topicsCountSuffix"))}</span>
                            </div>
                            <div class="hierarchy-card-title">${escapeHtml(chText.title)}</div>
                            <div class="hierarchy-card-sub">${escapeHtml(chText.desc || "")}</div>
                          </div>
                        </button>
                      </div>`;
                  })
                  .join("")}
              </div>`
            : `<div class="panel-card" style="text-align:center; padding:1.6rem;"><p class="section-desc">${escapeHtml(t("admin.emptySectionDesc"))}</p></div>`
        }`;

      const addChBtn = document.getElementById("btnAdminAddChapter");
      if (addChBtn) {
        addChBtn.addEventListener("click", () => openAdminFormModal({ type: "chapter", gradeId: gObj.id, sectionId: secObj.id }));
      }
      contentEl.querySelector('[data-back-sections="1"]').addEventListener("click", () => {
        nav.sectionId = null;
        nav.chapterId = null;
        renderHierarchyCatalog();
      });
      contentEl.querySelectorAll("[data-del-chapter]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteChapter(gObj.id, secObj.id, btn.dataset.delChapter);
        });
      });
      contentEl.querySelectorAll("[data-pick-chapter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          nav.chapterId = btn.dataset.pickChapter;
          renderHierarchyCatalog();
        });
      });
      return;
    }

    // Step 4: Chapter Sabaq / Slayd List
    const gInfo = gObj.i18n[state.lang] || gObj.i18n.uz;
    const secInfo = secObj.i18n[state.lang] || secObj.i18n.uz;
    const chInfo = chObj.i18n[state.lang] || chObj.i18n.uz;
    const chapterLessons = allLessons.filter(
      (l) => String(l.grade) === String(gObj.num) && resolveLessonChapterId(l) === chObj.id
    );
    const cardsHtml = chapterLessons.length
      ? `<div class="lessons-grid">${chapterLessons.map((l) => buildLessonCardHtml(l, false)).join("")}</div>`
      : `<div class="panel-card" style="text-align:center; padding:1.6rem;"><p class="section-desc">${escapeHtml(t("lessons.emptyChapterDesc"))}</p></div>`;

    contentEl.innerHTML = `
      <div class="textbook-banner">
        <div>
          <span class="badge badge-blue" style="margin-bottom:0.35rem;">${escapeHtml(gInfo.title)} • ${escapeHtml(secInfo.title)}</span>
          <h2>${escapeHtml(chInfo.title)}</h2>
          <p>${escapeHtml(chInfo.desc || "")}</p>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
          ${state.adminMode ? `<button type="button" class="btn btn-sm btn-emerald" id="btnAdminAddLesson">${escapeHtml(t("admin.addLessonBtn"))}</button>` : ""}
          <button type="button" class="btn btn-sm btn-outline" data-back-chapters="1">${escapeHtml(t("lessons.backBtn"))}</button>
        </div>
      </div>
      <div class="hierarchy-subhead">
        <h3>${escapeHtml(t("lessons.topicsHeading"))} (${chapterLessons.length})</h3>
      </div>
      ${cardsHtml}`;

    const addLessBtn = document.getElementById("btnAdminAddLesson");
    if (addLessBtn) {
      addLessBtn.addEventListener("click", () =>
        openAdminFormModal({ type: "lesson", gradeId: gObj.id, gradeNum: gObj.num, sectionId: secObj.id, chapterId: chObj.id })
      );
    }
    contentEl.querySelector('[data-back-chapters="1"]').addEventListener("click", () => {
      nav.chapterId = null;
      renderHierarchyCatalog();
    });
    bindLessonCardActions(contentEl);
  }

  function renderLessons() {
    const mode = state.catalogNav.viewMode || "library";
    document.querySelectorAll("#catalogModeTabs .catalog-mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.cview === mode);
    });
    const libEl = document.getElementById("kaasabaqV040Catalog");
    const hierEl = document.getElementById("hierarchyCatalogView");
    const allEl = document.getElementById("allCatalogView");
    if (libEl) libEl.style.display = mode === "library" ? "block" : "none";
    if (hierEl) hierEl.style.display = mode === "hierarchy" ? "block" : "none";
    if (allEl) allEl.style.display = mode === "all" ? "block" : "none";

    if (mode === "hierarchy") {
      renderHierarchyCatalog();
    }

    const { grade, branch, source, search } = state.filters;
    const query = search.trim().toLowerCase();

    const filtered = getAllLessons().filter((lesson) => {
      if (grade !== "all" && String(lesson.grade) !== grade) return false;
      if (branch !== "all" && lesson.branch !== branch) return false;
      if (source === "custom" && !lesson.isCustom) return false;
      if (source === "builtin" && lesson.isCustom) return false;

      if (query) {
        const content = getLessonContent(lesson);
        const hay = `${content.title || ""} ${content.sectionTitle || ""} ${content.objective || ""} ${lesson.formula || ""} ${content.author || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const countBar = document.getElementById("lessonsCountBar");
    countBar.textContent = `${t("lessons.countLabel")} ${filtered.length}`;

    const grid = document.getElementById("lessonsGrid");
    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="panel-card" style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
          <h3>${escapeHtml(t("lessons.emptyTitle"))}</h3>
          <p class="section-desc">${escapeHtml(t("lessons.emptyDesc"))}</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map((lesson) => buildLessonCardHtml(lesson, false)).join("");
    bindLessonCardActions(grid);
  }

  function exportLessonWordById(lessonId) {
    const lesson = getAllLessons().find((l) => l.id === lessonId);
    if (!lesson || !window.DocExporter) return;
    window.DocExporter.exportLesson(lesson, getLessonContent(lesson), state.lang);
  }

  function buildLessonCardHtml(lesson, isPreview) {
    const content = getLessonContent(lesson);
    const branchLabel = lesson.branch === "algebra" ? t("common.algebra") : t("common.geometry");
    const customBadge = lesson.isCustom
      ? `<span class="badge badge-emerald">${escapeHtml(t("common.customBadge"))}</span>`
      : "";
    const hasInteractiveHtml = Boolean(lesson.lessonUrl || lesson.htmlContent);
    const htmlBadge = hasInteractiveHtml
      ? `<span class="badge badge-blue">${escapeHtml(t("lessons.interactiveBadge"))}</span>`
      : "";

    const cardClasses = ["lesson-card"];
    if (lesson.isCustom) cardClasses.push("is-custom");
    if (lesson.isFlagship) cardClasses.push("is-flagship");

    const openPrimaryBtn = hasInteractiveHtml
      ? `<button type="button" class="btn btn-sm btn-primary" data-open-iframe="${escapeHtml(lesson.id)}">${escapeHtml(t("lessons.openLessonBtn"))}</button>
         <button type="button" class="btn btn-sm btn-outline" data-open-lesson="${escapeHtml(lesson.id)}">${escapeHtml(t("lessons.methodPlanBtn"))}</button>`
      : `<button type="button" class="btn btn-sm btn-primary" data-open-lesson="${escapeHtml(lesson.id)}">${escapeHtml(t("common.openLesson"))}</button>`;

    const deleteBtnHtml = lesson.isCustom
      ? `<button type="button" class="btn btn-sm btn-danger-ghost" data-delete-lesson="${escapeHtml(lesson.id)}">${escapeHtml(t("common.deleteBtn"))}</button>`
      : state.adminMode
      ? `<button type="button" class="btn btn-sm btn-danger-ghost" data-admin-del-lesson="${escapeHtml(lesson.id)}">${escapeHtml(t("admin.deleteItemBtn"))}</button>`
      : "";

    const actionsHtml = isPreview
      ? `<div class="lesson-actions"><span class="badge badge-blue">${escapeHtml(getEnvLabel(lesson.visualEnv))}</span></div>`
      : `
      <div class="lesson-actions">
        ${openPrimaryBtn}
        <button type="button" class="btn btn-sm btn-emerald" data-open-board="${escapeHtml(lesson.id)}">${escapeHtml(t("common.boardBtn"))}</button>
        <button type="button" class="btn btn-sm btn-outline" data-export-word="${escapeHtml(lesson.id)}">${escapeHtml(t("common.wordBtn"))}</button>
        ${deleteBtnHtml}
      </div>`;

    return `
      <article class="${cardClasses.join(" ")}">
        <div>
          <div class="lesson-card-top">
            <div class="lesson-badges">
              <span class="badge badge-blue">${escapeHtml(lesson.grade)}${escapeHtml(t("common.gradeSuffix"))}</span>
              <span class="badge badge-slate">${escapeHtml(content.sectionTitle || branchLabel)}</span>
              ${htmlBadge}
              ${customBadge}
            </div>
          </div>
          <h3 class="lesson-title"${hasInteractiveHtml ? ` data-open-iframe="${escapeHtml(lesson.id)}" style="cursor:pointer;"` : ""}>${renderMath(content.title || t("constructor.phTitle"))}</h3>
          ${lesson.formula ? `<div class="lesson-formula-pill">${renderFormula(lesson.formula)}</div>` : ""}
          <p class="lesson-objective">${renderMath(content.objective || "")}</p>
        </div>
        <div>
          <div class="lesson-meta-foot">
            <span>${escapeHtml(content.author || t("common.authorDefault"))}</span>
            <span>⏱ ${escapeHtml(lesson.duration || 45)} ${escapeHtml(t("common.minutes"))}</span>
          </div>
          <div style="margin-top: 0.7rem;">${actionsHtml}</div>
        </div>
      </article>`;
  }

  function deleteCustomLesson(lessonId) {
    if (!window.confirm(t("lessons.deleteConfirm"))) return;
    state.customLessons = state.customLessons.filter((l) => l.id !== lessonId);
    saveCustomLessons();
    if (state.openLessonId === lessonId) {
      closeLessonModal();
    }
    renderHome();
    renderLessons();
  }

  /* ================= LESSON MODAL ================= */
  function openLessonModal(lessonId) {
    const lesson = getAllLessons().find((l) => l.id === lessonId);
    if (!lesson) return;
    state.openLessonId = lessonId;

    const content = getLessonContent(lesson);
    const branchLabel = lesson.branch === "algebra" ? t("common.algebra") : t("common.geometry");

    document.getElementById("modalLessonBadges").innerHTML = `
      <span class="badge badge-blue">${escapeHtml(lesson.grade)}${escapeHtml(t("common.gradeSuffix"))}</span>
      <span class="badge badge-emerald">${escapeHtml(branchLabel)}</span>
      ${content.sectionTitle ? `<span class="badge badge-emerald">${escapeHtml(content.sectionTitle)}</span>` : ""}
      <span class="badge badge-slate">⏱ ${escapeHtml(lesson.duration || 45)} ${escapeHtml(t("common.minutes"))}</span>
      ${lesson.isCustom ? `<span class="badge badge-emerald">${escapeHtml(t("common.customBadge"))}</span>` : ""}
    `;
    document.getElementById("modalLessonTitle").innerHTML = renderMath(content.title || "");

    let stagesHtml = "";
    if (Array.isArray(content.stages) && content.stages.length) {
      const hasRichCols = Boolean(content.stages[0].teacher && content.stages[0].visualAction);
      if (hasRichCols && window.LessonGenerator) {
        const fakePlan = {
          tpl: {
            cols: {
              stage: t("lessons.modalColStage"),
              teacher: t("common.algebra") === "Алгебра" ? "Деятельность учителя" : t("common.gradeSuffix") === "-klass" ? "Oqıtıwshı iskerligi" : "O‘qituvchi faoliyati",
              student: t("common.gradeSuffix") === "-klass" ? "Oqıwshı iskerligi" : t("common.gradeSuffix") === "-sinf" ? "O‘quvchi faoliyati" : "Деятельность ученика",
              visual: t("common.gradeSuffix") === "-klass" ? "Visual ortalıqtaǵı háreket" : t("common.gradeSuffix") === "-sinf" ? "Vizual muhitdagi harakat" : "Действие в визуальной среде"
            }
          }
        };
        stagesHtml = `
          <div>
            <div class="modal-section-title">${escapeHtml(t("lessons.modalStages"))}</div>
            <table class="plan-table">
              <thead>
                <tr>
                  <th>${escapeHtml(fakePlan.tpl.cols.stage)}</th>
                  <th>${escapeHtml(fakePlan.tpl.cols.teacher)}</th>
                  <th>${escapeHtml(fakePlan.tpl.cols.student)}</th>
                  <th>${escapeHtml(fakePlan.tpl.cols.visual)}</th>
                </tr>
              </thead>
              <tbody>
                ${content.stages
                  .map((st) => {
                    const b5e = st.tag5E ? `<span class="badge-5e">${escapeHtml(st.tag5E)}</span>` : "";
                    const b4k = Array.isArray(st.tags4K)
                      ? st.tags4K.map((k) => `<span class="badge-4k">${escapeHtml(k)}</span>`).join("")
                      : "";
                    const tagsRow = b5e || b4k ? `<div class="stage-5e4k-row">${b5e}${b4k}</div>` : "";
                    return `
                  <tr>
                    <td><strong>${escapeHtml(st.stage)}</strong><div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(st.time || "")}</div>${tagsRow}</td>
                    <td>${renderMath(st.teacher)}</td>
                    <td>${renderMath(st.student || "")}</td>
                    <td class="plan-visual-cell">${renderMath(st.visualAction)}</td>
                  </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>`;
      } else {
        stagesHtml = `
          <div>
            <div class="modal-section-title">${escapeHtml(t("lessons.modalStages"))}</div>
            <table class="stage-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t("lessons.modalColStage"))}</th>
                  <th style="width:90px;">${escapeHtml(t("lessons.modalColTime"))}</th>
                  <th>${escapeHtml(t("lessons.modalColTeacher"))}</th>
                </tr>
              </thead>
              <tbody>
                ${content.stages
                  .map(
                    (st) => `
                  <tr>
                    <td><strong>${escapeHtml(st.stage)}</strong></td>
                    <td>${escapeHtml(st.time)}</td>
                    <td>${renderMath(st.activity)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`;
      }
    } else if (content.scenarioText) {
      stagesHtml = `
      <div>
        <div class="modal-section-title">${escapeHtml(t("lessons.modalStages"))}</div>
        <div class="insight-box" style="white-space: pre-line;">${renderMath(content.scenarioText)}</div>
      </div>`;
    }

    const guidingHtml = Array.isArray(content.guidingQuestions) && content.guidingQuestions.length
      ? `<div>
           <div class="modal-section-title">${escapeHtml(t("board.studentQuestionsTitle"))}</div>
           <ol class="plan-list">${content.guidingQuestions.map((q) => `<li>${renderMath(q)}</li>`).join("")}</ol>
         </div>`
      : "";

    const hwHtml = Array.isArray(content.homework) && content.homework.length
      ? `<div>
           <div class="modal-section-title">${escapeHtml(t("board.homeworkTitle"))}</div>
           <ul class="plan-list" style="list-style:none;padding-left:0;">${content.homework.map((h) => `<li>${renderMath(h)}</li>`).join("")}</ul>
         </div>`
      : "";

    const attachmentHtml = lesson.attachment
      ? `
      <div>
        <div class="modal-section-title">${escapeHtml(t("lessons.modalAttachment"))}</div>
        <div class="badge badge-blue">📎 ${escapeHtml(lesson.attachment.name)} (${escapeHtml(lesson.attachment.sizeLabel)})</div>
      </div>`
      : "";

    if (content.generatedPlan) {
      document.getElementById("modalLessonBody").innerHTML = buildGeneratedPlanHtml(content.generatedPlan);
    } else {
      document.getElementById("modalLessonBody").innerHTML = `
      <div>
        <div class="modal-section-title">${escapeHtml(t("lessons.modalObjectives"))}</div>
        <p>${renderMath(content.objective || "")}</p>
      </div>
      ${
        lesson.formula
          ? `<div>
              <div class="modal-section-title">${escapeHtml(t("lessons.modalFormula"))}</div>
              <div class="lesson-formula-pill" style="font-size:1rem;">${renderFormula(lesson.formula)}</div>
            </div>`
          : ""
      }
      ${stagesHtml}
      ${guidingHtml}
      ${
        content.tips
          ? `<div>
              <div class="modal-section-title">${escapeHtml(t("lessons.modalTips"))}</div>
              <div class="insight-box">${renderMath(content.tips)}</div>
            </div>`
          : ""
      }
      ${hwHtml}
      ${attachmentHtml}
    `;
    }

    document.getElementById("modalLessonFooter").innerHTML = `
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        ${
          lesson.lessonUrl
            ? `<button type="button" class="btn btn-primary" id="modalOpenIframeBtn">${escapeHtml(t("lessons.interactiveBadge"))} (${escapeHtml(t("common.openLesson"))})</button>`
            : ""
        }
        <button type="button" class="btn btn-emerald" id="modalOpenBoardBtn">${escapeHtml(t("common.boardBtn"))}</button>
        <button type="button" class="btn btn-outline" id="modalExportWordBtn">${escapeHtml(t("common.wordBtn"))}</button>
        ${
          lesson.visualEnv
            ? `<button type="button" class="btn btn-outline" id="modalGoVisualBtn">${escapeHtml(t("common.openVisual"))}</button>`
            : ""
        }
        ${
          lesson.id === "lesson-linear-7" || lesson.visualEnv === "linear"
            ? `<button type="button" class="btn btn-primary" id="modalGoQuizBtn">${escapeHtml(t("common.startQuiz"))}</button>`
            : ""
        }
      </div>
      <button type="button" class="btn btn-outline" id="modalFooterCloseBtn">${escapeHtml(t("common.closeBtn"))}</button>
    `;

    const modalIframeBtn = document.getElementById("modalOpenIframeBtn");
    if (modalIframeBtn) {
      modalIframeBtn.addEventListener("click", () => {
        closeLessonModal();
        openIframeLessonById(lesson.id);
      });
    }

    document.getElementById("modalOpenBoardBtn").addEventListener("click", () => {
      closeLessonModal();
      openLessonBoardById(lesson.id);
    });

    document.getElementById("modalExportWordBtn").addEventListener("click", () => {
      exportLessonWordById(lesson.id);
    });

    const goVisual = document.getElementById("modalGoVisualBtn");
    if (goVisual) {
      goVisual.addEventListener("click", () => {
        state.activeEnv = lesson.visualEnv;
        const originLessonId = lesson.id;
        closeLessonModal();
        switchSection("visuals");
        if (window.KAALabCatalogUI) {
          window.KAALabCatalogUI.openByKey(lesson.visualEnv, { type: "lessonModal", lessonId: originLessonId });
        }
      });
    }

    const goQuiz = document.getElementById("modalGoQuizBtn");
    if (goQuiz) {
      goQuiz.addEventListener("click", () => {
        state.quiz.topic = "linear";
        resetQuizState();
        closeLessonModal();
        switchSection("diagnostics");
        renderDiagnostics();
      });
    }

    document.getElementById("modalFooterCloseBtn").addEventListener("click", closeLessonModal);

    const backdrop = document.getElementById("lessonModalBackdrop");
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
  }

  function closeLessonModal() {
    state.openLessonId = null;
    const backdrop = document.getElementById("lessonModalBackdrop");
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  /* ================= SECTION 3: VISUAL ENVIRONMENTS ================= */
  function syncVisualMask() {
    const panel = document.getElementById("visualControlsPanel");
    const insight = panel ? panel.querySelector(".insight-box") : null;
    const badge = document.getElementById("liveEquationBadge");
    const btn = document.getElementById("btnVisualToggleAns");
    if (insight) insight.classList.toggle("answer-masked", state.visualAnswerHidden);
    if (badge) badge.classList.toggle("answer-masked", state.visualAnswerHidden);
    if (btn) btn.textContent = state.visualAnswerHidden ? t("visuals.toggleShow") : t("visuals.toggleHide");
  }

  function handleReturnFromLabOrigin(originCtx) {
    if (!originCtx) return;
    if (window.UniversalLabEngine) window.UniversalLabEngine.clearOriginContext();
    if (originCtx.type === "iframeLesson" && originCtx.lessonId) {
      switchSection("lessons");
      openIframeLessonById(originCtx.lessonId);
    } else if (originCtx.type === "lessonModal" && originCtx.lessonId) {
      switchSection("lessons");
      openLessonModal(originCtx.lessonId);
    } else if (originCtx.type === "eboard") {
      switchSection("eboard");
    } else {
      switchSection("lessons");
    }
  }

  function renderVisualWorkspace() {
    if (window.KAALabCatalogUI) {
      window.KAALabCatalogUI.init({ t, esc: escapeHtml, isAdmin: () => state.adminMode, toast: showToast, returnToOrigin: handleReturnFromLabOrigin });
    }
  }

  function sendVisualToEboard() {
    const canvas = document.getElementById("mathCanvas");
    const badge = document.getElementById("liveEquationBadge");
    if (!canvas || !window.EBoard) return;
    const dataUrl = canvas.toDataURL("image/png");
    const title = badge ? badge.textContent.trim() : getEnvLabel(state.activeEnv);
    switchSection("eboard");
    window.EBoard.init(t);
    window.EBoard.loadSnapshot(dataUrl, title);
    window.EBoard.enterFullscreen();
  }

  function renderControlsForEnv(envKey, panel, legendEl, onUpdate) {
    if (envKey === "linear") {
      renderLinearControls(panel, legendEl, onUpdate);
    } else if (envKey === "quadratic") {
      renderQuadraticControls(panel, legendEl, onUpdate);
    } else if (envKey === "system") {
      renderSystemControls(panel, legendEl, onUpdate);
    } else if (envKey === "pythagoras") {
      renderPythagorasControls(panel, legendEl, onUpdate);
    } else if (envKey === "probability") {
      renderProbabilityControls(panel, legendEl, onUpdate);
    } else if (envKey === "orderOps") {
      renderOrderOpsControls(panel, legendEl, onUpdate);
    } else if (envKey === "fractionRem") {
      renderFractionRemControls(panel, legendEl, onUpdate);
    } else if (envKey === "triangleArea") {
      renderTriangleAreaControls(panel, legendEl, onUpdate);
    } else if (envKey === "cuboid3d") {
      renderCuboid3dControls(panel, legendEl, onUpdate);
    } else if (envKey === "ratioSplit") {
      renderRatioSplitControls(panel, legendEl, onUpdate);
    } else if (envKey === "g5ch1_place100k") {
      renderG5Ch1Place100kControls(panel, legendEl, onUpdate);
    } else if (envKey === "g5ch1_million") {
      renderG5Ch1MillionControls(panel, legendEl, onUpdate);
    } else if (envKey === "g5ch1_tenMillion") {
      renderG5Ch1TenMillionControls(panel, legendEl, onUpdate);
    } else {
      renderG5Ch1TableChartControls(panel, legendEl, onUpdate);
    }
  }

  function sliderHtml(key, label, val, min, max, step) {
    return `
      <div class="slider-row">
        <div class="slider-header">
          <span class="slider-label">${escapeHtml(label)}</span>
          <span class="slider-val" data-val="${key}">${formatNum(val)}</span>
        </div>
        <input type="range" data-ctrl="${key}" min="${min}" max="${max}" step="${step}" value="${val}" />
      </div>`;
  }

  function renderLinearControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.linear;
    const oxText = Math.abs(p.k) < 1e-6 ? t("visuals.linear.noneParallel") : `(${formatNum(-p.b / p.k)}; 0)`;
    const oyText = `(0; ${formatNum(p.b)})`;

    let insight = "";
    if (p.k > 0.01) {
      insight = t("visuals.linear.insightInc").replace("{k}", formatNum(p.k)).replace("{b}", formatNum(p.b));
    } else if (p.k < -0.01) {
      insight = t("visuals.linear.insightDec");
    } else {
      insight = t("visuals.linear.insightConst").replace("{b}", formatNum(p.b));
    }

    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("linK", t("visuals.linear.paramK"), p.k, -4, 4, 0.25)}
        ${sliderHtml("linB", t("visuals.linear.paramB"), p.b, -6, 6, 0.5)}
        <label class="toggle-row">
          <input type="checkbox" data-ctrl="linSlopeToggle" ${p.showSlope ? "checked" : ""} />
          <span>${escapeHtml(t("visuals.linear.showSlopeTriangle"))}</span>
        </label>
        <label class="toggle-row">
          <input type="checkbox" data-ctrl="linParallelToggle" ${p.showParallel ? "checked" : ""} />
          <span>${escapeHtml(t("visuals.linear.showParallel"))}</span>
        </label>
        ${p.showParallel ? `<div style="margin-top:0.75rem;">${sliderHtml("linB2", t("visuals.linear.paramB2"), p.b2, -6, 6, 0.5)}</div>` : ""}
      </div>

      <div class="control-block">
        <div class="slider-label" style="margin-bottom:0.35rem;">${escapeHtml(t("visuals.linear.presetsTitle"))}</div>
        <div class="preset-chips">
          <button type="button" class="preset-chip" data-preset="inc">${escapeHtml(t("visuals.linear.presetInc"))}</button>
          <button type="button" class="preset-chip" data-preset="dec">${escapeHtml(t("visuals.linear.presetDec"))}</button>
          <button type="button" class="preset-chip" data-preset="const">${escapeHtml(t("visuals.linear.presetConst"))}</button>
          <button type="button" class="preset-chip" data-preset="prop">${escapeHtml(t("visuals.linear.presetProp"))}</button>
        </div>
        <div class="metrics-mini-grid">
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.linear.oyIntersect"))}</div>
            <div class="metric-mini-val" data-val="linOyVal">${escapeHtml(oyText)}</div>
          </div>
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.linear.oxIntersect"))}</div>
            <div class="metric-mini-val" data-val="linOxVal">${escapeHtml(oxText)}</div>
          </div>
        </div>
      </div>

      <div class="insight-box">
        <strong>${escapeHtml(t("visuals.linear.insightTitle"))}</strong>
        <span data-val="linInsightText">${escapeHtml(insight)}</span>
      </div>
    `;

    const updateReadouts = () => {
      const oxEl = panel.querySelector('[data-val="linOxVal"]');
      const oyEl = panel.querySelector('[data-val="linOyVal"]');
      const insEl = panel.querySelector('[data-val="linInsightText"]');
      if (oyEl) oyEl.textContent = `(0; ${formatNum(p.b)})`;
      if (oxEl) oxEl.textContent = Math.abs(p.k) < 1e-6 ? t("visuals.linear.noneParallel") : `(${formatNum(-p.b / p.k)}; 0)`;
      if (insEl) {
        insEl.textContent = p.k > 0.01
          ? t("visuals.linear.insightInc").replace("{k}", formatNum(p.k)).replace("{b}", formatNum(p.b))
          : p.k < -0.01
          ? t("visuals.linear.insightDec")
          : t("visuals.linear.insightConst").replace("{b}", formatNum(p.b));
      }
    };

    panel.querySelector('[data-ctrl="linK"]').addEventListener("input", (e) => {
      p.k = parseFloat(e.target.value);
      panel.querySelector('[data-val="linK"]').textContent = formatNum(p.k);
      updateReadouts();
      onUpdate();
    });
    panel.querySelector('[data-ctrl="linB"]').addEventListener("input", (e) => {
      p.b = parseFloat(e.target.value);
      panel.querySelector('[data-val="linB"]').textContent = formatNum(p.b);
      updateReadouts();
      onUpdate();
    });
    panel.querySelector('[data-ctrl="linSlopeToggle"]').addEventListener("change", (e) => {
      p.showSlope = e.target.checked;
      onUpdate();
    });
    panel.querySelector('[data-ctrl="linParallelToggle"]').addEventListener("change", (e) => {
      p.showParallel = e.target.checked;
      renderControlsForEnv("linear", panel, legendEl, onUpdate);
      onUpdate();
    });
    const b2Slider = panel.querySelector('[data-ctrl="linB2"]');
    if (b2Slider) {
      b2Slider.addEventListener("input", (e) => {
        p.b2 = parseFloat(e.target.value);
        panel.querySelector('[data-val="linB2"]').textContent = formatNum(p.b2);
        onUpdate();
      });
    }

    panel.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.preset;
        if (mode === "inc") { p.k = 2; p.b = 1; }
        else if (mode === "dec") { p.k = -1.5; p.b = 3; }
        else if (mode === "const") { p.k = 0; p.b = 2.5; }
        else if (mode === "prop") { p.k = 1.5; p.b = 0; }
        renderControlsForEnv("linear", panel, legendEl, onUpdate);
        onUpdate();
      });
    });

    if (legendEl) {
      legendEl.innerHTML = `
        <span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>${escapeHtml(t("visuals.linear.legendMain"))}</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#059669;"></span>${escapeHtml(t("visuals.linear.legendOy"))}</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#0f4c81;"></span>${escapeHtml(t("visuals.linear.legendOx"))}</span>
        ${p.showParallel ? `<span class="legend-item"><span class="legend-swatch" style="background:#0d9488;"></span>${escapeHtml(t("visuals.linear.legendSecond"))}</span>` : ""}
      `;
    }
  }

  function renderQuadraticControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.quadratic;
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("quadA", t("visuals.quadratic.paramA"), p.a, -2, 2, 0.25)}
        ${sliderHtml("quadB", t("visuals.quadratic.paramB"), p.b, -6, 6, 0.5)}
        ${sliderHtml("quadC", t("visuals.quadratic.paramC"), p.c, -6, 6, 0.5)}
      </div>
      <div class="control-block">
        <div class="metrics-mini-grid">
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.quadratic.vertexLabel"))}</div>
            <div class="metric-mini-val" data-val="quadVertexVal"></div>
          </div>
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.quadratic.discLabel"))}</div>
            <div class="metric-mini-val" data-val="quadDiscVal"></div>
          </div>
        </div>
      </div>
      <div class="insight-box">
        <strong>${escapeHtml(t("visuals.quadratic.insightTitle"))}</strong>
        <span data-val="quadInsightText"></span>
      </div>
    `;

    const refreshQuad = () => {
      if (Math.abs(p.a) < 0.05) p.a = p.a >= 0 ? 0.25 : -0.25;
      const x0 = -p.b / (2 * p.a);
      const y0 = p.a * x0 * x0 + p.b * x0 + p.c;
      const D = p.b * p.b - 4 * p.a * p.c;
      panel.querySelector('[data-val="quadVertexVal"]').textContent = `(${formatNum(x0)}; ${formatNum(y0)})`;
      panel.querySelector('[data-val="quadDiscVal"]').textContent = formatNum(D);
      const rootsCount = D > 0.001 ? "2" : Math.abs(D) <= 0.001 ? "1" : "0";
      panel.querySelector('[data-val="quadInsightText"]').textContent = t("visuals.quadratic.insightText")
        .replace("{sign}", p.a > 0 ? "> 0" : "< 0")
        .replace("{dir}", p.a > 0 ? t("visuals.quadratic.up") : t("visuals.quadratic.down"))
        .replace("{D}", formatNum(D))
        .replace("{roots}", rootsCount);
      onUpdate();
    };

    ["quadA", "quadB", "quadC"].forEach((key) => {
      panel.querySelector(`[data-ctrl="${key}"]`).addEventListener("input", (e) => {
        const prop = key.replace("quad", "").toLowerCase();
        let val = parseFloat(e.target.value);
        if (prop === "a" && Math.abs(val) < 0.05) val = 0.25;
        p[prop] = val;
        panel.querySelector(`[data-val="${key}"]`).textContent = formatNum(val);
        refreshQuad();
      });
    });

    if (legendEl) {
      legendEl.innerHTML = `
        <span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>y = ax² + bx + c</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#059669;"></span>${escapeHtml(t("visuals.quadratic.vertexLabel"))}</span>
      `;
    }
    refreshQuad();
  }

  function renderSystemControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.system;
    panel.innerHTML = `
      <div class="control-block">
        <div class="slider-label" style="margin-bottom:0.4rem; color:#0284c7;">${escapeHtml(t("visuals.system.title1"))}</div>
        ${sliderHtml("sysK1", "k₁", p.k1, -3, 3, 0.5)}
        ${sliderHtml("sysB1", "b₁", p.b1, -5, 5, 0.5)}
      </div>
      <div class="control-block">
        <div class="slider-label" style="margin-bottom:0.4rem; color:#059669;">${escapeHtml(t("visuals.system.title2"))}</div>
        ${sliderHtml("sysK2", "k₂", p.k2, -3, 3, 0.5)}
        ${sliderHtml("sysB2", "b₂", p.b2, -5, 5, 0.5)}
      </div>
      <div class="insight-box">
        <strong data-val="sysStatusLabel"></strong>
        <span data-val="sysInsightText"></span>
      </div>
    `;

    const refreshSys = () => {
      const statusEl = panel.querySelector('[data-val="sysStatusLabel"]');
      const textEl = panel.querySelector('[data-val="sysInsightText"]');
      if (Math.abs(p.k1 - p.k2) > 1e-6) {
        const x = (p.b2 - p.b1) / (p.k1 - p.k2);
        const y = p.k1 * x + p.b1;
        statusEl.textContent = `${t("visuals.system.solutionLabel")}: ${t("visuals.system.unique")}`;
        textEl.textContent = t("visuals.system.insightUnique").replace("{x}", formatNum(x)).replace("{y}", formatNum(y));
      } else if (Math.abs(p.b1 - p.b2) > 1e-6) {
        statusEl.textContent = `${t("visuals.system.solutionLabel")}: ${t("visuals.system.noSolution")}`;
        textEl.textContent = t("visuals.system.insightParallel");
      } else {
        statusEl.textContent = `${t("visuals.system.solutionLabel")}: ${t("visuals.system.infinite")}`;
        textEl.textContent = t("visuals.system.insightInf");
      }
      onUpdate();
    };

    [["sysK1", "k1"], ["sysB1", "b1"], ["sysK2", "k2"], ["sysB2", "b2"]].forEach(([ctrl, key]) => {
      panel.querySelector(`[data-ctrl="${ctrl}"]`).addEventListener("input", (e) => {
        p[key] = parseFloat(e.target.value);
        panel.querySelector(`[data-val="${ctrl}"]`).textContent = formatNum(p[key]);
        refreshSys();
      });
    });

    if (legendEl) {
      legendEl.innerHTML = `
        <span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>${escapeHtml(t("visuals.system.title1"))}</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#059669;"></span>${escapeHtml(t("visuals.system.title2"))}</span>
      `;
    }
    refreshSys();
  }

  function renderPythagorasControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.pythagoras;
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("pythA", t("visuals.pythagoras.sideA"), p.a, 1, 8, 1)}
        ${sliderHtml("pythB", t("visuals.pythagoras.sideB"), p.b, 1, 8, 1)}
      </div>
      <div class="control-block">
        <div class="metrics-mini-grid">
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.pythagoras.hypC"))}</div>
            <div class="metric-mini-val" data-val="pythCVal"></div>
          </div>
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.pythagoras.areaCheck"))}</div>
            <div class="metric-mini-val" data-val="pythAreaVal"></div>
          </div>
        </div>
      </div>
      <div class="insight-box">
        <strong>${escapeHtml(t("visuals.pythagoras.insightTitle"))}</strong>
        <span data-val="pythInsightText"></span>
      </div>
    `;

    const refreshPyth = () => {
      const a2 = p.a * p.a;
      const b2 = p.b * p.b;
      const c2 = a2 + b2;
      const c = Math.sqrt(c2);
      panel.querySelector('[data-val="pythCVal"]').textContent = formatNum(c);
      panel.querySelector('[data-val="pythAreaVal"]').textContent = `${a2} + ${b2} = ${c2}`;
      panel.querySelector('[data-val="pythInsightText"]').textContent = t("visuals.pythagoras.insightText")
        .replace("{a2}", a2)
        .replace("{b2}", b2)
        .replace("{sum}", c2)
        .replace("{c2}", c2);
      onUpdate();
    };

    ["pythA", "pythB"].forEach((ctrl) => {
      panel.querySelector(`[data-ctrl="${ctrl}"]`).addEventListener("input", (e) => {
        const key = ctrl === "pythA" ? "a" : "b";
        p[key] = parseInt(e.target.value, 10);
        panel.querySelector(`[data-val="${ctrl}"]`).textContent = p[key];
        refreshPyth();
      });
    });

    if (legendEl) {
      legendEl.innerHTML = `
        <span class="legend-item"><span class="legend-swatch" style="background:#0284c7;"></span>a²</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#059669;"></span>b²</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#0c4a6e;"></span>c² = a² + b²</span>
      `;
    }
    refreshPyth();
  }

  /* ---- 5th-Grade Visual Environments ---- */
  function renderOrderOpsControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.orderOps;
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("ordA", "a", p.a, 1, 15, 1)}
        ${sliderHtml("ordB", "b", p.b, 1, 12, 1)}
        ${sliderHtml("ordC", "c", p.c, 1, 10, 1)}
        <label class="toggle-row">
          <input type="checkbox" data-ctrl="ordParens" ${p.useParens ? "checked" : ""} />
          <span>${state.lang === "ru" ? "Добавить скобки (a + b) · c" : state.lang === "kaa" ? "Qaws qosıw: (a + b) · c" : "Qavs qo‘yish: (a + b) · c"}</span>
        </label>
      </div>
      <div class="insight-box">
        <strong>Blockly / Scratch</strong>
        <span>${state.lang === "ru" ? "Сначала вычисляется внутренний блок, затем внешний." : state.lang === "kaa" ? "Dáslep ishki blok (qaws yamasa kóbeytiw), keyin sırtqı blok esaplanadı." : "Avval ichki blok (qavs yoki ko‘paytirish), so‘ngra tashqi blok hisoblanadi."}</span>
      </div>
    `;
    ["ordA", "ordB", "ordC"].forEach((ctrl) => {
      panel.querySelector(`[data-ctrl="${ctrl}"]`).addEventListener("input", (e) => {
        const key = ctrl.replace("ord", "").toLowerCase();
        p[key] = parseInt(e.target.value, 10);
        panel.querySelector(`[data-val="${ctrl}"]`).textContent = p[key];
        onUpdate();
      });
    });
    panel.querySelector('[data-ctrl="ordParens"]').addEventListener("change", (e) => {
      p.useParens = e.target.checked;
      onUpdate();
    });
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderFractionRemControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.fractionRem;
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("frTotal", "S (Total)", p.total, 12, 120, 6)}
        ${sliderHtml("frD1", "1-bólim maxraj (d₁)", p.d1, 2, 6, 1)}
        ${sliderHtml("frD2", "Qalǵan bólim maxraj (d₂)", p.d2, 2, 5, 1)}
      </div>
      <div class="insight-box">
        <strong>Scratch Bar Model</strong>
        <span>${state.lang === "ru" ? "1-я дробь берётся от всего S, 2-я дробь — только от остатка." : state.lang === "kaa" ? "1-bólshek pútinnen, 2-bólshek bolsa tek qalǵan bólimnen alınadı." : "1-kasr butundan, 2-kasr esa faqat qolgan qismdan olinadi."}</span>
      </div>
    `;
    [["frTotal", "total"], ["frD1", "d1"], ["frD2", "d2"]].forEach(([ctrl, key]) => {
      panel.querySelector(`[data-ctrl="${ctrl}"]`).addEventListener("input", (e) => {
        p[key] = parseInt(e.target.value, 10);
        panel.querySelector(`[data-val="${ctrl}"]`).textContent = p[key];
        onUpdate();
      });
    });
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderTriangleAreaControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.triangleArea;
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("triA", "a (Tiykar / Base)", p.a, 2, 12, 1)}
        ${sliderHtml("triH", "h (Biyiklik / Height)", p.h, 2, 8, 1)}
        <label class="toggle-row">
          <input type="checkbox" data-ctrl="triRect" ${p.showRect ? "checked" : ""} />
          <span>${state.lang === "ru" ? "Показать прямоугольник a × h" : state.lang === "kaa" ? "Sáykes tuwrı tórtmúyeshlikti kórsetiw" : "Mos to‘g‘ri to‘rtburchakni ko‘rsatish"}</span>
        </label>
      </div>
      <div class="insight-box">
        <strong>GeoGebra</strong>
        <span>S = ½ · a · h = ${formatNum((p.a * p.h) / 2)}</span>
      </div>
    `;
    [["triA", "a"], ["triH", "h"]].forEach(([ctrl, key]) => {
      panel.querySelector(`[data-ctrl="${ctrl}"]`).addEventListener("input", (e) => {
        p[key] = parseInt(e.target.value, 10);
        panel.querySelector(`[data-val="${ctrl}"]`).textContent = p[key];
        onUpdate();
      });
    });
    panel.querySelector('[data-ctrl="triRect"]').addEventListener("change", (e) => {
      p.showRect = e.target.checked;
      onUpdate();
    });
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderCuboid3dControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.cuboid3d;
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("cubA", "a", p.a, 1, 6, 1)}
        ${sliderHtml("cubB", "b", p.b, 1, 6, 1)}
        ${sliderHtml("cubC", "c", p.c, 1, 5, 1)}
      </div>
      <div class="insight-box">
        <strong>GeoGebra 3D</strong>
        <span>V = a · b · c = ${p.a * p.b * p.c}</span>
      </div>
    `;
    [["cubA", "a"], ["cubB", "b"], ["cubC", "c"]].forEach(([ctrl, key]) => {
      panel.querySelector(`[data-ctrl="${ctrl}"]`).addEventListener("input", (e) => {
        p[key] = parseInt(e.target.value, 10);
        panel.querySelector(`[data-val="${ctrl}"]`).textContent = p[key];
        onUpdate();
      });
    });
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderRatioSplitControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.ratioSplit;
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("ratTotal", "S (Total)", p.total, 10, 120, 5)}
        ${sliderHtml("ratM", "m", p.m, 1, 6, 1)}
        ${sliderHtml("ratN", "n", p.n, 1, 6, 1)}
      </div>
      <div class="insight-box">
        <strong>Scratch / GeoGebra</strong>
        <span>1 part = ${formatNum(p.total / (p.m + p.n))}</span>
      </div>
    `;
    [["ratTotal", "total"], ["ratM", "m"], ["ratN", "n"]].forEach(([ctrl, key]) => {
      panel.querySelector(`[data-ctrl="${ctrl}"]`).addEventListener("input", (e) => {
        p[key] = parseInt(e.target.value, 10);
        panel.querySelector(`[data-val="${ctrl}"]`).textContent = p[key];
        onUpdate();
      });
    });
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  /* ================= CHAPTER 1 (G5) VISUAL HELPERS & CONTROLS ================= */
  function formatSpacedInt(n) {
    return Math.round(Number(n) || 0)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function ch1Labels() {
    const dict = {
      kaa: {
        numberLbl: "San jıynaw (100 000, 10 000, 1000, 100, 10, 1 túymeleri)",
        clearBtn: "0 (Tazalaw)",
        modeDiscs: "1. San jıynaw",
        modeCompare: "2. Salıstırıw (43 029)",
        modeSequence: "3. Izbe-izlik (74 395)",
        modeRound: "4. Jaqınlastırıw",
        stepLbl: "Qádem",
        prevStep: "← Aldınǵı",
        nextStep: "Keyingi →",
        targetPlaceLbl: "Jaqınlastırıw xanası:",
        place5: ["Oń mıńlıq", "Mıńlıq", "Júzlik", "Ońlıq", "Birlik"],
        place6: ["Júz mıńlıq", "Oń mıńlıq", "Mıńlıq", "Júzlik", "Ońlıq", "Birlik"],
        place7: ["Millionlıq", "Júz mıń.", "Oń mıń.", "Mıńlıq", "Júzlik", "Ońlıq", "Birlik"],
        steps100k: "100 000 qádem sanı (× 100 000)",
        steps1m: "1 000 000 qádem sanı (× 1 mln)",
        sampleLbl: "Sabaqlıq úlgileri",
        cardsBtn: "0–9 Kartochkalar",
        shuffleCards: "Kartochkalardı aralastırıw",
        thresholdLbl: "Shegara sızıǵı (xalqı)",
        sortLbl: "Kamayıw tártibinde jaylastırıw",
        thousandsClass: "Mıńlıqlar klassı",
        unitsClass: "Birlikler klassı",
        millionsClass: "Millionlar klassı",
        roundTitle: "Jaqınlastırıw (2085, 15 562, 192 759)",
        roundColNames: ["San", "→ 10", "→ 100", "→ 1 000"],
        cmpSteps: [
          "1-qádem: Eń úlken xana (Oń mıńlıq) teń: 4 = 4 = 4.",
          "2-qádem: Mingler xanası da teń: 3 = 3 = 3.",
          "3-qádem: Júzlikler xanasında 2 > 0, demak 43 209 — eń úlken!",
          "4-qádem: Ońlıqlar xanasında 2 < 9 → Juwmaq: 43 029 < 43 092 < 43 209."
        ],
        seqSteps: [
          "1-qádem: 74 395 → 73 395: tek Mingler xanası (4 → 3) ózgerdi.",
          "2-qádem: Qádem nızamı: hár saparı −1 000 → 72 395.",
          "3-qádem: Dawamı: 71 395, soń 70 395.",
          "4-qádem: 70 395 − 1 000 = 69 395 → 68 395 (onlıq mıńlıqtan ótiw!)."
        ],
        rndStepLabels: [
          "1-qádem: Tańlanǵan jaqınlastırıw xanası (kók) belgilenedi.",
          "2-qádem: Oń qońsı cifr (sarı) tekseriledi: < 5 bolsa +0, ≥ 5 bolsa +1.",
          "3-qádem: Oń táreptegi barlıq cifrler nolge aylandırıladı."
        ],
        countriesTitle: "Evropa mámleketleri xalqı (2023, sabaqlıq 12-bet)",
        aboveLbl: "Shegaradan kóp:",
        belowLbl: "Shegaradan az:"
      },
      uz: {
        numberLbl: "Son yig‘ish (100 000, 10 000, 1000, 100, 10, 1 tugmalari)",
        clearBtn: "0 (Tozalash)",
        modeDiscs: "1. Son yig‘ish",
        modeCompare: "2. Taqqoslash (43 029)",
        modeSequence: "3. Ketma-ketlik (74 395)",
        modeRound: "4. Yaxlitlash",
        stepLbl: "Qadam",
        prevStep: "← Oldingi",
        nextStep: "Keyingi →",
        targetPlaceLbl: "Yaxlitlash xonasi:",
        place5: ["O‘n minglik", "Minglik", "Yuzlik", "O‘nlik", "Birlik"],
        place6: ["Yuz minglik", "O‘n minglik", "Minglik", "Yuzlik", "O‘nlik", "Birlik"],
        place7: ["Millionlik", "Yuz ming.", "O‘n ming.", "Minglik", "Yuzlik", "O‘nlik", "Birlik"],
        steps100k: "100 000 qadam soni (× 100 000)",
        steps1m: "1 000 000 qadam soni (× 1 mln)",
        sampleLbl: "Darslik namunalari",
        cardsBtn: "0–9 Kartochkalar",
        shuffleCards: "Kartochkalarni aralashtirish",
        thresholdLbl: "Chegara chizig‘i (aholi)",
        sortLbl: "Kamayish tartibida saralash",
        thousandsClass: "Mingliklar sinfi",
        unitsClass: "Birliklar sinfi",
        millionsClass: "Millionlar sinfi",
        roundTitle: "Yaxlitlash (2085, 15 562, 192 759)",
        roundColNames: ["Son", "→ 10", "→ 100", "→ 1 000"],
        cmpSteps: [
          "1-qadam: Eng katta xona (O‘n minglik) teng: 4 = 4 = 4.",
          "2-qadam: Mingliklar xonasi ham teng: 3 = 3 = 3.",
          "3-qadam: Yuzliklar xonasida 2 > 0, demak 43 209 — eng katta!",
          "4-qadam: O‘nliklar xonasida 2 < 9 → Xulosa: 43 029 < 43 092 < 43 209."
        ],
        seqSteps: [
          "1-qadam: 74 395 → 73 395: faqat Mingliklar xonasi (4 → 3) o‘zgardi.",
          "2-qadam: Qoida: har safar −1 000 → 72 395.",
          "3-qadam: Davomi: 71 395, so‘ngra 70 395.",
          "4-qadam: 70 395 − 1 000 = 69 395 → 68 395 (o‘n minglikdan o‘tish!)."
        ],
        rndStepLabels: [
          "1-qadam: Tanlangan yaxlitlash xonasi (ko‘k) belgilanadi.",
          "2-qadam: O‘ng qo‘shni raqam (sariq) tekshiriladi: < 5 bo‘lsa +0, ≥ 5 bo‘lsa +1.",
          "3-qadam: O‘ng tomondagi barcha raqamlar nolga aylantiriladi."
        ],
        countriesTitle: "Yevropa davlatlari aholisi (2023, darslik 12-bet)",
        aboveLbl: "Chegaradan ko‘p:",
        belowLbl: "Chegaradan kam:"
      },
      ru: {
        numberLbl: "Сборка числа (кнопки 100 000, 10 000, 1000, 100, 10, 1)",
        clearBtn: "0 (Сброс)",
        modeDiscs: "1. Сборка числа",
        modeCompare: "2. Сравнение (43 029)",
        modeSequence: "3. Ряд (74 395)",
        modeRound: "4. Округление",
        stepLbl: "Шаг",
        prevStep: "← Назад",
        nextStep: "Вперёд →",
        targetPlaceLbl: "Разряд округления:",
        place5: ["Дес. тыс.", "Тысячи", "Сотни", "Десятки", "Единицы"],
        place6: ["Сот. тыс.", "Дес. тыс.", "Тысячи", "Сотни", "Десятки", "Единицы"],
        place7: ["Миллионы", "Сот. тыс.", "Дес. тыс.", "Тысячи", "Сотни", "Десятки", "Единицы"],
        steps100k: "Число шагов по 100 000",
        steps1m: "Число шагов по 1 000 000",
        sampleLbl: "Примеры из учебника",
        cardsBtn: "Карточки 0–9",
        shuffleCards: "Перемешать карточки",
        thresholdLbl: "Линия порога (население)",
        sortLbl: "Сортировать по убыванию",
        thousandsClass: "Класс тысяч",
        unitsClass: "Класс единиц",
        millionsClass: "Класс миллионов",
        roundTitle: "Округление (2085, 15 562, 192 759)",
        roundColNames: ["Число", "→ 10", "→ 100", "→ 1 000"],
        cmpSteps: [
          "Шаг 1: Старший разряд (Дес. тыс.) одинаков: 4 = 4 = 4.",
          "Шаг 2: Разряд тысяч тоже равен: 3 = 3 = 3.",
          "Шаг 3: В разряде сотен 2 > 0, значит 43 209 — наибольшее!",
          "Шаг 4: В разряде десятков 2 < 9 → Итог: 43 029 < 43 092 < 43 209."
        ],
        seqSteps: [
          "Шаг 1: 74 395 → 73 395: изменился только разряд тысяч (4 → 3).",
          "Шаг 2: Правило шага: −1 000 каждый раз → 72 395.",
          "Шаг 3: Продолжаем ряд: 71 395, затем 70 395.",
          "Шаг 4: 70 395 − 1 000 = 69 395 → 68 395 (переход через десяток тысяч!)."
        ],
        rndStepLabels: [
          "Шаг 1: Выделяем разряд округления (синим).",
          "Шаг 2: Смотрим на цифру справа (жёлтым): < 5 → +0, ≥ 5 → +1.",
          "Шаг 3: Все младшие разряды справа заменяем нулями."
        ],
        countriesTitle: "Население стран Европы (2023, учебник с. 12)",
        aboveLbl: "Больше порога:",
        belowLbl: "Меньше порога:"
      }
    };
    return dict[state.lang] || dict.uz;
  }

  function renderG5Ch1Place100kControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.g5ch1_place100k;
    const L = ch1Labels();
    const num = Math.max(0, Math.min(999999, Math.round(p.number)));
    const digits = String(num).padStart(6, "0").split("").map(Number);
    const placeVals = [100000, 10000, 1000, 100, 10, 1];
    const maxStep = p.mode === "round" ? 3 : 4;
    p.step = Math.max(1, Math.min(maxStep, p.step || 1));

    const chipGridHtml = placeVals
      .map(
        (pv, idx) => `
        <div class="place-btn-card">
          <span class="place-chip-val">${formatSpacedInt(pv)}</span>
          <span class="place-digit-readout">${digits[idx]}</span>
          <div class="place-btn-pair">
            <button type="button" data-chip-delta="-${pv}" title="-${pv}">−</button>
            <button type="button" data-chip-delta="${pv}" title="+${pv}">+</button>
          </div>
        </div>`
      )
      .join("");

    const stepControlHtml =
      p.mode !== "discs"
        ? `
      <div class="control-block">
        <div class="step-nav-row">
          <button type="button" class="btn btn-sm btn-outline" data-step-nav="-1" ${p.step <= 1 ? "disabled" : ""}>${escapeHtml(L.prevStep)}</button>
          <span class="badge badge-blue">${escapeHtml(L.stepLbl)}: ${p.step} / ${maxStep}</span>
          <button type="button" class="btn btn-sm btn-primary" data-step-nav="1" ${p.step >= maxStep ? "disabled" : ""}>${escapeHtml(L.nextStep)}</button>
        </div>
        ${
          p.mode === "round"
            ? `<div class="formula-chips" style="margin-top:0.5rem;">
                 <span style="font-size:0.78rem;font-weight:700;color:var(--text-muted);">${escapeHtml(L.targetPlaceLbl)}</span>
                 ${[10, 100, 1000]
                   .map(
                     (tVal) =>
                       `<button type="button" class="btn btn-sm ${p.roundTarget === tVal ? "btn-emerald" : "btn-outline"}" data-round-target="${tVal}">${formatSpacedInt(tVal)}</button>`
                   )
                   .join("")}
               </div>`
            : ""
        }
      </div>`
        : "";

    panel.innerHTML = `
      <div class="control-block">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
          <label class="form-label" style="margin:0;">${escapeHtml(L.numberLbl)}</label>
          <button type="button" class="formula-chip" data-ctrl="p100Clear">${escapeHtml(L.clearBtn)}</button>
        </div>
        <div class="place-btn-grid">${chipGridHtml}</div>
        <div class="formula-chips" style="margin-top:0.55rem;">
          <button type="button" class="formula-chip" data-preset="325146">325 146</button>
          <button type="button" class="formula-chip" data-preset="53462">53 462</button>
          <button type="button" class="formula-chip" data-preset="43029">43 029</button>
          <button type="button" class="formula-chip" data-preset="74395">74 395</button>
          <button type="button" class="formula-chip" data-preset="2085">2 085</button>
          <button type="button" class="formula-chip" data-preset="15562">15 562</button>
          <button type="button" class="formula-chip" data-preset="192759">192 759</button>
        </div>
      </div>
      <div class="control-block">
        <div class="formula-chips">
          <button type="button" class="btn btn-sm ${p.mode === "discs" ? "btn-primary" : "btn-outline"}" data-mode="discs">${escapeHtml(L.modeDiscs)}</button>
          <button type="button" class="btn btn-sm ${p.mode === "compare" ? "btn-primary" : "btn-outline"}" data-mode="compare">${escapeHtml(L.modeCompare)}</button>
          <button type="button" class="btn btn-sm ${p.mode === "sequence" ? "btn-primary" : "btn-outline"}" data-mode="sequence">${escapeHtml(L.modeSequence)}</button>
          <button type="button" class="btn btn-sm ${p.mode === "round" ? "btn-primary" : "btn-outline"}" data-mode="round">${escapeHtml(L.modeRound)}</button>
        </div>
      </div>
      ${stepControlHtml}
    `;

    panel.querySelectorAll("[data-chip-delta]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const delta = parseInt(btn.dataset.chipDelta, 10);
        p.number = Math.max(0, Math.min(999999, p.number + delta));
        if (p.mode !== "discs" && p.mode !== "round") p.mode = "discs";
        renderG5Ch1Place100kControls(panel, legendEl, onUpdate);
      });
    });

    panel.querySelector('[data-ctrl="p100Clear"]').addEventListener("click", () => {
      p.number = 0;
      p.mode = "discs";
      renderG5Ch1Place100kControls(panel, legendEl, onUpdate);
    });

    panel.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.number = parseInt(btn.dataset.preset, 10);
        if (p.number === 43029) { p.mode = "compare"; p.step = 1; }
        else if (p.number === 74395) { p.mode = "sequence"; p.step = 1; }
        else if (p.number === 2085 || p.number === 15562 || p.number === 192759) { p.mode = "round"; p.step = 1; }
        else p.mode = "discs";
        renderG5Ch1Place100kControls(panel, legendEl, onUpdate);
      });
    });

    panel.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.mode = btn.dataset.mode;
        p.step = 1;
        renderG5Ch1Place100kControls(panel, legendEl, onUpdate);
      });
    });

    panel.querySelectorAll("[data-step-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = parseInt(btn.dataset.stepNav, 10);
        p.step = Math.max(1, Math.min(maxStep, p.step + d));
        renderG5Ch1Place100kControls(panel, legendEl, onUpdate);
      });
    });

    panel.querySelectorAll("[data-round-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.roundTarget = parseInt(btn.dataset.roundTarget, 10);
        renderG5Ch1Place100kControls(panel, legendEl, onUpdate);
      });
    });

    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderG5Ch1MillionControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.g5ch1_million;
    const L = ch1Labels();
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("milSteps", L.steps100k, p.steps, 1, 10, 1)}
      </div>
      <div class="control-block">
        <label class="form-label">${escapeHtml(L.sampleLbl)}</label>
        <div class="formula-chips">
          <button type="button" class="btn btn-sm ${p.sample === "325146" ? "btn-primary" : "btn-outline"}" data-sample="325146">325 146</button>
          <button type="button" class="btn btn-sm ${p.sample === "704835" ? "btn-primary" : "btn-outline"}" data-sample="704835">704 835</button>
          <button type="button" class="btn btn-sm ${p.sample === "800040" ? "btn-primary" : "btn-outline"}" data-sample="800040">800 040</button>
        </div>
      </div>
    `;
    panel.querySelector('[data-ctrl="milSteps"]').addEventListener("input", (e) => {
      p.steps = parseInt(e.target.value, 10);
      panel.querySelector('[data-val="milSteps"]').textContent = p.steps;
      onUpdate();
    });
    panel.querySelectorAll("[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.sample = btn.dataset.sample;
        renderG5Ch1MillionControls(panel, legendEl, onUpdate);
      });
    });
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderG5Ch1TenMillionControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.g5ch1_tenMillion;
    const L = ch1Labels();
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("tenMilSteps", L.steps1m, p.milSteps, 1, 10, 1)}
      </div>
      <div class="control-block">
        <label class="form-label">${escapeHtml(L.sampleLbl)}</label>
        <div class="formula-chips">
          <button type="button" class="btn btn-sm ${p.sample === "3594627" ? "btn-primary" : "btn-outline"}" data-sample="3594627">3 594 627</button>
          <button type="button" class="btn btn-sm ${p.sample === "4205136" ? "btn-primary" : "btn-outline"}" data-sample="4205136">4 205 136</button>
          <button type="button" class="btn btn-sm ${p.sample === "cards" ? "btn-primary" : "btn-outline"}" data-sample="cards">${escapeHtml(L.cardsBtn)}</button>
        </div>
        ${p.sample === "cards" ? `<button type="button" class="btn btn-sm btn-emerald" data-ctrl="shuffleCards" style="margin-top:0.55rem;">${escapeHtml(L.shuffleCards)}</button>` : ""}
      </div>
    `;
    panel.querySelector('[data-ctrl="tenMilSteps"]').addEventListener("input", (e) => {
      p.milSteps = parseInt(e.target.value, 10);
      panel.querySelector('[data-val="tenMilSteps"]').textContent = p.milSteps;
      onUpdate();
    });
    panel.querySelectorAll("[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.sample = btn.dataset.sample;
        renderG5Ch1TenMillionControls(panel, legendEl, onUpdate);
      });
    });
    const shuf = panel.querySelector('[data-ctrl="shuffleCards"]');
    if (shuf) {
      shuf.addEventListener("click", () => {
        const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        const picked = pool.slice(0, 7);
        if (picked[0] === 0) [picked[0], picked[1]] = [picked[1], picked[0]];
        p.cards = picked;
        onUpdate();
      });
    }
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderG5Ch1TableChartControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.g5ch1_tableChart;
    const L = ch1Labels();
    panel.innerHTML = `
      <div class="control-block">
        ${sliderHtml("tblThreshold", L.thresholdLbl, p.threshold / 1000000, 0.5, 10, 0.5)}
        <div class="formula-chips" style="margin-top:0.45rem;">
          <button type="button" class="formula-chip" data-thresh="1000000">1 000 000</button>
          <button type="button" class="formula-chip" data-thresh="5000000">5 000 000</button>
          <button type="button" class="formula-chip" data-thresh="7000000">7 000 000</button>
          <button type="button" class="formula-chip" data-thresh="10000000">10 000 000</button>
        </div>
        <label class="toggle-row" style="margin-top:0.65rem;">
          <input type="checkbox" data-ctrl="tblSorted" ${p.sorted ? "checked" : ""} />
          <span>${escapeHtml(L.sortLbl)}</span>
        </label>
      </div>
    `;
    panel.querySelector('[data-ctrl="tblThreshold"]').addEventListener("input", (e) => {
      const m = parseFloat(e.target.value);
      p.threshold = Math.round(m * 1000000);
      panel.querySelector('[data-val="tblThreshold"]').textContent = formatSpacedInt(p.threshold);
      onUpdate();
    });
    panel.querySelector('[data-val="tblThreshold"]').textContent = formatSpacedInt(p.threshold);
    panel.querySelectorAll("[data-thresh]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.threshold = parseInt(btn.dataset.thresh, 10);
        panel.querySelector('[data-ctrl="tblThreshold"]').value = p.threshold / 1000000;
        panel.querySelector('[data-val="tblThreshold"]').textContent = formatSpacedInt(p.threshold);
        onUpdate();
      });
    });
    panel.querySelector('[data-ctrl="tblSorted"]').addEventListener("change", (e) => {
      p.sorted = e.target.checked;
      onUpdate();
    });
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  function renderProbabilityControls(panel, legendEl, onUpdate) {
    const p = state.visualParams.probability;
    const runSimulation = () => {
      let count = 0;
      const prob = p.targetP / 100;
      for (let i = 0; i < p.trials; i++) {
        if (Math.random() < prob) count++;
      }
      p.hits = count;
    };

    const renderBody = () => {
      const expPct = formatNum((p.hits / p.trials) * 100);
      const theoPct = formatNum(p.targetP);
      const insightTxt = (t("visuals.probability.insightText") || "")
        .replace("{n}", String(p.trials))
        .replace("{exp}", expPct)
        .replace("{theo}", theoPct);

      panel.innerHTML = `
        <div class="control-block">
          ${sliderHtml("probTrials", t("visuals.probability.trials"), p.trials, 10, 200, 10)}
          ${sliderHtml("probTarget", t("visuals.probability.targetP"), p.targetP, 10, 90, 5)}
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.55rem;">
            <button type="button" class="btn btn-sm btn-primary" id="btnRunProbTrial">${escapeHtml(t("visuals.probability.runBtn"))}</button>
            <button type="button" class="btn btn-sm btn-outline" id="btnStepProbNext">${escapeHtml(t("visuals.stepNext"))}</button>
          </div>
        </div>
        <div class="metrics-mini-grid">
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.probability.theoreticalLabel"))}</div>
            <div class="metric-mini-val">${theoPct}%</div>
          </div>
          <div class="metric-mini">
            <div class="metric-mini-label">${escapeHtml(t("visuals.probability.experimentalLabel"))}</div>
            <div class="metric-mini-val">${p.hits}/${p.trials} (${expPct}%)</div>
          </div>
        </div>
        <div class="insight-box">
          <strong>${escapeHtml(t("visuals.probability.insightTitle"))}</strong>
          <span>${escapeHtml(insightTxt)}</span>
        </div>
        <div class="control-block" style="margin-top:0.6rem;">
          <div class="slider-label" style="margin-bottom:0.35rem;">${escapeHtml(t("visuals.probability.quizPrompt"))}</div>
          <div class="preset-chips">
            <button type="button" class="preset-chip" data-pquiz="0">1/3</button>
            <button type="button" class="preset-chip" data-pquiz="1">1/2 (50%)</button>
            <button type="button" class="preset-chip" data-pquiz="2">2/3</button>
          </div>
          <div id="probQuizFeedback" style="font-size:0.8rem; font-weight:700; margin-top:0.35rem;"></div>
        </div>`;

      panel.querySelector('[data-ctrl="probTrials"]').addEventListener("input", (e) => {
        p.trials = parseInt(e.target.value, 10);
        runSimulation();
        renderBody();
        onUpdate();
      });
      panel.querySelector('[data-ctrl="probTarget"]').addEventListener("input", (e) => {
        p.targetP = parseInt(e.target.value, 10);
        runSimulation();
        renderBody();
        onUpdate();
      });
      panel.querySelector("#btnRunProbTrial").addEventListener("click", () => {
        runSimulation();
        renderBody();
        onUpdate();
      });
      panel.querySelector("#btnStepProbNext").addEventListener("click", () => {
        p.stepLevel = p.stepLevel >= 3 ? 1 : p.stepLevel + 1;
        onUpdate();
      });
      panel.querySelectorAll("[data-pquiz]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const fb = panel.querySelector("#probQuizFeedback");
          const ok = btn.dataset.pquiz === "1";
          fb.style.color = ok ? "var(--emerald-600)" : "var(--danger)";
          fb.textContent = ok ? t("visuals.probability.quizCorrect") : t("visuals.probability.quizWrong");
        });
      });
    };
    renderBody();
    if (legendEl) legendEl.innerHTML = "";
    onUpdate();
  }

  /* ================= CANVAS RENDERER ================= */
  function setupCanvas(canvasId = "mathCanvas") {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const dpr = window.devicePixelRatio || 1;
    const width = 760;
    const height = 460;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function drawCoordinatePlane(ctx, width, height, scale) {
    const cx = width / 2;
    const cy = height / 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    ctx.lineWidth = 1;
    ctx.strokeStyle = "#eef2f6";
    for (let x = cx % scale; x < width; x += scale) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = cy % scale; y < height; y += scale) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.stroke();

    ctx.fillStyle = "#64748b";
    ctx.font = "600 11px Inter, sans-serif";
    const maxUnitsX = Math.floor(cx / scale);
    const maxUnitsY = Math.floor(cy / scale);
    for (let i = -maxUnitsX; i <= maxUnitsX; i++) {
      if (i === 0) continue;
      const px = cx + i * scale;
      ctx.fillText(String(i), px - 4, cy + 14);
    }
    for (let j = -maxUnitsY; j <= maxUnitsY; j++) {
      if (j === 0) continue;
      const py = cy - j * scale;
      ctx.fillText(String(j), cx + 6, py + 4);
    }
    ctx.fillText("0", cx + 5, cy + 14);
    ctx.fillStyle = "#0c4a6e";
    ctx.font = "700 12px Inter, sans-serif";
    ctx.fillText("X", width - 16, cy - 8);
    ctx.fillText("Y", cx + 8, 16);

    return {
      toPxX: (x) => cx + x * scale,
      toPxY: (y) => cy - y * scale,
      cx,
      cy
    };
  }

  function drawPoint(ctx, px, py, color, label) {
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    if (label) {
      ctx.font = "700 12px Inter, sans-serif";
      ctx.fillStyle = color;
      ctx.fillText(label, px + 8, py - 8);
    }
  }

  function formatLinearEq(k, b, prefix = "y") {
    const kStr = k === 0 ? "" : k === 1 ? "x" : k === -1 ? "-x" : `${formatNum(k)}x`;
    if (k === 0) return `${prefix} = ${formatNum(b)}`;
    if (b === 0) return `${prefix} = ${kStr}`;
    return `${prefix} = ${kStr} ${b > 0 ? "+" : "-"} ${formatNum(Math.abs(b))}`;
  }

  function drawVisualCanvas(envKey = state.activeEnv, canvasId = "mathCanvas", badgeId = "liveEquationBadge") {
    if (canvasId === "mathCanvas" && window.VisualLabs) {
      window.VisualLabs.drawCanvas();
      return;
    }
    const setup = setupCanvas(canvasId);
    if (!setup) return;
    const { ctx, width, height } = setup;
    const badge = document.getElementById(badgeId);

    if (envKey === "linear") {
      const p = state.visualParams.linear;
      if (badge) badge.innerHTML = renderFormula(formatLinearEq(p.k, p.b));
      const scale = 34;
      const plane = drawCoordinatePlane(ctx, width, height, scale);

      if (p.showParallel) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = "#0d9488";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(plane.toPxX(-12), plane.toPxY(p.k * -12 + p.b2));
        ctx.lineTo(plane.toPxX(12), plane.toPxY(p.k * 12 + p.b2));
        ctx.stroke();
        ctx.restore();
      }

      if (p.showSlope && Math.abs(p.k) > 0.01) {
        const x1 = 1;
        const y1 = p.k * x1 + p.b;
        const x2 = 2;
        const y2 = p.k * x2 + p.b;
        ctx.save();
        ctx.fillStyle = "rgba(5, 150, 105, 0.12)";
        ctx.strokeStyle = "#059669";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(plane.toPxX(x1), plane.toPxY(y1));
        ctx.lineTo(plane.toPxX(x2), plane.toPxY(y1));
        ctx.lineTo(plane.toPxX(x2), plane.toPxY(y2));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#047857";
        ctx.font = "700 11px Inter, sans-serif";
        ctx.fillText("Δx = 1", plane.toPxX(1.2), plane.toPxY(y1) + (p.k > 0 ? 14 : -6));
        ctx.fillText(`Δy = ${formatNum(p.k)}`, plane.toPxX(x2) + 6, plane.toPxY((y1 + y2) / 2));
        ctx.restore();
      }

      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(plane.toPxX(-12), plane.toPxY(p.k * -12 + p.b));
      ctx.lineTo(plane.toPxX(12), plane.toPxY(p.k * 12 + p.b));
      ctx.stroke();

      drawPoint(ctx, plane.toPxX(0), plane.toPxY(p.b), "#059669", `(0; ${formatNum(p.b)})`);
      if (Math.abs(p.k) > 1e-6 && Math.abs(p.b) > 1e-6) {
        const xInt = -p.b / p.k;
        if (Math.abs(xInt) <= 11) {
          drawPoint(ctx, plane.toPxX(xInt), plane.toPxY(0), "#0c4a6e", `(${formatNum(xInt)}; 0)`);
        }
      }
    } else if (envKey === "quadratic") {
      const p = state.visualParams.quadratic;
      const aPart = p.a === 1 ? "x^2" : p.a === -1 ? "-x^2" : `${formatNum(p.a)}x^2`;
      if (badge) badge.innerHTML = renderFormula(`y = ${aPart} ${p.b >= 0 ? "+" : "-"} ${formatNum(Math.abs(p.b))}x ${p.c >= 0 ? "+" : "-"} ${formatNum(Math.abs(p.c))}`);
      const scale = 32;
      const plane = drawCoordinatePlane(ctx, width, height, scale);

      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      let started = false;
      for (let px = 0; px <= width; px += 2) {
        const x = (px - plane.cx) / scale;
        const y = p.a * x * x + p.b * x + p.c;
        const py = plane.toPxY(y);
        if (py >= -100 && py <= height + 100) {
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();

      const x0 = -p.b / (2 * p.a);
      const y0 = p.a * x0 * x0 + p.b * x0 + p.c;
      drawPoint(ctx, plane.toPxX(x0), plane.toPxY(y0), "#059669", `(${formatNum(x0)}; ${formatNum(y0)})`);
    } else if (envKey === "system") {
      const p = state.visualParams.system;
      if (badge) badge.innerHTML = renderFormula(`\\begin{cases} ${formatLinearEq(p.k1, p.b1, "y_1")} \\\\ ${formatLinearEq(p.k2, p.b2, "y_2")} \\end{cases}`);
      const scale = 34;
      const plane = drawCoordinatePlane(ctx, width, height, scale);

      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(plane.toPxX(-12), plane.toPxY(p.k1 * -12 + p.b1));
      ctx.lineTo(plane.toPxX(12), plane.toPxY(p.k1 * 12 + p.b1));
      ctx.stroke();

      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(plane.toPxX(-12), plane.toPxY(p.k2 * -12 + p.b2));
      ctx.lineTo(plane.toPxX(12), plane.toPxY(p.k2 * 12 + p.b2));
      ctx.stroke();

      if (Math.abs(p.k1 - p.k2) > 1e-6) {
        const xi = (p.b2 - p.b1) / (p.k1 - p.k2);
        const yi = p.k1 * xi + p.b1;
        drawPoint(ctx, plane.toPxX(xi), plane.toPxY(yi), "#0c4a6e", `(${formatNum(xi)}; ${formatNum(yi)})`);
      }
    } else if (envKey === "pythagoras") {
      const p = state.visualParams.pythagoras;
      const c = Math.sqrt(p.a * p.a + p.b * p.b);
      if (badge) badge.innerHTML = renderFormula(`${p.a}^2 + ${p.b}^2 = ${formatNum(c)}^2 \\quad (${p.a * p.a} + ${p.b * p.b} = ${p.a * p.a + p.b * p.b})`);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      const unit = Math.min(26, 175 / Math.max(p.a + p.b, 8));
      const ox = width * 0.44;
      const oy = height * 0.62;
      const ax = p.b * unit;
      const ay = p.a * unit;

      ctx.fillStyle = "rgba(2, 132, 199, 0.16)";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2;
      ctx.fillRect(ox - ay, oy - ay, ay, ay);
      ctx.strokeRect(ox - ay, oy - ay, ay, ay);

      ctx.fillStyle = "rgba(5, 150, 105, 0.16)";
      ctx.strokeStyle = "#059669";
      ctx.fillRect(ox, oy, ax, ax);
      ctx.strokeRect(ox, oy, ax, ax);

      ctx.save();
      ctx.fillStyle = "rgba(12, 74, 110, 0.14)";
      ctx.strokeStyle = "#0c4a6e";
      const dx = ax;
      const dy = ay;
      ctx.beginPath();
      ctx.moveTo(ox, oy - ay);
      ctx.lineTo(ox + ax, oy);
      ctx.lineTo(ox + ax + dy, oy - dx);
      ctx.lineTo(ox + dy, oy - ay - dx);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "rgba(224, 242, 254, 0.65)";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox, oy - ay);
      ctx.lineTo(ox + ax, oy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0284c7";
      ctx.font = "700 14px Inter, sans-serif";
      ctx.fillText(`a² = ${p.a * p.a}`, ox - ay / 2 - 22, oy - ay / 2 + 5);
      ctx.fillStyle = "#059669";
      ctx.fillText(`b² = ${p.b * p.b}`, ox + ax / 2 - 22, oy + ax / 2 + 5);
      ctx.fillStyle = "#0c4a6e";
      ctx.fillText(`c² = ${p.a * p.a + p.b * p.b}`, ox + ax / 2 + dy / 2 - 26, oy - ay / 2 - dx / 2 + 5);
    } else if (envKey === "orderOps") {
      const p = state.visualParams.orderOps;
      const res = p.useParens ? (p.a + p.b) * p.c : p.a + p.b * p.c;
      const expr = p.useParens ? `(${p.a} + ${p.b}) \\cdot ${p.c} = ${res}` : `${p.a} + ${p.b} \\cdot ${p.c} = ${res}`;
      if (badge) badge.innerHTML = renderFormula(expr);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      // Draw Blockly-style nested blocks
      ctx.fillStyle = "#e0f2fe";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.5;
      ctx.fillRect(90, 90, 580, 260);
      ctx.strokeRect(90, 90, 580, 260);

      ctx.fillStyle = "#0c4a6e";
      ctx.font = "700 18px Inter, sans-serif";
      ctx.fillText(p.useParens ? `2-qádem (× ${p.c}) → ${res}` : `2-qádem (${p.a} + …) → ${res}`, 120, 130);

      ctx.fillStyle = "#d1fae5";
      ctx.strokeStyle = "#059669";
      ctx.fillRect(140, 165, 460, 140);
      ctx.strokeRect(140, 165, 460, 140);

      ctx.fillStyle = "#047857";
      ctx.font = "800 22px Inter, sans-serif";
      ctx.fillText(
        p.useParens ? `1-qádem (ishki blok): ${p.a} + ${p.b} = ${p.a + p.b}` : `1-qádem (ishki blok): ${p.b} × ${p.c} = ${p.b * p.c}`,
        175,
        245
      );
    } else if (envKey === "fractionRem") {
      const p = state.visualParams.fractionRem;
      const part1 = p.total / p.d1;
      const rem1 = p.total - part1;
      const part2 = rem1 / p.d2;
      const finalRem = rem1 - part2;
      if (badge) badge.innerHTML = renderFormula(`S=${p.total},\\; \\frac{1}{${p.d1}}S=${formatNum(part1)},\\; \\frac{1}{${p.d2}}(S-${formatNum(part1)})=${formatNum(part2)}`);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      const barX = 60;
      const barW = 640;
      const w1 = barW * (1 / p.d1);
      const wRem = barW - w1;
      const w2 = wRem * (1 / p.d2);
      const wLeft = wRem - w2;

      ctx.font = "700 16px Inter, sans-serif";
      ctx.fillStyle = "#0c4a6e";
      ctx.fillText(`S = ${p.total}`, barX, 95);

      ctx.fillStyle = "#bae6fd";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2;
      ctx.fillRect(barX, 115, w1, 90);
      ctx.strokeRect(barX, 115, w1, 90);

      ctx.fillStyle = "#a7f3d0";
      ctx.strokeStyle = "#059669";
      ctx.fillRect(barX + w1, 115, w2, 90);
      ctx.strokeRect(barX + w1, 115, w2, 90);

      ctx.fillStyle = "#f1f5f9";
      ctx.strokeStyle = "#475569";
      ctx.fillRect(barX + w1 + w2, 115, wLeft, 90);
      ctx.strokeRect(barX + w1 + w2, 115, wLeft, 90);

      ctx.fillStyle = "#0c4a6e";
      ctx.fillText(`1/${p.d1} (${formatNum(part1)})`, barX + 10, 165);
      ctx.fillStyle = "#047857";
      ctx.fillText(`1/${p.d2} rem (${formatNum(part2)})`, barX + w1 + 10, 165);
      ctx.fillStyle = "#334155";
      ctx.fillText(`Left: ${formatNum(finalRem)}`, barX + w1 + w2 + 10, 165);

      ctx.fillStyle = "#047857";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.fillText(`1st remainder = ${p.total} − ${formatNum(part1)} = ${formatNum(rem1)}`, barX, 270);
      ctx.fillText(`Final remaining = ${formatNum(rem1)} − ${formatNum(part2)} = ${formatNum(finalRem)}`, barX, 305);
    } else if (envKey === "triangleArea") {
      const p = state.visualParams.triangleArea;
      const area = (p.a * p.h) / 2;
      if (badge) badge.innerHTML = renderFormula(`S = \\frac{1}{2} \\cdot ${p.a} \\cdot ${p.h} = ${formatNum(area)}`);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      const scale = 38;
      const w = p.a * scale;
      const h = p.h * scale;
      const ox = (width - w) / 2;
      const oy = height * 0.78;

      if (p.showRect) {
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.fillStyle = "rgba(2, 132, 199, 0.08)";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2;
        ctx.fillRect(ox, oy - h, w, h);
        ctx.strokeRect(ox, oy - h, w, h);
        ctx.restore();
      }

      const apexX = ox + w * 0.35;
      const apexY = oy - h;
      ctx.fillStyle = "rgba(5, 150, 105, 0.22)";
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + w, oy);
      ctx.lineTo(apexX, apexY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "#0c4a6e";
      ctx.beginPath();
      ctx.moveTo(apexX, apexY);
      ctx.lineTo(apexX, oy);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#0c4a6e";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.fillText(`a = ${p.a}`, ox + w / 2 - 20, oy + 24);
      ctx.fillText(`h = ${p.h}`, apexX + 8, oy - h / 2);
      ctx.fillStyle = "#047857";
      ctx.fillText(`S_tri = ${formatNum(area)}  (S_rect = ${p.a * p.h})`, ox, 52);
    } else if (envKey === "cuboid3d") {
      const p = state.visualParams.cuboid3d;
      const vol = p.a * p.b * p.c;
      if (badge) badge.innerHTML = renderFormula(`V = ${p.a} \\cdot ${p.b} \\cdot ${p.c} = ${vol}`);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      const unit = 36;
      const ax = p.a * unit;
      const cz = p.c * unit;
      const bx = p.b * unit * 0.55;
      const by = p.b * unit * 0.36;

      const x0 = width * 0.32;
      const y0 = height * 0.74;

      // Top face
      ctx.fillStyle = "rgba(167, 243, 208, 0.6)";
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - cz);
      ctx.lineTo(x0 + bx, y0 - cz - by);
      ctx.lineTo(x0 + ax + bx, y0 - cz - by);
      ctx.lineTo(x0 + ax, y0 - cz);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right face
      ctx.fillStyle = "rgba(186, 230, 253, 0.65)";
      ctx.strokeStyle = "#0284c7";
      ctx.beginPath();
      ctx.moveTo(x0 + ax, y0);
      ctx.lineTo(x0 + ax + bx, y0 - by);
      ctx.lineTo(x0 + ax + bx, y0 - cz - by);
      ctx.lineTo(x0 + ax, y0 - cz);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Front face
      ctx.fillStyle = "rgba(224, 242, 254, 0.85)";
      ctx.strokeStyle = "#0c4a6e";
      ctx.fillRect(x0, y0 - cz, ax, cz);
      ctx.strokeRect(x0, y0 - cz, ax, cz);

      ctx.fillStyle = "#0c4a6e";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.fillText(`a = ${p.a}`, x0 + ax / 2 - 16, y0 + 24);
      ctx.fillText(`b = ${p.b}`, x0 + ax + bx / 2 + 8, y0 - by / 2 + 12);
      ctx.fillText(`c = ${p.c}`, x0 - 48, y0 - cz / 2);
      ctx.fillStyle = "#047857";
      ctx.fillText(`V = ${vol} (1 layer = ${p.a * p.b}, layers = ${p.c})`, 55, 52);
    } else if (envKey === "ratioSplit") {
      const p = state.visualParams.ratioSplit;
      const unitVal = p.total / (p.m + p.n);
      const partA = p.m * unitVal;
      const partB = p.n * unitVal;
      if (badge) badge.innerHTML = renderFormula(`${p.m} : ${p.n} \\Rightarrow ${formatNum(partA)} + ${formatNum(partB)} = ${p.total}`);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      const barX = 60;
      const totalW = 640;
      const cellW = totalW / (p.m + p.n);

      ctx.font = "700 16px Inter, sans-serif";
      ctx.fillStyle = "#0c4a6e";
      ctx.fillText(`S = ${p.total}  (${p.m} + ${p.n} = ${p.m + p.n} parts, 1 part = ${formatNum(unitVal)})`, barX, 95);

      for (let i = 0; i < p.m + p.n; i++) {
        const isFirst = i < p.m;
        ctx.fillStyle = isFirst ? "#bae6fd" : "#a7f3d0";
        ctx.strokeStyle = isFirst ? "#0284c7" : "#059669";
        ctx.lineWidth = 2;
        ctx.fillRect(barX + i * cellW, 130, cellW - 4, 86);
        ctx.strokeRect(barX + i * cellW, 130, cellW - 4, 86);

        ctx.fillStyle = isFirst ? "#0c4a6e" : "#047857";
        ctx.font = "700 13px Inter, sans-serif";
        ctx.fillText(formatNum(unitVal), barX + i * cellW + cellW * 0.25, 178);
      }

      ctx.fillStyle = "#0284c7";
      ctx.font = "700 16px Inter, sans-serif";
      ctx.fillText(`m = ${p.m} → ${formatNum(partA)}`, barX, 275);
      ctx.fillStyle = "#059669";
      ctx.fillText(`n = ${p.n} → ${formatNum(partB)}`, barX + 260, 275);
    } else if (envKey === "g5ch1_place100k" || envKey === "g5ch1_million" || envKey === "g5ch1_tenMillion") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      const L = ch1Labels();

      const drawPlaceDiscCols = (digits, labels, unitLabels, colors, x0, y0, totalW, boxH) => {
        const colW = totalW / digits.length;
        digits.forEach((d, idx) => {
          const cx = x0 + idx * colW;
          ctx.fillStyle = "#f8fafc";
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1.4;
          ctx.fillRect(cx + 3, y0, colW - 6, boxH);
          ctx.strokeRect(cx + 3, y0, colW - 6, boxH);

          // Header band
          ctx.fillStyle = colors[idx];
          ctx.fillRect(cx + 3, y0, colW - 6, 36);
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 11px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(labels[idx], cx + colW / 2, y0 + 15);
          ctx.font = "600 10px Inter, sans-serif";
          ctx.fillText(unitLabels[idx], cx + colW / 2, y0 + 29);

          // Discs
          if (d === 0) {
            ctx.strokeStyle = "#cbd5e1";
            ctx.setLineDash([4, 3]);
            ctx.strokeRect(cx + colW * 0.25, y0 + boxH * 0.45, colW * 0.5, 36);
            ctx.setLineDash([]);
          } else {
            const perCol = 5;
            const r = digits.length >= 7 ? 12 : 14;
            for (let k = 0; k < d; k++) {
              const colIdx = Math.floor(k / perCol);
              const rowIdx = k % perCol;
              const discX = d > 5 ? cx + colW * (colIdx === 0 ? 0.34 : 0.68) : cx + colW * 0.5;
              const discY = y0 + 58 + rowIdx * (r * 2 + 5);
              ctx.beginPath();
              ctx.arc(discX, discY, r, 0, Math.PI * 2);
              ctx.fillStyle = colors[idx];
              ctx.fill();
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
          }

          // Bottom digit box
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(cx + 3, y0 + boxH - 34, colW - 6, 34);
          ctx.fillStyle = "#0f172a";
          ctx.font = "800 18px Inter, sans-serif";
          ctx.fillText(String(d), cx + colW / 2, y0 + boxH - 11);
        });
        ctx.textAlign = "left";
      };

      const drawJumpTrack = (yLine, activeSteps, unitStep, totalStr) => {
        const startX = 48;
        const endX = width - 48;
        const stepPx = (endX - startX) / 10;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, yLine);
        ctx.lineTo(endX, yLine);
        ctx.stroke();

        for (let i = 0; i <= 10; i++) {
          const px = startX + i * stepPx;
          const isReached = i <= activeSteps;
          if (i > 0 && i <= activeSteps) {
            ctx.strokeStyle = "#0284c7";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px - stepPx / 2, yLine, stepPx / 2, Math.PI, 0);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(px, yLine, isReached ? 5 : 3.5, 0, Math.PI * 2);
          ctx.fillStyle = isReached ? "#0284c7" : "#94a3b8";
          ctx.fill();
          if (i === 0 || i === activeSteps || i === 10 || i % 2 === 0) {
            ctx.fillStyle = i === activeSteps ? "#0c4a6e" : "#64748b";
            ctx.font = i === activeSteps ? "700 10px Inter, sans-serif" : "600 10px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(i === 0 ? "0" : formatSpacedInt(i * unitStep), px, yLine + 18);
          }
        }
        ctx.textAlign = "left";
        ctx.fillStyle = "#047857";
        ctx.font = "700 12px Inter, sans-serif";
        ctx.fillText(`10 × ${formatSpacedInt(unitStep)} = ${totalStr}  (${activeSteps} × ${formatSpacedInt(unitStep)} = ${formatSpacedInt(activeSteps * unitStep)})`, startX, yLine - 38);
      };

      if (envKey === "g5ch1_place100k") {
        const p = state.visualParams.g5ch1_place100k;
        const n = Math.max(0, Math.min(999999, Math.round(p.number)));
        const digits = String(n).padStart(6, "0").split("").map(Number);
        const terms = digits.map((d, i) => d * Math.pow(10, 5 - i)).filter((v) => v > 0);
        const eqStr = terms.length ? `${formatSpacedInt(n)} = ${terms.map(formatSpacedInt).join(" + ")}` : "0";
        if (badge) badge.innerHTML = renderFormula(eqStr);

        // Top 10x10 000 / 10x100 000 reference banner
        ctx.fillStyle = "#f0f9ff";
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 1.2;
        ctx.fillRect(28, 14, width - 56, 32);
        ctx.strokeRect(28, 14, width - 56, 32);
        ctx.fillStyle = "#0c4a6e";
        ctx.font = "700 12px Inter, sans-serif";
        ctx.fillText("10 × 10 000 = 100 000   |   10 × 100 000 = 1 000 000", 42, 34);
        ctx.fillStyle = "#64748b";
        ctx.font = "600 11px Inter, sans-serif";
        ctx.fillText("Toshkent: 146 000 → 1 000 000 → 3 000 000+", 450, 34);

        const step = p.step || 1;
        const drawStepCaption = (text, yTop) => {
          ctx.fillStyle = "#f8fafc";
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1.2;
          ctx.fillRect(28, yTop, width - 56, 54);
          ctx.strokeRect(28, yTop, width - 56, 54);
          ctx.fillStyle = "#0f172a";
          ctx.font = "700 13px Inter, sans-serif";
          ctx.fillText(text, 44, yTop + 32);
        };

        if (p.mode === "discs") {
          const units6 = ["100 000", "10 000", "1 000", "100", "10", "1"];
          const colors6 = ["#0369a1", "#0284c7", "#0d9488", "#d97706", "#7c3aed", "#059669"];
          drawPlaceDiscCols(digits, L.place6, units6, colors6, 28, 58, width - 56, 250);

          // Stepped expanded addition below (6 cards)
          ctx.fillStyle = "#f8fafc";
          ctx.strokeStyle = "#cbd5e1";
          ctx.fillRect(28, 324, width - 56, 114);
          ctx.strokeRect(28, 324, width - 56, 114);
          digits.forEach((d, i) => {
            const val = d * Math.pow(10, 5 - i);
            const bx = 40 + i * 114;
            ctx.fillStyle = d > 0 ? colors6[i] : "#e2e8f0";
            ctx.fillRect(bx, 340, 102, 34);
            ctx.fillStyle = d > 0 ? "#ffffff" : "#64748b";
            ctx.font = "700 12px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(formatSpacedInt(val), bx + 51, 362);
          });
          ctx.textAlign = "center";
          ctx.fillStyle = "#0f172a";
          ctx.font = "800 18px Inter, sans-serif";
          ctx.fillText(terms.length ? `${terms.map(formatSpacedInt).join(" + ")} = ${formatSpacedInt(n)}` : "0", width / 2, 412);
          ctx.textAlign = "left";
        } else if (p.mode === "compare") {
          const rows = [
            [4, 3, 0, 2, 9],
            [4, 3, 2, 0, 9],
            [4, 3, 0, 9, 2]
          ];
          const cw = 96;
          const ox = 140;
          const activeCol = step <= 4 ? step - 1 : 2;
          L.place5.forEach((lbl, c) => {
            ctx.fillStyle = c === activeCol ? "#0284c7" : "#f1f5f9";
            ctx.fillRect(ox + c * cw, 64, cw - 6, 36);
            ctx.fillStyle = c === activeCol ? "#ffffff" : "#0c4a6e";
            ctx.font = "700 12px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(lbl, ox + c * cw + (cw - 6) / 2, 86);
          });
          rows.forEach((arr, r) => {
            const ry = 110 + r * 52;
            const isFocusCell = (c) => c === activeCol;
            arr.forEach((d, c) => {
              const hl = isFocusCell(c);
              ctx.fillStyle = hl ? (step >= 3 && r === 1 && c === 2 ? "#dcfce7" : "#fef3c7") : "#ffffff";
              ctx.strokeStyle = hl ? (step >= 3 && r === 1 && c === 2 ? "#059669" : "#d97706") : "#cbd5e1";
              ctx.lineWidth = hl ? 2.2 : 1.2;
              ctx.fillRect(ox + c * cw, ry, cw - 6, 42);
              ctx.strokeRect(ox + c * cw, ry, cw - 6, 42);
              ctx.fillStyle = "#0f172a";
              ctx.font = "800 18px Inter, sans-serif";
              ctx.fillText(String(d), ox + c * cw + (cw - 6) / 2, ry + 27);
            });
          });
          ctx.textAlign = "center";
          ctx.fillStyle = step === 4 ? "#047857" : "#64748b";
          ctx.font = "800 17px Inter, sans-serif";
          const summaryCmp = step < 3 ? "43 029  ?  43 209  ?  43 092" : step === 3 ? "43 209 (MAX)  >  43 092, 43 029" : "43 029  <  43 092  <  43 209";
          ctx.fillText(summaryCmp, width / 2, 316);
          ctx.textAlign = "left";
          drawStepCaption(L.cmpSteps[Math.min(step - 1, 3)], 356);
        } else if (p.mode === "sequence") {
          const seqVals = [74395, 73395, 72395, 71395, 70395, 69395, 68395];
          const revealedCount = step === 1 ? 2 : step === 2 ? 3 : step === 3 ? 5 : 7;
          const bw = 90;
          const gap = 8;
          const sx = 34;
          seqVals.forEach((val, i) => {
            const bx = sx + i * (bw + gap);
            const shown = i < revealedCount;
            const isBoundary = step === 4 && i >= 5;
            ctx.fillStyle = !shown ? "#f8fafc" : isBoundary ? "#ecfdf5" : "#f0f9ff";
            ctx.strokeStyle = !shown ? "#cbd5e1" : isBoundary ? "#059669" : "#0284c7";
            ctx.lineWidth = shown ? 2 : 1.2;
            ctx.fillRect(bx, 136, bw, 56);
            ctx.strokeRect(bx, 136, bw, 56);

            ctx.fillStyle = shown ? "#0f172a" : "#94a3b8";
            ctx.font = "800 14px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(shown ? formatSpacedInt(val) : "?", bx + bw / 2, 169);

            if (i > 0 && shown) {
              ctx.strokeStyle = "#0284c7";
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(bx - gap / 2, 136, (bw + gap) / 2, Math.PI, 0);
              ctx.stroke();
              ctx.fillStyle = "#0369a1";
              ctx.font = "700 10px Inter, sans-serif";
              ctx.fillText("−1000", bx - gap / 2, 100);
            }
          });
          ctx.textAlign = "left";
          ctx.fillStyle = "#0c4a6e";
          ctx.font = "700 13px Inter, sans-serif";
          ctx.fillText("74 395  →  73 395  →  72 395  →  ...  (−1 000)", 36, 240);
          drawStepCaption(L.seqSteps[Math.min(step - 1, 3)], 356);
        } else {
          // Rounding mode (step-by-step for 2085, 15 562, 192 759 or active number)
          const rndNum = n > 0 ? n : 15562;
          const target = p.roundTarget || 100;
          const rndDigits = String(rndNum).split("").map(Number);
          const pow = Math.round(Math.log10(target));
          const targetIdx = rndDigits.length - 1 - pow;
          const neighborIdx = rndDigits.length - pow;
          const roundedVal = Math.round(rndNum / target) * target;
          const neighborDigit = neighborIdx >= 0 && neighborIdx < rndDigits.length ? rndDigits[neighborIdx] : 0;

          if (badge) badge.innerHTML = renderFormula(`${formatSpacedInt(rndNum)} \\approx ${formatSpacedInt(roundedVal)} \\; (\\to ${formatSpacedInt(target)})`);

          const cardW = 48;
          const ox = 36;
          rndDigits.forEach((d, idx) => {
            const bx = ox + idx * 54;
            const isTarget = step >= 1 && idx === targetIdx;
            const isNeighbor = step >= 2 && idx === neighborIdx;
            const isZeroed = step >= 3 && idx > targetIdx;
            ctx.fillStyle = isTarget ? "#e0f2fe" : isNeighbor ? "#fef3c7" : "#f8fafc";
            ctx.strokeStyle = isTarget ? "#0284c7" : isNeighbor ? "#d97706" : "#cbd5e1";
            ctx.lineWidth = isTarget || isNeighbor ? 2.4 : 1.2;
            ctx.fillRect(bx, 62, cardW, 56);
            ctx.strokeRect(bx, 62, cardW, 56);
            ctx.fillStyle = isZeroed ? "#94a3b8" : "#0f172a";
            ctx.font = "800 22px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(isZeroed ? "0" : String(d), bx + cardW / 2, 98);
          });

          ctx.textAlign = "left";
          const afterCardsX = ox + rndDigits.length * 54 + 14;
          if (step >= 2) {
            ctx.fillStyle = neighborDigit >= 5 ? "#047857" : "#b45309";
            ctx.font = "800 14px Inter, sans-serif";
            ctx.fillText(neighborDigit >= 5 ? `${neighborDigit} ≥ 5  (+1)` : `${neighborDigit} < 5  (+0)`, afterCardsX, 86);
          }
          if (step >= 3) {
            ctx.fillStyle = "#059669";
            ctx.font = "800 20px Inter, sans-serif";
            ctx.fillText(`→  ${formatSpacedInt(roundedVal)}`, afterCardsX, 114);
          }

          drawStepCaption(L.rndStepLabels[Math.min(step - 1, 2)], 136);

          // Reference textbook rounding table (2085, 15 562, 192 759)
          const tblNums = [2085, 15562, 192759];
          const colsX = [36, 210, 385, 560];
          const colsW = [170, 170, 170, 168];
          L.roundColNames.forEach((cn, ci) => {
            const activeCol = (ci === 1 && target === 10) || (ci === 2 && target === 100) || (ci === 3 && target === 1000);
            ctx.fillStyle = activeCol ? "#0284c7" : "#e2e8f0";
            ctx.fillRect(colsX[ci], 212, colsW[ci], 34);
            ctx.fillStyle = activeCol ? "#ffffff" : "#0f172a";
            ctx.font = "700 12px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(cn, colsX[ci] + colsW[ci] / 2, 234);
          });
          tblNums.forEach((tv, ri) => {
            const ry = 252 + ri * 46;
            const vals = [tv, Math.round(tv / 10) * 10, Math.round(tv / 100) * 100, Math.round(tv / 1000) * 1000];
            vals.forEach((cellV, ci) => {
              const isRowMatch = tv === rndNum;
              ctx.fillStyle = isRowMatch ? "#f0f9ff" : "#ffffff";
              ctx.strokeStyle = "#cbd5e1";
              ctx.lineWidth = 1.2;
              ctx.fillRect(colsX[ci], ry, colsW[ci], 40);
              ctx.strokeRect(colsX[ci], ry, colsW[ci], 40);
              ctx.fillStyle = ci === 0 ? "#0c4a6e" : "#0f172a";
              ctx.font = ci === 0 ? "800 14px Inter, sans-serif" : "700 14px Inter, sans-serif";
              ctx.fillText(formatSpacedInt(cellV), colsX[ci] + colsW[ci] / 2, ry + 26);
            });
          });
          ctx.textAlign = "left";
        }
      } else if (envKey === "g5ch1_million") {
        const p = state.visualParams.g5ch1_million;
        const num = parseInt(p.sample, 10) || 325146;
        const digits = String(num).padStart(6, "0").split("").map(Number);
        const thPart = Math.floor(num / 1000) * 1000;
        const unPart = num % 1000;
        if (badge) badge.innerHTML = renderFormula(`${formatSpacedInt(num)} = ${formatSpacedInt(thPart)} + ${formatSpacedInt(unPart)}`);

        drawJumpTrack(74, p.steps, 100000, "1 000 000");

        const units = ["100 000", "10 000", "1 000", "100", "10", "1"];
        const colors = ["#0369a1", "#0284c7", "#0d9488", "#d97706", "#7c3aed", "#059669"];
        drawPlaceDiscCols(digits, L.place6, units, colors, 28, 120, width - 56, 232);

        // 2-class decomposition box (like textbook p. 6: 704 000 + 835)
        ctx.fillStyle = "#e0f2fe";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.5;
        ctx.fillRect(28, 372, 330, 62);
        ctx.strokeRect(28, 372, 330, 62);
        ctx.fillStyle = "#0c4a6e";
        ctx.font = "700 12px Inter, sans-serif";
        ctx.fillText(L.thousandsClass, 44, 394);
        ctx.font = "800 18px Inter, sans-serif";
        ctx.fillText(formatSpacedInt(thPart), 44, 420);

        ctx.fillStyle = "#0f172a";
        ctx.font = "800 20px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("+", 380, 412);
        ctx.textAlign = "left";

        ctx.fillStyle = "#ecfdf5";
        ctx.strokeStyle = "#059669";
        ctx.fillRect(402, 372, 330, 62);
        ctx.strokeRect(402, 372, 330, 62);
        ctx.fillStyle = "#047857";
        ctx.font = "700 12px Inter, sans-serif";
        ctx.fillText(L.unitsClass, 418, 394);
        ctx.font = "800 18px Inter, sans-serif";
        ctx.fillText(String(unPart), 418, 420);
      } else {
        // g5ch1_tenMillion
        const p = state.visualParams.g5ch1_tenMillion;
        const activeNum = p.sample === "cards"
          ? parseInt(p.cards.join(""), 10)
          : parseInt(p.sample, 10) || 3594627;
        const digits = String(activeNum).padStart(7, "0").split("").map(Number);
        const mPart = Math.floor(activeNum / 1000000) * 1000000;
        const tPart = Math.floor((activeNum % 1000000) / 1000) * 1000;
        const uPart = activeNum % 1000;
        if (badge) badge.innerHTML = renderFormula(`${formatSpacedInt(activeNum)} = ${formatSpacedInt(mPart)} + ${formatSpacedInt(tPart)} + ${uPart}`);

        drawJumpTrack(74, p.milSteps, 1000000, "10 000 000");

        const units = ["1 mln", "100 ming", "10 ming", "1 000", "100", "10", "1"];
        const colors = ["#1d4ed8", "#0369a1", "#0284c7", "#0d9488", "#d97706", "#7c3aed", "#059669"];
        drawPlaceDiscCols(digits, L.place7, units, colors, 24, 118, width - 48, 224);

        if (p.sample === "cards") {
          const startX = 95;
          p.cards.forEach((cVal, idx) => {
            const cx = startX + idx * 82;
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "#0284c7";
            ctx.lineWidth = 2;
            ctx.fillRect(cx, 358, 64, 62);
            ctx.strokeRect(cx, 358, 64, 62);
            ctx.fillStyle = "#0f172a";
            ctx.font = "800 26px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(String(cVal), cx + 32, 398);
          });
          const maxNum = [...p.cards].sort((a, b) => b - a).join("");
          const minSorted = [...p.cards].sort((a, b) => a - b);
          if (minSorted[0] === 0) {
            const nz = minSorted.findIndex((x) => x > 0);
            if (nz > 0) [minSorted[0], minSorted[nz]] = [minSorted[nz], minSorted[0]];
          }
          ctx.textAlign = "center";
          ctx.fillStyle = "#047857";
          ctx.font = "700 13px Inter, sans-serif";
          ctx.fillText(`Max: ${formatSpacedInt(maxNum)}   |   Min: ${formatSpacedInt(minSorted.join(""))}`, width / 2, 444);
          ctx.textAlign = "left";
        } else {
          const blocks = [
            [L.millionsClass, formatSpacedInt(mPart), "#eff6ff", "#1d4ed8"],
            [L.thousandsClass, formatSpacedInt(tPart), "#e0f2fe", "#0284c7"],
            [L.unitsClass, String(uPart), "#ecfdf5", "#059669"]
          ];
          blocks.forEach(([lbl, val, bg, clr], idx) => {
            const bx = 24 + idx * 244;
            ctx.fillStyle = bg;
            ctx.strokeStyle = clr;
            ctx.lineWidth = 1.5;
            ctx.fillRect(bx, 366, 224, 66);
            ctx.strokeRect(bx, 366, 224, 66);
            ctx.fillStyle = clr;
            ctx.font = "700 12px Inter, sans-serif";
            ctx.fillText(lbl, bx + 14, 389);
            ctx.fillStyle = "#0f172a";
            ctx.font = "800 18px Inter, sans-serif";
            ctx.fillText(val, bx + 14, 417);
          });
        }
      }
    } else if (envKey === "g5ch1_tableChart") {
      // g5ch1_tableChart (Page 12: European Countries)
      const p = state.visualParams.g5ch1_tableChart;
      const L = ch1Labels();
      if (badge) badge.innerHTML = renderFormula(`${formatSpacedInt(p.threshold)}`);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      const countries = [
        { name: { kaa: "Belarus", uz: "Belarus", ru: "Беларусь" }, pop: 9000000 },
        { name: { kaa: "Lyuksemburg", uz: "Lyuksemburg", ru: "Люксембург" }, pop: 650000 },
        { name: { kaa: "Avstriya", uz: "Avstriya", ru: "Австрия" }, pop: 8960000 },
        { name: { kaa: "Norvegiya", uz: "Norvegiya", ru: "Норвегия" }, pop: 5470000 },
        { name: { kaa: "Islandiya", uz: "Islandiya", ru: "Исландия" }, pop: 380000 },
        { name: { kaa: "Shveytsariya", uz: "Shveytsariya", ru: "Швейцария" }, pop: 8800000 }
      ];
      const list = p.sorted ? [...countries].sort((a, b) => b.pop - a.pop) : countries;

      ctx.fillStyle = "#0c4a6e";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.fillText(L.countriesTitle, 28, 34);

      const chartX = 148;
      const chartW = 540;
      const topY = 60;
      const maxVal = 10000000;

      // Grid 0..10M
      for (let m = 0; m <= 10; m += 2) {
        const gx = chartX + (m / 10) * chartW;
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, topY);
        ctx.lineTo(gx, 360);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.font = "600 11px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(m === 0 ? "0" : `${m}M`, gx, 378);
      }
      ctx.textAlign = "left";

      // Bars
      list.forEach((c, idx) => {
        const by = topY + 10 + idx * 48;
        const bw = (c.pop / maxVal) * chartW;
        const above = c.pop >= p.threshold;

        ctx.fillStyle = "#0f172a";
        ctx.font = "700 13px Inter, sans-serif";
        ctx.fillText(c.name[state.lang] || c.name.uz, 28, by + 22);

        ctx.fillStyle = above ? "#0284c7" : "#0d9488";
        ctx.fillRect(chartX, by + 4, Math.max(8, bw), 28);

        ctx.fillStyle = "#334155";
        ctx.font = "700 12px Inter, sans-serif";
        const valText = formatSpacedInt(c.pop);
        ctx.fillText(valText, chartX + Math.max(8, bw) + 8, by + 23);
      });

      // Threshold dashed line
      const tx = chartX + (p.threshold / maxVal) * chartW;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx, topY - 4);
      ctx.lineTo(tx, 365);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#b45309";
      ctx.font = "800 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(formatSpacedInt(p.threshold), tx, 50);
      ctx.textAlign = "left";

      // Summary footer
      const aboveCount = list.filter((c) => c.pop > p.threshold).length;
      const belowCount = list.length - aboveCount;
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#cbd5e1";
      ctx.fillRect(28, 396, width - 56, 44);
      ctx.strokeRect(28, 396, width - 56, 44);
      ctx.fillStyle = "#0284c7";
      ctx.font = "700 13px Inter, sans-serif";
      ctx.fillText(`${L.aboveLbl} ${aboveCount}`, 48, 423);
      ctx.fillStyle = "#0d9488";
      ctx.fillText(`${L.belowLbl} ${belowCount}`, 260, 423);
      ctx.fillStyle = "#475569";
      ctx.fillText("Min: 380 000  |  Max: 9 000 000", 480, 423);
    } else if (envKey === "probability") {
      const p = state.visualParams.probability;
      const expPct = Math.round((p.hits / p.trials) * 100);
      if (badge) badge.innerHTML = renderFormula(`P(A) = \\frac{${p.targetP}}{100},\\; \\hat{p} = \\frac{${p.hits}}{${p.trials}}`);

      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, width, height);

      // Theoretical vs Experimental bar chart
      const baseLine = 320;
      const maxH = 220;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(60, 70);
      ctx.lineTo(60, baseLine);
      ctx.lineTo(430, baseLine);
      ctx.stroke();

      const drawBar = (x, pct, color, lbl) => {
        const h = (pct / 100) * maxH;
        ctx.fillStyle = color;
        ctx.fillRect(x, baseLine - h, 86, h);
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 13px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${pct}%`, x + 43, baseLine - h - 10);
        ctx.font = "600 12px Inter, sans-serif";
        ctx.fillText(lbl, x + 43, baseLine + 22);
      };

      drawBar(110, p.targetP, "#4f46e5", t("visuals.probability.theoreticalLabel"));
      if (p.stepLevel >= 2) {
        drawBar(260, expPct, "#059669", t("visuals.probability.experimentalLabel"));
      }

      // Sample dot grid for trials
      if (p.stepLevel >= 3) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = "700 13px Inter, sans-serif";
        ctx.fillText(`N = ${p.trials} (${p.hits} + / ${p.trials - p.hits} −)`, 470, 88);
        const cols = 10;
        const shown = Math.min(p.trials, 100);
        for (let i = 0; i < shown; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          ctx.beginPath();
          ctx.arc(482 + c * 24, 114 + r * 22, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = i < Math.round((p.hits / p.trials) * shown) ? "#059669" : "#cbd5e1";
          ctx.fill();
        }
      }
      ctx.textAlign = "left";
    }
  }

  /* ================= SECTION 4: DIAGNOSTICS ================= */
  function getFilteredQuestions() {
    return window.APP_DATA.questions.filter((q) => state.quiz.topic === "all" || q.topic === state.quiz.topic);
  }

  function resetQuizState() {
    state.quiz.index = 0;
    state.quiz.selectedIndex = null;
    state.quiz.checked = false;
    state.quiz.answers = [];
  }

  function renderDiagnostics() {
    const questions = getFilteredQuestions();
    const container = document.getElementById("quizContainer");
    const sidebar = document.getElementById("diagSidebar");

    if (state.quiz.index >= questions.length) {
      const correctCount = state.quiz.answers.filter((a) => a.isCorrect).length;
      const pct = Math.round((correctCount / Math.max(questions.length, 1)) * 100);
      container.innerHTML = `
        <div class="score-summary-box">
          <div class="score-circle">
            <span class="big-num">${pct}%</span>
            <span style="font-size:0.78rem;">${correctCount} / ${questions.length}</span>
          </div>
          <h2 style="color:var(--blue-900); margin-bottom:0.4rem;">${escapeHtml(t("diagnostics.completedTitle"))}</h2>
          <p class="section-desc" style="margin-bottom:1.25rem;">${escapeHtml(t("diagnostics.scoreText"))} ${correctCount} / ${questions.length}</p>
          <button type="button" class="btn btn-primary" id="btnRestartQuiz">${escapeHtml(t("diagnostics.restartBtn"))}</button>
        </div>
      `;
      document.getElementById("btnRestartQuiz").addEventListener("click", () => {
        resetQuizState();
        renderDiagnostics();
      });
    } else {
      const q = questions[state.quiz.index];
      const qContent = q.i18n[state.lang] || q.i18n.uz;
      const progressPct = ((state.quiz.index + (state.quiz.checked ? 1 : 0)) / questions.length) * 100;
      const bloomName =
        q.bloom === "remember"
          ? t("diagnostics.bloomRemember")
          : q.bloom === "apply"
          ? t("diagnostics.bloomApply")
          : t("diagnostics.bloomAnalyze");

      const letters = ["A", "B", "C", "D"];
      const optionsHtml = qContent.options
        .map((opt, idx) => {
          const classes = ["quiz-option"];
          if (state.quiz.checked) {
            if (idx === q.correctIndex) classes.push("correct");
            else if (idx === state.quiz.selectedIndex) classes.push("wrong");
          } else if (idx === state.quiz.selectedIndex) {
            classes.push("selected");
          }
          return `
          <button type="button" class="${classes.join(" ")}" data-opt-idx="${idx}" ${state.quiz.checked ? "disabled" : ""}>
            <span class="option-letter">${letters[idx]}</span>
            <span>${renderMath(opt)}</span>
          </button>`;
        })
        .join("");

      const feedbackHtml = state.quiz.checked
        ? (() => {
            const ok = state.quiz.selectedIndex === q.correctIndex;
            return `
            <div class="quiz-feedback ${ok ? "ok" : "err"}">
              <strong>${escapeHtml(ok ? t("diagnostics.correctMsg") : t("diagnostics.wrongMsg"))}</strong>
              <div>${renderMath(qContent.explanation)}</div>
            </div>`;
          })()
        : "";

      const isLast = state.quiz.index === questions.length - 1;
      container.innerHTML = `
        <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${progressPct}%"></div></div>
        <div class="quiz-meta-row">
          <span class="badge badge-blue">${escapeHtml(t("diagnostics.questionLabel"))} ${state.quiz.index + 1} ${escapeHtml(t("diagnostics.ofLabel"))} ${questions.length}</span>
          <span class="badge badge-emerald">${escapeHtml(bloomName)}</span>
        </div>
        <div class="quiz-question-text">${renderMath(qContent.question)}</div>
        <div class="quiz-options">${optionsHtml}</div>
        ${feedbackHtml}
        <div class="quiz-nav-actions">
          <button type="button" class="btn btn-outline btn-sm" id="btnQuizResetInline">${escapeHtml(t("diagnostics.restartBtn"))}</button>
          ${
            !state.quiz.checked
              ? `<button type="button" class="btn btn-primary" id="btnCheckQuiz" ${state.quiz.selectedIndex === null ? "disabled" : ""}>${escapeHtml(t("diagnostics.checkBtn"))}</button>`
              : `<button type="button" class="btn btn-emerald" id="btnNextQuiz">${escapeHtml(isLast ? t("diagnostics.finishBtn") : t("diagnostics.nextBtn"))}</button>`
          }
        </div>
      `;

      container.querySelectorAll("[data-opt-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.quiz.selectedIndex = parseInt(btn.dataset.optIdx, 10);
          renderDiagnostics();
        });
      });

      const checkBtn = document.getElementById("btnCheckQuiz");
      if (checkBtn) {
        checkBtn.addEventListener("click", () => {
          state.quiz.checked = true;
          state.quiz.answers.push({
            id: q.id,
            bloom: q.bloom,
            isCorrect: state.quiz.selectedIndex === q.correctIndex
          });
          renderDiagnostics();
        });
      }

      const nextBtn = document.getElementById("btnNextQuiz");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          state.quiz.index += 1;
          state.quiz.selectedIndex = null;
          state.quiz.checked = false;
          if (state.quiz.index >= questions.length) {
            const correctCount = state.quiz.answers.filter((a) => a.isCorrect).length;
            state.diagHistory.unshift({
              score: `${correctCount}/${questions.length}`,
              pct: Math.round((correctCount / questions.length) * 100),
              date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            });
            saveDiagHistory();
          }
          renderDiagnostics();
        });
      }

      document.getElementById("btnQuizResetInline").addEventListener("click", () => {
        resetQuizState();
        renderDiagnostics();
      });
    }

    // Render sidebar Bloom breakdown & history
    const bloomCounts = { remember: [0, 0], apply: [0, 0], analyze: [0, 0] };
    state.quiz.answers.forEach((a) => {
      if (!bloomCounts[a.bloom]) return;
      bloomCounts[a.bloom][1] += 1;
      if (a.isCorrect) bloomCounts[a.bloom][0] += 1;
    });

    const bloomRows = [
      ["remember", t("diagnostics.bloomRemember")],
      ["apply", t("diagnostics.bloomApply")],
      ["analyze", t("diagnostics.bloomAnalyze")]
    ]
      .map(([key, label]) => {
        const [ok, total] = bloomCounts[key];
        const pct = total ? Math.round((ok / total) * 100) : 0;
        return `
        <div class="bloom-row">
          <div class="bloom-label-row">
            <span>${escapeHtml(label)}</span>
            <span>${ok}/${total} (${pct}%)</span>
          </div>
          <div class="bloom-bar"><div class="bloom-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
      })
      .join("");

    const historyHtml = state.diagHistory.length
      ? state.diagHistory
          .slice(0, 5)
          .map(
            (h) => `
          <div class="history-item">
            <span>${escapeHtml(h.date)}</span>
            <strong>${escapeHtml(h.score)} (${h.pct}%)</strong>
          </div>`
          )
          .join("")
      : `<p class="panel-subtitle">${escapeHtml(t("diagnostics.noHistory"))}</p>`;

    sidebar.innerHTML = `
      <div class="panel-header"><h2>${escapeHtml(t("diagnostics.sidebarBloomTitle"))}</h2></div>
      <div style="margin-bottom:1.25rem;">${bloomRows}</div>
      <div class="panel-header"><h2>${escapeHtml(t("diagnostics.sidebarHistoryTitle"))}</h2></div>
      <div class="history-list">${historyHtml}</div>
    `;
  }

  /* ================= SECTION 5: METHODOLOGICAL CONSTRUCTOR ================= */
  const FORMULA_TEMPLATES = [
    { label: "y = kx + b", latex: "y = kx + b" },
    { label: "ax² + bx + c", latex: "y = ax^2 + bx + c" },
    { label: "Δy / Δx", latex: "k = \\frac{\\Delta y}{\\Delta x}" },
    { label: "a / b", latex: "\\frac{a}{b}" },
    { label: "√(a² + b²)", latex: "\\sqrt{a^2 + b^2}" },
    { label: "x₁,₂", latex: "x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}" },
    { label: "{ y₁; y₂ }", latex: "\\begin{cases} y = k_1x + b_1 \\\\ y = k_2x + b_2 \\end{cases}" },
    { label: "a² + b² = c²", latex: "a^2 + b^2 = c^2" }
  ];

  const FORMULA_SYMBOLS = [
    { label: "x²", latex: "x^2" },
    { label: "x₁", latex: "x_1" },
    { label: "Δ", latex: "\\Delta" },
    { label: "±", latex: "\\pm" },
    { label: "≠", latex: "\\neq" },
    { label: "≤", latex: "\\le" },
    { label: "≥", latex: "\\ge" },
    { label: "∥", latex: "\\parallel" },
    { label: "⊥", latex: "\\perp" },
    { label: "⇒", latex: "\\Rightarrow" },
    { label: "∞", latex: "\\infty" },
    { label: "π", latex: "\\pi" },
    { label: "α", latex: "\\alpha" },
    { label: "∠", latex: "\\angle" },
    { label: "△", latex: "\\triangle" },
    { label: "°", latex: "^{\\circ}" }
  ];

  function populateFormulaToolbar(toolbarId, onSelect) {
    const toolbar = document.getElementById(toolbarId);
    if (!toolbar) return;

    const tplButtons = FORMULA_TEMPLATES.map(
      (item, idx) =>
        `<button type="button" class="formula-chip" data-formula-tpl="${idx}" title="${escapeHtml(item.latex)}">${renderFormula(item.latex)}</button>`
    ).join("");

    const symButtons = FORMULA_SYMBOLS.map(
      (item, idx) =>
        `<button type="button" class="formula-chip" data-formula-sym="${idx}" title="${escapeHtml(item.latex)}">${renderFormula(item.latex)}</button>`
    ).join("");

    toolbar.innerHTML = `
      <div class="formula-toolbar-row">
        <span class="formula-group-label">${escapeHtml(t("constructor.formulaEditor.templatesLabel"))}</span>
        ${tplButtons}
      </div>
      <div class="formula-toolbar-row">
        <span class="formula-group-label">${escapeHtml(t("constructor.formulaEditor.symbolsLabel"))}</span>
        ${symButtons}
      </div>
    `;

    toolbar.querySelectorAll("[data-formula-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = FORMULA_TEMPLATES[parseInt(btn.dataset.formulaTpl, 10)];
        if (item) onSelect(item.latex);
      });
    });

    toolbar.querySelectorAll("[data-formula-sym]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = FORMULA_SYMBOLS[parseInt(btn.dataset.formulaSym, 10)];
        if (item) onSelect(item.latex);
      });
    });
  }

  function renderFormulaToolbar() {
    populateFormulaToolbar("formulaToolbar", (latex) => insertFormulaToken(latex, state.activeFormulaField || "cFormula", "cFormula"));
    populateFormulaToolbar("autoFormulaToolbar", (latex) => insertFormulaToken(latex, state.activeAutoFormulaField || "gParams", "gParams"));
    updateFormulaTargetBadge();
  }

  function updateFormulaTargetBadge() {
    const badge = document.getElementById("formulaTargetBadge");
    if (badge) {
      const targetName = t(`constructor.formulaEditor.targets.${state.activeFormulaField}`) || state.activeFormulaField;
      badge.textContent = `${t("constructor.formulaEditor.targetPrefix")} ${targetName}`;
    }
    const autoBadge = document.getElementById("autoFormulaTargetBadge");
    if (autoBadge) {
      const autoName = t(`constructor.formulaEditor.targets.${state.activeAutoFormulaField}`) || state.activeAutoFormulaField;
      autoBadge.textContent = `${t("constructor.formulaEditor.targetPrefix")} ${autoName}`;
    }
  }

  function updateFormulaPreview() {
    const previewEl = document.getElementById("formulaLivePreview");
    const inputEl = document.getElementById("cFormula");
    if (!previewEl || !inputEl) return;
    const val = inputEl.value.trim();
    if (!val) {
      previewEl.innerHTML = `<span style="color:var(--text-muted); font-size:0.8rem;">${escapeHtml(t("constructor.formulaEditor.emptyPreview"))}</span>`;
      return;
    }
    previewEl.innerHTML = renderFormula(val);
  }

  function isInsideDollarMath(text, cursorPos) {
    const before = text.slice(0, cursorPos).replace(/\$\$/g, "");
    const matches = before.match(/\$/g);
    return Boolean(matches && matches.length % 2 === 1);
  }

  function insertFormulaToken(latex, targetFieldId, rawFormulaFieldId) {
    const field = document.getElementById(targetFieldId) || document.getElementById(rawFormulaFieldId);
    if (!field) return;

    const start = typeof field.selectionStart === "number" ? field.selectionStart : field.value.length;
    const end = typeof field.selectionEnd === "number" ? field.selectionEnd : field.value.length;

    let insertion = latex;
    if (field.id !== rawFormulaFieldId && !isInsideDollarMath(field.value, start)) {
      insertion = `$${latex}$`;
    } else if (field.value[start - 1] && !/[\s({[]/.test(field.value[start - 1])) {
      insertion = ` ${insertion}`;
    }

    field.value = field.value.slice(0, start) + insertion + field.value.slice(end);
    const nextPos = start + insertion.length;
    field.focus();
    if (typeof field.setSelectionRange === "function") {
      field.setSelectionRange(nextPos, nextPos);
    }

    updateFormulaPreview();
    renderConstructorPreview();
    renderPilotChecklist();
  }

  function switchConstructorMode(mode) {
    state.constructorMode = mode;
    document.querySelectorAll("#constructorModeTabs .env-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.cmode === mode);
    });
    document.getElementById("constructorAutoPanel")?.classList.toggle("active", mode === "auto");
    document.getElementById("constructorManualPanel")?.classList.toggle("active", mode === "manual");
  }

  function deletePracticeGame(gameId) {
    if (!window.confirm(t("constructor.games.confirmDelete"))) return;
    state.practiceGames = (state.practiceGames || []).filter((g) => g.id !== gameId);
    savePracticeGames();
    renderPracticeGames();
    showToast(t("admin.toastDeleted"));
  }

  function renderPracticeGames() {
    const grid = document.getElementById("practiceGamesGrid");
    const addSecBtn = document.getElementById("btnAdminAddGameSection");
    if (addSecBtn) {
      addSecBtn.style.display = state.adminMode ? "inline-flex" : "none";
    }
    if (!grid) return;

    const games = state.practiceGames || [];
    if (!games.length) {
      grid.innerHTML = `<div class="panel-card" style="grid-column:1/-1;"><p class="section-desc">${escapeHtml(t("constructor.games.emptyText"))}</p></div>`;
      return;
    }

    grid.innerHTML = games
      .map((game) => {
        const gt = (game.i18n && (game.i18n[state.lang] || game.i18n.kaa || game.i18n.uz)) || {};
        const title = gt.title || game.id;
        const desc = gt.desc || "";
        const gradeBadge = `${escapeHtml(game.grade || "5–9")}${escapeHtml(t("constructor.games.gradeSuffix"))}`;
        const pathLabel = resolveModuleResourcePath(game.filePath, "game") || "./modules/kaa-sinaw/games/...";
        return `
          <article class="game-card" data-game-id="${escapeHtml(game.id)}">
            <div>
              <div class="game-card-top">
                <span class="badge badge-amber">${gradeBadge}</span>
                <span class="badge badge-blue">${escapeHtml(game.badge || "HTML5")}</span>
              </div>
              <h3 class="game-card-title">${escapeHtml(title)}</h3>
              <p class="game-card-desc">${escapeHtml(desc)}</p>
              <div class="game-card-path">${escapeHtml(t("constructor.games.fileLabel"))} ${escapeHtml(pathLabel)}</div>
            </div>
            <div class="game-card-actions">
              <button type="button" class="btn btn-sm btn-primary" data-play-game="${escapeHtml(game.id)}">${escapeHtml(t("constructor.games.playBtn"))}</button>
              ${
                state.adminMode
                  ? `<button type="button" class="btn btn-sm btn-danger-ghost" data-del-game="${escapeHtml(game.id)}">${escapeHtml(t("admin.deleteItemBtn"))}</button>`
                  : ""
              }
            </div>
          </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-play-game]").forEach((btn) => {
      btn.addEventListener("click", () => openIframeGameById(btn.dataset.playGame));
    });
    grid.querySelectorAll("[data-del-game]").forEach((btn) => {
      btn.addEventListener("click", () => deletePracticeGame(btn.dataset.delGame));
    });
  }

  function renderGeneratorDtsOptions() {
    const sel = document.getElementById("gDtsSection");
    if (!sel || !window.LessonGenerator) return;
    const current = sel.value || "functions";
    sel.innerHTML = Object.entries(window.LessonGenerator.DTS_SECTIONS)
      .map(([key, obj]) => `<option value="${key}">${escapeHtml(obj[state.lang] || obj.uz)}</option>`)
      .join("");
    if (window.LessonGenerator.DTS_SECTIONS[current]) {
      sel.value = current;
    }
  }

  function buildGeneratedPlanHtml(plan) {
    const passportRowsHtml = plan.passportRows
      .map(
        ([k, v]) => `
        <tr>
          <td class="plan-passport-key">${escapeHtml(k)}</td>
          <td>${renderMath(v)}</td>
        </tr>`
      )
      .join("");

    const timingRowsHtml = plan.timelineRows
      .map(
        (r) => `
        <tr>
          <td><strong>${escapeHtml(r.stage)}</strong></td>
          <td>${renderMath(r.teacher)}</td>
          <td>${renderMath(r.student)}</td>
          <td class="plan-visual-cell">${renderMath(r.visualAction)}</td>
        </tr>`
      )
      .join("");

    const guidingHtml = plan.guidingQuestions.map((q) => `<li>${renderMath(q)}</li>`).join("");

    const errorsHtml = plan.commonErrors
      .map(
        ([m, f]) => `
        <tr>
          <td>${renderMath(m)}</td>
          <td>${renderMath(f)}</td>
        </tr>`
      )
      .join("");

    const homeworkHtml = plan.homework.map((h) => `<li>${renderMath(h)}</li>`).join("");

    return `
      <div class="plan-doc">
        <div>
          <div class="plan-block-title">${escapeHtml(plan.tpl.passportHeading)}</div>
          <table class="plan-table"><tbody>${passportRowsHtml}</tbody></table>
        </div>

        <div>
          <div class="plan-block-title">${escapeHtml(plan.tpl.timingHeading)}</div>
          <table class="plan-table">
            <thead>
              <tr>
                <th style="width:19%;">${escapeHtml(plan.tpl.cols.stage)}</th>
                <th style="width:27%;">${escapeHtml(plan.tpl.cols.teacher)}</th>
                <th style="width:25%;">${escapeHtml(plan.tpl.cols.student)}</th>
                <th style="width:29%;">${escapeHtml(plan.tpl.cols.visual)}</th>
              </tr>
            </thead>
            <tbody>${timingRowsHtml}</tbody>
          </table>
        </div>

        <div>
          <div class="plan-block-title">${escapeHtml(plan.tpl.guidingHeading)}</div>
          <ol class="plan-list">${guidingHtml}</ol>
        </div>

        <div>
          <div class="plan-block-title">${escapeHtml(plan.tpl.errorsHeading)}</div>
          <table class="plan-table">
            <thead>
              <tr>
                <th style="width:45%;">${escapeHtml(plan.tpl.errorCols.mistake)}</th>
                <th>${escapeHtml(plan.tpl.errorCols.fix)}</th>
              </tr>
            </thead>
            <tbody>${errorsHtml}</tbody>
          </table>
        </div>

        <div>
          <div class="plan-block-title">${escapeHtml(plan.tpl.homeworkHeading)}</div>
          <ul class="plan-list" style="list-style:none; padding-left:0;">${homeworkHtml}</ul>
        </div>
      </div>`;
  }

  function handleAutoGenSubmit(e) {
    e.preventDefault();
    if (!window.LessonGenerator) return;

    const plan = window.LessonGenerator.generatePlan({
      lang: document.getElementById("gLang").value,
      grade: document.getElementById("gGrade").value,
      dtsKey: document.getElementById("gDtsSection").value,
      topic: document.getElementById("gTopic").value,
      objective: document.getElementById("gObjective").value,
      visualTool: document.getElementById("gVisualTool").value,
      params: document.getElementById("gParams").value
    });

    state.generatedPlan = plan;
    document.getElementById("generatedPlanHeading").textContent = plan.tpl.planTitle;
    document.getElementById("generatedPlanActions").style.display = "flex";
    document.getElementById("generatedPlanOutput").innerHTML = buildGeneratedPlanHtml(plan);
  }

  function fillAutoSample() {
    const sample = t("constructor.generator.sample");
    if (!sample) return;
    document.getElementById("gLang").value = sample.lang;
    document.getElementById("gGrade").value = sample.grade;
    document.getElementById("gDtsSection").value = sample.dtsKey;
    document.getElementById("gTopic").value = sample.topic;
    document.getElementById("gObjective").value = sample.objective;
    document.getElementById("gVisualTool").value = sample.visualTool;
    document.getElementById("gParams").value = sample.params;
  }

  function saveGeneratedPlanToCatalog() {
    if (!state.generatedPlan) return;
    const plan = state.generatedPlan;
    const newLesson = {
      id: `gen-lesson-${Date.now()}`,
      isFlagship: false,
      isCustom: true,
      grade: plan.grade,
      branch: plan.branch,
      duration: 45,
      visualEnv: plan.internalEnv,
      formula: plan.rawParams,
      rawContent: {
        title: plan.topic,
        author: `${plan.visualTool} • ${plan.dtsName}`,
        objective: plan.objective,
        generatedPlan: plan
      }
    };

    state.customLessons.unshift(newLesson);
    saveCustomLessons();
    renderHome();
    renderLessons();
    showToast(t("constructor.generator.toastSaved"), t("constructor.toastViewCatalog"), () => {
      switchSection("lessons");
    });
  }

  function copyGeneratedPlanText() {
    if (!state.generatedPlan || !window.LessonGenerator) return;
    const plain = window.LessonGenerator.planToPlainText(state.generatedPlan);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(plain).catch(() => fallbackCopyText(plain));
    } else {
      fallbackCopyText(plain);
    }
    showToast(t("constructor.generator.toastCopied"));
  }

  function fallbackCopyText(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {
      // Ignore if blocked
    }
    ta.remove();
  }

  function getConstructorFormValues() {
    return {
      title: document.getElementById("cTitle").value.trim(),
      formula: document.getElementById("cFormula").value.trim(),
      grade: document.getElementById("cGrade").value,
      branch: document.getElementById("cBranch").value,
      duration: document.getElementById("cDuration").value || "45",
      visualEnv: document.getElementById("cVisualEnv").value,
      author: document.getElementById("cAuthor").value.trim(),
      objective: document.getElementById("cObjective").value.trim(),
      scenarioText: document.getElementById("cScenario").value.trim(),
      tips: document.getElementById("cPilotNotes").value.trim()
    };
  }

  function renderConstructorPreview() {
    const previewEl = document.getElementById("constructorPreview");
    if (!previewEl) return;
    const v = getConstructorFormValues();
    const draftLesson = {
      id: "preview",
      isCustom: true,
      grade: v.grade,
      branch: v.branch,
      duration: v.duration,
      visualEnv: v.visualEnv,
      formula: v.formula,
      rawContent: {
        title: v.title || t("constructor.phTitle"),
        author: v.author || t("common.authorDefault"),
        objective: v.objective || t("constructor.phObjective")
      }
    };
    previewEl.innerHTML = buildLessonCardHtml(draftLesson, true);
  }

  function renderPilotChecklist() {
    const listEl = document.getElementById("pilotChecklist");
    if (!listEl) return;
    const v = getConstructorFormValues();
    const checks = [
      Boolean(v.title && v.grade),
      Boolean(v.objective),
      Boolean(v.scenarioText),
      Boolean(v.formula || v.visualEnv)
    ];
    const labels = t("constructor.checklist") || [];
    listEl.innerHTML = labels
      .map(
        (label, idx) => `
      <div class="checklist-item">
        <span class="check-dot ${checks[idx] ? "done" : ""}">${checks[idx] ? "✓" : idx + 1}</span>
        <span>${escapeHtml(label)}</span>
      </div>`
      )
      .join("");
  }

  function fillConstructorDemo() {
    const demo = t("constructor.demoLesson");
    if (!demo) return;
    document.getElementById("cTitle").value = demo.title;
    document.getElementById("cFormula").value = demo.formula;
    document.getElementById("cGrade").value = demo.grade;
    document.getElementById("cBranch").value = demo.branch;
    document.getElementById("cDuration").value = demo.duration;
    document.getElementById("cVisualEnv").value = demo.visualEnv;
    document.getElementById("cAuthor").value = demo.author;
    document.getElementById("cObjective").value = demo.objective;
    document.getElementById("cScenario").value = demo.scenario;
    document.getElementById("cPilotNotes").value = demo.pilotNotes;
    updateFormulaPreview();
    renderConstructorPreview();
    renderPilotChecklist();
  }

  function handleConstructorSubmit(e) {
    e.preventDefault();
    const v = getConstructorFormValues();
    if (!v.title || !v.objective || !v.scenarioText) return;

    const newLesson = {
      id: `custom-${Date.now()}`,
      isFlagship: false,
      isCustom: true,
      grade: v.grade,
      branch: v.branch,
      duration: Number(v.duration) || 45,
      visualEnv: v.visualEnv,
      formula: v.formula,
      attachment: state.pendingAttachment,
      rawContent: {
        title: v.title,
        author: v.author || t("common.authorDefault"),
        objective: v.objective,
        scenarioText: v.scenarioText,
        tips: v.tips
      }
    };

    state.customLessons.unshift(newLesson);
    saveCustomLessons();
    state.pendingAttachment = null;
    document.getElementById("constructorForm").reset();
    document.getElementById("fileUploadHint").textContent = t("constructor.uploadHint");

    renderHome();
    renderLessons();
    updateFormulaPreview();
    renderConstructorPreview();
    renderPilotChecklist();

    showToast(t("constructor.toastAdded"), t("constructor.toastViewCatalog"), () => {
      switchSection("lessons");
    });
  }

  function exportCatalogJson() {
    const payload = JSON.stringify(getAllLessons(), null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vizual-matematika-katalog.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t("constructor.toastExported"));
  }

  function showToast(message, actionLabel, onAction) {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
    if (actionLabel && typeof onAction === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-sm btn-emerald";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        onAction();
        toast.remove();
      });
      toast.appendChild(btn);
    }
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, 5000);
  }

  /* ================= SABAQ REJIMI (CLASSROOM BOARD MODE) ================= */
  function buildBoardPayloadFromLesson(lesson) {
    const content = getLessonContent(lesson);
    if (content && content.generatedPlan) {
      return buildBoardPayloadFromPlan(content.generatedPlan);
    }
    const stages = Array.isArray(content.stages) && content.stages.length
      ? content.stages.map((st) => ({
          name: st.time && !st.stage.includes(st.time) ? `${st.stage} (${st.time})` : st.stage,
          prompt: st.teacher || st.activity || "",
          visualAction: st.visualAction || st.activity || "",
          tag5E: st.tag5E || "",
          tags4K: Array.isArray(st.tags4K) ? st.tags4K : []
        }))
      : [
          {
            name: "1-basqısh (45 min)",
            prompt: content.scenarioText || content.objective || "",
            visualAction: lesson.formula || "",
            tag5E: "",
            tags4K: []
          }
        ];

    const questions = Array.isArray(content.guidingQuestions) && content.guidingQuestions.length
      ? content.guidingQuestions
      : [content.objective || content.title || ""];

    return {
      lessonId: lesson.id,
      title: content.title || "",
      toolBadge: lesson.visualTool || getEnvLabel(lesson.visualEnv || "linear"),
      visualEnv: lesson.visualEnv || "linear",
      stages,
      questions,
      homework: Array.isArray(content.homework) ? content.homework : []
    };
  }

  function buildBoardPayloadFromPlan(plan) {
    return {
      planRef: plan,
      title: plan.topic,
      toolBadge: plan.visualTool,
      visualEnv: plan.internalEnv || "linear",
      stages: plan.timelineRows.map((r) => ({
        name: r.stage,
        prompt: r.teacher,
        visualAction: r.visualAction,
        tag5E: "",
        tags4K: []
      })),
      questions: plan.guidingQuestions,
      homework: plan.homework
    };
  }

  function openLessonBoardById(lessonId) {
    const lesson = getAllLessons().find((l) => l.id === lessonId);
    if (!lesson) return;
    if (lesson.lessonUrl || lesson.htmlContent) {
      openIframeLessonById(lessonId, true);
      return;
    }
    openLessonBoard(buildBoardPayloadFromLesson(lesson));
  }

  function openLessonBoard(payload) {
    state.board.open = true;
    state.board.payload = payload;
    state.board.stageIndex = 0;
    state.board.questionIndex = 0;
    resetBoardTimer();

    const overlay = document.getElementById("lessonBoardOverlay");
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    renderBoardView();
  }

  function closeLessonBoard() {
    pauseBoardTimer();
    state.board.open = false;
    const overlay = document.getElementById("lessonBoardOverlay");
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function renderBoardView() {
    const b = state.board;
    if (!b.open || !b.payload) return;
    const p = b.payload;

    document.getElementById("boardToolBadge").textContent = p.toolBadge || "VizualMatematika";
    document.getElementById("boardLessonTitle").innerHTML = renderMath(p.title);

    const tabsEl = document.getElementById("boardStageTabs");
    tabsEl.innerHTML = p.stages
      .map(
        (st, idx) =>
          `<button type="button" class="board-stage-btn ${idx === b.stageIndex ? "active" : ""}" data-bstage="${idx}">${/^\d+\./.test(st.name) ? escapeHtml(st.name) : `${idx + 1}. ${escapeHtml(st.name)}`}</button>`
      )
      .join("");

    tabsEl.querySelectorAll("[data-bstage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        b.stageIndex = parseInt(btn.dataset.bstage, 10);
        renderBoardView();
      });
    });

    const curStage = p.stages[b.stageIndex] || p.stages[0];
    document.getElementById("boardStageHeading").textContent = curStage.name;
    const tagsEl = document.getElementById("boardStageTags");
    if (tagsEl) {
      const b5e = curStage.tag5E ? `<span class="badge-5e">${escapeHtml(curStage.tag5E)}</span>` : "";
      const b4k = Array.isArray(curStage.tags4K)
        ? curStage.tags4K.map((k) => `<span class="badge-4k">${escapeHtml(k)}</span>`).join("")
        : "";
      tagsEl.innerHTML = `${b5e}${b4k}`;
      tagsEl.style.display = b5e || b4k ? "flex" : "none";
    }
    document.getElementById("boardStagePrompt").innerHTML = renderMath(curStage.prompt);
    document.getElementById("boardVisualActionBox").innerHTML = `<strong>${escapeHtml(t("board.visualActionLabel"))}</strong> ${renderMath(curStage.visualAction)}`;

    const totalQ = Math.max(p.questions.length, 1);
    const qIdx = ((b.questionIndex % totalQ) + totalQ) % totalQ;
    b.questionIndex = qIdx;
    document.getElementById("boardQCounter").textContent = `${qIdx + 1} / ${totalQ}`;
    document.getElementById("boardQuestionDisplay").innerHTML = renderMath(p.questions[qIdx] || "");

    const hwCard = document.getElementById("boardHomeworkCard");
    if (p.homework && p.homework.length) {
      hwCard.style.display = "block";
      document.getElementById("boardHomeworkList").innerHTML = p.homework.map((h) => `<div>${renderMath(h)}</div>`).join("");
    } else {
      hwCard.style.display = "none";
    }

    const controlsPanel = document.getElementById("boardControlsPanel");
    renderControlsForEnv(p.visualEnv, controlsPanel, null, () => {
      drawVisualCanvas(p.visualEnv, "boardCanvas", "boardLiveEqBadge");
    });
    requestAnimationFrame(() => {
      drawVisualCanvas(p.visualEnv, "boardCanvas", "boardLiveEqBadge");
    });

    updateBoardTimerDisplay();
  }

  function updateBoardTimerDisplay() {
    const el = document.getElementById("boardTimerDisplay");
    if (!el) return;
    const mins = Math.floor(state.board.secondsLeft / 60);
    const secs = state.board.secondsLeft % 60;
    el.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    el.classList.toggle("warning", state.board.secondsLeft <= 300);

    const toggleBtn = document.getElementById("boardTimerToggleBtn");
    if (toggleBtn) {
      toggleBtn.textContent = state.board.running ? t("board.timerPause") : t("board.timerStart");
    }
  }

  function pauseBoardTimer() {
    if (state.board.timerId) {
      clearInterval(state.board.timerId);
      state.board.timerId = null;
    }
    state.board.running = false;
    updateBoardTimerDisplay();
  }

  function toggleBoardTimer() {
    if (state.board.running) {
      pauseBoardTimer();
      return;
    }
    state.board.running = true;
    state.board.timerId = setInterval(() => {
      if (state.board.secondsLeft > 0) {
        state.board.secondsLeft -= 1;
        updateBoardTimerDisplay();
      } else {
        pauseBoardTimer();
      }
    }, 1000);
    updateBoardTimerDisplay();
  }

  function resetBoardTimer() {
    pauseBoardTimer();
    state.board.secondsLeft = 45 * 60;
    updateBoardTimerDisplay();
  }

  function toggleBoardFullscreen() {
    const overlay = document.getElementById("lessonBoardOverlay");
    if (!overlay) return;
    if (!document.fullscreenElement && overlay.requestFullscreen) {
      overlay.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  /* ================= ADMIN MODE & CURRICULUM CRUD ================= */
  function openAdminPinModal() {
    if (state.adminMode) {
      exitAdminMode();
      return;
    }
    const bd = document.getElementById("adminPinModalBackdrop");
    const inp = document.getElementById("adminPinInput");
    const errEl = document.getElementById("adminPinError");
    if (!bd || !inp) return;
    inp.value = "";
    if (errEl) {
      errEl.style.display = "none";
      errEl.textContent = "";
    }
    bd.classList.add("open");
    bd.setAttribute("aria-hidden", "false");
    setTimeout(() => inp.focus(), 40);
  }

  function closeAdminPinModal() {
    const bd = document.getElementById("adminPinModalBackdrop");
    if (bd) {
      bd.classList.remove("open");
      bd.setAttribute("aria-hidden", "true");
    }
  }

  function handleAdminPinSubmit(e) {
    e.preventDefault();
    const inp = document.getElementById("adminPinInput");
    const errEl = document.getElementById("adminPinError");
    if (!inp) return;
    const pin = getAdminPin();
    if (inp.value.trim() === pin) {
      state.adminMode = true;
      closeAdminPinModal();
      switchSection("lessons");
      state.catalogNav.viewMode = "hierarchy";
      applyLanguage();
      showToast(t("admin.toastUnlocked"));
    } else if (errEl) {
      errEl.textContent = t(pin === null ? "admin.pinUnavailable" : "admin.pinError");
      errEl.style.display = "block";
      inp.select();
    }
  }

  function exitAdminMode() {
    state.adminMode = false;
    applyLanguage();
    showToast(t("admin.toastLocked"));
  }

  function handleChangeAdminPin() {
    const nextPin = window.prompt(t("admin.newPinPrompt"), "");
    if (nextPin === null) return;
    const trimmed = nextPin.trim();
    if (trimmed.length < 4) {
      showToast(t("admin.pinInvalidToast"));
      return;
    }
    const persisted = storage.setItem(STORAGE_KEYS.ADMIN_PIN, trimmed);
    showToast(t(persisted ? "admin.pinChangedToast" : "sinawMvp.sessionOnly"));
  }

  function openAdminFormModal(ctx) {
    state.adminModalContext = ctx;
    state.pendingAdminHtml = null;
    const bd = document.getElementById("adminFormModalBackdrop");
    const titleEl = document.getElementById("adminFormModalTitle");
    const form = document.getElementById("adminNodeForm");
    const numGrp = document.getElementById("adminNumGroup");
    const descGrp = document.getElementById("adminDescGroup");
    const fileGrp = document.getElementById("adminFileGroup");
    const fileHint = document.getElementById("adminHtmlFileHint");
    if (!bd || !form) return;

    form.reset();
    if (fileHint) fileHint.textContent = "";

    const titleMap = {
      grade: t("admin.modalGradeTitle"),
      section: t("admin.modalSectionTitle"),
      chapter: t("admin.modalChapterTitle"),
      lesson: t("admin.modalLessonTitle"),
      game: t("admin.modalGameTitle")
    };
    const pathInp = document.getElementById("adminFilePathInput");
    if (pathInp) {
      pathInp.placeholder = ctx.type === "game" ? t("admin.formGameFilePlaceholder") : t("admin.formFilePathPlaceholder");
    }
    if (titleEl) titleEl.textContent = titleMap[ctx.type] || "";
    if (numGrp) numGrp.style.display = ctx.type === "lesson" ? "none" : "block";
    if (descGrp) descGrp.style.display = ctx.type === "lesson" ? "none" : "block";
    if (fileGrp) fileGrp.style.display = ctx.type === "lesson" || ctx.type === "game" ? "block" : "none";

    bd.classList.add("open");
    bd.setAttribute("aria-hidden", "false");
    setTimeout(() => {
      const kaaInp = document.getElementById("adminTitleKaa");
      if (kaaInp) kaaInp.focus();
    }, 40);
  }

  function closeAdminFormModal() {
    state.adminModalContext = null;
    state.pendingAdminHtml = null;
    const bd = document.getElementById("adminFormModalBackdrop");
    if (bd) {
      bd.classList.remove("open");
      bd.setAttribute("aria-hidden", "true");
    }
  }

  function buildAdminLessonLang(title, secTitle) {
    return {
      sectionTitle: secTitle,
      title,
      author: "Admin",
      objective: title,
      tips: title,
      stages: [
        { stage: "1", time: "5 min", teacher: title, student: title, visualAction: title, activity: title },
        { stage: "2", time: "15 min", teacher: title, student: title, visualAction: title, activity: title },
        { stage: "3", time: "15 min", teacher: title, student: title, visualAction: title, activity: title },
        { stage: "4", time: "10 min", teacher: title, student: title, visualAction: title, activity: title }
      ],
      guidingQuestions: [title, title, title],
      commonErrors: [[title, title], [title, title]],
      homework: [title, title]
    };
  }

  function handleAdminNodeSubmit(e) {
    e.preventDefault();
    const ctx = state.adminModalContext;
    if (!ctx) return;

    const numVal = (document.getElementById("adminNumInput").value || "").trim();
    const kaa = (document.getElementById("adminTitleKaa").value || "").trim();
    const uz = (document.getElementById("adminTitleUz").value || "").trim();
    const ru = (document.getElementById("adminTitleRu").value || "").trim();
    const desc = (document.getElementById("adminDescInput").value || "").trim();
    const uid = Date.now().toString(36);
    const grades = state.curriculum.grades;

    if (ctx.type === "lesson" || ctx.type === "game") {
      const pathInp = document.getElementById("adminFilePathInput");
      const rawPath = (pathInp.value || "").trim();
      if (rawPath && !toSafeFrameUrl(resolveModuleResourcePath(rawPath, ctx.type))) {
        showToast(t("visuals.catalog.invalidFileToast"));
        pathInp.focus();
        return;
      }
    }

    if (ctx.type === "grade") {
      const gNum = numVal || String(grades.length + 5);
      grades.push({
        id: `grade-${gNum}-${uid}`,
        num: gNum,
        i18n: {
          kaa: { title: kaa, subtitle: desc },
          uz: { title: uz, subtitle: desc },
          ru: { title: ru, subtitle: desc }
        },
        sections: []
      });
    } else if (ctx.type === "section") {
      const gObj = grades.find((g) => g.id === ctx.gradeId);
      if (!gObj) return;
      gObj.sections = gObj.sections || [];
      gObj.sections.push({
        id: `sec-${uid}`,
        num: numVal || String(gObj.sections.length + 1),
        i18n: {
          kaa: { title: kaa, subtitle: desc },
          uz: { title: uz, subtitle: desc },
          ru: { title: ru, subtitle: desc }
        },
        chapters: []
      });
    } else if (ctx.type === "chapter") {
      const gObj = grades.find((g) => g.id === ctx.gradeId);
      const secObj = gObj && (gObj.sections || []).find((s) => s.id === ctx.sectionId);
      if (!secObj) return;
      secObj.chapters = secObj.chapters || [];
      secObj.chapters.push({
        id: `ch-${uid}`,
        num: numVal || String(secObj.chapters.length + 1),
        i18n: {
          kaa: { title: kaa, desc },
          uz: { title: uz, desc },
          ru: { title: ru, desc }
        }
      });
    } else if (ctx.type === "lesson") {
      const filePath = (document.getElementById("adminFilePathInput").value || "").trim();
      const pending = state.pendingAdminHtml;
      const gObj = grades.find((g) => g.id === ctx.gradeId);
      const secObj = gObj && (gObj.sections || []).find((s) => s.id === ctx.sectionId);
      const chObj = secObj && (secObj.chapters || []).find((c) => c.id === ctx.chapterId);
      const newLesson = {
        id: `adm-${uid}`,
        isFlagship: false,
        isCustom: false,
        grade: String(ctx.gradeNum),
        sectionKey: `adm-${uid}`,
        chapterKey: ctx.chapterId,
        lessonUrl: resolveModuleResourcePath(filePath, "lesson") || (pending ? `./modules/kaa-sabaq/lessons/${pending.fileName}` : null),
        htmlContent: pending ? pending.content : null,
        preferInlineHtml: Boolean(pending),
        branch: "algebra",
        duration: 45,
        visualEnv: "fractionRem",
        visualTool: "Interaktiv HTML",
        formula: "",
        i18n: {
          kaa: buildAdminLessonLang(kaa, chObj ? chObj.i18n.kaa.title : ""),
          uz: buildAdminLessonLang(uz, chObj ? chObj.i18n.uz.title : ""),
          ru: buildAdminLessonLang(ru, chObj ? chObj.i18n.ru.title : "")
        }
      };
      state.curriculum.lessons.push(newLesson);
    } else if (ctx.type === "game") {
      const filePath = (document.getElementById("adminFilePathInput").value || "").trim();
      const pending = state.pendingAdminHtml;
      const newGame = {
        id: `game-${uid}`,
        grade: numVal || "5–9",
        badge: "HTML5 Oyın",
        filePath: resolveModuleResourcePath(filePath, "game") || (pending ? `./modules/kaa-sinaw/games/${pending.fileName}` : "./modules/kaa-sinaw/games/custom_game.html"),
        htmlContent: pending ? pending.content : null,
        preferInlineHtml: Boolean(pending && !filePath),
        i18n: {
          kaa: { title: kaa, desc: desc || kaa },
          uz: { title: uz, desc: desc || uz },
          ru: { title: ru, desc: desc || ru }
        }
      };
      state.practiceGames = state.practiceGames || [];
      state.practiceGames.push(newGame);
      savePracticeGames();
    }

    saveCurriculum();
    closeAdminFormModal();
    applyLanguage();
    if (ctx.type === "game") {
      switchSection("play");
    }
    showToast(t("admin.toastAdded"));
  }

  function deleteGrade(gradeId) {
    const gObj = (state.curriculum.grades || []).find((g) => g.id === gradeId);
    if (!gObj || !window.confirm(t("admin.confirmDeleteGrade"))) return;
    const chIds = new Set();
    (gObj.sections || []).forEach((s) => (s.chapters || []).forEach((c) => chIds.add(c.id)));
    state.curriculum.grades = state.curriculum.grades.filter((g) => g.id !== gradeId);
    state.curriculum.lessons = state.curriculum.lessons.filter(
      (l) => !chIds.has(resolveLessonChapterId(l)) && String(l.grade) !== String(gObj.num)
    );
    if (state.catalogNav.gradeId === gradeId) {
      state.catalogNav.gradeId = null;
      state.catalogNav.sectionId = null;
      state.catalogNav.chapterId = null;
    }
    saveCurriculum();
    applyLanguage();
    showToast(t("admin.toastDeleted"));
  }

  function deleteSection(gradeId, sectionId) {
    const gObj = (state.curriculum.grades || []).find((g) => g.id === gradeId);
    const secObj = gObj && (gObj.sections || []).find((s) => s.id === sectionId);
    if (!secObj || !window.confirm(t("admin.confirmDeleteSection"))) return;
    const chIds = new Set((secObj.chapters || []).map((c) => c.id));
    gObj.sections = gObj.sections.filter((s) => s.id !== sectionId);
    state.curriculum.lessons = state.curriculum.lessons.filter((l) => !chIds.has(resolveLessonChapterId(l)));
    if (state.catalogNav.sectionId === sectionId) {
      state.catalogNav.sectionId = null;
      state.catalogNav.chapterId = null;
    }
    saveCurriculum();
    applyLanguage();
    showToast(t("admin.toastDeleted"));
  }

  function deleteChapter(gradeId, sectionId, chapterId) {
    const gObj = (state.curriculum.grades || []).find((g) => g.id === gradeId);
    const secObj = gObj && (gObj.sections || []).find((s) => s.id === sectionId);
    if (!secObj || !window.confirm(t("admin.confirmDeleteChapter"))) return;
    secObj.chapters = (secObj.chapters || []).filter((c) => c.id !== chapterId);
    state.curriculum.lessons = state.curriculum.lessons.filter((l) => resolveLessonChapterId(l) !== chapterId);
    if (state.catalogNav.chapterId === chapterId) {
      state.catalogNav.chapterId = null;
    }
    saveCurriculum();
    applyLanguage();
    showToast(t("admin.toastDeleted"));
  }

  function deleteCurriculumLesson(lessonId) {
    if (!window.confirm(t("admin.confirmDeleteLesson"))) return;
    state.curriculum.lessons = (state.curriculum.lessons || []).filter((l) => l.id !== lessonId);
    if (state.openLessonId === lessonId) closeLessonModal();
    saveCurriculum();
    applyLanguage();
    showToast(t("admin.toastDeleted"));
  }

  function exportCurriculumJson() {
    const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), curriculum: state.curriculum, games: state.practiceGames }, null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "curriculum.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t("admin.toastExported"));
  }

  function handleImportCurriculumJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const normalized = normalizeCurriculum(parsed.curriculum || parsed);
        if (!normalized) {
          showToast(t("admin.toastImportError"));
          return;
        }
        state.curriculum = normalized;
        if (Array.isArray(parsed.games)) {
          state.practiceGames = parsed.games;
          savePracticeGames();
        }
        state.catalogNav.gradeId = null;
        state.catalogNav.sectionId = null;
        state.catalogNav.chapterId = null;
        saveCurriculum();
        applyLanguage();
        showToast(t("admin.toastImported"));
      } catch (_) {
        showToast(t("admin.toastImportError"));
      }
    };
    reader.readAsText(file, "UTF-8");
  }

  function resetCurriculumDefault() {
    if (!window.confirm(t("admin.confirmReset"))) return;
    state.curriculum = buildDefaultCurriculum();
    state.practiceGames = deepClone((window.APP_DATA && window.APP_DATA.games) || []);
    savePracticeGames();
    state.catalogNav.gradeId = null;
    state.catalogNav.sectionId = null;
    state.catalogNav.chapterId = null;
    saveCurriculum();
    applyLanguage();
    showToast(t("admin.toastReset"));
  }

  /* ================= EVENT INITIALIZATION ================= */
  function initEvents() {
    document.getElementById("btnToggleTheme")?.addEventListener("click", toggleTheme);
    document.getElementById("btnHomeOpenEboard")?.addEventListener("click", () => {
      switchSection("eboard");
      if (window.EBoard) {
        window.EBoard.init(t);
        window.EBoard.enterFullscreen();
      }
    });
    document.getElementById("eboardOpenLabBtn")?.addEventListener("click", async () => {
      if (window.EBoard?.getState().isFullscreen && !await window.EBoard.exitFullscreen()) {
        document.getElementById("eboardStatusPill").textContent = t("eboard.exitBeforeLab");
        return;
      }
      switchSection("visuals");
      renderVisualWorkspace();
    });
    document.getElementById("eboardOpenQuralBtn")?.addEventListener("click", () => {
      if (window.KAAQuralHost) {
        window.KAAQuralHost.configure({ lang: state.lang, theme: state.theme });
        window.KAAQuralHost.open("");
      }
    });
    document.getElementById("btnIframeOpenLab")?.addEventListener("click", () => {
      const originLessonId = state.openIframeLessonId;
      const lesson = getAllLessons().find((l) => l.id === originLessonId);
      const envKey = (lesson && lesson.visualEnv) || "numbers";
      closeIframeLesson();
      switchSection("visuals");
      if (window.KAALabCatalogUI) {
        window.KAALabCatalogUI.openByKey(envKey, { type: "iframeLesson", lessonId: originLessonId });
      }
    });
    document.getElementById("btnIframeOpenQural")?.addEventListener("click", () => {
      if (window.KAAQuralHost) {
        window.KAAQuralHost.configure({ lang: state.lang, theme: state.theme });
        window.KAAQuralHost.open("");
      }
    });
    document.getElementById("btnSendVisualToEboard")?.addEventListener("click", sendVisualToEboard);
    document.getElementById("btnVisualToggleAns")?.addEventListener("click", () => {
      if (window.VisualLabs) {
        window.VisualLabs.toggleAnswerMask();
      } else {
        state.visualAnswerHidden = !state.visualAnswerHidden;
        syncVisualMask();
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
    });

    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => switchSection(btn.dataset.goto));
    });

    document.querySelector(".mk-brand-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      switchSection("home");
    });

    document.getElementById("btnSidebarCollapse")?.addEventListener("click", () => {
      document.body.classList.toggle("sidebar-collapsed");
    });

    document.getElementById("btnMobileMenu")?.addEventListener("click", () => {
      const open = document.body.classList.toggle("drawer-open");
      document.getElementById("mkDrawerBackdrop")?.classList.toggle("open", open);
    });

    document.getElementById("mkDrawerBackdrop")?.addEventListener("click", () => {
      document.body.classList.remove("drawer-open");
      document.getElementById("mkDrawerBackdrop")?.classList.remove("open");
    });

    const gSearch = document.getElementById("globalSearchInput");
    if (gSearch) {
      gSearch.addEventListener("input", () => runGlobalSearch(gSearch.value));
      gSearch.addEventListener("focus", () => {
        if (gSearch.value.trim()) runGlobalSearch(gSearch.value);
      });
    }
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".mk-search-wrap")) {
        document.getElementById("globalSearchDropdown")?.classList.remove("open");
      }
    });

    document.getElementById("btnOpenFlagshipLesson")?.addEventListener("click", () => {
      openLessonModal("lesson-linear-7");
    });

    // Catalog View Mode Tabs (Hierarchy / All)
    document.querySelectorAll("#catalogModeTabs .catalog-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.catalogNav.viewMode = btn.dataset.cview;
        renderLessons();
      });
    });

    // Grade pill tabs & Lesson filters
    document.querySelectorAll("#lessonGradeTabs .grade-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.filters.grade = tab.dataset.grade;
        document.getElementById("filterGrade").value = tab.dataset.grade;
        document.querySelectorAll("#lessonGradeTabs .grade-tab").forEach((b) => {
          b.classList.toggle("active", b.dataset.grade === state.filters.grade);
        });
        renderLessons();
      });
    });

    document.getElementById("filterGrade").addEventListener("change", (e) => {
      state.filters.grade = e.target.value;
      document.querySelectorAll("#lessonGradeTabs .grade-tab").forEach((b) => {
        b.classList.toggle("active", b.dataset.grade === state.filters.grade);
      });
      renderLessons();
    });
    document.getElementById("filterBranch").addEventListener("change", (e) => {
      state.filters.branch = e.target.value;
      renderLessons();
    });
    document.getElementById("filterSource").addEventListener("change", (e) => {
      state.filters.source = e.target.value;
      renderLessons();
    });
    document.getElementById("filterSearch").addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      renderLessons();
    });

    // Visual environment tabs & reset
    document.querySelectorAll("#envTabs .env-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeEnv = tab.dataset.env;
        renderVisualWorkspace();
      });
    });

    document.getElementById("btnResetVisual")?.addEventListener("click", () => {
      if (window.VisualLabs) {
        window.VisualLabs.resetActiveLab();
        return;
      }
      const defaults = {
        linear: { k: 1.5, b: 1, showSlope: true, showParallel: false, b2: -2 },
        quadratic: { a: 1, b: -2, c: -3 },
        system: { k1: 1, b1: 1, k2: -1, b2: 3 },
        pythagoras: { a: 3, b: 4 },
        probability: { trials: 50, targetP: 50, hits: 26, stepLevel: 3, quizAns: null },
        orderOps: { a: 3, b: 4, c: 2, useParens: false },
        fractionRem: { total: 60, n1: 1, d1: 3, n2: 1, d2: 2 },
        triangleArea: { a: 8, h: 5, showRect: true },
        cuboid3d: { a: 4, b: 3, c: 2 },
        ratioSplit: { total: 50, m: 2, n: 3 },
        g5ch1_place100k: { number: 325146, mode: "discs", step: 1, roundTarget: 100 },
        g5ch1_million: { steps: 10, sample: "325146" },
        g5ch1_tenMillion: { milSteps: 10, sample: "3594627", cards: [7, 2, 9, 1, 4, 0, 6] },
        g5ch1_tableChart: { threshold: 5000000, sorted: false }
      };
      if (defaults[state.activeEnv]) {
        state.visualParams[state.activeEnv] = defaults[state.activeEnv];
      }
      renderVisualWorkspace();
    });

    // Diagnostics topic selector
    document.getElementById("quizTopicSelect").addEventListener("change", (e) => {
      state.quiz.topic = e.target.value;
      resetQuizState();
      renderDiagnostics();
    });

    // Constructor Mode Tabs & 45-min Auto Generator events
    document.querySelectorAll("#constructorModeTabs .env-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchConstructorMode(tab.dataset.cmode));
    });

    const autoForm = document.getElementById("autoGenForm");
    if (autoForm) {
      autoForm.addEventListener("submit", handleAutoGenSubmit);
    }
    ["gParams", "gTopic", "gObjective"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("focus", () => {
          state.activeAutoFormulaField = id;
          updateFormulaTargetBadge();
        });
      }
    });
    document.getElementById("btnFillAutoDemo")?.addEventListener("click", fillAutoSample);
    document.getElementById("btnSaveGeneratedToCatalog")?.addEventListener("click", saveGeneratedPlanToCatalog);
    document.getElementById("btnWordGeneratedPlan")?.addEventListener("click", () => {
      if (state.generatedPlan && window.DocExporter) {
        window.DocExporter.exportGeneratedPlan(state.generatedPlan);
      }
    });
    document.getElementById("btnBoardGeneratedPlan")?.addEventListener("click", () => {
      if (state.generatedPlan) {
        openLessonBoard(buildBoardPayloadFromPlan(state.generatedPlan));
      }
    });
    document.getElementById("btnCopyGeneratedPlan")?.addEventListener("click", copyGeneratedPlanText);
    document.getElementById("btnPrintGeneratedPlan")?.addEventListener("click", () => window.print());

    // Sabaq rejimi (Board) events
    document.getElementById("boardTimerToggleBtn").addEventListener("click", toggleBoardTimer);
    document.getElementById("boardTimerResetBtn").addEventListener("click", resetBoardTimer);
    const boardWordBtn = document.getElementById("boardExportWordBtn");
    if (boardWordBtn) {
      boardWordBtn.addEventListener("click", () => {
        const p = state.board.payload;
        if (!p || !window.DocExporter) return;
        if (p.planRef) {
          window.DocExporter.exportGeneratedPlan(p.planRef);
        } else if (p.lessonId) {
          exportLessonWordById(p.lessonId);
        }
      });
    }
    document.getElementById("boardOpenQuralBtn")?.addEventListener("click", () => {
      if (window.KAAQuralHost) {
        window.KAAQuralHost.configure({ lang: state.lang, theme: state.theme });
        window.KAAQuralHost.open("");
      }
    });
    document.getElementById("boardFullscreenBtn").addEventListener("click", toggleBoardFullscreen);
    document.getElementById("boardCloseBtn").addEventListener("click", closeLessonBoard);
    document.getElementById("boardPrevQBtn").addEventListener("click", () => {
      state.board.questionIndex -= 1;
      renderBoardView();
    });
    document.getElementById("boardNextQBtn").addEventListener("click", () => {
      state.board.questionIndex += 1;
      renderBoardView();
    });

    // Manual Constructor events (guarded when constructor tabs are removed)
    const form = document.getElementById("constructorForm");
    if (form) {
      form.addEventListener("submit", handleConstructorSubmit);
      form.addEventListener("input", () => {
        updateFormulaPreview();
        renderConstructorPreview();
        renderPilotChecklist();
      });
    }
    ["cFormula", "cTitle", "cObjective", "cScenario", "cPilotNotes"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("focus", () => {
          state.activeFormulaField = id;
          updateFormulaTargetBadge();
        });
      }
    });
    document.getElementById("btnResetConstructor")?.addEventListener("click", () => {
      state.pendingAttachment = null;
      const hintEl = document.getElementById("fileUploadHint");
      if (hintEl) hintEl.textContent = t("constructor.uploadHint");
      setTimeout(() => {
        updateFormulaPreview();
        renderConstructorPreview();
        renderPilotChecklist();
      }, 0);
    });
    document.getElementById("btnFillDemoLesson")?.addEventListener("click", fillConstructorDemo);
    document.getElementById("btnExportCatalog")?.addEventListener("click", exportCatalogJson);

    document.getElementById("cResourceFile")?.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      const hintEl = document.getElementById("fileUploadHint");
      if (!file) {
        state.pendingAttachment = null;
        if (hintEl) hintEl.textContent = t("constructor.uploadHint");
        return;
      }
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      state.pendingAttachment = { name: file.name, sizeLabel: `${sizeKb} KB` };
      if (hintEl) hintEl.textContent = `📎 ${file.name} (${sizeKb} KB)`;
    });

    // Admin Mode events
    const adminBtn = document.getElementById("btnToggleAdmin");
    if (adminBtn) adminBtn.addEventListener("click", openAdminPinModal);
    const adminPinForm = document.getElementById("adminPinForm");
    if (adminPinForm) adminPinForm.addEventListener("submit", handleAdminPinSubmit);
    const adminPinCloseBtn = document.getElementById("adminPinCloseBtn");
    if (adminPinCloseBtn) adminPinCloseBtn.addEventListener("click", closeAdminPinModal);
    const adminPinCancelBtn = document.getElementById("adminPinCancelBtn");
    if (adminPinCancelBtn) adminPinCancelBtn.addEventListener("click", closeAdminPinModal);
    const adminPinBd = document.getElementById("adminPinModalBackdrop");
    if (adminPinBd) {
      adminPinBd.addEventListener("click", (e) => {
        if (e.target.id === "adminPinModalBackdrop") closeAdminPinModal();
      });
    }

    const adminExitBtn = document.getElementById("btnAdminExit");
    if (adminExitBtn) adminExitBtn.addEventListener("click", exitAdminMode);
    const adminPinChgBtn = document.getElementById("btnAdminChangePin");
    if (adminPinChgBtn) adminPinChgBtn.addEventListener("click", handleChangeAdminPin);
    const adminExpBtn = document.getElementById("btnAdminExportJson");
    if (adminExpBtn) adminExpBtn.addEventListener("click", exportCurriculumJson);
    const adminImpInp = document.getElementById("adminImportJsonInput");
    if (adminImpInp) {
      adminImpInp.addEventListener("change", (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) handleImportCurriculumJson(f);
        e.target.value = "";
      });
    }
    document.getElementById("btnAdminAddGameGlobal")?.addEventListener("click", () => {
      openAdminFormModal({ type: "game" });
    });
    document.getElementById("btnAdminAddGameSection")?.addEventListener("click", () => {
      openAdminFormModal({ type: "game" });
    });
    const adminResetBtn = document.getElementById("btnAdminResetCurriculum");
    if (adminResetBtn) adminResetBtn.addEventListener("click", resetCurriculumDefault);

    const adminNodeForm = document.getElementById("adminNodeForm");
    if (adminNodeForm) adminNodeForm.addEventListener("submit", handleAdminNodeSubmit);
    const adminFormClose = document.getElementById("adminFormCloseBtn");
    if (adminFormClose) adminFormClose.addEventListener("click", closeAdminFormModal);
    const adminFormCancel = document.getElementById("adminFormCancelBtn");
    if (adminFormCancel) adminFormCancel.addEventListener("click", closeAdminFormModal);
    const adminFormBd = document.getElementById("adminFormModalBackdrop");
    if (adminFormBd) {
      adminFormBd.addEventListener("click", (e) => {
        if (e.target.id === "adminFormModalBackdrop") closeAdminFormModal();
      });
    }

    const adminHtmlPicker = document.getElementById("adminHtmlFilePicker");
    if (adminHtmlPicker) {
      adminHtmlPicker.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        const hintEl = document.getElementById("adminHtmlFileHint");
        const pathInp = document.getElementById("adminFilePathInput");
        if (!file) {
          state.pendingAdminHtml = null;
          if (hintEl) hintEl.textContent = "";
          return;
        }
        if (pathInp && !pathInp.value.trim()) {
          const folder = state.adminModalContext && state.adminModalContext.type === "game"
            ? "modules/kaa-sinaw/games"
            : "modules/kaa-sabaq/lessons";
          pathInp.value = `./${folder}/${file.name}`;
        }
        const reader = new FileReader();
        reader.onload = () => {
          state.pendingAdminHtml = { fileName: file.name, content: String(reader.result || "") };
          if (hintEl) hintEl.textContent = `${t("admin.formFilePickedPrefix")} ${file.name}`;
        };
        reader.readAsText(file, "UTF-8");
      });
    }

    // Fullscreen Interactive Iframe Lesson Close
    const closeIframeBtn = document.getElementById("btnCloseIframeLesson");
    if (closeIframeBtn) {
      closeIframeBtn.addEventListener("click", closeIframeLesson);
    }

    // Modal close events
    document.getElementById("modalCloseBtn").addEventListener("click", closeLessonModal);
    document.getElementById("lessonModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "lessonModalBackdrop") closeLessonModal();
    });
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const s = document.getElementById("globalSearchInput");
        if (s) s.focus();
        return;
      }
      if (e.key === "Escape") {
        document.getElementById("globalSearchDropdown")?.classList.remove("open");
        document.body.classList.remove("drawer-open");
        document.getElementById("mkDrawerBackdrop")?.classList.remove("open");
        if (state.iframeOpen) closeIframeLesson();
        else if (state.board.open) closeLessonBoard();
        else if (state.adminModalContext) closeAdminFormModal();
        else if (document.getElementById("adminPinModalBackdrop")?.classList.contains("open")) closeAdminPinModal();
        else if (state.openLessonId) closeLessonModal();
      }
    });
  }

  window.MathKAAShell = Object.freeze({
    switchSection,
    getLanguage: () => state.lang,
    setLanguage,
    getTheme: () => state.theme,
    setTheme: (nextTheme) => {
      if (!["light", "dark"].includes(nextTheme) || state.theme === nextTheme) return;
      state.theme = nextTheme;
      storage.setItem(STORAGE_KEYS.THEME, state.theme);
      applyTheme();
    },
    recordLessonActivity: (id, title) => {
      if (window.MathKAADashboard) {
        window.MathKAADashboard.recordActivity({ id, type: "lesson", module: "KAASabaq", title });
      }
    },
    refreshDashboard: () => {
      if (state.activeSection === "home") renderHome();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    initEvents();
    applyLanguage();
    const gLang = document.getElementById("gLang");
    if (gLang) gLang.value = state.lang;
    let hashSection = (location.hash || "").replace(/^#/, "").trim();
    if (hashSection === "motion" || hashSection === "soon:motion") hashSection = "formula";
    if (hashSection === "turmis" || hashSection === "kaaturmis" || hashSection === "soon:life") hashSection = "life";
    if (hashSection && window.ModuleRegistry && window.ModuleRegistry.getById(hashSection)) {
      switchSection(hashSection);
    }
    window.addEventListener("message", (event) => {
      if (location.origin !== "null" && event.origin && event.origin !== location.origin) return;
      if (event.data && event.data.type === "navigateModule" && typeof event.data.moduleId === "string") {
        if (window.ModuleRegistry && window.ModuleRegistry.getById(event.data.moduleId)) {
          switchSection(event.data.moduleId);
        }
      } else if (event.data && event.data.type === "setModuleFullscreen" && typeof event.data.moduleId === "string") {
        setModuleFullscreen(event.data.moduleId, Boolean(event.data.active));
      }
    });
  });

  window.addEventListener("load", () => {
    if (window.katex) {
      applyLanguage();
    }
  });
})();
