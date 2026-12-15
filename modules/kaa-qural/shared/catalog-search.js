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
    equationBalance: '<path d="M24 8v32m-9 2h18M7 16h34M12 16 5 30h14zM36 16l-7 14h14z"/><circle cx="24" cy="10" r="3"/>',
    radialOrnament: '<path d="M24 4q10 10 0 20-10-10 0-20zm0 40q-10-10 0-20 10 10 0 20zM4 24q10-10 20 0-10 10-20 0zm40 0q-10 10-20 0 10-10 20 0z"/><circle cx="24" cy="24" r="4"/>',
    questionWheel: '<circle cx="24" cy="26" r="16"/><path d="M24 10v16l14 8M24 26l-14 8M20 3h8l-4 8z"/><circle cx="24" cy="26" r="2"/>',
    probabilityDice: '<rect x="7" y="7" width="34" height="34" rx="7"/><g fill="currentColor" stroke="none"><circle cx="16" cy="16" r="2.4"/><circle cx="32" cy="16" r="2.4"/><circle cx="24" cy="24" r="2.4"/><circle cx="16" cy="32" r="2.4"/><circle cx="32" cy="32" r="2.4"/></g>',
    probabilityCoin: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="13"/><path d="M19 29h10m-5 0V18l-4 3"/>',
    decimalBlocks: '<rect x="5" y="6" width="23" height="23" rx="2"/><path d="M5 14h23M5 21h23M13 6v23M20 6v23"/><rect x="33" y="6" width="9" height="23" rx="2"/><path d="M33 14h9m-9 7h9"/><rect x="33" y="34" width="9" height="9" rx="2"/>',
    soroban: '<rect x="5" y="6" width="38" height="36" rx="5"/><path d="M5 20h38M14 8v32m10-32v32m10-32v32"/><path d="m9 14 5-3 5 3-5 3zm10 14 5-3 5 3-5 3zm10 7 5-3 5 3-5 3z"/>',
    unitCircle: '<circle cx="24" cy="24" r="17"/><path d="M3 24h42M24 3v42m0-21 12-12v12"/><circle cx="36" cy="12" r="2.5"/>'
  };
  const displayOrder = new Map(CATEGORIES.flatMap(category => (global.KAA_TOOLS ?? [])
    .filter(tool => tool.status === "active" && tool.category === category.id)
    .sort((a, b) => a.number - b.number))
    .map((tool, index) => [tool.id, index + 1]));
  const displayNumber = id => displayOrder.has(id) ? String(displayOrder.get(id)).padStart(2, "0") : "";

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
        ...(tool.searchAliases ?? []), ...Object.values(tool.title ?? {}), ...Object.values(categoryLabels)].join(" "));
      return terms.every(term => {
        if (!term.startsWith("#")) return text.includes(term);
        return /^#\d{1,2}$/.test(term) && displayOrder.get(tool.id) === Number(term.slice(1));
      });
    });
  }

  global.KAAQuralSearch = { categories: CATEGORIES, colors: COLORS, labels, icon, filter, toolPaths, displayOrder, displayNumber, favoriteKey, historicalFavorites };
})(globalThis);
