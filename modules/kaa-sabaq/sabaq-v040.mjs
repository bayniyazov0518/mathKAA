/**
 * MathKAA — KAASabaq Professional v0.4.0 Platform Controller (modules/kaa-sabaq/sabaq-v040.mjs)
 * Integrates the Universal Lesson Engine (6 chapters, 37 main lessons, 529 slides, KAA/UZ/RU)
 * into #section-lessons and dedicated #kaasabaqPlayerOverlay using window.MathKAAStorage
 * and trusted window.MathKAALessonHostV1 module bridges (KAADoska, KAAQural, KAALab).
 */

import { writeMathText } from "./engine/math-notation.mjs";
import { LessonLoader } from "./engine/loader.mjs";
import { createValidator } from "./engine/validator.mjs";
import { LessonEngine } from "./engine/lesson-engine.mjs";
import { LessonState } from "./engine/state.mjs";
import { ui } from "./engine/renderer.mjs";
import { createLessonHostAdapter } from "./host-adapter.mjs";

const $ = (id) => document.getElementById(id);

const strings = {
  kaa: {
    title: "Interaktiv sabaqlar kitapxanası",
    desc: "Sabaqlıq tiykarında tayarlanǵan prezentaciyalar. Klasstı, baptı hám temanı tańlań.",
    publicDesc: "MathKAA original interaktiv matematika prezentaciyaları. Klasstı, baptı hám temanı tańlań.",
    private: "v0.5.9 · Jeke sınaq nusqası",
    publicMode: "v0.5.9 · Ashıq kitapxana",
    chapters: "Baplar",
    topics: "Temalar",
    grade: "Klass",
    part: "Bólim",
    subject: "Pán",
    math: "Matematika",
    algebra: "Algebra",
    geometry: "Geometriya",
    search: "Tema, bet yamasa ID izlew",
    publicSearch: "Tema yamasa ID izlew",
    filter: "Jaǵdayı",
    all: "Barlıǵı",
    draft: "Tayar (v0.5.9)",
    approved: "Tastıyıqlanǵan (v0.5.9)",
    soon: "Tez arada",
    start: "Ashıw",
    info: "Maǵlıwmat",
    resume: "Dawam etiw",
    slide: "Slayd",
    pages: "betler",
    empty: "Tema tabılmadı.",
    unavailable: "Bul bólimniń sabaqları ele tayarlanbaǵan.",
    preview: "Bul tema katalogqa kirgizilgen, biraq prezentaciyası ele tayar emes.",
    planned: "Rejelestirilgen modeller",
    back: "← Katalog",
    overview: "▦ Slaydlar",
    fullscreen: "Tolıq ekran",
    theme: "Tema reńi",
    close: "Jabıw",
    rights: "Járiyalaw huqıqları tastıyıqlanǵanǵa shekem jeke lokal rejimde qollanıladı.",
    error: "Júklewde qáte",
    none: "Model belgilenbegen",
    topicWord: "tema",
    slideWord: "slayd",
    languages: "KAA · UZ · RU",
    partWord: "bólim",
    returnBtn: "← Sabaqqa qaytıw",
    dismissReturn: "Jabıw"
  },
  uz: {
    title: "Interaktiv darslar kutubxonasi",
    desc: "Darslik asosida tayyorlangan taqdimotlar. Sinf, bob va mavzuni tanlang.",
    publicDesc: "MathKAA original interaktiv matematika taqdimotlari. Sinf, bob va mavzuni tanlang.",
    private: "v0.5.9 · Shaxsiy sinov nusxasi",
    publicMode: "v0.5.9 · Ochiq kutubxona",
    chapters: "Boblar",
    topics: "Mavzular",
    grade: "Sinf",
    part: "Qism",
    subject: "Fan",
    math: "Matematika",
    algebra: "Algebra",
    geometry: "Geometriya",
    search: "Mavzu, bet yoki ID izlash",
    publicSearch: "Mavzu yoki ID izlash",
    filter: "Holati",
    all: "Barchasi",
    draft: "Tayyor (v0.5.9)",
    approved: "Tasdiqlangan (v0.5.9)",
    soon: "Tez orada",
    start: "Ochish",
    info: "Ma’lumot",
    resume: "Davom etish",
    slide: "Slayd",
    pages: "betlar",
    empty: "Mavzu topilmadi.",
    unavailable: "Bu qism darslari hali tayyorlanmagan.",
    preview: "Mavzu katalogga kiritilgan, lekin taqdimoti hali tayyor emas.",
    planned: "Rejalashtirilgan modellar",
    back: "← Katalog",
    overview: "▦ Slaydlar",
    fullscreen: "To‘liq ekran",
    theme: "Rang mavzusi",
    close: "Yopish",
    rights: "Nashr huquqlari tasdiqlangunga qadar shaxsiy lokal rejimda qo‘llaniladi.",
    error: "Yuklashda xato",
    none: "Model belgilanmagan",
    topicWord: "mavzu",
    slideWord: "slayd",
    languages: "KAA · UZ · RU",
    partWord: "qism",
    returnBtn: "← Darsga qaytish",
    dismissReturn: "Yopish"
  },
  ru: {
    title: "Библиотека интерактивных уроков",
    desc: "Презентации по учебнику. Выберите класс, главу и тему.",
    publicDesc: "Авторские интерактивные презентации MathKAA. Выберите класс, главу и тему.",
    private: "v0.5.9 · Закрытая тестовая версия",
    publicMode: "v0.5.9 · Открытая библиотека",
    chapters: "Главы",
    topics: "Темы",
    grade: "Класс",
    part: "Часть",
    subject: "Предмет",
    math: "Математика",
    algebra: "Алгебра",
    geometry: "Геометрия",
    search: "Поиск темы, страницы или ID",
    publicSearch: "Поиск темы или ID",
    filter: "Статус",
    all: "Все",
    draft: "Готово (v0.5.9)",
    approved: "Опубликовано (v0.5.9)",
    soon: "Скоро",
    start: "Открыть",
    info: "Информация",
    resume: "Продолжить",
    slide: "Слайд",
    pages: "стр.",
    empty: "Темы не найдены.",
    unavailable: "Уроки этой части ещё не подготовлены.",
    preview: "Тема внесена в каталог, но презентация ещё не готова.",
    planned: "Запланированные модели",
    back: "← Каталог",
    overview: "▦ Слайды",
    fullscreen: "Полный экран",
    theme: "Цветовая тема",
    close: "Закрыть",
    rights: "До подтверждения прав публикации используется только в закрытом локальном режиме.",
    error: "Ошибка загрузки",
    none: "Модели не указаны",
    topicWord: "тем",
    slideWord: "слайдов",
    languages: "KAA · UZ · RU",
    partWord: "часть",
    returnBtn: "← Вернуться к уроку",
    dismissReturn: "Закрыть"
  }
};

