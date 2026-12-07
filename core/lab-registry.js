/**
 * MathKAA Central Laboratory Registry (KAALab Phase 01)
 * Scalable to 15 mathematical categories and 150+ modular laboratories (LAB-001..LAB-150).
 */
(function () {
  "use strict";

  const CATEGORIES = [
    { id: "cat-01-numbers", order: 1, icon: "cat-01-numbers", color: "#2563EB", kaa: "Sanlar hám arifmetika", uz: "Sonlar va arifmetika", ru: "Числа и арифметика" },
    { id: "cat-02-fractions", order: 2, icon: "cat-02-fractions", color: "#0D9488", kaa: "Bólshekler, qatnaslar hám procentler", uz: "Kasrlar, nisbatlar va foizlar", ru: "Дроби, отношения и проценты" },
    { id: "cat-03-expressions", order: 3, icon: "cat-03-expressions", color: "#7C3AED", kaa: "Algebralıq ańlatpalar", uz: "Algebraik ifodalar", ru: "Алгебраические выражения" },
    { id: "cat-04-equations", order: 4, icon: "cat-04-equations", color: "#DB2777", kaa: "Teńlemeler hám teńsizlikler", uz: "Tenglamalar va tengsizliklar", ru: "Уравнения и неравенства" },
    { id: "cat-05-functions", order: 5, icon: "cat-05-functions", color: "#0284C7", kaa: "Funkciyalar hám grafikler", uz: "Funksiyalar va grafiklar", ru: "Функции и графики" },
    { id: "cat-06-plane-geo", order: 6, icon: "cat-06-plane-geo", color: "#059669", kaa: "Planimetriya", uz: "Planimetriya", ru: "Планиметрия" },
    { id: "cat-07-triangles", order: 7, icon: "cat-07-triangles", color: "#16A34A", kaa: "Úshmúyeshlikler hám teoremalar", uz: "Uchburchaklar va teoremalar", ru: "Треугольники и теоремы" },
    { id: "cat-08-polygons", order: 8, icon: "cat-08-polygons", color: "#D97706", kaa: "Kópmúyeshlikler hám maydanlar", uz: "Ko‘pburchaklar va yuzalar", ru: "Многоугольники и площади" },
    { id: "cat-09-circles", order: 9, icon: "cat-09-circles", color: "#0EA5E9", kaa: "Sheńber hám dóńgelek", uz: "Aylana va doira", ru: "Окружность и круг" },
    { id: "cat-10-solid-geo", order: 10, icon: "cat-10-solid-geo", color: "#9333EA", kaa: "Stereometriya (3D)", uz: "Stereometriya (3D)", ru: "Стереометрия (3D)" },
    { id: "cat-11-trigonometry", order: 11, icon: "cat-11-trigonometry", color: "#E11D48", kaa: "Trigonometriya", uz: "Trigonometriya", ru: "Тригонометрия" },
    { id: "cat-12-calculus", order: 12, icon: "cat-12-calculus", color: "#4F46E5", kaa: "Izbe-izlikler hám analiz", uz: "Ketma-ketliklar va analiz", ru: "Последовательности и анализ" },
    { id: "cat-13-stats-prob", order: 13, icon: "cat-13-stats-prob", color: "#EA580C", kaa: "Statistika hám ítimallıq", uz: "Statistika va ehtimollik", ru: "Статистика и вероятность" },
    { id: "cat-14-analytic", order: 14, icon: "cat-14-analytic", color: "#0F766E", kaa: "Analitikalıq geometriya hám túrlendiriwler", uz: "Analitik geometriya va almashtirishlar", ru: "Аналитическая геометрия и преобразования" },
    { id: "cat-15-creative", order: 15, icon: "cat-15-creative", color: "#F59E0B", kaa: "Kreativ matematika", uz: "Kreativ matematika", ru: "Креативная математика" }
  ];

  function createSoonLab(opts) {
    return {
      id: opts.id,
      categoryId: opts.categoryId || "cat-01-numbers",
      title: opts.kaa.title,
      description: opts.kaa.description,
      translations: {
        kaa: { title: opts.kaa.title, description: opts.kaa.description, badge: "Tez arada" },
        uz: { title: opts.uz.title, description: opts.uz.description, badge: "Tez orada" },
        ru: { title: opts.ru.title, description: opts.ru.description, badge: "Скоро" }
      },
      gradeLevels: opts.gradeLevels || ["5", "6"],
      difficulty: opts.difficulty || "basic",
      learningObjectives: opts.learningObjectives || { kaa: [], uz: [], ru: [] },
      componentReference: opts.componentReference || "UniversalLabEngine::Pending",
      route: `visuals/${opts.id}`,
      status: "soon",
      icon: opts.icon || "cat-01-numbers",
      version: "0.1.0",
      platforms: opts.platforms || ["geogebra", "scratch"],
      capabilities: opts.capabilities || {
        canvas: true,
        sliders: true,
        numericInputs: true,
        reset: true,
        fullscreen: true
      }
    };
  }

  const PLANNED_CATEGORY_ONE_LABS = [
    createSoonLab({
      id: "LAB-002",
      gradeLevels: ["5", "6"],
      difficulty: "basic",
      kaa: { title: "Pútin sanlar", description: "Sanlar kósherinde pútin sanlardı jaylastırıw, qarama-qarsı sanlar hám aralıqlar." },
      uz: { title: "Butun sonlar", description: "Sonlar o‘qida butun sonlarni joylashtirish, qarama-qarshi sonlar va oraliqlar." },
      ru: { title: "Целые числа", description: "Расположение целых чисел на числовой прямой, противоположные числа и промежутки." },
      learningObjectives: {
        kaa: ["Pútin sanlar toplamın (Z) túsiniw", "San kósherinde qarama-qarsı sanlardı anıqlaw"],
        uz: ["Butun sonlar to‘plamini (Z) tushunish", "Son o‘qida qarama-qarshi sonlarni aniqlash"],
        ru: ["Понимание множества целых чисел (Z)", "Определение противоположных чисел на оси"]
      }
    }),
    createSoonLab({
      id: "LAB-003",
      gradeLevels: ["5", "6"],
      difficulty: "basic",
      kaa: { title: "Oń hám teris sanlar", description: "Temperatura, bálentlik hám qarız sıyaqlı kontekstlerde teris hám oń mánisler modeli." },
      uz: { title: "Musbat va manfiy sonlar", description: "Harorat, balandlik va balans kabi kontekstlarda musbat va manfiy qiymatlar modeli." },
      ru: { title: "Положительные и отрицательные числа", description: "Моделирование положительных и отрицательных величин на примере температуры и высоты." },
      learningObjectives: {
        kaa: ["Teris sanlardıń turmıslıq mánisin talqlaw", "0 noqatına salıstırmalı jıljıwdı baqlaw"],
        uz: ["Manfiy sonlarning hayotiy ma'nosini tahlil qilish", "0 nuqtasiga nisbatan siljishni kuzatish"],
        ru: ["Анализ смысла отрицательных чисел", "Наблюдение сдвига относительно нуля"]
      }
    }),
    createSoonLab({
      id: "LAB-004",
      gradeLevels: ["6", "7"],
      difficulty: "basic",
      kaa: { title: "Sannıń moduli", description: "|x| mánisin koordinatalar basına shekemgi aralıq sıpatında geometriyaliq kórsetiw." },
      uz: { title: "Sonning moduli", description: "|x| qiymatini koordinata boshigacha bo‘lgan masofa sifatida geometrik ko‘rsatish." },
      ru: { title: "Модуль числа", description: "Геометрическая интерпретация |x| как расстояния до начала координат." },
      learningObjectives: {
        kaa: ["|x| ≥ 0 qásiyetin vizual dálillew", "|x - a| = r teńlemesin aralıq arqalı sheshiw"],
        uz: ["|x| ≥ 0 xossasini vizual isbotlash", "|x - a| = r tenglamasini masofa orqali yechish"],
        ru: ["Визуальное обоснование свойства |x| ≥ 0", "Решение |x - a| = r через расстояние"]
      }
    }),
    createSoonLab({
      id: "LAB-005",
      gradeLevels: ["5", "6"],
      difficulty: "basic",
      kaa: { title: "Sanlardı salıstırıw", description: "Xanalıq razryadlar hám san kósheri járdeminde <, =, > qatnasların analizlew." },
      uz: { title: "Sonlarni taqqoslash", description: "Xonalar va son o‘qi yordamida <, =, > munosabatlarini tahlil qilish." },
      ru: { title: "Сравнение чисел", description: "Анализ отношений <, =, > по разрядам и по положению на числовой прямой." },
      learningObjectives: {
        kaa: ["Teris hám oń sanlardı salıstırıw", "Kóp xanalı sanlardı úlken razryadtan baslap salıstırıw"],
        uz: ["Manfiy va musbat sonlarni taqqoslash", "Ko‘p xonali sonlarni katta xonadan boshlab solishtirish"],
        ru: ["Сравнение отрицательных и положительных чисел", "Поразрядное сравнение многозначных чисел"]
      }
    }),
    createSoonLab({
      id: "LAB-006",
      gradeLevels: ["5", "6"],
      difficulty: "basic",
      kaa: { title: "Arifmetikalıq ámeller", description: "Qosıw, alıw, kóbeytiw hám bóliwdiń kommutativlik, associativlik hám distributivlik qásiyetleri." },
      uz: { title: "Arifmetik amallar", description: "Qo‘shish, ayirish, ko‘paytirish va bo‘lishning o‘rin almashtirish, guruhlash va taqsimot qonunlari." },
      ru: { title: "Арифметические действия", description: "Переместительное, сочетательное и распределительное свойства действий на визуальных блоках." },
      learningObjectives: {
        kaa: ["Distributivlik a·(b+c) = a·b + a·c nızamın maydan arqalı kóriw", "Ámel tártibin qátesiz orınlaw"],
        uz: ["Taqsimot qonunini yuza modeli orqali ko‘rish", "Amallar tartibini xatosiz bajarish"],
        ru: ["Визуализация распределительного закона", "Безошибочное соблюдение порядка действий"]
      }
    }),
    createSoonLab({
      id: "LAB-007",
      gradeLevels: ["5", "6"],
      difficulty: "intermediate",
      kaa: { title: "Túp hám quramalı sanlar", description: "Eratosfen eligi, tuwrı tórtmúyeshlik faktorizaciyası hám túp kóbeytiwshilerge ajıratıw." },
      uz: { title: "Tub va murakkab sonlar", description: "Eratosfen g‘alviri, to‘g‘ri to‘rtburchak faktorizatsiyasi va tub ko‘paytuvchilarga ajratish." },
      ru: { title: "Простые и составные числа", description: "Решето Эратосфена, прямоугольная визуализация делителей и разложение на простые множители." },
      learningObjectives: {
        kaa: ["Túp sandı tek 1 hám ózine bóliniwin kóriw", "Eratosfen eligi algoritmin baqlaw"],
        uz: ["Tub son faqat 1 va o‘ziga bo‘linishini ko‘rish", "Eratosfen g‘alviri algoritmini kuzatish"],
        ru: ["Понимание простых чисел через сетку делителей", "Работа алгоритма решета Эратосфена"]
      }
    }),
    createSoonLab({
      id: "LAB-008",
      gradeLevels: ["5", "6"],
      difficulty: "basic",
      kaa: { title: "Bóliniw belgileri", description: "2, 3, 5, 9 hám 10 ǵa bóliniw belgilerin cifrlar jıyındısı hám bloklar arqalı tekseriw." },
      uz: { title: "Bo‘linish alomatlari", description: "2, 3, 5, 9 va 10 ga bo‘linish alomatlarini raqamlar yig‘indisi va bloklar orqali tekshirish." },
      ru: { title: "Признаки делимости", description: "Проверка признаков делимости на 2, 3, 5, 9 и 10 через сумму цифр и разрядные блоки." },
      learningObjectives: {
        kaa: ["3 hám 9 ǵa bóliniwdi cifrlar qosındısı menen túsindiriw", "Juplıq hám aqırǵı cifr qaǵıydasın qollanıw"],
        uz: ["3 va 9 ga bo‘linishni raqamlar yig‘indisi bilan tushuntirish", "Juftlik va oxirgi raqam qoidasini qo‘llash"],
        ru: ["Обоснование делимости на 3 и 9", "Применение признаков по последней цифре"]
      }
    }),
    createSoonLab({
      id: "LAB-009",
      gradeLevels: ["5", "6"],
      difficulty: "intermediate",
      kaa: { title: "EKUB hám EKUK", description: "Evklid algoritmi, Venn diagramması hám kesteli sıxıw arqalı EKUB/EKUK tabıw." },
      uz: { title: "EKUB va EKUK", description: "Evklid algoritmi, Venn diagrammasi va tub ajratish orqali EKUB va EKUK topish." },
      ru: { title: "НОД и НОК", description: "Нахождение НОД и НОК с помощью алгоритма Евклида и диаграмм Эйлера–Венна." },
      learningObjectives: {
        kaa: ["Ortaq bóliwshilerdi Venn diagrammasında ajıratıw", "EKUB(a,b) · EKUK(a,b) = a · b baylanısın tekseriw"],
        uz: ["Umumiy bo‘luvchilarni Venn diagrammasida ajratish", "EKUB(a,b) · EKUK(a,b) = a · b bog‘lanishini tekshirish"],
        ru: ["Выделение общих делителей на диаграмме", "Проверка тождества НОД(a,b)·НОК(a,b) = a·b"]
      }
    }),
    createSoonLab({
      id: "LAB-010",
      gradeLevels: ["5", "7", "8"],
      difficulty: "intermediate",
      kaa: { title: "Dáreje hám túbir", description: "aⁿ ósiw kestesi, kvadratlar maydanı hám √S arifmetikalıq túbirin geometriyalıq túsiniw." },
      uz: { title: "Daraja va ildiz", description: "aⁿ o‘sish jadvali, kvadrat yuzasi va √S arifmetik ildizini geometrik tushunish." },
      ru: { title: "Степень и корень", description: "Геометрический смысл степени aⁿ и квадратного корня √S через площадь квадрата." },
      learningObjectives: {
        kaa: ["n² hám n³ mánislerin maydan/kólem menen baylanıstırıw", "Kvadrat tárepi arqalı √S mánisin bahalaw"],
        uz: ["n² va n³ qiymatlarini yuza va hajm bilan bog‘lash", "Kvadrat tomoni orqali √S qiymatini baholash"],
        ru: ["Связь n² и n³ с площадью и объёмом", "Оценка √S через сторону квадрата"]
      }
    })
  ];

  const EXTRA_LABS = [...PLANNED_CATEGORY_ONE_LABS];
  const LISTENERS = [];

  function registerLab(labDescriptor) {
    if (!labDescriptor || !labDescriptor.id) return false;
    const normalized = {
      version: "1.0.0",
      status: "active",
      gradeLevels: ["5", "6"],
      difficulty: "basic",
      ...labDescriptor
    };
    const idx = EXTRA_LABS.findIndex((l) => l.id === normalized.id);
    if (idx >= 0) EXTRA_LABS[idx] = normalized;
    else EXTRA_LABS.push(normalized);

    if (
      normalized.status === "active" &&
      window.VisualLabs &&
      Array.isArray(window.VisualLabs.LAB_DEFS) &&
      !window.VisualLabs.LAB_DEFS.some((d) => d.id === normalized.id || (normalized.legacyId && d.id === normalized.legacyId))
    ) {
      window.VisualLabs.LAB_DEFS.push(normalized);
    }
    LISTENERS.forEach((fn) => {
      try {
        fn(normalized);
      } catch (_) {
        // Ignore listener error
      }
    });
    return true;
  }

  function getCategories() {
    return CATEGORIES;
  }

  function getCategoryById(catId) {
    return CATEGORIES.find((c) => c.id === catId) || null;
  }

  function getActiveLabs() {
    const core = window.VisualLabs && Array.isArray(window.VisualLabs.LAB_DEFS) ? window.VisualLabs.LAB_DEFS : [];
    const extraActive = EXTRA_LABS.filter(
      (x) => x.status === "active" && !core.some((c) => c.registryId === x.id || c.id === x.id)
    );
    return [...core, ...extraActive];
  }

  function getAllLabs() {
    const active = getActiveLabs();
    const activeIds = new Set(active.map((l) => l.registryId || l.id));
    const planned = EXTRA_LABS.filter((x) => !activeIds.has(x.id));
    return [...active, ...planned];
  }

  function getRegisteredLabs() {
    return getAllLabs();
  }

  function getLabsByCategory(catId) {
    if (!catId || catId === "all") return getAllLabs();
    return getAllLabs().filter((l) => l.categoryId === catId);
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
          (Array.isArray(l.legacyAliases) && l.legacyAliases.includes(idOrLegacy))
      ) || null
    );
  }

  function searchLabs(query, lang = "kaa") {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return getAllLabs();
    return getAllLabs().filter((lab) => {
      const tr = (lab.translations && (lab.translations[lang] || lab.translations.kaa)) || {};
      const cat = getCategoryById(lab.categoryId);
      const catLabel = cat ? `${cat.kaa} ${cat.uz} ${cat.ru}` : "";
      const hay = `${lab.id} ${lab.registryId || ""} ${lab.title || ""} ${tr.title || ""} ${tr.description || ""} ${catLabel} ${(lab.platforms || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function getDirections() {
    return CATEGORIES;
  }

  function onRegistryChange(fn) {
    if (typeof fn === "function") LISTENERS.push(fn);
  }

  /**
   * ErrorHandler + Safe mount boundary for UniversalLabLayout modules
   */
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
    CATEGORIES,
    MATH_DIRECTIONS: CATEGORIES,
    PLANNED_CATEGORY_ONE_LABS,
    registerLab,
    getCategories,
    getCategoryById,
    getAllLabs,
    getRegisteredLabs,
    getActiveLabs,
    getLabsByCategory,
    resolveLab,
    searchLabs,
    getDirections,
    mountLabSafe,
    onRegistryChange
  };
})();
