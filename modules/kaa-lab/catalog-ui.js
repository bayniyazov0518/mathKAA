/**
 * MathKAA — KAALab 150-Lab Interactive Catalog UI, Universal HTML Viewer & Admin Manager
 */
(function () {
  "use strict";

  const uiState = {
    viewMode: "categories", // "categories" | "catalog"
    categoryFilter: "all",
    search: "",
    grade: "all",
    status: "all",
    vizType: "all",
    page: 1,
    pageSize: 30,
    viewerOpen: false,
    viewerLab: null,
    viewerOrigin: null,
    viewerFullscreen: false
  };

  let tFn = (k) => k;
  let escFn = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let isAdminFn = () => false;
  let toastFn = () => {};
  let returnToOrigin = null;
  let eventsBound = false;

  function lang() {
    return (document.documentElement && document.documentElement.lang) || "kaa";
  }

  function tr(key, fb = "") {
    const val = tFn(key);
    return val && val !== key ? val : fb || key;
  }

  function hasActiveFilters() {
    return Boolean(
      uiState.search.trim() ||
        uiState.categoryFilter !== "all" ||
        uiState.grade !== "all" ||
        uiState.status !== "all" ||
        uiState.vizType !== "all" ||
        uiState.viewMode === "catalog"
    );
  }

  function getStatusLabel(status) {
    if (status === "active") return tr("visuals.catalog.statusActive", "Aktiv");
    if (status === "development") return tr("visuals.catalog.statusDev", "Islenip atır");
    if (status === "testing") return tr("visuals.catalog.statusTest", "Test basqıshında");
    return tr("visuals.catalog.statusSoon", "Tez arada");
  }

  function getVizLabel(viz) {
    const map = {
      "2d": tr("visuals.catalog.viz2d", "2D"),
      "3d": tr("visuals.catalog.viz3d", "3D"),
      graph: tr("visuals.catalog.vizGraph", "Grafik"),
      simulation: tr("visuals.catalog.vizSim", "Simulyaciya"),
      interactive: tr("visuals.catalog.vizInteractive", "Interaktiv tájiriybe")
    };
    return map[viz] || viz || "2D";
  }

  function renderStatsBar() {
    const bar = document.getElementById("labStatsBar");
    if (!bar || !window.CentralLabRegistry) return;
    const st = window.CentralLabRegistry.getStats();

    bar.innerHTML = `
      <div class="lab-stat-card">
        <span class="lab-stat-val">${st.totalCategories}</span>
        <span class="lab-stat-lbl">${escFn(tr("visuals.catalog.statCats", "Kategoriyalar"))}</span>
      </div>
      <div class="lab-stat-card">
        <span class="lab-stat-val">${st.totalLabs}</span>
        <span class="lab-stat-lbl">${escFn(tr("visuals.catalog.statPlanned", "Rejelestirilgen"))}</span>
      </div>
      <div class="lab-stat-card is-active">
        <span class="lab-stat-val">${st.activeCount}</span>
        <span class="lab-stat-lbl">${escFn(tr("visuals.catalog.statReady", "Tayın"))}</span>
      </div>
      <div class="lab-stat-card">
        <span class="lab-stat-val">${st.comingSoonCount}</span>
        <span class="lab-stat-lbl">${escFn(tr("visuals.catalog.statSoon", "Tez arada"))}</span>
      </div>
      <div class="lab-stat-card">
        <span class="lab-stat-val">${st.developmentCount + st.testingCount}</span>
        <span class="lab-stat-lbl">${escFn(tr("visuals.catalog.statDev", "Islenip atır"))}</span>
      </div>
      <div class="lab-stat-card lab-stat-progress-card">
        <div class="lab-stat-prog-top">
          <span class="lab-stat-val">${st.progressPercent}%</span>
          <span class="lab-stat-lbl">${escFn(tr("visuals.catalog.statProgress", "Ulıwma progress"))}</span>
        </div>
        <div class="lab-progress-track"><div class="lab-progress-fill" style="width:${Math.min(100, Math.max(st.progressPercent, st.activeCount > 0 ? 3.5 : 0))}%"></div></div>
      </div>`;
  }

  function renderFilterControls() {
    const catSel = document.getElementById("labCategorySelect");
    const gradeSel = document.getElementById("labGradeFilter");
    const statusSel = document.getElementById("labStatusFilter");
    const vizSel = document.getElementById("labVizFilter");
    const searchInp = document.getElementById("labCatalogSearch");
    const adminBtn = document.getElementById("btnOpenLabAdmin");

    if (catSel && window.CentralLabRegistry) {
      const l = lang();
      const cats = window.CentralLabRegistry.getCategories();
      catSel.innerHTML =
        `<option value="all">${escFn(tr("visuals.catalog.allCategoriesOpt", "Barlıq kategoriyalar (15)"))}</option>` +
        cats
          .map((c) => `<option value="${escFn(c.id)}">${String(c.order).padStart(2, "0")} — ${escFn(c[l] || c.kaa)}</option>`)
          .join("");
      catSel.value = uiState.categoryFilter;
    }

    if (gradeSel) {
      const gradeSuffix = tr("common.gradeSuffix", "-klass");
      gradeSel.innerHTML =
        `<option value="all">${escFn(tr("visuals.catalog.allGradesOpt", "Barlıq klasslar"))}</option>` +
        [5, 6, 7, 8, 9, 10, 11].map((g) => `<option value="${g}">${g}${escFn(gradeSuffix)}</option>`).join("");
      gradeSel.value = uiState.grade;
    }

    if (statusSel) {
      statusSel.innerHTML = `
        <option value="all">${escFn(tr("visuals.catalog.allStatusOpt", "Barlıq statuslar"))}</option>
        <option value="active">${escFn(tr("visuals.catalog.statusActive", "Tayın (Aktiv)"))}</option>
        <option value="coming-soon">${escFn(tr("visuals.catalog.statusSoon", "Tez arada"))}</option>
        <option value="development">${escFn(tr("visuals.catalog.statusDev", "Islenip atır"))}</option>
        <option value="testing">${escFn(tr("visuals.catalog.statusTest", "Test basqıshında"))}</option>`;
      statusSel.value = uiState.status;
    }

    if (vizSel) {
      vizSel.innerHTML = `
        <option value="all">${escFn(tr("visuals.catalog.allVizOpt", "Barlıq vizualizaciyalar"))}</option>
        <option value="2d">${escFn(getVizLabel("2d"))}</option>
        <option value="3d">${escFn(getVizLabel("3d"))}</option>
        <option value="graph">${escFn(getVizLabel("graph"))}</option>
        <option value="simulation">${escFn(getVizLabel("simulation"))}</option>
        <option value="interactive">${escFn(getVizLabel("interactive"))}</option>`;
      vizSel.value = uiState.vizType;
    }

    if (searchInp && searchInp.value !== uiState.search) {
      searchInp.value = uiState.search;
    }

    document.querySelectorAll("[data-catalog-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.catalogView === uiState.viewMode);
    });

    if (adminBtn) {
      adminBtn.style.display = isAdminFn() ? "inline-flex" : "none";
    }
  }

  function renderCategoriesGrid() {
    const catGrid = document.getElementById("labCategoriesGrid");
    if (!catGrid || !window.CentralLabRegistry) return;

    const l = lang();
    const cats = window.CentralLabRegistry.getCategories();
    const labsWord = tr("visuals.catalog.labsCountWord", "laboratoriya");
    const readyWord = tr("visuals.catalog.readyShort", "Tayın:");
    const openCatWord = tr("visuals.catalog.openCategoryBtn", "Kategoriyanı ashıw");

    catGrid.innerHTML = cats
      .map((cat) => {
        const stats = window.CentralLabRegistry.getCategoryStats(cat.id);
        const ico = window.MathKAAIcons ? window.MathKAAIcons.renderCategory(cat.id) : "";
        const isSelected = uiState.categoryFilter === cat.id;
        return `
          <div class="lab-cat-card lab-cat-chip${isSelected ? " active" : ""}" data-lab-cat="${escFn(cat.id)}" data-legacy-cat="${escFn(cat.legacyId || "")}" style="--cat-accent:${cat.color};" role="button" tabindex="0">
            <div class="lab-cat-card-top">
              <span class="lab-cat-card-ico mk-icon-anim">${ico}</span>
              <span class="badge badge-blue">${String(cat.order).padStart(2, "0")}</span>
            </div>
            <div class="lab-cat-card-title">${escFn(cat[l] || cat.kaa)}</div>
            <div class="lab-cat-card-meta">
              <span>${stats.total} ${escFn(labsWord)}</span>
              <span>${escFn(readyWord)} <strong>${stats.active}/${stats.total}</strong></span>
            </div>
            <div class="lab-progress-track">
              <div class="lab-progress-fill" style="width:${Math.min(100, Math.max(stats.percent, stats.active > 0 ? 10 : 0))}%; background:${cat.color};"></div>
            </div>
            <div class="lab-cat-card-foot">
              <span class="lab-cat-pct">${stats.percent}%</span>
              <span class="lab-cat-open-lbl">${escFn(openCatWord)} →</span>
            </div>
          </div>`;
      })
      .join("");

    catGrid.querySelectorAll("[data-lab-cat]").forEach((card) => {
      const activate = () => {
        card.classList.add("is-clicking");
        setTimeout(() => card.classList.remove("is-clicking"), 320);
        const nextCat = card.dataset.labCat;
        uiState.categoryFilter = uiState.categoryFilter === nextCat ? "all" : nextCat;
        uiState.page = 1;
        render();
        const itemsEl = document.getElementById("labCategoryItemsPanel");
        if (uiState.categoryFilter !== "all" && itemsEl) {
          itemsEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      };
      card.addEventListener("click", activate);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  function renderCatalogItems() {
    const panel = document.getElementById("labCategoryItemsPanel");
    if (!panel || !window.CentralLabRegistry) return;

    if (!hasActiveFilters()) {
      panel.style.display = "none";
      panel.innerHTML = "";
      return;
    }

    const l = lang();
    const filtered = window.CentralLabRegistry.searchLabs(uiState.search, l, {
      categoryId: uiState.categoryFilter,
      grade: uiState.grade,
      status: uiState.status,
      visualizationType: uiState.vizType
    });

    const catObj = uiState.categoryFilter !== "all" ? window.CentralLabRegistry.getCategoryById(uiState.categoryFilter) : null;
    const totalPages = Math.max(1, Math.ceil(filtered.length / uiState.pageSize));
    if (uiState.page > totalPages) uiState.page = totalPages;
    const slice = filtered.slice((uiState.page - 1) * uiState.pageSize, uiState.page * uiState.pageSize);
    const clockSvg = window.MathKAAIcons ? window.MathKAAIcons.renderLabIcon("clock") : "🕒";

    const cardsHtml = slice.length
      ? slice
          .map((lab) => {
            const cat = window.CentralLabRegistry.getCategoryById(lab.categoryId);
            const catTitle = cat ? cat[l] || cat.kaa : lab.categoryId;
            const labTitle = (lab.title && (lab.title[l] || lab.title.kaa)) || lab.id;
            const labDesc = (lab.description && (lab.description[l] || lab.description.kaa)) || "";
            const isActive = lab.status === "active";
            const isSoon = lab.status === "coming-soon";
            const statusText = getStatusLabel(lab.status);
            const iconHtml = window.MathKAAIcons ? window.MathKAAIcons.renderLabIcon(lab.icon) : "";
            const gradeStr = (lab.gradeLevels || []).join(", ");

            return `
              <article class="lab-reg-item ${isActive ? "is-active" : isSoon ? "is-soon" : "is-dev"}" data-reg-id="${escFn(lab.id)}">
                <div class="lab-reg-top">
                  <span class="lab-reg-svg mk-icon-anim">${iconHtml}</span>
                  <span class="badge badge-blue">${escFn(lab.id)}</span>
                  <span class="badge ${isActive ? "badge-emerald" : "badge-amber"}">
                    ${isSoon ? `<span class="lab-clock-ico">${clockSvg}</span>` : ""}
                    ${escFn(statusText)}
                  </span>
                </div>
                <div class="lab-reg-cat-pill">${escFn(catTitle)}</div>
                <h3 class="lab-reg-title">${escFn(labTitle)}</h3>
                <p class="lab-reg-desc">${escFn(labDesc)}</p>
                <div class="lab-reg-meta">
                  ${gradeStr ? `<span class="badge badge-outline">${escFn(gradeStr)}${escFn(tr("common.gradeSuffix", "-kl."))}</span>` : ""}
                  <span class="badge badge-outline">${escFn(getVizLabel(lab.visualizationType))}</span>
                </div>
                <div class="lab-reg-actions">
                  ${
                    isActive
                      ? `<button type="button" class="btn btn-sm btn-primary" data-launch-lab="${escFn(lab.id)}">${escFn(
                          tr("visuals.engine.openLabBtn", "Ashıw")
                        )}</button>`
                      : `<button type="button" class="btn btn-sm btn-outline lab-soon-info-btn" data-info-lab="${escFn(lab.id)}">
                          <span class="lab-clock-ico">${clockSvg}</span> ${escFn(statusText)}
                        </button>`
                  }
                  ${
                    isAdminFn()
                      ? `<button type="button" class="btn btn-sm btn-outline" data-admin-edit-lab="${escFn(lab.id)}" title="Edit">✏️</button>`
                      : ""
                  }
                </div>
              </article>`;
          })
          .join("")
      : `<div class="lab-cat-empty" style="grid-column:1/-1;"><p>${escFn(
          tr("visuals.catalog.noResults", "Soraw boyınsha laboratoriya tabılmadı.")
        )}</p></div>`;

    const pagerHtml =
      totalPages > 1
        ? `<div class="lab-pager">
            ${Array.from({ length: totalPages }, (_, i) => i + 1)
              .map((p) => `<button type="button" class="btn btn-sm ${p === uiState.page ? "btn-primary" : "btn-outline"}" data-cat-page="${p}">${p}</button>`)
              .join("")}
          </div>`
        : "";

    panel.style.display = "block";
    panel.innerHTML = `
      <div class="lab-cat-panel-head">
        <div>
          <strong>${escFn(catObj ? catObj[l] || catObj.kaa : tr("visuals.catalog.resultsTitle", "Laboratoriyalar katalogı"))}</strong>
          <span class="badge badge-blue" style="margin-left:0.45rem;">${filtered.length}</span>
        </div>
        <button type="button" class="btn btn-sm btn-outline" id="btnResetCatalogFilters">${escFn(
          tr("visuals.catalog.clearFiltersBtn", "Filtrdi tazalaw")
        )}</button>
      </div>
      <div class="lab-cat-items-grid">${cardsHtml}</div>
      ${pagerHtml}`;

    document.getElementById("btnResetCatalogFilters")?.addEventListener("click", () => {
      uiState.viewMode = "categories";
      uiState.categoryFilter = "all";
      uiState.search = "";
      uiState.grade = "all";
      uiState.status = "all";
      uiState.vizType = "all";
      uiState.page = 1;
      render();
    });

    panel.querySelectorAll("[data-cat-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        uiState.page = Number(btn.dataset.catPage);
        renderCatalogItems();
      });
    });

    panel.querySelectorAll("[data-launch-lab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lab = window.CentralLabRegistry.resolveLab(btn.dataset.launchLab);
        if (lab) launchLab(lab);
      });
    });

    panel.querySelectorAll("[data-info-lab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lab = window.CentralLabRegistry.resolveLab(btn.dataset.infoLab);
        if (lab) openSoonInfoModal(lab);
      });
    });

    panel.querySelectorAll("[data-admin-edit-lab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lab = window.CentralLabRegistry.resolveLab(btn.dataset.adminEditLab);
        if (lab) openAdminLabModal(lab);
      });
    });
  }

  function isSafeLabFileUrl(filePath) {
    if (!filePath || typeof filePath !== "string") return false;
    const trimmed = filePath.trim();
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
    return /^(\.?\/?labs\/|modules\/kaa-lab\/|kaalab\/|\.\/modules\/kaa-lab\/|https?:\/\/)/i.test(trimmed) && /\.html?(\?|$)/i.test(trimmed);
  }

  async function launchLab(lab, originCtx) {
    if (!lab || lab.status !== "active") {
      openSoonInfoModal(lab);
      return;
    }
    if (lab.engineKey && window.VisualLabs) {
      window.VisualLabs.selectLabFromLegacy(lab.engineKey);
      document.getElementById("visualLabShell")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (!lab.file || !isSafeLabFileUrl(lab.file)) {
      toastFn(tr("visuals.catalog.invalidFileToast", "Bul laboratoriyanıń HTML fayl adresi jaramsız yamasa joq."));
      return;
    }
    if (window.location.protocol !== "file:" && !/^https?:\/\//i.test(lab.file)) {
      try {
        const resp = await fetch(lab.file, { method: "HEAD" });
        if (!resp.ok) {
          toastFn(tr("visuals.catalog.missingFileToast", "Laboratoriya HTML faylı tabılmadı."));
          return;
        }
      } catch (_) {
        toastFn(tr("visuals.catalog.missingFileToast", "Laboratoriya HTML faylı ashılmadı."));
        return;
      }
    }
    openHtmlLabViewer(lab, originCtx);
  }

  function openHtmlLabViewer(lab, originCtx = null) {
    const bd = document.getElementById("kaalabHtmlViewerBackdrop");
    const frame = document.getElementById("kaalabViewerFrame");
    const titleEl = document.getElementById("kaalabViewerTitle");
    const idEl = document.getElementById("kaalabViewerId");
    if (!bd || !frame) return;

    uiState.viewerOpen = true;
    uiState.viewerLab = lab;
    uiState.viewerOrigin = originCtx;
    const l = lang();
    const theme = document.documentElement.getAttribute("data-theme") || "light";
    const sep = lab.file.includes("?") ? "&" : "?";
    frame.src = `${lab.file}${sep}lang=${encodeURIComponent(l)}&theme=${encodeURIComponent(theme)}`;
    if (titleEl) titleEl.textContent = (lab.title && (lab.title[l] || lab.title.kaa)) || lab.id;
    if (idEl) idEl.textContent = lab.id;

    frame.onload = () => {
      try {
        if (frame.contentWindow) {
          const targetOrigin = window.location.protocol === "file:" ? "*" : window.location.origin;
          frame.contentWindow.postMessage({ type: "setLang", lang: lang() }, targetOrigin);
          frame.contentWindow.postMessage({ type: "setTheme", theme: document.documentElement.getAttribute("data-theme") || "light" }, targetOrigin);
        }
      } catch (_) {}
    };

    bd.classList.add("open");
    bd.setAttribute("aria-hidden", "false");
  }

  function closeHtmlLabViewer() {
    const bd = document.getElementById("kaalabHtmlViewerBackdrop");
    const frame = document.getElementById("kaalabViewerFrame");
    uiState.viewerOpen = false;
    uiState.viewerLab = null;
    uiState.viewerOrigin = null;
    if (frame) frame.src = "about:blank";
    if (bd) {
      bd.classList.remove("open");
      bd.setAttribute("aria-hidden", "true");
    }
  }

  function returnFromHtmlLab() {
    if (!uiState.viewerOpen) return;
    const origin = uiState.viewerOrigin;
    const launch = document.querySelector(`[data-launch-lab="${CSS.escape(uiState.viewerLab.id)}"]`);
    closeHtmlLabViewer();
    if (origin && returnToOrigin) returnToOrigin(origin);
    else (launch || document.getElementById("labCatalogSearch"))?.focus();
  }

  function syncViewerContext() {
    if (!uiState.viewerOpen) return;
    const frame = document.getElementById("kaalabViewerFrame");
    if (frame && frame.contentWindow) {
      try {
        const targetOrigin = window.location.protocol === "file:" ? "*" : window.location.origin;
        frame.contentWindow.postMessage({ type: "setLang", lang: lang() }, targetOrigin);
        frame.contentWindow.postMessage({ type: "setTheme", theme: document.documentElement.getAttribute("data-theme") || "light" }, targetOrigin);
      } catch (_) {}
    }
  }

  function openSoonInfoModal(lab) {
    if (!lab) return;
    const bd = document.getElementById("labSoonModalBackdrop");
    if (!bd) return;
    const l = lang();
    const cat = window.CentralLabRegistry ? window.CentralLabRegistry.getCategoryById(lab.categoryId) : null;
    document.getElementById("labSoonIdBadge").textContent = lab.id;
    document.getElementById("labSoonStatusBadge").textContent = getStatusLabel(lab.status);
    document.getElementById("labSoonModalTitle").textContent = (lab.title && (lab.title[l] || lab.title.kaa)) || lab.id;
    document.getElementById("labSoonCategoryName").textContent = cat ? cat[l] || cat.kaa : lab.categoryId;
    document.getElementById("labSoonModalDesc").textContent = (lab.description && (lab.description[l] || lab.description.kaa)) || "";
    document.getElementById("labSoonGradesText").textContent = `${(lab.gradeLevels || []).join(", ")}${tr("common.gradeSuffix", "-klass")} • ${getVizLabel(lab.visualizationType)}`;
    bd.classList.add("open");
    bd.setAttribute("aria-hidden", "false");
  }

  function closeSoonInfoModal() {
    const bd = document.getElementById("labSoonModalBackdrop");
    if (bd) {
      bd.classList.remove("open");
      bd.setAttribute("aria-hidden", "true");
    }
  }

  function openAdminLabModal(existingLab) {
    if (!isAdminFn()) return;
    const bd = document.getElementById("labAdminModalBackdrop");
    if (!bd) return;
    const catSel = document.getElementById("labAdminCatInput");
    if (catSel && window.CentralLabRegistry) {
      const l = lang();
      catSel.innerHTML = window.CentralLabRegistry.getCategories()
        .map((c) => `<option value="${escFn(c.id)}">${escFn(c[l] || c.kaa)}</option>`)
        .join("");
    }
    document.getElementById("labAdminIdInput").value = existingLab ? existingLab.id : "LAB-151";
    document.getElementById("labAdminCatInput").value = existingLab ? existingLab.categoryId : "01-arithmetic";
    document.getElementById("labAdminTitleKaa").value = existingLab && existingLab.title ? existingLab.title.kaa : "";
    document.getElementById("labAdminTitleUz").value = existingLab && existingLab.title ? existingLab.title.uz : "";
    document.getElementById("labAdminTitleRu").value = existingLab && existingLab.title ? existingLab.title.ru : "";
    document.getElementById("labAdminDescKaa").value = existingLab && existingLab.description ? existingLab.description.kaa : "";
    document.getElementById("labAdminGradesInput").value = existingLab ? (existingLab.gradeLevels || []).join(",") : "5,6";
    document.getElementById("labAdminIconInput").value = existingLab ? existingLab.icon || "blocks" : "blocks";
    document.getElementById("labAdminFileInput").value = existingLab && existingLab.file ? existingLab.file : "";
    document.getElementById("labAdminStatusInput").value = existingLab ? existingLab.status : "coming-soon";
    document.getElementById("labAdminVizInput").value = existingLab ? existingLab.visualizationType || "2d" : "2d";
    document.getElementById("labAdminVerInput").value = existingLab && existingLab.version ? existingLab.version : "";

    bd.classList.add("open");
    bd.setAttribute("aria-hidden", "false");
  }

  function closeAdminLabModal() {
    const bd = document.getElementById("labAdminModalBackdrop");
    if (bd) {
      bd.classList.remove("open");
      bd.setAttribute("aria-hidden", "true");
    }
  }

  function handleAdminLabSubmit(e) {
    e.preventDefault();
    if (!isAdminFn() || !window.CentralLabRegistry) return;
    const id = document.getElementById("labAdminIdInput").value.trim().toUpperCase();
    const status = document.getElementById("labAdminStatusInput").value;
    const rawFile = document.getElementById("labAdminFileInput").value.trim();
    if (rawFile && !isSafeLabFileUrl(rawFile)) {
      toastFn(tr("visuals.catalog.invalidFileToast", "HTML fayl adresi jaramsız!"));
      return;
    }
    const existing = window.CentralLabRegistry.resolveLab(id);
    const grades = document
      .getElementById("labAdminGradesInput")
      .value.split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n >= 5 && n <= 11);

    const kaaTitle = document.getElementById("labAdminTitleKaa").value.trim();
    const uzTitle = document.getElementById("labAdminTitleUz").value.trim() || kaaTitle;
    const ruTitle = document.getElementById("labAdminTitleRu").value.trim() || kaaTitle;
    const kaaDesc = document.getElementById("labAdminDescKaa").value.trim();

    window.CentralLabRegistry.saveAdminLabOverride({
      ...(existing || {}),
      id,
      categoryId: document.getElementById("labAdminCatInput").value,
      title: { kaa: kaaTitle, uz: uzTitle, ru: ruTitle },
      description: {
        kaa: kaaDesc,
        uz: (existing && existing.description && existing.description.uz) || kaaDesc,
        ru: (existing && existing.description && existing.description.ru) || kaaDesc
      },
      gradeLevels: grades.length ? grades : [5],
      icon: document.getElementById("labAdminIconInput").value.trim() || "blocks",
      file: rawFile || null,
      status,
      visualizationType: document.getElementById("labAdminVizInput").value,
      version: document.getElementById("labAdminVerInput").value.trim() || (status === "active" ? "1.0.0" : null)
    });

    closeAdminLabModal();
    render();
    toastFn(tr("visuals.catalog.adminSavedToast", "Laboratoriya reyestri saqlandı."));
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    document.getElementById("labCatalogSearch")?.addEventListener("input", (e) => {
      uiState.search = e.target.value;
      if (/^\s*lab-\d/i.test(uiState.search) && uiState.categoryFilter !== "all") {
        uiState.categoryFilter = "all";
        const catSel = document.getElementById("labCategorySelect");
        if (catSel) catSel.value = "all";
        renderCategoriesGrid();
      }
      uiState.page = 1;
      renderCatalogItems();
    });

    document.getElementById("labCategorySelect")?.addEventListener("change", (e) => {
      uiState.categoryFilter = e.target.value;
      uiState.page = 1;
      renderCategoriesGrid();
      renderCatalogItems();
    });

    document.getElementById("labGradeFilter")?.addEventListener("change", (e) => {
      uiState.grade = e.target.value;
      uiState.page = 1;
      renderCatalogItems();
    });

    document.getElementById("labStatusFilter")?.addEventListener("change", (e) => {
      uiState.status = e.target.value;
      uiState.page = 1;
      renderCatalogItems();
    });

    document.getElementById("labVizFilter")?.addEventListener("change", (e) => {
      uiState.vizType = e.target.value;
      uiState.page = 1;
      renderCatalogItems();
    });

    document.querySelectorAll("[data-catalog-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        uiState.viewMode = btn.dataset.catalogView;
        if (uiState.viewMode === "categories" && !uiState.search && uiState.grade === "all" && uiState.status === "all" && uiState.vizType === "all") {
          uiState.categoryFilter = "all";
        }
        uiState.page = 1;
        render();
      });
    });

    document.getElementById("labSoonCloseBtn")?.addEventListener("click", closeSoonInfoModal);
    document.getElementById("labSoonCloseFooterBtn")?.addEventListener("click", closeSoonInfoModal);
    document.getElementById("labSoonModalBackdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "labSoonModalBackdrop") closeSoonInfoModal();
    });

    document.getElementById("kaalabViewerCloseBtn")?.addEventListener("click", returnFromHtmlLab);
    window.addEventListener("message", event => {
      const frame = document.getElementById("kaalabViewerFrame");
      const origin = window.location.protocol === "file:" ? "null" : window.location.origin;
      if (!uiState.viewerOpen || !frame || event.source !== frame.contentWindow || event.origin !== origin) return;
      if (event.data?.type !== "returnToOrigin" || event.data.labId !== uiState.viewerLab?.id) return;
      returnFromHtmlLab();
    });
    document.getElementById("kaalabViewerNewTabBtn")?.addEventListener("click", () => {
      if (uiState.viewerLab && isSafeLabFileUrl(uiState.viewerLab.file)) {
        window.open(uiState.viewerLab.file, "_blank", "noopener,noreferrer");
      }
    });
    document.getElementById("kaalabViewerFsBtn")?.addEventListener("click", () => {
      const card = document.getElementById("kaalabViewerCard");
      if (card && card.requestFullscreen && !document.fullscreenElement) {
        card.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });

    document.getElementById("btnOpenLabAdmin")?.addEventListener("click", () => openAdminLabModal(null));
    document.getElementById("labAdminCloseBtn")?.addEventListener("click", closeAdminLabModal);
    document.getElementById("labAdminCancelBtn")?.addEventListener("click", closeAdminLabModal);
    document.getElementById("labAdminForm")?.addEventListener("submit", handleAdminLabSubmit);
    document.getElementById("btnExportLabRegistry")?.addEventListener("click", () => {
      if (!window.CentralLabRegistry) return;
      const blob = new Blob([window.CentralLabRegistry.exportRegistryJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mathkaa-kaalab-registry-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    if (window.CentralLabRegistry) {
      window.CentralLabRegistry.onRegistryChange(() => {
        renderStatsBar();
        renderCategoriesGrid();
        renderCatalogItems();
      });
    }
  }

  function render() {
    renderStatsBar();
    renderFilterControls();
    renderCategoriesGrid();
    renderCatalogItems();
    syncViewerContext();
  }

  function init(opts) {
    if (opts) {
      if (typeof opts.t === "function") tFn = opts.t;
      if (typeof opts.esc === "function") escFn = opts.esc;
      if (typeof opts.isAdmin === "function") isAdminFn = opts.isAdmin;
      if (typeof opts.toast === "function") toastFn = opts.toast;
      if (typeof opts.returnToOrigin === "function") returnToOrigin = opts.returnToOrigin;
    }
    bindEvents();
    render();
  }

  function selectCategory(catId) {
    const resolved = window.CentralLabRegistry ? window.CentralLabRegistry.resolveCategoryId(catId) : catId;
    uiState.categoryFilter = resolved;
    uiState.page = 1;
    render();
  }

  const LEGACY_TO_LAB_ID = {
    numbers: "LAB-001",
    g5ch1_place100k: "LAB-001",
    g5ch1_million: "LAB-001",
    g5ch1_tenMillion: "LAB-001",
    g5ch1_tableChart: "LAB-001",
    orderOps: "LAB-006",
    fractionRem: "LAB-011",
    ratioSplit: "LAB-017",
    functions: "LAB-041",
    linear: "LAB-041",
    quadratic: "LAB-042",
    system: "LAB-037",
    geometry: "LAB-070",
    triangleArea: "LAB-070",
    pythagoras: "LAB-068",
    space3d: "LAB-092",
    cuboid3d: "LAB-092",
    probability: "LAB-130"
  };

  function openByKey(idOrLegacy, originCtx) {
    if (originCtx && window.UniversalLabEngine) {
      window.UniversalLabEngine.setOriginContext(originCtx);
    }
    const mappedId = LEGACY_TO_LAB_ID[idOrLegacy] || idOrLegacy;
    const lab = window.CentralLabRegistry ? window.CentralLabRegistry.resolveLab(mappedId) : null;
    if (!lab) {
      render();
      return;
    }
    uiState.categoryFilter = lab.categoryId || "01-arithmetic";
    uiState.page = 1;
    render();
    if (lab.status === "active") {
      launchLab(lab, originCtx);
    } else {
      openSoonInfoModal(lab);
    }
  }

  window.KAALabCatalogUI = {
    state: uiState,
    init,
    render,
    selectCategory,
    openByKey,
    launchLab,
    openSoonInfoModal,
    openHtmlLabViewer,
    closeHtmlLabViewer,
    syncViewerContext
  };
})();