const moduleText = {
  kaa: {
    title: "Sabaq quralları",
    unconnected: "Modul adapteri tabılmadı.",
    resources: "Temaǵa sáykes resurslar",
    returnHint: "Sabaq ornı, slayd, til, reń teması, model hám ashılǵan juwap jaǵdayı saqlanadı.",
    failed: "Moduldı ashıw tastıyıqlanbadı.",
    soonTag: "Tez arada"
  },
  uz: {
    title: "Dars vositalari",
    unconnected: "Modul adapteri topilmadi.",
    resources: "Mavzuga mos resurslar",
    returnHint: "Dars, slayd, til, mavzu, model va ochilgan javob holati saqlanadi.",
    failed: "Modulni ochish tasdiqlanmadi.",
    soonTag: "Tez orada"
  },
  ru: {
    title: "Инструменты урока",
    unconnected: "Адаптер модуля не найден.",
    resources: "Ресурсы по теме",
    returnHint: "Урок, слайд, язык, тема, состояние модели и открытых ответов сохраняются.",
    failed: "Открытие модуля не подтверждено.",
    soonTag: "Скоро"
  }
};

const BRIDGE_MODULES = ["KAADoska", "KAAQural", "KAALab"];
const LAST_LESSON_KEY = "mathkaa.sab003.preview.lastLesson";
const PILOT_ID = "G05-P01-C01-P004";
const DATA_BASE = new URL("./data/", import.meta.url);

let locale = "kaa";
let theme = "light";
let grade = 5;
let part = 1;
let chapter = null;
let subject = "algebra";
let status = "all";
let query = "";
let map = null;
let registry = null;
let manifest = null;
let validate = null;
let bootLoader = null;
let packages = null;
let pageUnloading = false;
let engine = null;
let loadedLessons = [];
let resumeId = null;
let activeId = null;
let focusReturn = null;
let dialogReturn = null;
let dialogType = null;
let dialogTopic = null;
let busy = false;
let modalOpen = false;
let suspendedForHandoff = false;
let lastSlideId = null;
let syncingFromShell = false;

const t = () => strings[locale] || strings.kaa;
const l = (v) => v?.[locale] ?? v?.kaa ?? "";
const getStorage = () => {
  try {
    return window.MathKAAStorage || window.localStorage;
  } catch {
    return null;
  }
};

function getShellLocale() {
  const raw = window.MathKAAShell?.getLanguage?.() || document.documentElement.lang || "kaa";
  return strings[raw] ? raw : "kaa";
}

function getShellTheme() {
  const raw = window.MathKAAShell?.getTheme?.() || document.documentElement.dataset.theme || "light";
  return raw === "dark" ? "dark" : "light";
}

function el(tag, text = "", cls = "", parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  if (parent) parent.append(node);
  return node;
}

function button(text, fn, parent, cls = "") {
  const b = el("button", text, cls, parent);
  b.type = "button";
  b.onclick = fn;
  return b;
}

function selectedButton(text, on, fn, parent, cls = "") {
  const b = button(text, fn, parent, cls);
  b.setAttribute("aria-pressed", String(on));
  return b;
}

function opts(select, items, value) {
  if (!select) return;
  select.replaceChildren();
  for (const [v, n] of items) {
    const o = el("option", n, "", select);
    o.value = v;
  }
  select.value = value;
}

function isPublicCatalog() {
  return manifest?.rightsStatus === "original_mathkaa_public_verified";
}

function isPublishedStatus(statusValue) {
  return statusValue === "approved" || statusValue === "active" || statusValue === "draft";
}

function pages(a) {
  return a.join("–") + " " + t().pages;
}

function available(topic) {
  const entry = manifest?.lessons?.[topic.id];
  return Boolean(entry && isPublishedStatus(entry.publication) && entry.rights !== "restricted_rights");
}

