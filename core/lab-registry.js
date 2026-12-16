/**
 * MathKAA Central Laboratory Registry (15 Categories × 150 Labs)
 * Reads base catalog from window.KAALabCatalog150, merges dynamic registrations &
 * PIN-protected admin overrides (vm_kaalab_registry_overrides_v1), and computes real stats.
 */
(function () {
  "use strict";

  const ADMIN_OVERRIDES_KEY = "vm_kaalab_registry_overrides_v1";
  const CUSTOM_LABS = [];
  const LISTENERS = [];

  function normalizeStatus(st) {
    if (!st || st === "soon") return "coming-soon";
    if (["active", "coming-soon", "development", "testing"].includes(st)) return st;
    return "coming-soon";
  }

  function loadOverrides() {
    return window.MathKAAStorage.readJSON(ADMIN_OVERRIDES_KEY,
      value => value && typeof value === "object" && !Array.isArray(value) && Object.values(value).every(item => item && typeof item === "object")) ?? {};
  }

  function saveOverrides(map) {
    window.MathKAAStorage.setItem(ADMIN_OVERRIDES_KEY, JSON.stringify(map || {}));
  }

  function getCategories() {
    if (window.KAALabCatalog150 && Array.isArray(window.KAALabCatalog150.CATEGORIES_15)) {
      return window.KAALabCatalog150.CATEGORIES_15;
    }
    return [];
  }

  function resolveCategoryId(catId) {
    if (!catId || catId === "all") return "all";
    const map = window.KAALabCatalog150 && window.KAALabCatalog150.LEGACY_TO_CANONICAL_CAT;
    return (map && map[catId]) || catId;
  }

  function getCategoryById(catId) {
    const canonical = resolveCategoryId(catId);
    return getCategories().find((c) => c.id === canonical) || null;
  }

  function enrichLabRecord(raw) {
    const status = normalizeStatus(raw.status);
    const titleObj = typeof raw.title === "object" ? raw.title : { kaa: raw.title || raw.id, uz: raw.title || raw.id, ru: raw.title || raw.id };
    const descObj = typeof raw.description === "object" ? raw.description : { kaa: raw.description || "", uz: raw.description || "", ru: raw.description || "" };
    return {
      ...raw,
      categoryId: resolveCategoryId(raw.categoryId),
      title: titleObj,
      description: descObj,
      translations: raw.translations || {
        kaa: { title: titleObj.kaa, description: descObj.kaa, badge: status === "coming-soon" ? "Tez arada" : "Aktiv" },
        uz: { title: titleObj.uz, description: descObj.uz, badge: status === "coming-soon" ? "Tez orada" : "Faol" },
        ru: { title: titleObj.ru, description: descObj.ru, badge: status === "coming-soon" ? "Скоро" : "Активна" }
      },
      status,
      gradeLevels: Array.isArray(raw.gradeLevels) ? raw.gradeLevels : [5],
      tags: Array.isArray(raw.tags) ? raw.tags : [],
      visualizationType: raw.visualizationType || "2d"
    };
  }

  function getAllLabs() {
    const base = (window.KAALabCatalog150 && window.KAALabCatalog150.LABS_150) || [];
    const overrides = loadOverrides();
    const mergedMap = new Map();

    base.forEach((item) => {
      const ov = overrides[item.id];
      mergedMap.set(item.id, enrichLabRecord(ov ? { ...item, ...ov } : item));
    });

    Object.keys(overrides).forEach((id) => {
      if (!mergedMap.has(id) && overrides[id] && overrides[id].id) {
        mergedMap.set(id, enrichLabRecord(overrides[id]));
      }
    });

    CUSTOM_LABS.forEach((item) => {
      const existing = mergedMap.get(item.id);
      mergedMap.set(item.id, enrichLabRecord(existing ? { ...existing, ...item } : item));
    });

    return Array.from(mergedMap.values());
  }

  function getRegisteredLabs() {
    return getAllLabs();
  }

  function getActiveLabs() {
    return getAllLabs().filter((l) => l.status === "active");
  }

  function getPackagedLab(id) {
    if (typeof id !== "string" || !/^LAB-\d{3}$/.test(id)) return null;
    // Packaged consumers must never resolve a file from an admin override or runtime registration.
    return window.KAALabCatalog150?.LABS_150?.find(lab => lab.id === id && lab.status === "active") || null;
  }

  function getLabsByCategory(catId) {
    const canonical = resolveCategoryId(catId);
    if (!canonical || canonical === "all") return getAllLabs();
    return getAllLabs().filter((l) => l.categoryId === canonical);
  }

  function getCategoryStats(catId) {
    const list = getLabsByCategory(catId);
    const total = list.length;
    const active = list.filter((l) => l.status === "active").length;
    const comingSoon = list.filter((l) => l.status === "coming-soon").length;
    const development = list.filter((l) => l.status === "development").length;
    const testing = list.filter((l) => l.status === "testing").length;
    const percent = total > 0 ? Math.round((active / total) * 1000) / 10 : 0;
    return { total, active, comingSoon, development, testing, percent };
  }

  function getStats() {
    const cats = getCategories();
    const all = getAllLabs();
    const activeCount = all.filter((l) => l.status === "active").length;
    const comingSoonCount = all.filter((l) => l.status === "coming-soon").length;
    const developmentCount = all.filter((l) => l.status === "development").length;
    const testingCount = all.filter((l) => l.status === "testing").length;
    const totalLabs = all.length;
    const progressPercent = totalLabs > 0 ? Math.round((activeCount / totalLabs) * 1000) / 10 : 0;
    return {
      totalCategories: cats.length,
      totalLabs,
      activeCount,
      comingSoonCount,
      developmentCount,
      testingCount,
      progressPercent
    };
  }

  function resolveLab(idOrLegacy) {
    if (!idOrLegacy) return null;
    const all = getAllLabs();
    return (
      all.find(
        (l) =>
          l.id === idOrLegacy ||
          l.registryId === idOrLegacy ||
          l.legacyId === idOrLegacy ||
          l.engineKey === idOrLegacy ||
          (Array.isArray(l.legacyAliases) && l.legacyAliases.includes(idOrLegacy))
      ) || null
    );
  }

  function searchLabs(query, lang = "kaa", filters = {}) {
    const q = String(query || "").trim().toLowerCase();
    const catFilter = resolveCategoryId(filters.categoryId || "all");
    const gradeFilter = filters.grade ? String(filters.grade) : "all";
    const statusFilter = filters.status ? normalizeStatusOrAll(filters.status) : "all";
    const vizFilter = filters.visualizationType || "all";

    return getAllLabs().filter((lab) => {
      if (catFilter !== "all" && lab.categoryId !== catFilter) return false;
      if (gradeFilter !== "all" && !(lab.gradeLevels || []).map(String).includes(gradeFilter)) return false;
      if (statusFilter !== "all" && lab.status !== statusFilter) return false;
      if (vizFilter !== "all" && lab.visualizationType !== vizFilter) return false;
      if (!q) return true;

      const cat = getCategoryById(lab.categoryId);
      const catNames = cat ? `${cat.kaa} ${cat.uz} ${cat.ru}` : "";
      const hay = [
        lab.id,
        lab.legacyId || "",
        lab.title.kaa || "",
        lab.title.uz || "",
        lab.title.ru || "",
        lab.description.kaa || "",
        lab.description.uz || "",
        lab.description.ru || "",
        catNames,
        (lab.tags || []).join(" "),
        lab.visualizationType || ""
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function normalizeStatusOrAll(st) {
    if (!st || st === "all") return "all";
    return normalizeStatus(st);
  }

  function notifyListeners(lab) {
    LISTENERS.forEach((fn) => {
      try {
        fn(lab);
      } catch (_) {
        // Ignore listener error
      }
    });
  }

  function registerLab(labDescriptor) {
    if (!labDescriptor || !labDescriptor.id) return false;
    const normalized = enrichLabRecord({
      version: labDescriptor.status === "active" ? "1.0.0" : null,
      status: "coming-soon",
      ...labDescriptor
    });
    const idx = CUSTOM_LABS.findIndex((l) => l.id === normalized.id);
    if (idx >= 0) CUSTOM_LABS[idx] = normalized;
    else CUSTOM_LABS.push(normalized);
    notifyListeners(normalized);
    return true;
  }

  function saveAdminLabOverride(labDescriptor) {
    if (!labDescriptor || !labDescriptor.id) return false;
    const overrides = loadOverrides();
    overrides[labDescriptor.id] = enrichLabRecord(labDescriptor);
    saveOverrides(overrides);
    notifyListeners(overrides[labDescriptor.id]);
    return true;
  }

  function resetAdminOverrides() {
    window.MathKAAStorage.removeItem(ADMIN_OVERRIDES_KEY);
    notifyListeners(null);
  }

  function exportRegistryJson() {
    return JSON.stringify(
      {
        platform: "MathKAA",
        module: "KAALab",
        exportedAt: new Date().toISOString(),
        stats: getStats(),
        categories: getCategories(),
        labs: getAllLabs()
      },
      null,
      2
    );
  }

  function onRegistryChange(fn) {
    if (typeof fn === "function") LISTENERS.push(fn);
  }

  function getDirections() {
    return getCategories();
  }

  function mountLabSafe(renderFn, fallbackEl, onError) {
    try {
      return renderFn();
    } catch (err) {
      if (typeof onError === "function") onError(err);
      if (fallbackEl) {
        const msg = String((err && err.message) || err || "Unknown lab error").replace(/</g, "&lt;");
        fallbackEl.innerHTML = `<div class="insight-box" role="alert" style="color:var(--danger); border-color:var(--danger);">KAALab ErrorHandler: ${msg}</div>`;
      }
      return null;
    }
  }

  window.CentralLabRegistry = {
    get CATEGORIES() {
      return getCategories();
    },
    get MATH_DIRECTIONS() {
      return getCategories();
    },
    registerLab,
    saveAdminLabOverride,
    resetAdminOverrides,
    exportRegistryJson,
    getCategories,
    resolveCategoryId,
    getCategoryById,
    getAllLabs,
    getRegisteredLabs,
    getActiveLabs,
    getPackagedLab,
    getLabsByCategory,
    getCategoryStats,
    getStats,
    resolveLab,
    searchLabs,
    getDirections,
    mountLabSafe,
    onRegistryChange
  };
})();
