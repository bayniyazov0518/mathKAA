/* MathKAA — KAAQural Native Catalog Host (modules/kaa-qural/catalog-host.js)
 * Renders the six-category KAAQural catalog cleanly inside #section-tools
 * and connects both the embedded workspace modal and persistent KAAQuralHost dock.
 */
(function () {
  "use strict";

  const FAV_KEY = "kaaqural-favorites";
  const search = window.KAAQuralSearch;
  const { categories: CATEGORIES, colors: COLORS } = search;

  const UI_TEXT = {
    kaa: {
      badge: "Muǵallimniń cifrlı quralları",
      brandDesc: "Sabaqtı basqarıw, waqıttı baqlaw, toparǵa bóliw, matematika hám formativ bahalaw ushın tez iske túsetuǵın muǵallim quralları.",
      statTotal: "Barlıq qural",
      statReady: "Tayar",
      statSoon: "Tez arada",
      statCats: "Baǵdar",
      searchPlaceholder: "Qural atı yamasa ID (QR-001) boyınsha izlew…",
      allCats: "Barlıq baǵdarlar",
      allStatus: "Barlıǵı",
      readyStatus: "Tayar",
      soonStatus: "Tez arada",
      favOnly: "Súyikliler",
      openBtn: "Ashıw",
      dockBtn: "Kóshpeli pánelde ashıw",
      dockShort: "Pánelge",
      soonLabel: "Tez arada",
      emptyTitle: "Saykes keletuǵın qural tabılmadı",
      emptyHint: "Izlew sózin yamasa filtrlerdi ózgertip kóriń.",
      resetFilters: "Filtrlerdi tazalaw",
      fullscreen: "Tolıq ekran",
      newTab: "Jańa bette",
      close: "Jabıw",
      dockedNotice: "Qural kóshpeli pánelde jumıs islep tur — KAASabaq yamasa KAADoska bólimine ótseńiz de saqlanadı.",
      openToolbar: "Kóshpeli KAAQural páneli"
    },
    uz: {
      badge: "O‘qituvchining raqamli vositalari",
      brandDesc: "Darsni boshqarish, vaqtni nazorat qilish, guruhga bo‘lish, matematika va formativ baholash uchun tezkor sinf vositalari.",
      statTotal: "Jami vosita",
      statReady: "Tayyor",
      statSoon: "Tez orada",
      statCats: "Yo‘nalish",
      searchPlaceholder: "Vosita nomi yoki ID (QR-001) bo‘yicha izlash…",
      allCats: "Barcha yo‘nalishlar",
      allStatus: "Barchasi",
      readyStatus: "Tayyor",
      soonStatus: "Tez orada",
      favOnly: "Sevimlilar",
      openBtn: "Ochish",
      dockBtn: "Ko‘chma panelda ochish",
      dockShort: "Panelga",
      soonLabel: "Tez orada",
      emptyTitle: "Mos vosita topilmadi",
      emptyHint: "Qidiruv so‘zini yoki filtrlarni o‘zgartirib ko‘ring.",
      resetFilters: "Filtrlarni tozalash",
      fullscreen: "To‘liq ekran",
      newTab: "Yangi oynada",
      close: "Yopish",
      dockedNotice: "Vosita ko‘chma panelda ishlamoqda — KAASabaq yoki KAADoska bo‘limiga o‘tsangiz ham saqlanadi.",
      openToolbar: "Ko‘chma KAAQural paneli"
    },
    ru: {
      badge: "Цифровые инструменты учителя",
      brandDesc: "Быстрые классные инструменты для управления уроком, таймера, деления на группы, математики и формативного оценивания.",
      statTotal: "Всего инструментов",
      statReady: "Готово",
      statSoon: "Скоро",
      statCats: "Категорий",
      searchPlaceholder: "Поиск по названию или ID (QR-001)…",
      allCats: "Все категории",
      allStatus: "Все",
      readyStatus: "Готово",
      soonStatus: "Скоро",
      favOnly: "Избранное",
      openBtn: "Открыть",
      dockBtn: "Открыть в перемещаемой панели",
      dockShort: "На панель",
      soonLabel: "Скоро",
      emptyTitle: "Подходящие инструменты не найдены",
      emptyHint: "Попробуйте изменить запрос или фильтры.",
      resetFilters: "Сбросить фильтры",
      fullscreen: "На весь экран",
      newTab: "В новой вкладке",
      close: "Закрыть",
      dockedNotice: "Инструмент работает в перемещаемой панели — он сохранится при переходе в KAASabaq или KAADoska.",
      openToolbar: "Перемещаемая панель KAAQural"
    }
  };

  const ICON_PATHS = {
    timer: '<circle cx="24" cy="25" r="16"/><path d="M24 25V15M24 25l8 4M19 4h10"/>',
    shuffle: '<path d="M5 12h8c12 0 10 24 22 24h7m-7-7 7 7-7 7M5 36h8c5 0 8-5 11-12M28 15c2-2 4-3 7-3h7m-7-7 7 7-7 7"/>',
    users: '<circle cx="16" cy="15" r="7"/><circle cx="34" cy="18" r="6"/><path d="M4 40v-5q12-18 24 0v5M29 29q12-5 15 11"/>',
    trophy: '<path d="M13 7h22v13q-11 18-22 0zM13 10H5q0 14 10 14M35 10h8q0 14-10 14M24 30v11m-10 0h20"/>',
    audio: '<path d="M5 24h5l4-10 5 20 5-28 5 36 5-26 5 8h4"/>',
    list: '<path d="M15 10h28M15 24h28M15 38h28M5 10h2M5 24h2M5 38h2"/>',
    grid: '<rect x="5" y="5" width="38" height="38" rx="5"/><path d="M5 18h38M5 31h38M18 5v38M31 5v38"/>',
    calculator: '<rect x="9" y="4" width="30" height="40" rx="5"/><path d="M15 10h18v9H15zM15 26h3m6 0h3m6 0h1M15 34h3m6 0h3m6 0h1"/>',
    formula: '<path d="M8 8h32M8 8l15 16L8 40h32"/>',
    chart: '<path d="M6 6v36h36M10 33l10-12 8 7L42 9"/><circle cx="28" cy="28" r="3"/>',
    ruler: '<path d="M6 34 34 6l9 9-28 28zM14 27l5 5m2-12 5 5m2-12 5 5"/>',
    pie: '<circle cx="24" cy="24" r="18"/><path d="M24 6v18h18M24 24 11 37"/>',
    compass: '<circle cx="24" cy="9" r="5"/><path d="M21 14 7 43m20-29 14 29M14 30h20"/>',
    triangle: '<path d="M24 5 44 42H4zM24 5v37"/>',
    cube: '<path d="m24 4 20 11v20L24 46 4 35V15zM4 15l20 11 20-11M24 26v20"/>',
    traffic: '<rect x="15" y="3" width="18" height="42" rx="8"/><circle cx="24" cy="12" r="4" fill="#dc2626"/><circle cx="24" cy="24" r="4" fill="#d97706"/><circle cx="24" cy="36" r="4" fill="#0d9488"/>',
    question: '<circle cx="24" cy="24" r="19"/><path d="M17 16q7-11 14 0 4 7-7 12v3m0 6h.1"/>',
    check: '<rect x="5" y="5" width="38" height="38" rx="8"/><path d="m13 24 8 8 15-17"/>',
    cloud: '<path d="M12 37q-13 0-7-13 4-6 10-5 3-20 20-11 6 4 5 12 11 4 4 14-3 3-8 3z"/>',
    focus: '<path d="M5 17V5h12m14 0h12v12m0 14v12H31m-14 0H5V31"/><circle cx="24" cy="24" r="10"/>'
  };

  let state = {
    lang: "kaa",
    theme: "light",
    category: "all",
    status: "all",
    favOnly: false,
    search: "",
    favorites: readFavorites(),
    openToolId: null
  };

  let modalBound = false;

  function readFavorites() {
    return window.MathKAAStorage.readJSON(FAV_KEY,
      value => Array.isArray(value) && value.every(id => typeof id === "string")) ?? [];
  }

  function saveFavorites() {
    window.MathKAAStorage.setItem(FAV_KEY, JSON.stringify(state.favorites));
  }

  function getLang() {
    const l = document.documentElement.lang || "kaa";
    return ["kaa", "uz", "ru"].includes(l) ? l : "kaa";
  }

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getTools() {
    return Array.isArray(window.KAA_TOOLS) ? window.KAA_TOOLS : [];
  }

  function buildToolUrl(tool) {
    const params = new URLSearchParams({ lang: getLang(), theme: getTheme() });
    if (tool.initialMode) params.set("mode", tool.initialMode);
    return `modules/kaa-qural/${tool.file}?${params}`;
  }

  function renderIconSvg(iconName, catIdx) {
    const c = COLORS[catIdx] || "#2563EB";
    const path = search.toolPaths[iconName] || ICON_PATHS[iconName] || ICON_PATHS.grid;
    return `<svg viewBox="0 0 48 48" fill="${c}18" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  function formatBrandTitle() {
    return `<span class="brand-kaa"><span class="k">K</span><span class="a1">A</span><span class="a2">A</span></span>Qural`;
  }

  function syncModalThemeAndLang() {
    const iframe = document.getElementById("kaaquralToolIframe");
    if (!iframe || !iframe.contentWindow) return;
    const lang = getLang();
    const theme = getTheme();
    try {
      iframe.contentWindow.postMessage({ type: "KAAQURAL_THEME", theme }, "*");
      iframe.contentWindow.postMessage({ type: "KAAQURAL_SET_LANG", lang }, "*");
    } catch {
      /* ignore */
    }
  }

  function syncContext() {
    state.lang = getLang();
    state.theme = getTheme();
    if (window.KAAQuralHost && typeof window.KAAQuralHost.configure === "function") {
      window.KAAQuralHost.configure({ lang: state.lang, theme: state.theme });
    }
    syncModalThemeAndLang();
    const txt = UI_TEXT[state.lang] || UI_TEXT.kaa;
    const modalDockBtn = document.getElementById("kaaquralModalDockBtn");
    const modalFsBtn = document.getElementById("kaaquralModalFsBtn");
    const modalNewTabBtn = document.getElementById("kaaquralModalNewTabBtn");
    const modalCloseBtn = document.getElementById("kaaquralModalCloseBtn");
    if (modalDockBtn) modalDockBtn.textContent = "◫ " + txt.dockShort;
    if (modalFsBtn) modalFsBtn.textContent = "⛶ " + txt.fullscreen;
    if (modalNewTabBtn) modalNewTabBtn.textContent = "↗ " + txt.newTab;
    if (modalCloseBtn) modalCloseBtn.textContent = "✕ " + txt.close;
  }

  function bindModal() {
    if (modalBound) return;
    modalBound = true;
    const backdrop = document.getElementById("kaaquralToolModalBackdrop");
    const closeBtn = document.getElementById("kaaquralModalCloseBtn");
    const dockBtn = document.getElementById("kaaquralModalDockBtn");
    const fsBtn = document.getElementById("kaaquralModalFsBtn");
    const iframe = document.getElementById("kaaquralToolIframe");

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
    }
    if (dockBtn) {
      dockBtn.addEventListener("click", () => {
        const id = state.openToolId;
        closeModal();
        if (id && window.KAAQuralHost) {
          window.KAAQuralHost.configure({ lang: getLang(), theme: getTheme() });
          window.KAAQuralHost.open(id);
        }
      });
    }
    if (fsBtn && backdrop) {
      fsBtn.addEventListener("click", () => {
        const card = backdrop.querySelector(".kaaqural-modal-card") || backdrop;
        if (!document.fullscreenElement) {
          card.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }
    if (iframe) {
      iframe.addEventListener("load", () => {
        syncModalThemeAndLang();
      });
    }
  }

  function openToolModal(toolId) {
    const tool = getTools().find((t) => t.id === toolId && t.status === "active");
    if (!tool) return;
    bindModal();

    const backdrop = document.getElementById("kaaquralToolModalBackdrop");
    const titleEl = document.getElementById("kaaquralModalTitle");
    const badgeEl = document.getElementById("kaaquralModalIdBadge");
    const iframe = document.getElementById("kaaquralToolIframe");
    const newTabBtn = document.getElementById("kaaquralModalNewTabBtn");
    if (!backdrop || !iframe) {
      if (window.KAAQuralHost) {
        window.KAAQuralHost.configure({ lang: getLang(), theme: getTheme() });
        window.KAAQuralHost.open(tool.id);
      }
      return;
    }

    state.openToolId = tool.id;
    const lang = getLang();
    const url = buildToolUrl(tool);
    if (badgeEl) badgeEl.textContent = tool.id;
    if (titleEl) titleEl.textContent = `${tool.name} — ${(tool.title && tool.title[lang]) || tool.name}`;
    if (newTabBtn) newTabBtn.href = url;
    iframe.src = url;
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    syncContext();
  }

  function closeModal() {
    const backdrop = document.getElementById("kaaquralToolModalBackdrop");
    const iframe = document.getElementById("kaaquralToolIframe");
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (backdrop) {
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
    }
    if (iframe) {
      iframe.removeAttribute("src");
    }
    state.openToolId = null;
  }

  function toggleFavorite(toolId) {
    if (state.favorites.includes(toolId)) {
      state.favorites = state.favorites.filter((id) => id !== toolId);
    } else {
      state.favorites = [...state.favorites, toolId];
    }
    saveFavorites();
    render();
  }

  function render() {
    const root = document.getElementById("kaaquralHostRoot");
    if (!root) return;

    state.lang = getLang();
    state.theme = getTheme();
    const lang = state.lang;
    const txt = UI_TEXT[lang] || UI_TEXT.kaa;
    const tools = getTools();
    const readyCount = tools.filter((t) => t.status === "active").length;
    const soonCount = tools.length - readyCount;

    const catPillsHtml = [
      `<button type="button" class="kq-filter-pill ${state.category === "all" ? "active" : ""}" data-kq-cat="all" aria-pressed="${state.category === "all"}">${search.icon("all")}${esc(txt.allCats)} (${tools.length})</button>`,
      ...CATEGORIES.map((cat) => {
        const count = tools.filter((t) => t.category === cat.id).length;
        const active = state.category === String(cat.id) ? "active" : "";
        return `<button type="button" class="kq-filter-pill ${active}" data-kq-cat="${cat.id}" aria-pressed="${Boolean(active)}" style="--kq-accent:${COLORS[cat.id]}">${renderIconSvg(cat.icon, cat.id)}${esc(cat.labels[lang] || cat.labels.kaa)} (${count})</button>`;
      })
    ].join("");

    root.innerHTML = `
      <div class="kq-hero-banner">
        <div class="kq-hero-info">
          <span class="kq-hero-badge">${esc(txt.badge)}</span>
          <h2 class="kq-hero-title">${formatBrandTitle()}</h2>
          <p class="kq-hero-desc">${esc(txt.brandDesc)}</p>
          <div class="kq-hero-actions">
            <button type="button" class="btn btn-primary btn-sm" id="kqOpenToolbarBtn">◫ ${esc(txt.openToolbar)}</button>
          </div>
        </div>
        <div class="kq-stats-row">
          <div class="kq-stat-pill"><strong>${tools.length}</strong><span>${esc(txt.statTotal)}</span></div>
          <div class="kq-stat-pill is-ready"><strong>${readyCount}</strong><span>${esc(txt.statReady)}</span></div>
          <div class="kq-stat-pill is-soon"><strong>${soonCount}</strong><span>${esc(txt.statSoon)}</span></div>
          <div class="kq-stat-pill"><strong>${CATEGORIES.length}</strong><span>${esc(txt.statCats)}</span></div>
        </div>
      </div>

      <section class="kq-catalog-search">
      <div class="kq-controls-bar">
        <div class="kq-search-wrap">
          <span class="kq-search-icon">${search.icon("search")}</span>
          <input type="search" id="kqSearchInput" class="input kq-search-input" value="${esc(state.search)}" aria-label="${esc(txt.searchPlaceholder)}" placeholder="${esc(txt.searchPlaceholder)}" />
          <button type="button" class="kq-clear" id="kqClear" aria-label="${esc(search.labels[lang].clear)}">${search.icon("clear")}</button>
        </div>
        <div class="kq-status-group">
          <button type="button" class="kq-status-btn ${state.status === "all" ? "active" : ""}" data-kq-status="all" aria-pressed="${state.status === "all"}">${esc(txt.allStatus)}</button>
          <button type="button" class="kq-status-btn ${state.status === "active" ? "active" : ""}" data-kq-status="active" aria-pressed="${state.status === "active"}">${esc(txt.readyStatus)} (${readyCount})</button>
          <button type="button" class="kq-status-btn ${state.status === "coming-soon" ? "active" : ""}" data-kq-status="coming-soon" aria-pressed="${state.status === "coming-soon"}">${esc(txt.soonStatus)} (${soonCount})</button>
          <button type="button" class="kq-status-btn ${state.favOnly ? "active" : ""}" id="kqFavToggleBtn" aria-pressed="${state.favOnly}">${state.favOnly ? "★ " : "☆ "}${esc(txt.favOnly)} (${tools.filter((tool) => state.favorites.includes(search.favoriteKey(tool))).length})</button>
        </div>
      </div>

      <div class="kq-cat-pills">${catPillsHtml}</div>

        <div class="kq-search-footer">
        <span id="kqResultCount" role="status" aria-live="polite"></span>
        <button type="button" class="kq-reset" id="kqReset">${esc(txt.resetFilters)}</button>
      </div>
      </section>
      <div class="kq-catalog-body"></div>
    `;

    bindEvents(root);
    renderResults(root);
  }

  function renderResults(root) {
    const lang = state.lang;
    const txt = UI_TEXT[lang];
    const filtered = search.filter(getTools(), state);
    let bodyHtml = "";
    if (!filtered.length) {
      bodyHtml = `
        <div class="kq-empty-state">
          <div class="kq-empty-icon">${search.icon("search")}</div>
          <h3>${esc(txt.emptyTitle)}</h3>
          <p>${esc(txt.emptyHint)}</p>
          <button type="button" class="btn btn-primary btn-sm" id="kqResetFiltersBtn">${esc(txt.resetFilters)}</button>
        </div>
      `;
    } else {
      bodyHtml = CATEGORIES.map((cat) => {
        const items = filtered.filter((t) => t.category === cat.id).sort((a, b) => a.number - b.number);
        if (!items.length) return "";
        const cardsHtml = items.map((tool) => {
          const isReady = tool.status === "active";
          const isFav = state.favorites.includes(search.favoriteKey(tool));
          const accent = COLORS[tool.category] || "#2563EB";
          const toolTitle = (tool.title && (tool.title[lang] || tool.title.kaa)) || tool.name;
          return `
            <article class="kq-tool-card ${isReady ? "is-ready" : "is-soon"}" style="--kq-accent:${accent}" data-tool-id="${esc(tool.id)}">
              <div class="kq-card-top">
                <div class="kq-card-icon">${renderIconSvg(tool.icon, tool.category)}</div>
                <div class="kq-card-meta">
                  <span class="kq-card-numbers">
                    ${isReady ? `<span class="kq-display-number">${search.displayNumber(tool.id)}</span>` : ""}
                    <span class="kq-id-badge">${esc(tool.id)}</span>
                  </span>
                  <button type="button" class="kq-fav-btn ${isFav ? "active" : ""}" data-kq-fav="${esc(tool.id)}" aria-label="${esc(txt.favOnly)}" aria-pressed="${isFav}">${isFav ? "★" : "☆"}</button>
                </div>
              </div>
              <div class="kq-card-body">
                <h4 class="kq-tool-name">${esc(tool.name)}</h4>
                <p class="kq-tool-title">${esc(toolTitle)}</p>
              </div>
              <div class="kq-card-footer">
                ${isReady
                  ? `<button type="button" class="btn btn-primary btn-sm kq-open-btn" data-kq-open="${esc(tool.id)}">${esc(txt.openBtn)}</button>
                     <button type="button" class="btn btn-outline btn-sm kq-dock-btn" data-kq-dock="${esc(tool.id)}" title="${esc(txt.dockBtn)}">◫ ${esc(txt.dockShort)}</button>`
                  : `<span class="kq-soon-badge">◷ ${esc(txt.soonLabel)}</span>`
                }
              </div>
            </article>
          `;
        }).join("");

        return `
          <div class="kq-cat-group">
            <div class="kq-cat-header">
              <span class="kq-cat-num" style="background:${COLORS[cat.id]}20;color:${COLORS[cat.id]}">${String(cat.id + 1).padStart(2, "0")}</span>
              <h3>${esc(cat.labels[lang] || cat.labels.kaa)}</h3>
              <span class="kq-cat-count">${items.length}</span>
            </div>
            <div class="kq-tools-grid">${cardsHtml}</div>
          </div>
        `;
      }).join("");
    }

    const body = root.querySelector(".kq-catalog-body");
    body.innerHTML = bodyHtml;
    if (state.favOnly && !state.search.trim() && state.category === "all" && state.status === "all") {
      const historical = search.historicalFavorites(state.favorites);
      if (historical.length) {
        const section = document.createElement("section");
        const title = document.createElement("h3");
        title.textContent = search.labels[lang].history;
        section.append(title);
        for (const tool of historical) {
          const link = document.createElement("a");
          link.className = "btn btn-outline btn-sm";
          link.href = buildToolUrl(tool);
          link.textContent = tool.name;
          section.append(link, " ");
        }
        body.prepend(section);
      }
    }
    root.querySelector("#kqResultCount").textContent = search.labels[lang].count + " · " + filtered.length;
    root.querySelector("#kqClear").hidden = !state.search;
    bindResultEvents(root);
  }

  function bindEvents(root) {
    const searchEl = root.querySelector("#kqSearchInput");
    searchEl.addEventListener("input", () => {
      state.search = searchEl.value;
      renderResults(root);
    });
    root.querySelector("#kqClear").onclick = () => {
      searchEl.value = "";
      searchEl.focus();
      state.search = "";
      renderResults(root);
    };
    root.querySelector("#kqReset").onclick = resetFilters;

    const toolbarBtn = root.querySelector("#kqOpenToolbarBtn");
    if (toolbarBtn) {
      toolbarBtn.addEventListener("click", () => {
        if (window.KAAQuralHost) {
          window.KAAQuralHost.configure({ lang: getLang(), theme: getTheme() });
          window.KAAQuralHost.open("");
        }
      });
    }

    root.querySelectorAll("[data-kq-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-kq-cat") || "all";
        render();
        root.querySelector("[data-kq-cat=" + CSS.escape(state.category) + "]").focus();
      });
    });

    root.querySelectorAll("[data-kq-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.status = btn.getAttribute("data-kq-status") || "all";
        render();
        root.querySelector("[data-kq-status=" + CSS.escape(state.status) + "]").focus();
      });
    });

    const favToggle = root.querySelector("#kqFavToggleBtn");
    if (favToggle) {
      favToggle.addEventListener("click", () => {
        state.favOnly = !state.favOnly;
        render();
        root.querySelector("#kqFavToggleBtn").focus();
      });
    }

  }

  function resetFilters() {
    Object.assign(state, { search: "", category: "all", status: "all", favOnly: false });
    render();
    document.getElementById("kqSearchInput").focus();
  }

  function bindResultEvents(root) {
    const resetBtn = root.querySelector("#kqResetFiltersBtn");
    if (resetBtn) resetBtn.onclick = resetFilters;

    root.querySelectorAll("[data-kq-fav]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.kqFav;
        const tool = getTools().find(entry => entry.id === id);
        if (tool) toggleFavorite(search.favoriteKey(tool));
        (root.querySelector('[data-kq-fav="' + CSS.escape(id) + '"]') || root.querySelector("#kqFavToggleBtn")).focus();
      });
    });

    root.querySelectorAll("[data-kq-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openToolModal(btn.getAttribute("data-kq-open"));
      });
    });

    root.querySelectorAll("[data-kq-dock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-kq-dock");
        if (window.KAAQuralHost && id) {
          window.KAAQuralHost.configure({ lang: getLang(), theme: getTheme() });
          window.KAAQuralHost.open(id);
        }
      });
    });
  }

  function init() {
    syncContext();
    bindModal();
    render();
  }

  window.KAAQuralCatalog = {
    init,
    render,
    syncContext,
    openToolModal,
    closeModal,
    openToolbar(id) {
      if (window.KAAQuralHost) {
        window.KAAQuralHost.configure({ lang: getLang(), theme: getTheme() });
        window.KAAQuralHost.open(id || "");
      }
    }
  };
})();