async function exitOverlayFullscreen() {
  const overlay = $("kaasabaqPlayerOverlay");
  overlay?.classList.remove("is-fullscreen");
  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen();
    } catch {
      /* ignore */
    }
  }
}

function updateReturnBanner() {
  const banner = $("kaasabaqReturnBanner");
  if (!banner) return;
  const handoff = hostAdapter.getActiveHandoff();
  if (!handoff) {
    banner.hidden = true;
    return;
  }
  const lesson = loadedLessons.find((item) => item.id === handoff.lessonId);
  const slideIdx = lesson ? lesson.slides.findIndex((s) => s.slideId === handoff.slideId) : -1;
  const a = strings[locale] || strings.kaa;
  const metaEl = $("ks-return-meta");
  const btnEl = $("ks-return-btn");
  const dismissEl = $("ks-return-dismiss");
  if (metaEl && lesson) {
    metaEl.textContent = `${l(lesson.titles)} · ${a.slide} ${slideIdx + 1}/${lesson.slides.length}`;
  }
  if (btnEl) btnEl.textContent = a.returnBtn;
  if (dismissEl) {
    dismissEl.title = a.dismissReturn;
    dismissEl.setAttribute("aria-label", a.dismissReturn);
  }
  banner.hidden = false;
}

const hostAdapter = createLessonHostAdapter({
  getLessonById: (id) => loadedLessons.find((item) => item.id === id) || null,
  getModuleRegistry: () => window.ModuleRegistry,
  getLabRegistry: () => window.CentralLabRegistry,
  getToolsList: () => window.KAA_TOOLS,
  getShell: () => window.MathKAAShell,
  getLabCatalogUI: () => window.KAALabCatalogUI,
  getQuralHost: () => window.KAAQuralHost,
  getQuralCatalog: () => window.KAAQuralCatalog,
  onSuspendLesson: async () => {
    await exitOverlayFullscreen();
    suspendedForHandoff = true;
    const overlay = $("kaasabaqPlayerOverlay");
    if (overlay) overlay.hidden = true;
    document.body.style.overflow = "";
  },
  onResumeLesson: async (snapshot) => {
    suspendedForHandoff = false;
    locale = snapshot.locale;
    theme = snapshot.theme;
    const info = manifest?.lessons?.[snapshot.lessonId];
    if (!info) return;
    if (!engine?.state || engine.state.lesson.id !== snapshot.lessonId) {
      const pkg = await packages.load(info.path);
      engine?.destroy();
      engine = new LessonEngine({
        root: $("ks-slide"),
        validate,
        storage: getStorage(),
        onRender: updatePlayer
      });
      engine.mount(pkg, snapshot.lessonId);
    }
    engine.state.goId(snapshot.slideId);
    engine.state.locale(snapshot.locale);
    engine.state.theme(snapshot.theme);
    if (snapshot.reveal > 0) {
      engine.state.value.reveal[snapshot.slideId] = snapshot.reveal;
    } else {
      delete engine.state.value.reveal[snapshot.slideId];
    }
    if (snapshot.modelState !== null) {
      engine.state.value.models[snapshot.slideId] = structuredClone(snapshot.modelState);
    } else {
      delete engine.state.value.models[snapshot.slideId];
    }
    activeId = snapshot.lessonId;
    resumeId = snapshot.lessonId;
    engine.refresh();
    const overlay = $("kaasabaqPlayerOverlay");
    if (overlay) {
      overlay.hidden = false;
      overlay.scrollTop = 0;
    }
    document.body.style.overflow = "hidden";
    $("ks-slide")?.focus({ preventScroll: true });
    window.kaasabaqEngine = engine;
    updateReturnBanner();
  }
});

window.MathKAALessonHostV1 = Object.freeze({
  openModule: (ctx) => hostAdapter.openModule(ctx)
});

function updateChrome() {
  const a = t();
  if ($("ks-player-locale")) {
    $("ks-player-locale").value = locale;
    $("ks-player-locale").setAttribute("aria-label", "KAA / UZ / RU");
  }
  if ($("ks-player-theme")) {
    $("ks-player-theme").title = a.theme;
    $("ks-player-theme").setAttribute("aria-label", a.theme);
    $("ks-player-theme").textContent = theme === "dark" ? "☀️" : "🌙";
  }
  if ($("ks-modal-close")) {
    $("ks-modal-close").setAttribute("aria-label", a.close);
  }
  updateReturnBanner();
}

function setLocale(nextLocale, notifyShell = true) {
  if (!strings[nextLocale]) return;
  locale = nextLocale;
  if (notifyShell && !syncingFromShell && window.MathKAAShell?.getLanguage?.() !== nextLocale) {
    window.MathKAAShell?.setLanguage?.(nextLocale);
  }
  if (engine?.state && !suspendedForHandoff) {
    if (engine.state.value.locale !== nextLocale) {
      engine.action("locale", nextLocale);
    }
  }
  renderCatalog();
  if (modalOpen && dialogType === "info" && dialogTopic) {
    renderInfo(dialogTopic);
  } else if (modalOpen && dialogType === "overview" && engine?.state) {
    renderOverview();
  }
  updateChrome();
}

