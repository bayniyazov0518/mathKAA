/**
 * MathKAA Central Module Registry
 * Single source of truth for Sidebar, Dashboard Cards, Global Search & Future Modules.
 */
(function () {
  "use strict";

  const MODULES = [
    // ---------- Core Active Modules ----------
    {
      id: "home",
      brandSuffix: "Oray",
      brandName: "KAAOray",
      group: "core",
      status: "active",
      route: "home",
      icon: "home",
      color: "#2563EB",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-home",
      version: "3.1.0",
      translations: {
        kaa: { label: "Bas bet", desc: "Interaktiv dashboard, real statistika hám tez kiriw" },
        uz: { label: "Bosh sahifa", desc: "Interaktiv dashboard, real statistika va tezkor kirish" },
        ru: { label: "Главная", desc: "Интерактивный дашборд, статистика и быстрый доступ" }
      }
    },
    {
      id: "lessons",
      brandSuffix: "Sabaq",
      brandName: "KAASabaq",
      group: "core",
      status: "active",
      route: "lessons",
      icon: "lessons",
      color: "#F59E0B",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-lessons",
      version: "3.0.0",
      translations: {
        kaa: { label: "Interaktiv sabaqlar", desc: "5–11-klass sabaqları, slaydlar hám 45 minutlıq scenariyler" },
        uz: { label: "Interaktiv darslar", desc: "5–11-sinf darslari, slaydlar va 45 daqiqalik ssenariylar" },
        ru: { label: "Интерактивные уроки", desc: "Уроки 5–11 классов, слайды и сценарии 45 минут" }
      }
    },
    {
      id: "visuals",
      brandSuffix: "Lab",
      brandName: "KAALab",
      group: "core",
      status: "active",
      route: "visuals",
      icon: "visuals",
      color: "#0D9488",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-visuals",
      version: "3.0.0",
      translations: {
        kaa: { label: "Virtual laboratoriyalar", desc: "GeoGebra, Scratch, Blockly hám Desmos interaktiv modelleri" },
        uz: { label: "Virtual laboratoriyalar", desc: "GeoGebra, Scratch, Blockly va Desmos interaktiv modellari" },
        ru: { label: "Виртуальные лаборатории", desc: "Интерактивные модели GeoGebra, Scratch, Blockly и Desmos" }
      }
    },
    {
      id: "eboard",
      brandSuffix: "Doska",
      brandName: "KAADoska",
      group: "core",
      status: "active",
      route: "eboard",
      icon: "eboard",
      color: "#16A34A",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-eboard",
      version: "4.1.0",
      translations: {
        kaa: { label: "Elektron doska", desc: "Tolıq ekranlı sızıw, geometriya, grafik hám transportir" },
        uz: { label: "Elektron doska", desc: "To‘liq ekranli chizish, geometriya, grafik va transportir" },
        ru: { label: "Электронная доска", desc: "Полноэкранная доска: черчение, графики и транспортир" }
      }
    },
    {
      id: "sat",
      brandSuffix: "Sat",
      brandName: "KAASat",
      group: "core",
      status: "active",
      route: "sat",
      icon: "sat",
      color: "#4F46E5",
      permissions: ["student", "teacher"],
      componentReference: "section-sat",
      version: "1.0.0",
      translations: {
        kaa: { label: "SAT imtixanına tayarlıq", desc: "Digital SAT Math: adaptiv testler, jeke joba, 188 soraw, grafik kalkulyator, terminler hám AI ustaz" },
        uz: { label: "SAT imtihoniga tayyorgarlik", desc: "Digital SAT Math: adaptiv testlar, shaxsiy reja, 188 savol, grafik kalkulyator, atamalar va AI ustoz" },
        ru: { label: "Подготовка к SAT", desc: "Digital SAT Math: адаптивные тесты, личный план, 188 вопросов, графический калькулятор, термины и AI-репетитор" }
      }
    },
    {
      id: "constructor",
      brandSuffix: "Sınaw",
      brandName: "KAASınaw",
      group: "core",
      status: "active",
      route: "constructor",
      icon: "constructor",
      color: "#EA580C",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-constructor",
      version: "3.0.0",
      translations: {
        kaa: { label: "Ámeliy sınawlar", desc: "Test dúziw, sorawlar banki hám juwaplardı bahalaw" },
        uz: { label: "Amaliy sinovlar", desc: "Test tuzish, savollar banki va javoblarni baholash" },
        ru: { label: "Практические задания", desc: "Создание тестов, банк вопросов и проверка ответов" }
      }
    },

    {
      id: "play",
      brandSuffix: "Oyın",
      brandName: "KAAOyın",
      group: "core",
      status: "active",
      route: "play",
      icon: "play",
      color: "#8B5CF6",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-play",
      version: "4.0.0",
      // The IDs are the ones `?game=` of modules/kaa-oyin/app opens. KAAKlass codes hold them, so they must not change.
      games: [
        { id: "tez-esap", title: { kaa: "Tez Esap", uz: "Tez Hisob", ru: "Быстрый счёт" } },
        { id: "kakuro", title: { kaa: "Matematikalıq Krossvord (Kakuro)", uz: "Matematik Krossvord (Kakuro)", ru: "Математический кроссворд (Какуро)" } },
        { id: "game-2048", title: { kaa: "2048 Sanlar", uz: "2048 Sonlar", ru: "2048 Числа" } },
        { id: "sudoku", title: { kaa: "Sudoku 9×9", uz: "Sudoku 9×9", ru: "Судоку 9×9" } },
        { id: "shaxmat", title: { kaa: "Shaxmat", uz: "Shaxmat", ru: "Шахматы" } },
        { id: "shashka", title: { kaa: "Shashka 8×8", uz: "Shashka 8×8", ru: "Шашки 8×8" } },
        { id: "domino", title: { kaa: "Domino Klassik", uz: "Domino Klassik", ru: "Домино Классик" } }
      ],
      translations: {
        kaa: { label: "Matematikalıq oyınlar", desc: "Jeti oyın: Tez Esap, Kakuro, Sudoku, 2048, shaxmat, shashka hám domino" },
        uz: { label: "Matematik o‘yinlar", desc: "Yetti o‘yin: Tez Hisob, Kakuro, Sudoku, 2048, shaxmat, shashka va domino" },
        ru: { label: "Математические игры", desc: "Семь игр: Быстрый счёт, Какуро, Судоку, 2048, шахматы, шашки и домино" }
      }
    },

    // ---------- Future Expansion Modules ----------
    {
      id: "task",
      brandSuffix: "Tapsırma",
      brandName: "KAATapsırma",
      group: "core",
      status: "active",
      route: "task",
      icon: "task",
      color: "#6366F1",
      permissions: ["teacher", "admin", "student"],
      componentReference: "section-task",
      version: "1.0.0",
      translations: {
        kaa: { label: "Tapsırmalar konstruktorı", desc: "28 tema boyınsha oflayn hám AI járdeminde A4 jumıs betleri hám variantlar dúziw" },
        uz: { label: "Topshiriqlar konstruktori", desc: "28 mavzu bo‘yicha oflayn va AI yordamida A4 ish varaqlari hamda variantlar tuzish" },
        ru: { label: "Конструктор заданий", desc: "Офлайн и AI-генератор рабочих листов A4 и вариантов по 28 темам" }
      }
    },
    {
      id: "tools",
      brandSuffix: "Qural",
      brandName: "KAAQural",
      group: "core",
      status: "active",
      route: "tools",
      icon: "tools",
      color: "#0284C7",
      permissions: ["teacher"],
      componentReference: "section-tools",
      version: "2.0.0",
      translations: {
        kaa: { label: "Muǵallim quralları", desc: "Taymer, toparǵa bóliw, matematika hám tez bahalaw quralları" },
        uz: { label: "O‘qituvchi vositalari", desc: "Taymer, guruhga bo‘lish, matematika va tezkor baholash vositalari" },
        ru: { label: "Инструменты учителя", desc: "Таймер, деление на группы, математика и экспресс-оценивание" }
      }
    },
    {
      id: "studio",
      brandSuffix: "Jarat",
      brandName: "KAAJarat",
      group: "core",
      status: "active",
      route: "studio",
      icon: "studio",
      color: "#2563EB",
      permissions: ["teacher", "admin"],
      componentReference: "section-studio",
      version: "1.0.0",
      translations: {
        kaa: { label: "Tarqatpa hám kartoshkalar", desc: "40 tema boyınsha juplaw, domino, shıǵıw bileti hám basqa tarqatpalardı tayarlap, A4 betke basıp shıǵarıw" },
        uz: { label: "Tarqatma va kartochkalar", desc: "40 mavzu bo‘yicha juftlash, domino, chiqish bileti va boshqa tarqatmalarni tayyorlab, A4 qog‘ozga chop etish" },
        ru: { label: "Раздатка и карточки", desc: "Пары, домино, билеты выхода и другие карточки по 40 темам для печати на A4" }
      }
    },
    {
      id: "formula",
      brandSuffix: "Formula",
      brandName: "KAAFormula",
      group: "core",
      status: "active",
      route: "formula",
      icon: "formula",
      color: "#2563EB",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-formula",
      version: "1.0.0",
      translations: {
        kaa: { label: "Formulalar enciklopediyası", desc: "Mektep hám olimpiada formulaları, ispatlawlar hám interaktiv esaplaǵısh" },
        uz: { label: "Formulalar ensiklopediyasi", desc: "Maktab va olimpiada formulalari, isbotlar va interaktiv kalkulyator" },
        ru: { label: "Энциклопедия формул", desc: "Школьные и олимпиадные формулы, доказательства и интерактивный калькулятор" }
      }
    },
    {
      id: "life",
      brandSuffix: "Turmıs",
      brandName: "KAATurmıs",
      group: "core",
      status: "active",
      route: "life",
      icon: "life",
      color: "#059669",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-life",
      version: "1.0.0",
      translations: {
        kaa: { label: "Turmıslıq matematika", desc: "PISA tiykarındaǵı kúndelikli ámeliy keyslar" },
        uz: { label: "Hayotiy matematika", desc: "PISA asosidagi kundalik amaliy keyslar" },
        ru: { label: "Математика в жизни", desc: "Практические жизненные кейсы формата PISA" }
      }
    },
    {
      id: "live",
      brandSuffix: "Klass",
      brandName: "KAAKlass",
      group: "core",
      status: "active",
      route: "live",
      icon: "live",
      color: "#0891B2",
      permissions: ["teacher", "student"],
      componentReference: "section-live",
      version: "1.0.0",
      translations: {
        kaa: { label: "Klass hám tapsırmalar", desc: "Klass ashıw, tapsırma beriw hám baha jurnalı" },
        uz: { label: "Sinf va topshiriqlar", desc: "Sinf ochish, topshiriq berish va baholar jurnali" },
        ru: { label: "Класс и задания", desc: "Создание классов, выдача заданий и журнал оценок" }
      }
    },
    {
      id: "library",
      brandSuffix: "Kitap",
      brandName: "KAAKitap",
      group: "future",
      status: "soon",
      route: "soon:library",
      icon: "library",
      color: "#D97706",
      permissions: ["student", "teacher"],
      componentReference: null,
      version: "planned",
      translations: {
        kaa: { label: "Elektron kitapxana", desc: "Sabaqlıqlar, formulalar hám metodikalıq qollanbalar" },
        uz: { label: "Elektron kutubxona", desc: "Darsliklar, formulalar va metodik qo‘llanmalar" },
        ru: { label: "Электронная библиотека", desc: "Учебники, справочники формул и пособия" }
      }
    },
    {
      id: "ai",
      brandSuffix: "Aqıl",
      brandName: "KAAAqıl",
      group: "core",
      status: "active",
      route: "ai",
      icon: "ai",
      color: "#2563EB",
      permissions: ["student", "teacher", "admin"],
      componentReference: "section-ai",
      version: "1.0.0",
      translations: {
        kaa: { label: "Aqıllı járdemshi", desc: "Basqıshpa-basqısh oflayn matematika sheshiwshi, vizualizator hám trenajyor" },
        uz: { label: "Aqlli yordamchi", desc: "Bosqichma-bosqich oflayn matematika yechuvchi, vizualizator va trenajyor" },
        ru: { label: "ИИ-помощник", desc: "Пошаговый офлайн-решатель задач, визуализатор и тренажёр" }
      }
    },
    {
      id: "atest",
      brandSuffix: "Atest",
      brandName: "KAAAtest",
      group: "future",
      status: "soon",
      route: "soon:atest",
      icon: "atest",
      color: "#0284C7",
      permissions: ["teacher", "admin"],
      componentReference: null,
      version: "planned",
      translations: {
        kaa: { label: "Attestaciyaǵa tayarlıq", desc: "Matematika muǵallimlerin attestaciyaǵa tayarlaw" },
        uz: { label: "Attestatsiyaga tayyorgarlik", desc: "Matematika o‘qituvchilarini attestatsiyaga tayyorlash" },
        ru: { label: "Подготовка к аттестации", desc: "Подготовка учителей математики к аттестации" }
      }
    },
    {
      id: "community",
      brandSuffix: "Jámaat",
      brandName: "KAAJámaat",
      group: "future",
      status: "soon",
      route: "soon:community",
      icon: "community",
      color: "#64748B",
      permissions: ["teacher"],
      componentReference: null,
      version: "planned",
      translations: {
        kaa: { label: "Muǵallimler jámááti", desc: "Metodikalıq tájiriybe hám avtorlıq sabaqlar almasıwı" },
        uz: { label: "O‘qituvchilar hamjamiyati", desc: "Metodik tajriba va mualliflik darslar almashinuvi" },
        ru: { label: "Сообщество учителей", desc: "Обмен методическим опытом и разработками" }
      }
    }
  ];

  function getModuleSlug(brandSuffix) {
    const map = {
      "\u00e1": "a", "\u00c1": "a",
      "\u00f3": "o", "\u00d3": "o",
      "\u00fa": "u", "\u00da": "u",
      "\u01f5": "g", "\u01f4": "g",
      "\u0144": "n", "\u0143": "n",
      "\u0131": "i", "\u00cd": "i",
      "i": "i", "I": "i"
    };
    return String(brandSuffix || "")
      .replace(/[\u00e1\u00c1\u00f3\u00d3\u00fa\u00da\u01f5\u01f4\u0144\u0143\u0131\u00cd]/g, (ch) => map[ch] || ch)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function assignModulePath(mod) {
    if (!mod.modulePath && mod.brandSuffix) {
      mod.modulePath = `modules/kaa-${getModuleSlug(mod.brandSuffix)}`;
    }
    return mod;
  }

  MODULES.forEach(assignModulePath);

  function formatBrandHtml(mod) {
    return `<span class="kaa-k">K</span><span class="kaa-a1">A</span><span class="kaa-a2">A</span>${mod.brandSuffix}`;
  }

  function registerModule(modDef) {
    if (!modDef || !modDef.id) return false;
    assignModulePath(modDef);
    const idx = MODULES.findIndex((m) => m.id === modDef.id);
    if (idx >= 0) MODULES[idx] = modDef;
    else MODULES.push(modDef);
    return true;
  }

  function getAll() {
    return MODULES;
  }

  function getById(id) {
    return MODULES.find((m) => m.id === id) || null;
  }

  window.ModuleRegistry = {
    MODULES,
    getAll,
    getById,
    registerModule,
    formatBrandHtml,
    getModuleSlug
  };
})();
