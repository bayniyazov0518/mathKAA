(function (global) {
  "use strict";
  const COLORS = ["#2563EB", "#0D9488", "#D97706", "#7C3AED", "#DB2777", "#0891B2"];
  const CATEGORIES = [
    { id: 0, icon: "timer", labels: { kaa: "Sabaqtı basqarıw", uz: "Darsni boshqarish", ru: "Управление уроком" } },
    { id: 1, icon: "calculator", labels: { kaa: "Matematikalıq qurallar", uz: "Matematik vositalar", ru: "Математические инструменты" } },
    { id: 2, icon: "compass", labels: { kaa: "Geometriyalıq qurallar", uz: "Geometrik vositalar", ru: "Геометрические инструменты" } },
    { id: 3, icon: "check", labels: { kaa: "Formativ bahalaw", uz: "Formativ baholash", ru: "Формативное оценивание" } },
    { id: 4, icon: "focus", labels: { kaa: "Dıqqattı basqarıw", uz: "Diqqatni boshqarish", ru: "Управление вниманием" } },
    { id: 5, icon: "cube", labels: { kaa: "Kreativ qurallar", uz: "Kreativ vositalar", ru: "Творческие инструменты" } }
  ];
  const labels = {
    kaa: { clear: "Izlewdi tazalaw", count: "Nátiyje", status: "Jaǵdayı", history: "Burınǵı súyikli qurallar" },
    uz: { clear: "Qidiruvni tozalash", count: "Natija", status: "Holati", history: "Avvalgi sevimli vositalar" },
    ru: { clear: "Очистить поиск", count: "Результаты", status: "Статус", history: "Прежние избранные инструменты" }
  };
  const paths = {
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    clear: '<path d="m6 6 12 12M18 6 6 18"/>',
    all: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      paths[name] + '</svg>';
  }

  const toolPaths = {
    soroban: '<rect x="5" y="6" width="38" height="36" rx="5"/><path d="M5 20h38M14 8v32m10-32v32m10-32v32"/><path d="m9 14 5-3 5 3-5 3zm10 14 5-3 5 3-5 3zm10 7 5-3 5 3-5 3z"/>',
    unitCircle: '<circle cx="24" cy="24" r="17"/><path d="M3 24h42M24 3v42m0-21 12-12v12"/><circle cx="36" cy="12" r="2.5"/>'
  };
  const favoriteKey = tool => tool.favoriteKey || tool.id;
  const historicalFavorites = ids => Object.values(global.KAAQuralLegacyTools ?? {}).filter(tool => ids.includes(tool.id));

  function normalize(value) {
    return value.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "")
      .replace(/ı/g, "i").replace(/['’ʻʼ‘]/g, "")
      .replace(/[‐‑‒–—−]/g, "-").trim().replace(/\s+/g, " ");
  }

  function filter(tools, { search, category, status, favOnly, favorites }) {
    const query = normalize(search).replace(/\bqr\s*-?\s*(\d{3})\b/g, "qr$1");
    const terms = query ? query.split(" ") : [];
    const favoriteIds = new Set(favorites);
    return tools.filter(tool => {
      if ((category !== "all" && String(tool.category) !== category) ||
          (status !== "all" && tool.status !== status) ||
          (favOnly && !favoriteIds.has(favoriteKey(tool)))) return false;
      if (!terms.length) return true;
      const categoryLabels = CATEGORIES.find(cat => cat.id === tool.category)?.labels ?? {};
      const text = normalize([tool.id, tool.id.replace("-", ""), tool.name,
        ...Object.values(tool.title ?? {}), ...Object.values(categoryLabels)].join(" "));
      return terms.every(term => text.includes(term));
    });
  }

  global.KAAQuralSearch = { categories: CATEGORIES, colors: COLORS, labels, icon, filter, toolPaths, favoriteKey, historicalFavorites };
})(globalThis);