function setTheme(nextTheme, notifyShell = true) {
  if (!["light", "dark"].includes(nextTheme)) return;
  theme = nextTheme;
  if (notifyShell && !syncingFromShell && window.MathKAAShell?.getTheme?.() !== nextTheme) {
    window.MathKAAShell?.setTheme?.(nextTheme);
  }
  if (engine?.state && !suspendedForHandoff) {
    if (engine.state.value.theme !== nextTheme) {
      engine.action("theme", nextTheme);
    }
  }
  updateChrome();
}

function renderCatalog() {
  if (!map || !$("kaasabaqV040Catalog")) return;
  const a = t();
  const publicMode = isPublicCatalog();
  const slideTotal = loadedLessons.reduce((sum, item) => sum + (item.slides?.length || 0), 0);
  const publishedCount = loadedLessons.length;
  const rightsLimited =
    publishedCount === 0 &&
    manifest?.rightsStatus === "restricted_textbook_content_excluded_pending_clearance";
  const statusLabel = publicMode ? a.approved : a.draft;
  $("ks-catalog-title").textContent = a.title;
  $("ks-catalog-desc").textContent = publicMode ? a.publicDesc : a.desc;
  $("ks-hero-meta").replaceChildren(
    ...[
      `${publishedCount} ${a.topicWord} · ${slideTotal} ${a.slideWord}`,
      `${publishedCount} · ${statusLabel}`,
      a.languages,
      rightsLimited ? a.rights : publicMode ? a.publicMode : a.private
    ].map((x) => el("span", x))
  );
  $("ks-grade-label").textContent = a.grade;
  $("ks-part-label").textContent = a.part;
  $("ks-subject-label").textContent = a.subject;
  $("ks-search-label").textContent = publicMode ? a.publicSearch : a.search;
  $("ks-search").placeholder = publicMode ? a.publicSearch : a.search;
  $("ks-filter-label").textContent = a.filter;
  $("ks-chapters-title").textContent = a.chapters;
  $("ks-topics-title").textContent = a.topics;
  opts($("ks-status-filter"), [["all", a.all], ["draft", statusLabel], ["soon", a.soon]], status);

  const gradesEl = $("ks-grades");
  gradesEl.replaceChildren();
  for (let g = 5; g <= 11; g++) {
    const gradeReady = Array.isArray(map?.topics) && map.topics.some((item) => item.grade === g && available(item));
    selectedButton(
      String(g),
      g === grade,
      () => {
        if (grade !== g) {
          grade = g;
          part = 1;
          chapter = null;
        }
        renderCatalog();
      },
      gradesEl
    ).setAttribute("aria-label", `${a.grade} ${g}${gradeReady ? "" : " · " + a.soon}`);
  }

  const partsEl = $("ks-parts");
  partsEl.replaceChildren();
  for (let p = 1; p <= 2; p++) {
    selectedButton(
      `${p} · ${a.partWord}`,
      p === part,
      () => {
        part = p;
        chapter = null;
        renderCatalog();
      },
      partsEl
    );
  }

  $("ks-subject-wrap").hidden = grade < 7;
  opts($("ks-subject"), [["algebra", a.algebra], ["geometry", a.geometry]], subject);

  renderLists();
  renderContinue();
  updateChrome();
}

function renderContinue() {
  const card = $("ks-continue-card");
  if (!card) return;
  const a = t();
  const store = getStorage();
  const candidates = loadedLessons
    .map((lesson) => new LessonState(lesson, store))
    .filter((s) => {
      try {
        return store?.getItem(s.key) != null;
      } catch {
        return false;
      }
    });
  const last = candidates.find((s) => s.lesson.id === resumeId) || candidates[0];
  card.hidden = !last;
  if (!last) return;
  resumeId = last.lesson.id;
  $("ks-continue-label").textContent = a.resume;
  $("ks-continue-title").textContent = l(last.lesson.titles);
  $("ks-continue-meta").textContent = `${a.slide} ${last.index + 1} / ${last.lesson.slides.length} · ${
    isPublicCatalog() ? last.lesson.id : pages(last.lesson.printedPages)
  }`;
  $("ks-continue-btn").textContent = a.resume;
}

function renderLists() {
  const a = t();
  const partPrefix = `G${String(grade).padStart(2, "0")}-P0${part}-`;
  const chapters = Array.isArray(map?.chapters)
    ? map.chapters.filter((ch) => ch.chapterId.startsWith(partPrefix))
    : [];
  const loaded = chapters.length > 0;
  $("ks-chapter-count").textContent = String(chapters.length);
  const c = $("ks-chapters");
  c.replaceChildren();
  if (loaded) {
    selectedButton(a.all, chapter === null, () => {
      chapter = null;
      renderLists();
    }, c, "chapter");
    for (const x of chapters) {
      const b = selectedButton("", chapter === x.chapterId, () => {
        chapter = x.chapterId;
        renderLists();
      }, c, "chapter");
      el("span", String(x.chapterNumber).padStart(2, "0"), "chapter-no", b);
      const d = el("span", l(x.titles), "chapter-text", b);
      el("small", isPublicCatalog() ? `${x.mainTopicCount} ${a.topicWord}` : `${x.mainTopicCount} · ${pages(x.printedPageRange)}`, "", d);
    }
  }

  const q = query.trim().toLocaleLowerCase();
  const list = loaded
    ? map.topics.filter(
        (x) =>
          x.chapterId.startsWith(partPrefix) &&
          (!chapter || x.chapterId === chapter) &&
          (!q ||
            [
              x.id,
              ...Object.values(x.titles),
              pages(x.printedPages),
              ...Array.from({ length: x.printedPages[1] - x.printedPages[0] + 1 }, (_, i) => String(x.printedPages[0] + i))
            ]
              .join(" ")
              .toLocaleLowerCase()
              .includes(q)) &&
          (status === "all" || (status === "draft") === available(x))
      )
    : [];

  $("ks-topic-count").textContent = String(list.length);
  const dest = $("ks-topics");
  dest.replaceChildren();
  if (!list.length) {
    const rightsLimited =
      loaded &&
      map.topics.length === 0 &&
      manifest?.rightsStatus === "restricted_textbook_content_excluded_pending_clearance";
    el("div", loaded ? (rightsLimited ? a.rights : a.empty) : a.unavailable, "empty", dest);
    return;
  }

  for (const x of list) {
    const ch = chapters.find((item) => item.chapterId === x.chapterId);
    const row = el("div", "", "topic", dest);
    el("div", `${ch.chapterNumber}.${x.topicOrder}`, "topic-icon", row);
    const content = el("div", "", "", row);
    el("h3", l(x.titles), "", content);
    const meta = el("div", "", "meta-line", content);
    if (!isPublicCatalog()) el("span", pages(x.printedPages), "", meta);
    el("span", x.id, "", meta);
    const statusLabel = isPublicCatalog() ? a.approved : a.draft;
    el("span", available(x) ? statusLabel : a.soon, available(x) ? "tag draft" : "tag", meta);
    const b = button(
      available(x) ? a.start + " →" : a.info,
      () => (available(x) ? openLesson(x.id, b) : openInfo(x, b)),
      row,
      available(x) ? "primary" : ""
    );
    b.dataset.topic = x.id;
  }
}

function showModal(kind, origin) {
  const modal = $("kaasabaqModal");
  if (!modal) return;
  dialogType = kind;
  dialogReturn = origin;
  modalOpen = true;
  if (!modal.open) modal.showModal();
  $("ks-modal-close")?.focus();
}

function renderInfo(x) {
  const a = t();
  $("ks-modal-title").textContent = l(x.titles);
  const b = $("ks-modal-body");
  b.replaceChildren();
  el("p", isPublicCatalog() ? x.id : `${x.id} · ${pages(x.printedPages)}`, "note", b);
  el("p", a.preview, "", b);
  el("h3", a.planned, "", b);
  const ul = el("ul", "", "", b);
  for (const mid of x.primaryModels || []) el("li", mid, "", ul);
  if (!ul.children.length) el("li", a.none, "", ul);
  el("p", a.rights, "note", b);
}

function openInfo(x, originBtn) {
  dialogTopic = x;
  renderInfo(x);
  showModal("info", originBtn);
}

function renderOverview() {
  const a = t();
  const s = engine.state;
  $("ks-modal-title").textContent = a.overview;
  const b = $("ks-modal-body");
  b.replaceChildren();
  const g = el("div", "", "overview-grid", b);
  s.lesson.slides.forEach((x, i) => {
    const z = button(
      "",
      () => {
        $("kaasabaqModal")?.close();
        engine.action("go", i);
        $("ks-slide")?.focus({ preventScroll: true });
      },
      g
    );
    z.setAttribute("aria-current", String(i === s.index));
    el("b", String(i + 1).padStart(2, "0"), "", z);
    writeMathText(el("span", "", "", z), l(x.i18n.heading));
  });
}

function openOverview() {
  if (!engine?.state || modalOpen) return;
  renderOverview();
  showModal("overview", $("ks-overview"));
}

function updateModuleBar() {
  const a = moduleText[locale] || moduleText.kaa;
  const bar = $("ks-lesson-module-bar");
  if (!bar) return;
  bar.setAttribute("aria-label", a.title);
  $("ks-module-label").textContent = a.title;
  for (const mod of BRIDGE_MODULES) {
    const b = $("open-" + mod);
    if (!b) continue;
    b.title = mod + " · " + a.title;
    b.setAttribute("aria-label", mod);
  }
}

function updatePlayer(s) {
  const overlay = $("kaasabaqPlayerOverlay");
  if (lastSlideId !== s.slide.slideId) {
    lastSlideId = s.slide.slideId;
    if (overlay) overlay.scrollTop = 0;
    const stageEl = overlay?.querySelector(".player-stage");
    if (stageEl) stageEl.scrollTop = 0;
  }
  locale = s.value.locale;
  theme = s.value.theme;
  updateChrome();

  const a = t();
  const u = ui[locale] || ui.kaa;
  $("ks-back").textContent = a.back;
  $("ks-player-title").textContent = l(s.lesson.titles);
  $("ks-player-meta").textContent = `${s.lesson.grade} · ${a.grade} / ${s.lesson.part} · ${a.partWord} / ${
    isPublicCatalog() ? s.lesson.id : pages(s.lesson.printedPages)
  }`;
  $("ks-count").textContent = `${s.index + 1} / ${s.lesson.slides.length}`;
  const pct = Math.round((100 * (s.index + 1)) / s.lesson.slides.length);
  $("ks-progress").style.setProperty("--progress", `${pct}%`);
  $("ks-progress").setAttribute("aria-valuenow", String(pct));
  $("ks-prev").disabled = s.index === 0;
  $("ks-next").disabled = s.index === s.lesson.slides.length - 1;
  const isPart2 = s.lesson.grade >= 6 || s.lesson.part === 2 || s.lesson.id.startsWith("G05-P02-");
  overlay?.classList.toggle("ks-focused-part2", isPart2);
  $("ks-prev").textContent = "← " + u.back;
  $("ks-next").textContent = u.next + " →";
  $("ks-overview").textContent = a.overview;
  $("ks-overview").hidden = isPart2;
  $("ks-reveal").textContent = u.reveal;
  $("ks-reset").textContent = u.reset;
  $("ks-fullscreen").title = a.fullscreen;
  $("ks-fullscreen").setAttribute("aria-label", a.fullscreen);
  updateModuleBar();
  $("ks-reveal").disabled = !(
    s.slide.revealSteps?.length ||
    s.slide.interactiveItems?.length ||
    s.slide.mathData.pairItems ||
    s.slide.mathData.exercise2_digitsToWords
  );
  $("ks-reset").disabled = !(s.slide.model || !$("ks-reveal").disabled);
}

function getResourceTitle(mod, resourceId) {
  if (mod === "KAALab") {
    const lab = window.CentralLabRegistry?.resolveLab?.(resourceId);
    return lab?.title?.[locale] || lab?.title?.kaa || "";
  }
  if (mod === "KAAQural") {
    const tool = (window.KAA_TOOLS || []).find((item) => item.id === resourceId);
    if (!tool) return "";
    const ttl = tool.title?.[locale] || tool.title?.kaa || "";
    return tool.name ? `${tool.name} — ${ttl}` : ttl;
  }
  return "";
}

async function openModuleDialog(mod, origin) {
  if (!engine?.state || !BRIDGE_MODULES.includes(mod) || modalOpen) return;
  const s = engine.state;
  const ctx = {
    version: 1,
    module: mod,
    lessonId: s.lesson.id,
    slideId: s.slide.slideId,
    locale: s.value.locale,
    theme: s.value.theme,
    modelState: structuredClone(s.value.models[s.slide.slideId] ?? null),
    reveal: s.value.reveal[s.slide.slideId] || 0
  };
  s.save();

  const a = moduleText[locale] || moduleText.kaa;
  const topic = map.topics.find((x) => x.id === ctx.lessonId);
  const linked = (mod === "KAALab" ? topic?.linkedLabs : mod === "KAAQural" ? topic?.linkedTools : []) || [];

  const body = $("ks-modal-body");
  $("ks-modal-title").textContent = mod;
  body.replaceChildren();

  const adapter = window.MathKAALessonHostV1;
  const allowed = typeof adapter?.openModule === "function";
  el("p", allowed ? a.returnHint : a.unconnected, "note", body);

  if (linked.length) {
    el("h3", a.resources, "", body);
    for (const x of linked) {
      const line = el("div", "", "module-resource", body);
      const metaBox = el("div", "", "module-resource-meta", line);
      el("strong", x.id, "", metaBox);
      const resTitle = getResourceTitle(mod, x.id);
      if (resTitle) el("small", resTitle, "", metaBox);

      const isLiveActive = hostAdapter.isResourceActive(mod, x.id);
      if (allowed && isLiveActive) {
        const launchBtn = button(t().start, () => launch(x.id), line, "primary");
        launchBtn.dataset.launchResource = x.id;
      } else {
        el("span", a.soonTag, "tag", line);
      }
    }
  }

  if (allowed) {
    const openWorkspaceBtn = button(t().start + " " + mod, () => launch(null), body, "primary");
    openWorkspaceBtn.style.marginTop = "12px";
    openWorkspaceBtn.dataset.launchModule = mod;
  }

  showModal("module", origin);

  async function launch(resourceId) {
    if (!modalOpen || dialogType !== "module") return;
    try {
      const result = await adapter.openModule(Object.freeze({ ...ctx, resourceId }));
      if (result?.ok !== true) throw new Error(result?.reason || "Not confirmed");
      $("kaasabaqModal")?.close();
      updateReturnBanner();
    } catch {
      el("p", a.failed, "notice", body);
    }
  }
}

function abortPendingLoads() {
  pageUnloading = true;
  bootLoader?.clear();
  packages?.clear();
}

function isExpectedAbort(err) {
  return pageUnloading || err?.name === "AbortError";
}

function showError(err) {
  if (isExpectedAbort(err)) return;
  const errEl = $("ks-error");
  if (errEl) {
    errEl.hidden = false;
    errEl.textContent = `${t().error}: ${err.message}`;
  }
  console.error(err);
}

async function openLesson(topicId, originBtn = null) {
  if (busy || !available({ id: topicId })) return false;
  busy = true;
  focusReturn = originBtn;
  try {
    hostAdapter.clearHandoff();
    updateReturnBanner();
    suspendedForHandoff = false;
    if ($("ks-error")) $("ks-error").hidden = true;
    if (originBtn) originBtn.disabled = true;

    const pkg = await packages.load(manifest.lessons[topicId].path);
    engine?.destroy();
    engine = new LessonEngine({
      root: $("ks-slide"),
      validate,
      storage: getStorage(),
      onRender: updatePlayer
    });

    const activeLocale = getShellLocale();
    const activeTheme = getShellTheme();
    engine.mount(pkg, topicId);
    activeId = topicId;
    resumeId = topicId;
    try {
      getStorage()?.setItem(LAST_LESSON_KEY, topicId);
    } catch {
      /* ignore */
    }
    engine.state.locale(activeLocale);
    engine.state.theme(activeTheme);
    engine.refresh();

    window.MathKAAShell?.recordLessonActivity?.(topicId, l(engine.state.lesson.titles));

    const overlay = $("kaasabaqPlayerOverlay");
    if (overlay) {
      overlay.hidden = false;
      overlay.scrollTop = 0;
    }
    document.body.style.overflow = "hidden";
    $("ks-slide")?.focus({ preventScroll: true });
    window.kaasabaqEngine = engine;
    return true;
  } catch (e) {
    engine?.destroy();
    engine = null;
    window.kaasabaqEngine = null;
    showError(e);
    return false;
  } finally {
    busy = false;
    if (originBtn) originBtn.disabled = false;
  }
}

async function closePlayer() {
  if (!engine) return;
  await exitOverlayFullscreen();
  engine.destroy();
  engine = null;
  lastSlideId = null;
  suspendedForHandoff = false;
  window.kaasabaqEngine = null;
  const overlay = $("kaasabaqPlayerOverlay");
  if (overlay) {
    overlay.classList.remove("ks-focused-part2");
    overlay.hidden = true;
  }
  document.body.style.overflow = "";
  renderCatalog();
  const target =
    focusReturn?.id === "ks-continue-btn"
      ? $("ks-continue-btn")
      : document.querySelector(`#kaasabaqV040Catalog [data-topic="${activeId}"]`);
  target?.focus({ preventScroll: true });
}

async function toggleFullscreen() {
  const overlay = $("kaasabaqPlayerOverlay");
  if (!overlay) return;
  if (document.fullscreenElement) {
    await document.exitFullscreen().catch(() => {});
    overlay.classList.remove("is-fullscreen");
    return;
  }
  if (overlay.classList.contains("is-fullscreen")) {
    overlay.classList.remove("is-fullscreen");
    return;
  }
  try {
    if (typeof overlay.requestFullscreen === "function") {
      await overlay.requestFullscreen();
    }
  } catch {
    /* fallback below */
  }
  if (!document.fullscreenElement) {
    overlay.classList.add("is-fullscreen");
  }
}

function isPlayerVisible() {
  const overlay = $("kaasabaqPlayerOverlay");
  return Boolean(engine?.state && !suspendedForHandoff && overlay && !overlay.hidden);
}

function handleKeyboard(e) {
  if (
    !isPlayerVisible() ||
    modalOpen ||
    e.defaultPrevented ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.shiftKey ||
    e.target?.closest?.("input,textarea,select,button,a,[contenteditable],summary")
  ) {
    return;
  }
  const overlay = $("kaasabaqPlayerOverlay");
  const k = e.key.toLowerCase();
  const actions = {
    pagedown: () => engine.action("next"),
    pageup: () => engine.action("prev"),
    " ": () => ($("ks-reveal").disabled ? engine.action("next") : engine.action("reveal")),
    o: () => {
      if (engine?.state?.lesson?.part !== 2 && !(engine?.state?.lesson?.grade >= 6)) openOverview();
    },
    g: () => {
      if (engine?.state?.lesson?.part !== 2 && !(engine?.state?.lesson?.grade >= 6)) openOverview();
    },
    a: () => {
      if (!$("ks-reveal").disabled) engine.action("reveal");
    },
    r: () => engine.action("reset"),
    f: toggleFullscreen,
    escape: () => {
      if (document.fullscreenElement || overlay?.classList.contains("is-fullscreen")) {
        toggleFullscreen();
      } else {
        closePlayer();
      }
    }
  };
  const fn = actions[k];
  if (fn) {
    e.preventDefault();
    fn();
  }
}

function wireEvents() {
  for (const mod of BRIDGE_MODULES) {
    const btn = $("open-" + mod);
    if (btn) btn.onclick = () => openModuleDialog(mod, btn);
  }
  $("ks-player-locale").onchange = (e) => setLocale(e.target.value, true);
  $("ks-player-theme").onclick = () => setTheme(theme === "dark" ? "light" : "dark", true);
  $("ks-search").oninput = (e) => {
    query = e.target.value;
    renderLists();
  };
  $("ks-status-filter").onchange = (e) => {
    status = e.target.value;
    renderLists();
  };
  $("ks-subject").onchange = (e) => {
    subject = e.target.value;
    renderLists();
  };
  $("ks-continue-btn").onclick = () => openLesson(resumeId, $("ks-continue-btn"));
  $("ks-back").onclick = closePlayer;
  $("ks-overview").onclick = openOverview;
  $("ks-fullscreen").onclick = toggleFullscreen;
  for (const k of ["prev", "next", "reveal", "reset"]) {
    $("ks-" + k).onclick = () => engine?.action(k);
  }

  const modal = $("kaasabaqModal");
  if (modal) {
    $("ks-modal-close").onclick = () => modal.close();
    modal.addEventListener("keydown", (e) => e.stopPropagation());
    modal.addEventListener("close", () => {
      modalOpen = false;
      dialogReturn?.focus({ preventScroll: true });
    });
  }

  $("ks-return-btn")?.addEventListener("click", () => {
    hostAdapter.returnToLesson();
  });
  $("ks-return-dismiss")?.addEventListener("click", () => {
    hostAdapter.clearHandoff();
    if (engine) {
      engine.destroy();
      engine = null;
      window.kaasabaqEngine = null;
    }
    suspendedForHandoff = false;
    updateReturnBanner();
  });

  document.addEventListener("keydown", handleKeyboard);

  let swipe = null;
  const stage = $("ks-slide");
  stage.addEventListener("pointerdown", (e) => {
    swipe =
      e.pointerType === "touch" && !e.target.closest("button,input,select,textarea,svg,canvas,.model,details,.exercise")
        ? { x: e.clientX, y: e.clientY }
        : null;
  });
  stage.addEventListener("pointercancel", () => {
    swipe = null;
  });
  stage.addEventListener("pointerup", (e) => {
    if (!swipe || !isPlayerVisible()) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      engine.action(dx < 0 ? "next" : "prev");
    }
  });

  window.addEventListener("pagehide", () => engine?.destroy(), { once: true });
}

async function start() {
  if (!$("kaasabaqV040Catalog") || !$("kaasabaqPlayerOverlay")) return;
  bootLoader = new LessonLoader({ base: DATA_BASE });
  const [schema, reg, m, cm] = await Promise.all(
    ["LESSON_SCHEMA.json", "MODEL_REGISTRY.json", "manifest.json", "CURRICULUM_MAP.json"].map((x) => bootLoader.load(x))
  );
  if (pageUnloading) return;
  registry = reg;
  manifest = m;
  map = cm;
  validate = createValidator(schema, registry);
  packages = new LessonLoader({ base: DATA_BASE, decode: validate });

  const lessonEntries = Object.entries(manifest?.lessons || {});
  const publishedEntries = lessonEntries.filter(
    ([, entry]) => isPublishedStatus(entry?.publication) && entry?.rights !== "restricted_rights"
  );
  const isRightsRestrictedPublic =
    publishedEntries.length === 0 &&
    manifest?.rightsStatus === "restricted_textbook_content_excluded_pending_clearance" &&
    Array.isArray(map?.chapters) &&
    Array.isArray(map?.topics);

  if (!isRightsRestrictedPublic) {
    if (!Array.isArray(map?.chapters) || !Array.isArray(map?.topics) || publishedEntries.length === 0) {
      throw new Error("Unexpected KAASabaq curriculum manifest");
    }
    const uniquePaths = [...new Set(publishedEntries.map(([, entry]) => entry.path))];
    const loadedPkgs = await Promise.all(uniquePaths.map((p) => packages.load(p)));
    if (pageUnloading) return;
    const allFromPackages = loadedPkgs.flatMap((x) => x.lessons);
    const byId = new Map(allFromPackages.map((lesson) => [lesson.id, lesson]));
    loadedLessons = publishedEntries.map(([id]) => {
      const found = byId.get(id);
      if (!found) throw new Error("Missing published lesson package entry: " + id);
      return found;
    });
  } else {
    loadedLessons = [];
  }

  try {
    resumeId = getStorage()?.getItem(LAST_LESSON_KEY);
  } catch {
    resumeId = null;
  }

  locale = getShellLocale();
  theme = getShellTheme();
  wireEvents();
  renderCatalog();

  window.KAASabaqV040 = Object.freeze({
    ready: true,
    version: "0.5.9",
    getTopicCount: () => loadedLessons.length,
    getSlideCount: () => loadedLessons.reduce((sum, item) => sum + item.slides.length, 0),
    hasLesson: (id) => loadedLessons.some((item) => item.id === id),
    searchTopics: (q, langCode = locale) => {
      const needle = String(q || "").trim().toLocaleLowerCase();
      if (!needle || !map) return [];
      return map.topics
        .filter((item) =>
          [item.id, item.titles?.[langCode] || "", item.titles?.kaa || "", item.titles?.uz || "", item.titles?.ru || ""]
            .join(" ")
            .toLocaleLowerCase()
            .includes(needle)
        )
        .slice(0, 8)
        .map((item) => ({
          id: item.id,
          title: item.titles?.[langCode] || item.titles?.kaa || item.id,
          pages: item.printedPages
        }));
    },
    openLessonById: async (id) => {
      window.MathKAAShell?.switchSection?.("lessons");
      return openLesson(id, null);
    },
    returnToLesson: () => hostAdapter.returnToLesson(),
    getActiveHandoff: () => hostAdapter.getActiveHandoff(),
    syncShellContext: ({ lang: nextLang, theme: nextTheme } = {}) => {
      syncingFromShell = true;
      try {
        if (nextLang && strings[nextLang] && nextLang !== locale) {
          setLocale(nextLang, false);
        }
        if (nextTheme && ["light", "dark"].includes(nextTheme) && nextTheme !== theme) {
          setTheme(nextTheme, false);
        }
      } finally {
        syncingFromShell = false;
      }
    }
  });

  window.MathKAAShell?.refreshDashboard?.();
}

window.addEventListener("beforeunload", abortPendingLoads, { once: true });
window.addEventListener("pagehide", abortPendingLoads, { once: true });
start().catch(showError);
