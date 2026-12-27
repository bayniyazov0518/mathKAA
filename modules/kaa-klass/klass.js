// KAAKlass: classes, tasks and results. Without a server the teacher's classes, names and marks
// stay in the teacher's browser, and a student shows the result. With a server (server.js) a
// signed-in teacher's classes live there and results arrive by themselves; both kinds look alike.
(() => {
  "use strict";

  const code = window.KAAKlassCode;
  const server = window.KAAKlassServer;
  const NAMES_KEY = "mathkaa.kaaklass.names.v1";
  const TEACHER_KEY = "mathkaa.kaaklass.v1";
  const STUDENT_KEY = "mathkaa.kaaklass.student.v1";
  const SITE = "https://bayniyazov0518.github.io/mathKAA/";
  const GRADES = [5, 6, 7, 8, 9, 10, 11];
  const LIMITS = { classes: 100, students: 100, tasks: 500, recent: 20, name: 60 };
  const MATERIAL_TYPES = ["lesson", "lab", "game", "test"];
  // Every student gets a copy of a worksheet, so it needs the server.
  const SERVER_TYPES = [...MATERIAL_TYPES, "sheet"];
  // What a teacher chooses from. KAASat questions become a test, so a saved task never has the type `sat`.
  const pickTypes = remote => (remote ? [...MATERIAL_TYPES, "sat", "sheet"] : [...MATERIAL_TYPES, "sat"]);
  const TYPE_ICON = { lesson: "lessons", lab: "visuals", game: "play", test: "constructor", sheet: "task", sat: "sat" };

  // The section each kind of task comes from. A worksheet is made in KAAKlass itself.
  const TYPE_SECTION = { lesson: "lessons", lab: "visuals", game: "play", test: "constructor", sat: "sat" };
  const sectionOf = type => window.ModuleRegistry.getById(TYPE_SECTION[type])?.brandName;

  const esc = value => String(value ?? "").replace(/[&<>"']/g, char =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const html = document.documentElement;
  const lang = () => (["kaa", "uz", "ru"].includes(html.lang) ? html.lang : "kaa");
  const t = (key, vars = {}) => window.TRANSLATIONS[lang()].klass[key].replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  const tx = (key, vars) => esc(t(key, vars));
  const localized = value => (typeof value === "string" ? value : value?.[lang()] ?? value?.kaa ?? "");
  const newId = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), part => part.toString(16).padStart(8, "0")).join("");
  const today = () => code.dayOf(new Date());

  /* ---------- Saved data. An opened backup file can put anything here, so all of it is checked. ---------- */
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const isId = value => typeof value === "string" && /^[a-z0-9-]{1,40}$/i.test(value);
  const isName = value => typeof value === "string" && value.trim() !== "" && value.length <= LIMITS.name;
  const isTime = value => Number.isSafeInteger(value) && value >= 0 && value <= 8.64e15;
  const isTitle = value => (typeof value === "string" && value.length <= 200) ||
    (isRecord(value) && ["kaa", "uz", "ru"].every(key => typeof value[key] === "string" && value[key].length <= 200));
  const isRef = value => typeof value === "string" && value.length > 0 && value.length <= 80;
  const isData = value => typeof value === "string" && value.length <= code.MAX_LINK_DATA && /^[\w-]+$/.test(value);
  // Tasks saved before files could be attached have no list.
  const hasValidLink = item => (item.files === undefined || code.validFiles(item.files)) &&
    (item.type === "test" || item.files?.length ? isData(item.data) : item.data === null);
  const listOf = (value, limit, check) => Array.isArray(value) && value.length <= limit && value.every(check) &&
    new Set(value.map(item => item.id)).size === value.length;
  const isMark = mark => isRecord(mark) && typeof mark.done === "boolean" &&
    (mark.score === null || (Number.isInteger(mark.score) && mark.score >= 0 && mark.score <= 100));
  const isTask = task => isRecord(task) && isId(task.id) && MATERIAL_TYPES.includes(task.type) && isRef(task.ref) &&
    isTitle(task.title) && code.validDay(task.day) && Number.isInteger(task.attempts) && task.attempts >= 0 &&
    task.attempts <= 10 && isTime(task.createdAt) && hasValidLink(task) &&
    isRecord(task.marks) && Object.entries(task.marks).every(([id, mark]) => isId(id) && isMark(mark));
  const isClass = item => isRecord(item) && isId(item.id) && isName(item.name) &&
    (item.grade === null || GRADES.includes(item.grade)) && typeof item.archived === "boolean" && isTime(item.createdAt) &&
    listOf(item.students, LIMITS.students, student => isRecord(student) && isId(student.id) && isName(student.name)) &&
    listOf(item.tasks, LIMITS.tasks, isTask);
  const isTeacherData = value => isRecord(value) && value.version === 1 && listOf(value.classes, LIMITS.classes, isClass);
  // A task from the server has its code in `remote`, and the last answer from the server in `result`.
  const isResult = value => value === null || (isRecord(value) && isTime(value.at) && Number.isInteger(value.sent) &&
    (value.score === null || Number.isFinite(value.score)) &&
    (value.items === null || (Array.isArray(value.items) && value.items.length <= 200 && value.items.every(item => item === null || Number.isFinite(item)))));
  const isRemoteTask = item => /^[0-9A-Z]{6}$/.test(item.remote) && item.data === null && code.validFiles(item.files) &&
    isResult(item.result) && (item.by === null || (typeof item.by === "string" && item.by.length <= 80));
  const isRecent = item => isRecord(item) && isId(item.id) && (item.remote === undefined ? MATERIAL_TYPES : SERVER_TYPES).includes(item.type) && isRef(item.ref) &&
    isTitle(item.title) && code.validDay(item.day) && Number.isInteger(item.attempts) && item.attempts >= 0 &&
    item.attempts <= 10 && (item.remote === undefined ? hasValidLink(item) : isRemoteTask(item)) &&
    [item.openedAt, item.doneAt].every(time => time === null || isTime(time));
  const isStudentData = value => isRecord(value) && value.version === 1 && typeof value.name === "string" &&
    value.name.length <= LIMITS.name && listOf(value.recent, LIMITS.recent, isRecent);

  const store = () => window.MathKAAStorage;
  const teacherData = () => store().readJSON(TEACHER_KEY, isTeacherData) ?? { version: 1, classes: [] };
  const studentData = () => store().readJSON(STUDENT_KEY, isStudentData) ?? { version: 1, name: "", recent: [] };
  // Read again before each change, so a second tab's work is kept.
  function change(key, read, edit) {
    const data = read();
    const result = edit(data);
    store().setItem(key, JSON.stringify(data));
    return result;
  }
  const changeTeacher = edit => change(TEACHER_KEY, teacherData, edit);
  const changeStudent = edit => change(STUDENT_KEY, studentData, edit);
  // Real names stay in this browser: the server knows only profile names.
  const isNames = value => isRecord(value) && Object.keys(value).length <= 10000 &&
    Object.values(value).every(name => typeof name === "string" && name.length <= LIMITS.name);
  const realNames = () => store().readJSON(NAMES_KEY, isNames) ?? {};
  const changeClass = edit => changeTeacher(data => {
    const item = data.classes.find(entry => entry.id === ui.classId);
    return item && edit(item, data);
  });

  /* ---------- Materials a task can point to ---------- */
  let lessons = [];
  let lessonsState = "idle";
  let lessonsReady = null;
  function loadLessons() {
    lessonsReady ??= (async () => {
      lessonsState = "loading";
      try {
        const [manifest, map] = await Promise.all(["manifest.json", "CURRICULUM_MAP.json"].map(async file => {
          const response = await fetch(`modules/kaa-sabaq/data/${file}`);
          if (!response.ok) throw new Error(`${file}: ${response.status}`);
          return response.json();
        }));
        lessons = map.topics.filter(topic => {
          const entry = manifest.lessons[topic.id];
          return entry && ["approved", "active", "draft"].includes(entry.publication) && entry.rights !== "restricted_rights";
        }).map(topic => ({ type: "lesson", ref: topic.id, title: topic.titles, grades: [topic.grade] }));
        lessonsState = "ready";
      } catch (error) {
        lessonsState = "failed";
        lessonsReady = null;
        // Opened from disk the page cannot read lesson files, and the page says so.
        if (location.protocol !== "file:") console.error(error);
      }
    })();
    return lessonsReady;
  }
  // Packaged labs and games only: something saved in one browser does not exist in another.
  const labs = () => (window.KAALabCatalog150?.LABS_150 ?? []).filter(lab => lab.status === "active")
    .map(lab => ({ type: "lab", ref: lab.id, title: lab.title, grades: lab.gradeLevels ?? [] }));
  const games = () => window.ModuleRegistry.getById("play").games.map(({ id, title }) => ({ type: "game", ref: id, title, grades: [] }));
  const materials = () => [...lessons, ...labs(), ...games()];

  let assessment = null;
  const loadAssessment = async () => {
    assessment ??= await Promise.all([
      import("../shared/assessment/model.mjs"), import("../shared/assessment/storage.mjs"),
      import("../shared/assessment/attempt.mjs"), import("../kaa-sinaw/professional-views.mjs")
    ]).then(([model, storage, attempt, views]) => ({ ...model, ...storage, ...attempt, usableTest: views.usableTest }));
    return assessment;
  };
  const savedAssessments = () => assessment?.assessmentStore(store).read().data ?? null;
  const testList = () => (savedAssessments()?.assessments ?? []).filter(test => assessment.usableTest(test)).map(test => ({
    type: "test", ref: test.id, title: test.title, grades: [test.grade], count: test.questions.length
  }));

  // KAASat questions: the sets a teacher starts from, and the test made of the chosen ones.
  let sat = null;
  async function loadSat() {
    const module = await import("../kaa-sat/tasks.mjs");
    const questions = await module.loadBank();
    sat ??= { ...module, questions: new Map(questions.map(question => [question.id, question])), sets: module.questionSets(questions) };
    return sat;
  }
  function satTitle([key, vars]) {
    return Object.fromEntries(["kaa", "uz", "ru"].map(language => {
      const text = (name, values = {}) => window.TRANSLATIONS[language].klass[name].replace(/\{(\w+)\}/g, (_, found) => values[found] ?? "");
      return [language, text(key, Object.fromEntries(Object.entries(vars).map(([name, value]) =>
        [name, name === "number" ? value : text(`sat_${value}`)])))];
    }));
  }
  const satList = () => sat.sets.map(set => ({ type: "sat", ref: set.ref, title: satTitle(set.title), grades: [], count: set.ids.length }));
  async function satTest({ id, set, ids }) {
    const { sets, buildTest } = await loadSat();
    const found = sets.find(item => item.ref === set);
    if (!found) throw new TypeError("unknown-set");
    return buildTest({ id, ids, title: satTitle(found.title) });
  }
  // The test inside a link. It is untrusted, so the caller checks it with the KAASınaw model.
  async function readTest(data) {
    const { sat: chosen, ...link } = await code.decodeTest(data);
    return chosen ? { ...link, test: await satTest(chosen) } : link;
  }

  /* ---------- State ---------- */
  const ui = {
    view: "classes", classId: null, tab: "tasks", showArchived: false, className: "", classGrade: "", adding: false,
    names: "", wizard: null, taskId: null, resultTask: null, code: "", profile: null, notice: "", noticeKind: "",
    join: null, answers: null, incoming: null, resultLink: ""
  };
  // What the server last said. It is only shown, never saved in the browser.
  const emptyCloud = () => ({ classes: null, open: null, sheets: {}, mine: null });
  let cloud = emptyCloud();
  let sealed = null; // The server test a student has open: { code, test }, without answers.
  let task = null; // The task a student has open.
  let board = null;
  let root = null;

  const user = () => server?.user() ?? null;
  const isTeacher = () => user()?.role === "teacher";
  const isStudent = () => user()?.role === "student";
  const currentClass = () => (cloud.open?.id === ui.classId ? cloud.open : teacherData().classes.find(item => item.id === ui.classId)) ?? null;
  const siteUrl = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, "") : SITE);
  const dashed = value => `${value.slice(0, 3)}-${value.slice(3)}`;
  // On the server only a class has a code and a link; its members find tasks on their own page.
  const taskCode = item => (item.remote || item.type === "test" ? null : code.encodeCode(item));
  const taskLink = item => `${siteUrl()}#${item.type === "test" ? `klass-test=${item.data}`
    : item.data ? `klass-task=${item.data}` : `klass=${taskCode(item)}`}`;
  const classLink = item => `${siteUrl()}#klass=${item.code}`;
  const isActive = item => item.day === null || item.day >= today();
  const icon = id => window.MathKAAIcons?.render(id) ?? "";
  const time = value => {
    const date = new Date(value);
    const two = number => String(number).padStart(2, "0");
    return `${two(date.getDate())}.${two(date.getMonth() + 1)}.${date.getFullYear()}, ${two(date.getHours())}:${two(date.getMinutes())}`;
  };
  const deadline = day => (day === null ? t("noDeadline") : t("until", { date: code.dayLabel(day) }));
  // A material removed from the platform later keeps the title it had.
  const titleOf = item => localized(materials().find(found => found.type === item.type && found.ref === item.ref)?.title ?? item.title);

  /* ---------- Views ---------- */
  const button = (label, act, { id, kind = "btn-outline", extra = "" } = {}) =>
    `<button type="button" class="btn ${kind}" data-act="${act}"${id === undefined ? "" : ` data-id="${esc(id)}"`}${extra}>${label}</button>`;
  const heading = (text, level = 2) => `<h${level} tabindex="-1" data-heading>${text}</h${level}>`;
  const empty = (title, text) => `<div class="klass-empty"><strong>${title}</strong><p>${text}</p></div>`;
  const badge = (type) => `<span class="klass-type klass-type-${type}">${icon(TYPE_ICON[type])}<span>${tx(`type_${type}`)}</span></span>`;

  const fileList = item => (item.files?.length ? `<section class="klass-files"><h2>${tx("files")}</h2><ul>${item.files.map(file =>
    `<li><a href="${esc(file.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(file.name)}</strong>
      <span class="klass-meta">${esc(new URL(file.url).hostname)} ↗</span></a></li>`).join("")}</ul></section>` : "");

  // With a server the code is for joining a class; codes and links from classes without one still open here.
  const enterTitle = server ? "navJoin" : "navEnter";
  const NAV_OF = { class: "classes", wizard: "classes", ready: "classes", incoming: "classes", task: "enter", join: "enter" };
  function nav() {
    const here = ui.view === "task" && task?.remote ? (isStudent() ? "my" : "classes") : NAV_OF[ui.view] ?? ui.view;
    const item = (view, label) => `<button type="button" data-act="nav" data-id="${view}"${
      here === view ? ' aria-current="page"' : ""}>${label}</button>`;
    const me = user();
    return `<nav class="klass-nav" aria-label="KAAKlass">${isStudent() ? item("my", tx("navMy")) : item("classes", tx("navClasses"))}${isStudent() ? "" : item("journal", tx("navJournal"))}${item("enter", tx(enterTitle))}
      ${server ? `<span class="klass-nav-account">${item("account", me ? `${account.avatar(me.icon, 32)}<span>${esc(me.name)}</span>` : tx("signIn"))}</span>` : ""}</nav>`;
  }

  // The server sends the list of classes with counts only.
  const countOf = item => (item.members === undefined ? { students: item.students.length, tasks: item.tasks.filter(isActive).length, waiting: 0 }
    : { students: item.members, tasks: item.activeTasks, waiting: item.waiting });

  function classesView() {
    const local = teacherData().classes;
    const all = [...(isTeacher() ? cloud.classes ?? [] : []), ...local];
    const shown = all.filter(item => item.archived === ui.showArchived);
    const active = all.filter(item => !item.archived);
    const stats = [
      ["statClasses", active.length],
      ["statStudents", active.reduce((sum, item) => sum + countOf(item).students, 0)],
      ["statTasks", active.reduce((sum, item) => sum + countOf(item).tasks, 0)]
    ];
    const cards = shown.map(item => `<article class="klass-card klass-class">
      <h3>${esc(item.name)}</h3>${isTeacher() && item.members === undefined ? `<p class="klass-meta">${tx("onlyHere")}</p>` : ""}
      <dl class="klass-facts"><div><dt>${tx("statStudents")}</dt><dd>${countOf(item).students}</dd></div>
        <div><dt>${tx("statTasks")}</dt><dd>${countOf(item).tasks}</dd></div></dl>
      ${countOf(item).waiting ? `<p class="klass-warning">${tx("waitingCount", { count: countOf(item).waiting })}</p>` : ""}
      ${button(tx("open"), "open-class", { id: item.id, kind: "btn-primary", extra: ` aria-label="${tx("open")}: ${esc(item.name)}"` })}
    </article>`).join("");
    const archived = all.length - active.length;
    return `<section class="klass-hero"><div class="klass-hero-main">${heading("KAAKlass", 1)}<p>${tx("intro")}</p>
        ${button(tx("newClass"), "new-class", { kind: "klass-hero-button" })}</div>
        <dl class="klass-stats">${stats.map(([key, value]) => `<div><dt>${tx(key)}</dt><dd>${value}</dd></div>`).join("")}</dl></section>
      ${ui.adding && (!server || isTeacher()) ? classForm("create-class", ui.className, ui.classGrade, "newClass") : ""}
      ${server && !user() ? `<section class="klass-card klass-offer"><h2>${tx("offerTitle")}</h2><p>${tx("offerText")}</p>${button(tx("signIn"), "teacher-sign-in", { kind: "btn-primary" })}</section>` : ""}
      <section class="klass-block"><div class="klass-head"><h2>${tx(ui.showArchived ? "archive" : "navClasses")}</h2>
        ${archived || ui.showArchived ? button(ui.showArchived ? tx("backToClasses") : tx("showArchive", { count: archived }), "toggle-archive") : ""}</div>
        ${cards ? `<div class="klass-grid">${cards}</div>` : isTeacher() && !cloud.classes ? `<p class="klass-hint" role="status">${tx("loading")}</p>` : ui.showArchived ? empty(tx("archiveEmpty"), "") : empty(tx("noClasses"), tx(server && !user() ? "noClassesSignIn" : "noClassesText"))}
        ${!server || local.length ? `<p class="klass-hint">${tx("localNote")}</p>` : ""}</section>`;
  }

  // The mark journal is shared with KAASınaw. Its element is kept between draws, with its drafts.
  const journalRoot = document.createElement("div");
  journalRoot.id = "klass-journal";
  journalRoot.className = "baha-workspace";
  let journal = null;
  let journalStart = null; // What to do with the journal once it is open.
  const journalView = () => `<div class="klass-title">${heading(tx("navJournal"), 1)}<p class="klass-meta">${tx("journalIntro")}</p></div><div data-journal></div>`;
  async function showJournal() {
    root.querySelector("[data-journal]").replaceWith(journalRoot);
    const open = () => {
      journalStart?.(journal);
      journalStart = null;
    };
    if (journal) return journalStart ? open() : journal.refresh();
    const say = key => { journalRoot.innerHTML = `<p class="baha-note">${esc(window.TRANSLATIONS[lang()].bahaMvp[key])}</p>`; };
    if (location.protocol === "file:") return say("localServer");
    try {
      const { mountGrading } = await import("../shared/grading/workspace.mjs");
      journal ??= mountGrading(journalRoot, ["history", "class", "quick", "written", "rubrics", "scales"]);
      open();
    } catch (error) {
      console.error(error);
      say("loadError");
    }
  }
  // The path, because the journal may have redrawn itself by the time the event arrives here.
  const inJournal = event => event.composedPath().includes(journalRoot);

  function classForm(name, value, grade, title) {
    return `<form class="klass-card klass-form" data-form="${name}"><h2>${tx(title)}</h2><div class="klass-fields">
      <label><span>${tx("className")}</span><input name="className" maxlength="${LIMITS.name}" required autocomplete="off" placeholder="6-A" value="${esc(value)}"></label>
      <label><span>${tx("grade")}</span><select name="classGrade"><option value="">${tx("anyGrade")}</option>${GRADES.map(item =>
        `<option value="${item}"${String(item) === String(grade) ? " selected" : ""}>${item}</option>`).join("")}</select></label></div>
      <div class="klass-actions"><button type="submit" class="btn btn-primary">${tx("save")}</button>
      ${name === "create-class" ? button(tx("cancel"), "cancel-class") : ""}</div></form>`;
  }

  function classView() {
    const item = currentClass();
    const tabs = [["tasks", "tabTasks"], ["students", "tabStudents"], ["results", "tabResults"], ["settings", "tabSettings"]];
    const body = { tasks: tasksTab, students: item.remote ? membersTab : studentsTab, results: item.remote ? sheetTab : resultsTab, settings: settingsTab }[ui.tab](item);
    return `<button type="button" class="klass-back" data-act="nav" data-id="classes">← ${tx("navClasses")}</button>
      <div class="klass-head klass-title"><div>${heading(esc(item.name) + (item.archived ? ` <small>${tx("archived")}</small>` : ""), 1)}
        ${item.remote && !item.archived ? `<p class="klass-meta">${tx("classCode")}: <strong>${dashed(item.code)}</strong></p>` : ""}</div>
        <div class="klass-actions">${button(tx("navJournal"), "class-journal")}${item.archived ? "" : button(tx("giveTask"), "wizard", { kind: "btn-primary" })}</div></div>
      <nav class="klass-tabs" aria-label="${esc(item.name)}">${tabs.map(([id, label]) =>
        `<button type="button" data-act="tab" data-id="${id}"${ui.tab === id ? ' aria-current="page"' : ""}>${tx(label)}${id === "students" && item.waiting?.length ? ` <b class="klass-count">${item.waiting.length}</b>` : ""}</button>`).join("")}</nav>
      ${body}`;
  }

  function tasksTab(item) {
    if (!item.tasks.length) return empty(tx("noTasks"), tx("noTasksText"));
    return `<ul class="klass-list">${[...item.tasks].reverse().map(entry => {
      const done = item.remote ? entry.done : item.students.filter(student => entry.marks[student.id]?.done).length;
      return `<li class="klass-row"><div class="klass-row-main">${badge(entry.type)}<strong>${esc(titleOf(entry))}</strong>
        <span class="klass-meta">${esc(deadline(entry.day))}${isActive(entry) ? "" : ` · ${tx("over")}`}${
          entry.files?.length ? ` · ${tx("fileCount", { count: entry.files.length })}` : ""}${
          item.students.length ? ` · ${tx("doneCount", { done, all: item.students.length })}` : ""}${
          entry.others ? ` · ${tx("othersCount", { count: entry.others })}` : ""}</span></div>
        <div class="klass-actions">${button(tx(entry.remote ? "open" : "codeAndLink"), "task", { id: entry.id })}${button(tx("board"), "board", { id: entry.id })}
        ${button(tx("remove"), "delete-task", { id: entry.id, kind: "btn-danger-ghost", extra: ` aria-label="${tx("remove")}: ${esc(titleOf(entry))}"` })}</div></li>`;
    }).join("")}</ul>`;
  }

  function studentsTab(item) {
    return `<div class="klass-columns"><section class="klass-card"><h2>${tx("tabStudents")} (${item.students.length})</h2>
      ${item.students.length ? `<ol class="klass-names">${item.students.map(student => `<li><span>${esc(student.name)}</span>
        <button type="button" class="klass-icon-button" data-act="delete-student" data-id="${esc(student.id)}" aria-label="${tx("remove")}: ${esc(student.name)}">✕</button></li>`).join("")}</ol>`
        : `<p class="klass-hint">${tx("noStudents")}</p>`}</section>
      <form class="klass-card klass-form" data-form="add-students"><h2>${tx("addStudents")}</h2>
      <label><span>${tx("namesLabel")}</span><textarea name="names" rows="6" required>${esc(ui.names)}</textarea></label>
      <p class="klass-hint">${tx("namesNote")}</p><button type="submit" class="btn btn-primary">${tx("add")}</button></form></div>`;
  }

  function resultsTab(item) {
    if (!item.tasks.length) return empty(tx("noTasks"), tx("noTasksText"));
    if (!item.students.length) return empty(tx("noStudents"), tx("resultsNeedStudents"));
    const entry = item.tasks.find(found => found.id === ui.resultTask) ?? item.tasks[item.tasks.length - 1];
    ui.resultTask = entry.id;
    const rows = item.students.map(student => {
      const mark = entry.marks[student.id] ?? { done: false, score: null };
      return `<tr><th scope="row">${esc(student.name)}</th>
        <td><label class="klass-check"><input type="checkbox" data-mark="done" data-id="${esc(student.id)}"${mark.done ? " checked" : ""}>
          <span class="klass-sr">${esc(student.name)}: ${tx("done")}</span></label></td>
        <td><input type="number" min="0" max="100" step="1" inputmode="numeric" data-mark="score" data-id="${esc(student.id)}"
          aria-label="${esc(student.name)}: ${tx("score")}" value="${mark.score ?? ""}"></td></tr>`;
    }).join("");
    return `<section class="klass-card"><label class="klass-form"><span>${tx("task")}</span><select name="resultTask">${[...item.tasks].reverse().map(found =>
        `<option value="${esc(found.id)}"${found.id === entry.id ? " selected" : ""}>${esc(titleOf(found))} (${esc(deadline(found.day))})</option>`).join("")}</select></label>
      <p class="klass-summary" data-summary role="status">${esc(summary(item, entry))}</p>
      <table class="klass-table"><thead><tr><th scope="col">${tx("student")}</th><th scope="col">${tx("done")}</th><th scope="col">${tx("score")}</th></tr></thead>
      <tbody>${rows}</tbody></table><div class="klass-actions">${button(tx("toJournal"), "to-journal")}</div><p class="klass-hint">${tx("resultsNote")} ${tx("toJournalNote")}</p></section>
      <form class="klass-card klass-form" data-form="open-result"><h2>${tx("resultLinkTitle")}</h2>
      <label><span>${tx("link")}</span><input name="resultLink" required autocomplete="off" value="${esc(ui.resultLink)}"></label>
      <p class="klass-hint">${tx("resultLinkNote")}</p><button type="submit" class="btn btn-primary">${tx("open")}</button></form>`;
  }

  // A result a student sent by link, before the teacher accepts it.
  function incomingView() {
    const { classId, taskId, name, at, number, score, items, studentId } = ui.incoming;
    const item = teacherData().classes.find(found => found.id === classId);
    const entry = item?.tasks.find(found => found.id === taskId);
    if (!entry) return empty(tx("resultNoTask"), tx("resultNoTaskText"));
    const old = entry.marks[studentId]?.score ?? null;
    const late = entry.day !== null && code.dayOf(new Date(at)) > entry.day;
    return `<form class="klass-card klass-form klass-task" data-form="save-result"><p class="klass-label">${esc(item.name)}</p>${heading(esc(titleOf(entry)), 1)}
      <div class="klass-result"><strong>${esc(name || t("noName"))}</strong><b>${score === null ? tx("needsReview") : `${percent(score)}%`}</b>
      <span>${esc(time(at))} · ${tx("attemptNumber", { number })}${late ? ` · ${tx("late")}` : ""}</span>${marksList(items)}</div>
      <label><span>${tx("student")}</span><select name="incomingStudent" required><option value="">${tx("chooseStudent")}</option>${item.students.map(student =>
        `<option value="${esc(student.id)}"${student.id === studentId ? " selected" : ""}>${esc(student.name)}</option>`).join("")}${
        name && !namesake(item, name) ? `<option value="new"${studentId === "new" ? " selected" : ""}>+ ${esc(name)}</option>` : ""}</select></label>
      ${old === null ? "" : `<p class="klass-warning">${tx("resultReplaces", { value: old })}</p>`}
      <p class="klass-hint">${tx("resultCheck")}</p><button type="submit" class="btn btn-primary">${tx("save")}</button></form>`;
  }
  const namesake = (item, name) => item.students.find(student => student.name.toLocaleLowerCase() === name.toLocaleLowerCase()) ?? null;

  function summary(item, entry) {
    const marks = item.students.map(student => entry.marks[student.id]).filter(Boolean);
    const scores = marks.map(mark => mark.score).filter(score => score !== null);
    const done = t("doneCount", { done: marks.filter(mark => mark.done).length, all: item.students.length });
    return scores.length ? `${done} · ${t("average", { value: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) })}` : done;
  }

  /* ---------- A class on the server ---------- */
  function membersTab(item) {
    const names = realNames();
    const waiting = item.waiting.map(member => `<li><span class="klass-person">${account.avatar(member.icon)}<span>${esc(member.name)}</span></span>
      <span class="klass-actions">${button(tx("accept"), "accept", { id: member.id, kind: "btn-primary", extra: ` aria-label="${tx("accept")}: ${esc(member.name)}"` })}
      ${button(tx("decline"), "decline", { id: member.id, extra: ` aria-label="${tx("decline")}: ${esc(member.name)}"` })}</span></li>`).join("");
    const members = item.students.map(member => `<li><span class="klass-person">${account.avatar(member.icon)}<span>${esc(member.name)}</span></span>
      <input name="realName" data-id="${esc(member.id)}" maxlength="${LIMITS.name}" autocomplete="off" placeholder="${tx("realName")}" aria-label="${tx("realName")}: ${esc(member.name)}" value="${esc(names[member.id] ?? "")}">
      <button type="button" class="klass-icon-button" data-act="delete-student" data-id="${esc(member.id)}" aria-label="${tx("remove")}: ${esc(member.name)}">✕</button></li>`).join("");
    return `<div class="klass-columns">${waiting ? `<section class="klass-card"><h2>${tx("waitingTitle")} (${item.waiting.length})</h2><ul class="klass-names klass-waiting">${waiting}</ul></section>` : ""}
      <section class="klass-card"><h2>${tx("tabStudents")} (${item.students.length})</h2>${members ? `<ol class="klass-names klass-members">${members}</ol><p class="klass-hint">${tx("realNameNote")}</p>` : `<p class="klass-hint">${tx("noMembers")}</p>`}</section>
      <section class="klass-card"><h2>${tx("classCode")}</h2><p class="klass-code">${dashed(item.code)}</p><p>${tx("classCodeNote")}</p>
      <label class="klass-form"><span>${tx("link")}</span><input name="link" readonly value="${esc(classLink(item))}"></label>
      <div class="klass-actions">${button(tx("copyLink"), "copy-class", { kind: "btn-primary" })}${button(tx("board"), "board")}${button(tx("newCode"), "new-code")}</div></section></div>`;
  }

  const percent = score => (score === null ? "" : Math.round(score));
  // One line for each member, then for those who sent a result and have left the class.
  function sheetRows(item, entry) {
    const { results, marks, copies } = cloud.sheets[entry.id];
    const names = realNames();
    const line = (who, name, icon, member) => {
      const sent = results.filter(result => result.who === who);
      const scores = sent.map(result => result.score).filter(score => score !== null);
      const mark = marks[who] ?? null;
      return {
        who, name, icon, member, sent, copy: copies[who] ?? null, realName: member ? names[who.slice(2)] ?? "" : "", mark,
        score: mark ?? (scores.length ? Math.max(...scores) : null), done: sent.length > 0 || mark !== null,
        review: mark === null && sent.some(result => entry.type === "sheet" || result.items?.includes(null)),
        late: entry.day !== null && sent.length > 0 && code.dayOf(new Date(sent[0].at)) > entry.day
      };
    };
    const members = item.students.map(student => line(`u:${student.id}`, student.name, student.icon, true));
    const known = new Set(members.map(row => row.who));
    const others = [...new Set(results.map(result => result.who))].filter(who => !known.has(who)).map(who => {
      const last = results.findLast(result => result.who === who);
      return line(who, last.name, last.icon, false);
    });
    return [...members, ...others];
  }
  function sheetSummary(item, rows) {
    const members = rows.filter(row => row.member);
    const scores = rows.map(row => row.score).filter(score => score !== null);
    return [members.length ? t("doneCount", { done: members.filter(row => row.done).length, all: members.length }) : "",
      rows.length > members.length ? t("othersCount", { count: rows.length - members.length }) : "",
      scores.length ? t("average", { value: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) }) : ""].filter(Boolean).join(" · ");
  }
  // Which questions the class got wrong most often, counted from everybody's last attempt.
  function hardQuestions(rows) {
    const attempts = rows.map(row => row.sent.at(-1)?.items).filter(Boolean);
    if (attempts.length < 2) return "";
    const hard = attempts[0].map((_, index) => {
      const known = attempts.map(items => items[index]).filter(value => value !== null);
      return { number: index + 1, wrong: known.length ? known.filter(value => value < 1).length / known.length : 0 };
    }).filter(item => item.wrong >= .3).sort((a, b) => b.wrong - a.wrong).slice(0, 5);
    return hard.length ? `<p><strong>${tx("hardQuestions")}</strong> ${hard.map(item => esc(t("hardQuestion", { number: item.number, value: Math.round(item.wrong * 100) }))).join(", ")}</p>` : "";
  }
  function sheetTab(item) {
    if (!item.tasks.length) return empty(tx("noTasks"), tx("noTasksText"));
    const entry = item.tasks.find(found => found.id === ui.resultTask) ?? item.tasks[item.tasks.length - 1];
    ui.resultTask = entry.id;
    const choose = `<label class="klass-form"><span>${tx("task")}</span><select name="resultTask">${[...item.tasks].reverse().map(found =>
      `<option value="${esc(found.id)}"${found.id === entry.id ? " selected" : ""}>${esc(titleOf(found))} (${esc(deadline(found.day))})</option>`).join("")}</select></label>`;
    if (!cloud.sheets[entry.id]) return `<section class="klass-card">${choose}<p class="klass-hint" role="status">${tx("loading")}</p></section>`;
    const rows = sheetRows(item, entry);
    const line = row => `<tr${row.member ? "" : ' class="is-other"'}><th scope="row"><span class="klass-person">${account.avatar(row.icon, 32)}<span>${esc(row.name)}${row.realName ? `<small>${esc(row.realName)}</small>` : ""}${
        row.member ? "" : `<small>${tx("notInClass")}</small>`}</span></span></th>
      <td>${row.done ? `✓${row.sent.length > 1 ? ` <small>${tx("attemptCount", { count: row.sent.length })}</small>` : ""}${row.late ? ` <small>${tx("late")}</small>` : ""}${
        row.review ? ` <small class="klass-review">${tx("needsReview")}</small>` : ""}` : row.copy ? `<small>${tx(row.copy.state === "back" ? "sheetBack" : "sheetDraft")}</small>` : "–"}</td>
      <td><input type="number" min="0" max="100" step="1" inputmode="numeric" data-sheet="${esc(row.who)}" aria-label="${esc(row.name)}: ${tx("score")}" value="${percent(row.score)}"></td>
      <td><span class="klass-actions">${entry.type === "test" && row.sent.length ? button(tx("answers"), "answers", { id: row.sent.at(-1).id, extra: ` aria-label="${tx("answers")}: ${esc(row.name)}"` }) : ""}${
        row.copy ? button(tx("open"), "copy-open", { id: row.who.slice(2), kind: row.review ? "btn-primary" : "btn-outline", extra: ` aria-label="${tx("open")}: ${esc(row.name)}"` }) : ""}
      ${row.member ? "" : `<button type="button" class="klass-icon-button" data-act="delete-result" data-id="${esc(row.who)}" aria-label="${tx("remove")}: ${esc(row.name)}">✕</button>`}</span></td></tr>`;
    return `<section class="klass-card">${choose}<div class="klass-head"><p class="klass-summary" data-summary role="status">${esc(sheetSummary(item, rows))}</p>
      ${rows.length ? `<div class="klass-actions">${button(tx("toJournal"), "to-journal")}${button(tx("toExcel"), "export-sheet")}</div>` : ""}</div>${hardQuestions(rows)}
      ${rows.length ? `<table class="klass-table klass-sheet"><thead><tr><th scope="col">${tx("student")}</th><th scope="col">${tx("done")}</th><th scope="col">${tx("score")}</th><th scope="col"><span class="klass-sr">${tx("answers")}</span></th></tr></thead>
      <tbody>${rows.map(line).join("")}</tbody></table>` : empty(tx("noResults"), tx("noResultsText"))}
      <p class="klass-hint">${tx(entry.type === "sheet" ? "copiesNote" : "sheetNote")} ${rows.length ? tx("toJournalNote") : ""}</p></section>${answersCard(rows)}${sheets.copyCard(entry.id, rows)}`;
  }
  function answersCard(rows) {
    if (!ui.answers) return "";
    const { id, questions, responses, items, math } = ui.answers;
    const row = rows.find(found => found.sent.some(result => result.id === id));
    if (!row) return "";
    const value = (question, answer) => {
      if (answer === null || answer === undefined) return tx("noAnswer");
      if (Array.isArray(answer)) return answer.map(part => value(question, part)).join(question.type === "coordinate" ? "; " : ", ");
      if (question.labels) return math(localized(question.labels[answer]));
      return typeof answer === "boolean" ? tx(answer ? "yes" : "no") : esc(answer);
    };
    return `<section class="klass-card" data-answers><div class="klass-head">${`<h2 tabindex="-1">${esc(row.name)}: ${tx("answers")}</h2>`}${button(tx("close"), "close-answers")}</div>
      <ol class="klass-answers">${questions.map((question, index) => `<li><p>${math(localized(question.prompt))}</p>
        <p>${items[index] === null ? "?" : items[index] === 1 ? "✓" : items[index] > 0 ? "◐" : "✗"} ${value(question, responses[question.id])}</p>
        ${items[index] === 1 || question.answer === undefined ? "" : `<p class="klass-hint">${tx("rightAnswer")} ${value(question, question.answer)}</p>`}</li>`).join("")}</ol></section>`;
  }

  const settingsTab = item => `<div class="klass-columns">${classForm("edit-class", item.name, item.grade ?? "", "tabSettings")}
    <section class="klass-card"><h2>${tx("archiveOrDelete")}</h2><p>${tx("archiveText")}</p><div class="klass-actions">
      ${button(tx(item.archived ? "unarchive" : "toArchive"), "archive-class")}${button(tx("deleteClass"), "delete-class", { kind: "btn-danger-ghost" })}</div></section></div>`;

  function wizardView() {
    const { step } = ui.wizard;
    const steps = ["step1", "step2", currentClass().remote ? "step3Server" : "step3"].map((key, index) =>
      `<li${index + 1 === (typeof step === "string" ? 1 : step) ? ' aria-current="step"' : ""}><b>${index + 1}</b> ${tx(key)}</li>`).join("");
    return `<button type="button" class="klass-back" data-act="class-page">← ${esc(currentClass().name)}</button>
      <div class="klass-title">${heading(tx("giveTask"), 1)}</div><ol class="klass-steps">${steps}</ol>${step === "sheet" ? sheets.editorView() : step === "sat" ? satStep() : step === 1 ? chooseStep() : termsStep()}`;
  }

  function chooseStep() {
    const { type, query, grade } = ui.wizard;
    return `<section class="klass-card"><div class="klass-types" role="group" aria-label="${tx("step1")}">${pickTypes(currentClass().remote).map(item =>
      `<button type="button" class="klass-pill" data-act="material-type" data-id="${item}" aria-pressed="${item === type}">${icon(TYPE_ICON[item])}${esc(sectionOf(item) ?? t(`type_${item}`))}</button>`).join("")}</div>
      <div class="klass-fields"><label><span>${tx("search")}</span><input type="search" name="query" autocomplete="off" value="${esc(query)}"></label>
      ${type === "sat" ? "" : `<label><span>${tx("grade")}</span><select name="materialGrade"><option value="">${tx("allGrades")}</option>${GRADES.map(item =>
        `<option value="${item}"${String(item) === grade ? " selected" : ""}>${item}</option>`).join("")}</select></label>`}</div>
      <div data-materials>${materialList()}</div></section>`;
  }

  function materialList() {
    const { type, query, grade } = ui.wizard;
    if (type === "lesson" && ["idle", "loading"].includes(lessonsState)) return `<p class="klass-hint" role="status">${tx("loading")}</p>`;
    if (type === "lesson" && lessonsState === "failed") return empty(tx("lessonsFailed"), "");
    if (type === "test" && !assessment) return ui.wizard.testsFailed ? empty(tx("testsFailed"), "") : `<p class="klass-hint" role="status">${tx("loading")}</p>`;
    if (type === "sat" && !sat) return ui.wizard.satFailed ? empty(tx("satFailed"), "") : `<p class="klass-hint" role="status">${tx("loading")}</p>`;
    const source = { lesson: () => lessons, lab: labs, game: games, test: testList, sat: satList, sheet: () => sheets.list() }[type]();
    const top = type === "sheet" ? sheets.listTop() : "";
    if (!source.length) return type === "sheet" ? `${empty(tx("noSheets"), tx("noSheetsText"))}${top}` : type === "test"
      ? `${empty(tx("noTests"), tx("noTestsText"))}${button(tx("openSinaw"), "open-sinaw")}` : empty(tx("noMaterials"), "");
    const needle = query.trim().toLocaleLowerCase();
    const found = source.filter(item => (!grade || !item.grades.length || item.grades.includes(Number(grade))) &&
      (!needle || [item.ref, ...(typeof item.title === "string" ? [item.title] : Object.values(item.title))]
        .some(text => String(text).toLocaleLowerCase().includes(needle))));
    if (!found.length) return top + empty(tx("nothingFound"), tx("nothingFoundText"));
    return `${top}<ul class="klass-materials">${found.map(item => `<li><button type="button" data-act="choose" data-id="${esc(item.ref)}">
      <strong>${esc(localized(item.title))}</strong><span class="klass-meta">${[item.grades.length ? tx("gradeShort", { grade: item.grades.join(", ") }) : "",
        item.count ? tx("questions", { count: item.count }) : ""].filter(Boolean).join(" · ")}${item.exercises ? tx("sheetItems", { count: item.exercises }) : ""}</span></button>${type === "sheet" ? sheets.rowActions(item) : ""}</li>`).join("")}</ul>`;
  }

  // The questions of a KAASat set. All are chosen at first, and the teacher can leave some out.
  function satStep() {
    const { chosen, picked } = ui.wizard;
    const math = value => window.MathEngine?.renderMathInText(value) ?? esc(value);
    const rows = sat.sets.find(set => set.ref === chosen.ref).ids.map((id, index) => {
      const question = sat.questions.get(id);
      const { choices, answers, subtopic, difficulty, figure } = question;
      return `<li><label><input type="checkbox" name="satQuestion" value="${esc(id)}"${picked.has(id) ? " checked" : ""}>
        <span class="klass-question"><span><b>${index + 1}.</b> ${math(sat.toQuestion(question).prompt)}</span>
        ${figure ? `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(figure.svg).replace(/'/g, "%27")}" width="260" height="170" alt="${esc(figure.alt)}">` : ""}
        ${choices.length ? `<span class="klass-choices">${choices.map((choice, place) => `<span${"ABCDEFGH"[place] === answers[0] ? ' class="is-right"' : ""}>${"ABCDEFGH"[place]}) ${math(choice)}</span>`).join("")}</span>`
          : `<span class="klass-choices"><span class="is-right">${tx("rightAnswer")} ${esc(answers[0])}</span></span>`}
        <span class="klass-meta">${esc(subtopic)} · ${tx(`sat_${difficulty}`)}</span></span></label></li>`;
    }).join("");
    return `<form class="klass-card klass-form" data-form="sat-pick"><div class="klass-chosen">${badge("sat")}<strong>${esc(localized(chosen.title))}</strong></div>
      <p class="klass-hint">${tx("satPickNote")}</p>
      <div class="klass-actions">${button(tx("chooseAll"), "sat-all")}${button(tx("chooseNone"), "sat-none")}<span class="klass-summary" data-picked role="status">${tx("satPicked", { count: picked.size })}</span></div>
      <ol class="klass-questions">${rows}</ol>
      <div class="klass-actions"><button type="submit" class="btn btn-primary">${tx("continue")}</button>${button(tx("back"), "wizard-back")}</div></form>`;
  }

  function termsStep() {
    const { chosen, day, attempts, files, picked } = ui.wizard;
    const isTest = ["test", "sat"].includes(chosen.type);
    const rows = files.map((file, index) => `<div class="klass-file-row">
      <label><span>${tx("fileName")}</span><input name="fileName" data-index="${index}" maxlength="80" autocomplete="off" value="${esc(file.name)}"></label>
      <label><span>${tx("fileLink")}</span><input name="fileUrl" data-index="${index}" maxlength="1000" inputmode="url" autocomplete="off" placeholder="https://drive.google.com/…" value="${esc(file.url)}"></label>
      <button type="button" class="klass-icon-button" data-act="remove-file" data-id="${index}" aria-label="${tx("remove")}: ${esc(file.name || t("fileDefault", { number: index + 1 }))}">✕</button></div>`).join("");
    return `<form class="klass-card klass-form" data-form="create-task"><div class="klass-chosen">${badge(chosen.type)}<strong>${esc(localized(chosen.title))}</strong>${
        chosen.type === "sat" ? `<span class="klass-meta">${tx("questions", { count: picked.size })}</span>` : ""}</div>
      <div class="klass-fields"><label><span>${tx("deadline")}</span><input type="date" name="day" min="${code.dayToInput(today())}" max="2037-01-01" value="${esc(day)}"></label>
      ${isTest ? `<label><span>${tx("attempts")}</span><select name="attempts">${[0, 1, 2, 3, 5].map(value =>
        `<option value="${value}"${value === attempts ? " selected" : ""}>${value || tx("unlimited")}</option>`).join("")}</select></label>` : ""}</div>
      <p class="klass-hint">${tx("deadlineNote")}</p>
      <fieldset class="klass-fieldset"><legend>${tx("filesOptional")}</legend>${rows}
      ${files.length < code.MAX_FILES ? button(`+ ${tx("addFile")}`, "add-file") : ""}
      <p class="klass-hint">${tx("filesHow")}</p><p class="klass-hint">${tx("filesPublic")}</p></fieldset>${isTest ? `<p class="klass-hint">${tx(currentClass().remote ? "testServerNote" : chosen.type === "sat" ? "satNote" : "testNote")}</p>` : ""}
      <div class="klass-actions"><button type="submit" class="btn btn-primary">${tx(currentClass().remote ? "giveToClass" : "getCode")}</button>${button(tx("back"), "wizard-back")}</div></form>`;
  }

  function readyView() {
    const item = currentClass();
    const entry = item.tasks.find(found => found.id === ui.taskId);
    const shown = taskCode(entry);
    return `<button type="button" class="klass-back" data-act="class-page">← ${esc(item.name)}</button>
      <section class="klass-card klass-ready"><div class="klass-chosen">${badge(entry.type)}<span class="klass-meta">${esc(deadline(entry.day))}</span></div>
      ${heading(esc(titleOf(entry)), 1)}
      ${shown ? `<p class="klass-label">${tx("taskCode")}</p><p class="klass-code">${shown}</p>` : `<p>${tx(entry.remote ? "givenToClass" : "testNoCode")}</p>`}
      ${entry.remote ? "" : `<label class="klass-form"><span>${tx("link")}</span><input name="link" readonly value="${esc(taskLink(entry))}"></label>`}
      <div class="klass-actions">${entry.remote ? "" : button(tx("copyLink"), "copy-link", { id: entry.id, kind: "btn-primary" })}
        ${shown ? button(tx("copyCode"), "copy-code", { id: entry.id }) : ""}${button(tx("board"), "board", { id: entry.id })}${button(tx("tryTask"), "try-task", { id: entry.id })}</div>
      ${fileList(entry)}${shown && entry.files?.length ? `<p class="klass-warning">${tx("codeNoFiles")}</p>` : ""}
      <p class="klass-hint">${tx(entry.remote ? "readyServerNote" : shown ? "readyNote" : "readyTestNote")}</p></section>`;
  }

  function enterView() {
    const data = studentData();
    ui.profile ??= data.name;
    // Tasks from the server are on the student's own page.
    const recent = data.recent.filter(item => !item.remote).map(item => `<li class="klass-row"><div class="klass-row-main">${badge(item.type)}<strong>${esc(titleOf(item))}</strong>
      <span class="klass-meta">${esc(deadline(item.day))}${item.doneAt ? ` · ${tx("done")}` : ""}</span></div>
      ${button(tx("open"), "open-recent", { id: item.id, extra: ` aria-label="${tx("open")}: ${esc(titleOf(item))}"` })}</li>`).join("");
    return `<div class="klass-columns"><form class="klass-card klass-form klass-enter" data-form="enter">${heading(tx(enterTitle), 1)}<p>${tx(server ? "enterServerText" : "enterText")}</p>
      <label><span>${tx(server ? "classCode" : "taskCode")}</span><input name="code" class="klass-code-input" maxlength="12" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${server ? "ABC-123" : "ABCD-1234"}" value="${esc(ui.code)}"></label>
      ${server ? "" : `<label><span>${tx("profileName")}</span><input name="profile" maxlength="${LIMITS.name}" autocomplete="off" value="${esc(ui.profile)}"></label>
      <p class="klass-hint">${tx("profileNote")}</p>`}<button type="submit" class="btn btn-primary">${tx(server ? "continue" : "start")}</button></form>
      ${server && !recent ? "" : `<section class="klass-card"><h2>${tx("recent")}</h2>${recent ? `<ul class="klass-list">${recent}</ul>` : `<p class="klass-hint">${tx("noRecent")}</p>`}</section>`}</div>`;
  }

  /* ---------- A student's classes on the server ---------- */
  function joinView() {
    const { name, teacher, icon: face, code: classCode } = ui.join;
    const next = !user() ? `<p>${tx("joinNeedsAccount")}</p><div class="klass-actions">${button(tx("signIn"), "join-sign-in", { kind: "btn-primary" })}</div>`
      : isTeacher() ? `<p class="klass-warning">${tx("joinTeacher")}</p>`
        : `<p>${tx("joinText")}</p><div class="klass-actions">${button(tx("askToJoin"), "join", { id: classCode, kind: "btn-primary" })}</div>`;
    return `<section class="klass-card klass-task"><p class="klass-label">${tx("className")}</p>${heading(esc(name), 1)}
      <p class="klass-person">${account.avatar(face)}<span>${tx("role_teacher")}: <strong>${esc(teacher)}</strong></span></p>${next}</section>`;
  }
  function myView() {
    const enter = `<form class="klass-card klass-form" data-form="enter"><h2>${tx("navJoin")}</h2><label><span>${tx("classCode")}</span>
      <input name="code" class="klass-code-input" maxlength="12" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC-123" value="${esc(ui.code)}"></label>
      <button type="submit" class="btn btn-primary">${tx("continue")}</button></form>`;
    if (!cloud.mine) return `${heading(tx("navMy"), 1)}<p class="klass-hint" role="status">${tx("loading")}</p>`;
    const classes = cloud.mine.map(item => {
      const tasks = item.tasks.map(entry => `<li class="klass-row"><div class="klass-row-main">${badge(entry.type)}<strong>${esc(titleOf(entry))}</strong>
        <span class="klass-meta">${esc(deadline(entry.day))}${isActive(entry) ? "" : ` · ${tx("over")}`}</span></div>
        <span class="klass-actions">${["draft", "back"].includes(entry.state) ? `<b class="klass-score">${tx(entry.state === "back" ? "sheetBack" : "sheetDraft")}</b>` : entry.sent || entry.score !== null ? `<b class="klass-score">${entry.score === null ? (["test", "sheet"].includes(entry.type) ? tx("needsReview") : `✓ ${tx("done")}`) : `${percent(entry.score)}%`}</b>` : ""}
        ${button(tx("open"), "open-mine", { id: entry.code, kind: entry.sent ? "btn-outline" : "btn-primary", extra: ` aria-label="${tx("open")}: ${esc(titleOf(entry))}"` })}</span></li>`).join("");
      return `<section class="klass-card"><div class="klass-head"><h2>${esc(item.name)}</h2><span class="klass-person">${account.avatar(item.icon, 32)}<span>${esc(item.teacher)}</span></span></div>
        ${item.approved ? tasks ? `<ul class="klass-list">${tasks}</ul>` : `<p class="klass-hint">${tx("noTasks")}</p>` : `<p class="klass-warning">${tx("waitingApproval")}</p>`}
        <div class="klass-actions"><button type="button" class="klass-link" data-act="leave" data-id="${esc(item.id)}">${tx("leave")}</button></div></section>`;
    }).join("");
    return `<div class="klass-title">${heading(tx("navMy"), 1)}</div>${classes || empty(tx("noMyClasses"), tx("noMyClassesText"))}${enter}`;
  }

  // Whose work it is. Several pupils may use one computer.
  const identity = () => (user() ? `${isTeacher() ? "t" : "u"}:${user().id}` : null);
  const isMine = record => Boolean(record?.by) && record.by === identity();

  function remoteTaskView() {
    const back = isTeacher() ? (currentClass() ? ["class-page", esc(currentClass().name)] : ["nav", tx("navClasses"), "classes"]) : ["nav", tx("navMy"), "my"];
    return `<button type="button" class="klass-back" data-act="${back[0]}"${back[2] ? ` data-id="${back[2]}"` : ""}>← ${back[1]}</button>
      <section class="klass-card klass-task${task.type === "sheet" ? " is-sheet" : ""}"><div class="klass-chosen">${badge(task.type)}<span class="klass-meta">${esc(deadline(task.day))}</span></div>
      ${heading(esc(titleOf(task)), 1)}${isActive(task) ? "" : `<p class="klass-warning">${tx("lateText")}</p>`}${fileList(task)}
      ${isTeacher() ? `<p class="klass-warning">${tx("previewNote")}</p>` : ""}
      <div class="klass-own">${user() ? (task.type === "sheet" ? sheets.studentView(task.remote) : ownWork()) : `<p class="klass-warning">${tx("error_signIn")}</p>${button(tx("signIn"), "join-sign-in", { kind: "btn-primary" })}`}</div></section>`;
  }
  function ownWork() {
    const record = recordOf(task.id) ?? task;
    const mine = isMine(record);
    const result = mine ? record.result : null;
    const waits = mine && server.waiting(task.remote).some(item => `u:${item.owner}` === record.by);
    const isTest = task.type === "test";
    const over = isTest && task.attempts > 0 && (result?.sent ?? 0) >= task.attempts;
    const label = isTest ? (result ? "tryAgain" : "start") : mine && record.openedAt ? "openAgain" : "start";
    const actions = isTeacher() ? button(tx("start"), "start-task", { kind: "btn-primary" })
      : `${over ? `<p class="klass-warning">${tx("noAttemptsLeft")}</p>` : waits && isTest ? "" : button(tx(label), "start-task", { kind: result ? "btn-outline" : "btn-primary" })}
        ${!isTest && mine && record.openedAt && !record.doneAt ? button(tx("finish"), "finish-task", { kind: "btn-primary" }) : ""}`;
    const card = waits ? `<div class="klass-result" role="status"><span class="klass-label">${tx("result")}</span><strong>${tx("notSentYet")}</strong><p>${tx("notSentText")}</p>${button(tx("sendAgain"), "send-again")}</div>`
      : result ? resultCard(result.score === null ? t(isTest ? "needsReview" : "done") : `${percent(result.score)}%`, result.at,
        isTest ? t("attemptNumber", { number: result.sent }) : "", { name: user().name, note: "sentToTeacher", items: result.items }) : "";
    return `<div class="klass-actions">${actions}</div>${card || `<p class="klass-hint">${tx(isTest ? "how_serverTest" : `how_${task.type}`)}</p>`}`;
  }

  const recordOf = id => studentData().recent.find(item => item.id === id) ?? null;
  function attemptsOf(item) {
    return (savedAssessments()?.attempts ?? []).filter(attempt => attempt.assessment.id === item.ref);
  }

  function taskView() {
    if (task.remote) return remoteTaskView();
    const saved = recordOf(task.id) ?? task;
    ui.profile ??= studentData().name;
    const late = task.day !== null && task.day < today();
    let result = "";
    let startLabel = saved.openedAt ? "openAgain" : "start";
    let blocked = false;
    if (task.type === "test") {
      const attempts = attemptsOf(task);
      const finished = attempts.filter(attempt => attempt.submittedAt !== null);
      const running = attempts.length > finished.length;
      startLabel = running ? "continue" : finished.length ? "tryAgain" : "start";
      blocked = !running && task.attempts > 0 && finished.length >= task.attempts;
      const last = finished[finished.length - 1];
      if (last) {
        const outcome = assessment.resultFor(last);
        result = resultCard(outcome.percent === null ? t("needsReview") : `${Math.round(outcome.percent)}%`, last.submittedAt,
          t("attemptNumber", { number: finished.length }), { note: "sendResultNote", send: true });
      }
    } else if (saved.doneAt) result = resultCard(t("done"), saved.doneAt, "");
    return `<button type="button" class="klass-back" data-act="nav" data-id="enter">← ${tx(enterTitle)}</button>
      <section class="klass-card klass-task"><div class="klass-chosen">${badge(task.type)}<span class="klass-meta">${esc(deadline(task.day))}</span></div>
      ${heading(esc(titleOf(task)), 1)}${late ? `<p class="klass-warning">${tx("lateText")}</p>` : ""}${fileList(task)}
      <label class="klass-form"><span>${tx("profileName")}</span><input name="profile" maxlength="${LIMITS.name}" autocomplete="off" value="${esc(ui.profile)}"></label>
      <div class="klass-actions">${blocked ? `<p class="klass-warning">${tx("noAttemptsLeft")}</p>` : button(tx(startLabel), "start-task", { kind: result ? "btn-outline" : "btn-primary" })}
      ${task.type !== "test" && saved.openedAt && !saved.doneAt ? button(tx("finish"), "finish-task", { kind: "btn-primary" }) : ""}</div>
      ${result || `<p class="klass-hint">${tx(`how_${task.type}`)}</p>`}</section>`;
  }

  function resultCard(value, at, extra, { name = ui.profile, note = "showTeacher", items = null, send = false } = {}) {
    const late = task.day !== null && code.dayOf(new Date(at)) > task.day;
    return `<div class="klass-result" role="status"><span class="klass-label">${tx("result")}</span>
      <strong data-result-name>${esc(name || t("noName"))}</strong><b>${esc(value)}</b>
      <span>${esc(time(at))}${extra ? ` · ${esc(extra)}` : ""}${late ? ` · ${tx("late")}` : ""}</span>${items ? marksList(items) : ""}<p>${tx(note)}</p>${send ? button(tx("copyResult"), "copy-result", { kind: "btn-primary" }) : ""}</div>`;
  }
  const marksList = items => `<ol class="klass-marks">${items.map(item => `<li>${item === null ? "?" : item === 1 ? "✓" : item > 0 ? "◐" : "✗"}</li>`).join("")}</ol>`;

  function render(focus = false) {
    if (!root) return;
    if (ui.view === "my" && !isStudent()) ui.view = "enter";
    if (["classes", "journal"].includes(ui.view) && isStudent()) ui.view = "my";
    // A temporary password must be changed before anything else opens.
    if (user()?.mustChange && ["classes", "class", "wizard", "ready", "my"].includes(ui.view)) ui.view = "account";
    if (["class", "wizard", "ready"].includes(ui.view)) {
      const item = currentClass();
      if (!item) ui.view = "classes";
      else if (ui.view === "ready" && !item.tasks.some(found => found.id === ui.taskId)) ui.view = "class";
    }
    const view = { classes: classesView, class: classView, wizard: wizardView, ready: readyView, enter: enterView, task: taskView, incoming: incomingView,
      journal: journalView, my: myView, join: joinView, account: account?.view }[ui.view];
    root.innerHTML = `${nav()}<p class="klass-notice${ui.noticeKind ? ` is-${ui.noticeKind}` : ""}" data-notice role="status"${ui.notice ? "" : " hidden"}>${ui.notice ? tx(ui.notice) : ""}</p>${view()}`;
    if (focus) root.querySelector("[data-heading]")?.focus({ preventScroll: true });
    renderReturnBar();
    drawn = JSON.stringify(cloud);
    if (ui.view === "account") void account.mounted(root);
    if (ui.view === "journal") void showJournal();
  }

  /* ---------- Keeping up with the server ---------- */
  let drawn = "";
  const CHECK_EVERY = 15000;
  const splitMembers = members => ({ students: members.filter(member => member.approved), waiting: members.filter(member => !member.approved) });
  function toClass({ class: item, members, tasks }) {
    return {
      ...item, remote: true, ...splitMembers(members),
      tasks: tasks.map(entry => ({ ...entry, id: entry.code, remote: entry.code, data: null, marks: {} }))
    };
  }
  const askClass = async id => { cloud.open = toClass(await server.request("GET", `classes/${id}`)); };
  const askSheet = async id => { cloud.sheets[id] = await server.request("GET", `tasks/${id}/results`); };
  async function ask() {
    const me = user();
    if (!me || me.mustChange) return;
    const { view, tab, classId } = ui;
    if (me.role === "student") {
      if (view === "my") cloud.mine = (await server.request("GET", "my")).classes;
    } else if (view === "classes") cloud.classes = (await server.request("GET", "classes")).classes;
    else if (view === "class" && cloud.open?.id === classId) {
      const last = cloud.open.tasks.at(-1)?.id;
      const wanted = cloud.open.tasks.some(entry => entry.id === ui.resultTask) ? ui.resultTask : last;
      await Promise.all([askClass(classId), ...(tab === "results" && wanted ? [askSheet(wanted)] : [])]);
    }
  }
  // Somebody who is typing is not interrupted; the news appears at the next check.
  const isTyping = () => root.contains(document.activeElement) && /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);
  // The free plan counts every row the database reads, so an open page asks only for what can
  // change under the teacher's eyes: new requests to join and new results.
  let checks = 0;
  async function askNews() {
    checks++;
    const { view, tab, classId, resultTask } = ui;
    if (!user() || user().mustChange) return;
    // New tasks appear on an open page too, but a list that rarely changes is read less often.
    if (view === "my" && (cloud.mine?.some(item => !item.approved) || checks % 4 === 0)) await ask();
    else if (view !== "class" || cloud.open?.id !== classId) return;
    else if (tab === "students") {
      const { members } = await server.request("GET", `classes/${classId}/members`);
      if (cloud.open?.id === classId) Object.assign(cloud.open, splitMembers(members));
    } else if (tab === "results" && cloud.sheets[resultTask]) await askSheet(resultTask);
  }
  async function refresh(load = ask) {
    await load();
    if (drawn === JSON.stringify(cloud) || isTyping()) return;
    const { act, id } = document.activeElement?.dataset ?? {};
    render();
    if (act) root.querySelector(`[data-act="${act}"]${id ? `[data-id="${CSS.escape(id)}"]` : ""}`)?.focus({ preventScroll: true });
  }
  function show(view, changes = {}) {
    // Leaving a worksheet sends what was typed last.
    if (ui.view === "task" && view !== "task") void sheets?.save();
    Object.assign(ui, { notice: "", noticeKind: "" }, changes, { view });
    if (view !== "task" && /^#klass/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
    render(true);
    if (user()) refresh().catch(fail);
  }
  // The answer can come after the teacher has already opened another page, which must stay open.
  function stayOrShowClass() {
    if (ui.view === "class") show("class");
    else refresh().catch(fail);
  }
  function notify(key, kind = "") {
    if (!Object.hasOwn(window.TRANSLATIONS[lang()].klass, key)) key = "error_failed";
    Object.assign(ui, { notice: key, noticeKind: kind });
    const line = root.querySelector("[data-notice]");
    line.className = `klass-notice${kind ? ` is-${kind}` : ""}`;
    line.textContent = t(key);
    line.hidden = false;
    line.scrollIntoView({ block: "nearest" });
  }
  function refreshMaterials() {
    const list = root?.querySelector("[data-materials]");
    if (list) list.innerHTML = materialList();
  }

  /* ---------- Return to the task from another section ---------- */
  function renderReturnBar() {
    const section = document.getElementById("section-live");
    let bar = document.getElementById("klassReturnBar");
    if (!task || section.classList.contains("active")) {
      bar?.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("aside");
      bar.id = "klassReturnBar";
      bar.className = "klass-return";
      document.body.append(bar);
      bar.addEventListener("click", event => {
        const act = event.target.closest("[data-return]")?.dataset.return;
        if (act === "open") {
          window.MathKAAShell.switchSection("live");
          show("task");
        } else if (act === "close") {
          task = null;
          if (ui.view === "task") show("enter");
          renderReturnBar();
        }
      });
    }
    bar.innerHTML = `<span>${tx("task")}: ${esc(titleOf(task))}</span><button type="button" class="btn btn-primary btn-sm" data-return="open">${tx("backToTask")}</button>
      <button type="button" class="klass-icon-button" data-return="close" aria-label="${tx("closeBar")}">✕</button>`;
  }

  /* ---------- Opening a task ---------- */
  function setTask(item) {
    const id = item.remote ? `server-${item.remote}` : item.type === "test" ? `test-${item.ref}`.slice(0, 40) : `${item.type}-${taskCode(item)}`;
    task = { id, ...item, openedAt: null, doneAt: null };
    changeStudent(data => {
      const known = data.recent.find(entry => entry.id === id);
      if (known) {
        Object.assign(task, { openedAt: known.openedAt, doneAt: known.doneAt });
        if (item.remote && !item.by) Object.assign(task, { result: known.result, by: known.by });
        // The same task opened by its code keeps the files its link brought earlier.
        if (!item.remote && !item.files.length && known.files?.length) Object.assign(task, { files: known.files, data: known.data });
      }
      data.recent = [task, ...data.recent.filter(entry => entry.id !== id)].slice(0, LIMITS.recent);
    });
    show("task");
  }
  function markTask(changes) {
    changeStudent(data => {
      const item = data.recent.find(entry => entry.id === task.id);
      if (item) Object.assign(item, changes);
    });
    Object.assign(task, changes);
  }

  // A class on the server. Returns false when there is no such code.
  async function openServerCode(serverCode) {
    try {
      show("join", { join: (await server.request("GET", `codes/${serverCode}`)).class });
      return true;
    } catch (error) {
      if (error.key === "badCode" || error.key === "notFound") return false;
      throw error;
    }
  }
  function setServerTask({ task: item, test }, own = null) {
    const { type, ref, title, day, attempts, files } = item;
    const next = { type, ref, title, day, attempts, files, data: null, remote: item.code, result: null, by: null };
    if (own) Object.assign(next, { result: own, by: identity() });
    if (![next].every(value => SERVER_TYPES.includes(value.type) && isRef(value.ref) && isTitle(value.title) && code.validDay(value.day) && isRemoteTask(value))) throw new TypeError("invalid-task");
    sealed = test && type !== "sheet" ? { code: item.code, test } : null;
    if (type === "sheet" && isTeacher()) sheets.preview(item.code, test);
    setTask(next);
    if (own && !task.doneAt) markTask({ openedAt: own.at, doneAt: own.at });
  }
  const plainCode = text => String(text).toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");

  async function openCode(text) {
    // A code from the server is shorter than one that carries the task itself.
    if (server && plainCode(text).length === 6) return /^[0-9A-HJKMNP-TV-Z]{6}$/.test(plainCode(text)) && openServerCode(plainCode(text));
    // Labs and games are known at once; only an unknown code waits for the lesson list.
    let found = code.decodeCode(text, materials());
    if (!found && lessonsState !== "ready") {
      await loadLessons();
      found = code.decodeCode(text, materials());
    }
    if (!found) return false;
    const { title } = materials().find(item => item.type === found.type && item.ref === found.ref);
    setTask({ type: found.type, ref: found.ref, title, day: found.day, attempts: 0, files: [], data: null });
    return true;
  }
  async function openTaskLink(data) {
    const { type, ref, day, files } = await code.decodeTask(data);
    const find = () => materials().find(item => item.type === type && item.ref === ref);
    if (type === "lesson") await loadLessons();
    const found = find();
    if (!found) throw new TypeError("invalid-link");
    setTask({ type, ref, title: found.title, day, attempts: 0, files, data: files.length ? data : null });
  }
  async function openTestLink(data) {
    const { day, attempts, files, test } = await readTest(data);
    await loadAssessment();
    if (!assessment.validAssessment(test) || !assessment.usableTest(test) || !/^klass-[0-9a-f]{16}$/.test(test.id)) throw new TypeError("invalid-link");
    setTask({ type: "test", ref: test.id, title: test.title, day, attempts, files, data });
  }

  // Answers a student sent back. They are scored here, with the test this browser gave out.
  async function openResultLink(data) {
    const { ref, name, at, number, responses } = await code.decodeResult(data);
    const item = teacherData().classes.find(found => found.tasks.some(entry => entry.type === "test" && entry.ref === ref));
    if (!item) {
      show(isStudent() ? "enter" : "classes");
      return notify("resultNoTaskText", "error");
    }
    const entry = item.tasks.find(found => found.ref === ref);
    const [{ test }, { answerFraction, validResponse }, { scoreRows }] = await Promise.all([
      readTest(entry.data), import("../shared/assessment/answers.mjs"), import("../shared/assessment/grading.mjs"), loadAssessment()]);
    const known = new Map(test.questions.map(question => [question.id, question]));
    if (!Object.entries(responses).every(([id, response]) => known.has(id) && validResponse(known.get(id), response))) throw new TypeError("invalid-link");
    const items = test.questions.map(question => answerFraction(question, Object.hasOwn(responses, question.id) ? responses[question.id] : null));
    const score = items.includes(null) ? null : scoreRows(test.questions.map(({ points, weight = 1 }, index) =>
      ({ earned: items[index] * points, maximum: points, weight }))).percent;
    show("incoming", { resultLink: "", incoming: { classId: item.id, taskId: entry.id, name, at, number, score, items, studentId: name ? namesake(item, name)?.id ?? "new" : "" } });
  }

  const wrongCode = () => (server ? "badServerCode" : "badCode");
  async function openHash() {
    const hash = location.hash;
    if (hash === "#klass") {
      window.MathKAAShell.switchSection("live");
      show("classes");
      return;
    }
    if (hash === "#kod") {
      window.MathKAAShell.switchSection("live");
      show("enter");
      return;
    }
    const match = /^#(klass|klass-test|klass-task|klass-result)=(.+)$/.exec(hash);
    if (!match) return;
    window.MathKAAShell.switchSection("live");
    ui.view = "enter";
    render();
    notify("loading");
    try {
      if (match[1] === "klass-test") await openTestLink(match[2]);
      else if (match[1] === "klass-task") await openTaskLink(match[2]);
      else if (match[1] === "klass-result") await openResultLink(match[2]);
      else if (!(await openCode(match[2]))) throw new TypeError("invalid-code");
    } catch (error) {
      if (location.hash !== hash) return;
      show("enter");
      if (server && error instanceof server.ServerError) return fail(error);
      const problem = match[1] !== "klass" && !window.DecompressionStream ? "oldBrowser"
        : ["klass", "klass-task"].includes(match[1]) && lessonsState === "failed" ? "lessonsFailed" : match[1] === "klass" ? wrongCode() : "badLink";
      notify(problem, "error");
    }
  }

  async function startServerTest() {
    if (sealed?.code !== task.remote) sealed = { code: task.remote, test: (await server.request("GET", `tasks/${task.remote}`)).test };
    const { test } = sealed;
    await loadAssessment();
    if (!assessment.validAssessment(test) || !assessment.usableTest(test) || test.id !== `klass-server-${task.remote}`) throw new TypeError("invalid-test");
    const { sinaw } = await import("../kaa-sinaw/professional.mjs");
    if (!sinaw.startShared(test, { fresh: !isMine(recordOf(task.id)) })) return;
    markServerTask();
    window.MathKAAShell.switchSection("constructor");
  }
  // On a shared computer the next pupil starts from the beginning.
  function markServerTask() {
    markTask(isMine(recordOf(task.id)) ? { openedAt: task.openedAt ?? Date.now() } : { openedAt: Date.now(), doneAt: null, result: null, by: identity() });
  }
  // KAASınaw hands over a finished server test. It is kept here until the server has it.
  function submitTest(attempt) {
    const remote = attempt.assessment.id.slice("klass-server-".length);
    const record = recordOf(`server-${remote}`);
    const by = record?.by ?? identity();
    if (by?.startsWith("t:")) window.MathKAAShell.toast(t("previewNote"));
    else if (by) void server?.send({ attemptId: attempt.id, code: remote, owner: by.slice(2), responses: attempt.responses });
    if (record) task = record;
    window.MathKAAShell.switchSection("live");
    show(record ? "task" : "my");
  }
  function keepResult(item, result) {
    sheets.sent(item);
    changeStudent(data => {
      const record = data.recent.find(entry => entry.id === `server-${item.code}`);
      if (record?.by !== `u:${item.owner}`) return;
      Object.assign(record, { doneAt: result.at, result: { score: result.score, items: result.items, at: result.at, sent: result.sent } });
      if (task?.id === record.id) task = record;
    });
    window.MathKAAShell.toast(t("sentToTeacher"));
    if (ui.view === "task") render();
  }

  async function startTask() {
    if (!task.remote) saveProfile();
    if (task.remote && task.type === "test") return startServerTest();
    if (task.type === "test") {
      const { test } = await readTest(task.data);
      await loadAssessment();
      if (!assessment.validAssessment(test) || !assessment.usableTest(test) || test.id !== task.ref) throw new TypeError("invalid-link");
      const { sinaw } = await import("../kaa-sinaw/professional.mjs");
      if (!sinaw.startShared(test)) return;
      markTask({ openedAt: task.openedAt ?? Date.now() });
      window.MathKAAShell.switchSection("constructor");
      return;
    }
    if (task.type === "lesson") {
      // The lesson library starts on its own and may still be loading right after a link opens.
      for (let i = 0; i < 100 && !window.KAASabaqV040; i++) await new Promise(resolve => setTimeout(resolve, 100));
      if (!window.KAASabaqV040?.hasLesson(task.ref)) throw new Error("lesson-unavailable");
    }
    if (task.remote) markServerTask();
    else markTask({ openedAt: task.openedAt ?? Date.now() });
    window.MathKAAShell[{ lesson: "openLessonById", lab: "openLabById", game: "openGameById" }[task.type]](task.ref);
  }

  function saveProfile() {
    const name = (ui.profile ?? "").trim();
    if (name !== studentData().name) changeStudent(data => { data.name = name; });
  }

  /* ---------- Creating a task ---------- */
  async function createTask() {
    const { chosen, day: input, attempts, picked } = ui.wizard;
    const day = input ? code.dayFromInput(input) : null;
    if (input && (day === null || day < today())) return notify("badDate", "error");
    const files = [];
    for (const [index, file] of ui.wizard.files.entries()) {
      if (!file.url.trim() && !file.name.trim()) continue;
      const url = code.fileUrl(file.url);
      if (!url) {
        notify("badFile", "error");
        root.querySelector(`[name="fileUrl"][data-index="${index}"]`).focus();
        return;
      }
      files.push({ name: file.name.trim() || t("fileDefault", { number: index + 1 }), url });
    }
    const entry = {
      id: newId(), type: chosen.type === "sat" ? "test" : chosen.type, ref: chosen.ref, title: chosen.title, day,
      attempts: ["test", "sat"].includes(chosen.type) ? attempts : 0, files, data: null, createdAt: Date.now(), marks: {}
    };
    const satChoice = chosen.type === "sat" ? { id: `klass-${newId()}`, set: chosen.ref, ids: [...picked] } : null;
    if (currentClass().remote) return createServerTask(entry, satChoice);
    if ((entry.type === "test" || files.length) && !window.CompressionStream) return notify("oldBrowser", "error");
    if (satChoice) {
      entry.ref = satChoice.id;
      entry.data = await code.encodeTest({ sat: satChoice, day, attempts, files });
    } else if (chosen.type === "test") {
      const test = savedAssessments()?.assessments.find(item => item.id === chosen.ref);
      if (!test) return notify("testsFailed", "error");
      // Each task gets its own copy, so its attempts are counted apart from the original's.
      entry.ref = `klass-${newId()}`;
      try {
        entry.data = await code.encodeTest({ test: code.compactTest(test, entry.ref), day, attempts, files });
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return notify("testTooLarge", "error");
      }
    } else if (files.length) entry.data = await code.encodeTask(entry);
    const added = changeClass(item => {
      if (item.tasks.length >= LIMITS.tasks) return false;
      item.tasks.push(entry);
      return true;
    });
    if (!added) return notify("limitReached", "error");
    show("ready", { taskId: entry.id, wizard: null });
  }

  async function createServerTask({ type, ref, title, day, attempts, files }, satChoice) {
    const body = { type, ref, title, day, attempts, files };
    if (type === "sheet") body.sheet = code.plainSheet(sheets.template(ref));
    if (type === "test") {
      const test = satChoice ? await satTest(satChoice) : savedAssessments()?.assessments.find(item => item.id === ref);
      if (!test) return notify("testsFailed", "error");
      body.test = code.compactTest(test, `klass-${newId()}`);
    }
    const id = ui.classId;
    const created = await server.request("POST", `classes/${id}/tasks`, body);
    await askClass(id);
    show("ready", { taskId: created.code, wizard: null });
  }

  // Excel opens a semicolon-separated file in Karakalpak, Uzbek and Russian Windows.
  function exportSheet() {
    const item = currentClass();
    const entry = item.tasks.find(found => found.id === ui.resultTask);
    // A cell that starts like a formula would run in Excel, so it gets an apostrophe.
    const cell = value => `"${String(value).replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`;
    const rows = sheetRows(item, entry).map(row => [row.name, row.realName, row.done ? "+" : "", percent(row.score), row.sent.length || "",
      row.sent.length ? time(row.sent.at(-1).at) : "", [row.member ? "" : t("notInClass"), row.late ? t("late") : ""].filter(Boolean).join(", ")]);
    const text = [[t("profileName"), t("realName"), t("done"), t("score"), t("attempts"), t("date"), ""], ...rows].map(row => row.map(value => (value === "+" ? '"+"' : cell(value))).join(";")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([`\ufeff${text}`], { type: "text/csv;charset=utf-8" }));
    link.download = `${`${item.name} ${titleOf(entry)}`.replace(/[\\/:*?"<>|\p{C}\s]+/gu, " ").trim().slice(0, 80)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  /* ---------- Big screen ---------- */
  // Without an ID it shows how to join the class; with one, a task.
  function openBoard(id) {
    const room = id ? null : currentClass();
    const entry = id ? currentClass()?.tasks.find(found => found.id === id) : null;
    if (!entry && !room) return;
    const link = room ? classLink(room) : entry.remote ? null : taskLink(entry);
    const dialog = document.createElement("dialog");
    dialog.className = "klass-board";
    board = { entry, room, link, dialog, started: null, elapsed: 0, timer: 0, qr: "" };
    dialog.addEventListener("click", event => {
      const act = event.target.closest("[data-board]")?.dataset.board;
      if (act === "close") dialog.close();
      else if (act === "toggle") {
        if (board.started === null) board.started = Date.now();
        else {
          board.elapsed += Date.now() - board.started;
          board.started = null;
        }
        drawBoard();
        dialog.querySelector('[data-board="toggle"]').focus();
      } else if (act === "reset") {
        Object.assign(board, { started: null, elapsed: 0 });
        drawBoard();
        dialog.querySelector('[data-board="toggle"]').focus();
      } else if (act === "copy") void copy(link, "linkCopied");
    });
    dialog.addEventListener("close", () => {
      clearInterval(board.timer);
      board = null;
      dialog.remove();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });
    document.body.append(dialog);
    drawBoard();
    dialog.showModal();
    board.timer = setInterval(tickBoard, 250);
    // Opened from disk the script cannot load; the code and the link still work.
    drawQr().catch(() => {});
    html.requestFullscreen?.().catch(() => {});
  }
  // A phone camera reads the link, so nobody types it. Longer links make squares too small to scan.
  const MAX_QR_LINK = 900;
  async function drawQr() {
    const { link } = board;
    if (!link || link.length > MAX_QR_LINK) return;
    const { default: qrcode } = await import("../../vendor/qrcode/qrcode.mjs");
    const qr = qrcode(0, "L");
    qr.addData(link);
    qr.make();
    if (board?.link !== link) return;
    board.qr = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
    drawBoard();
  }
  function boardClock() {
    const seconds = Math.floor((board.elapsed + (board.started === null ? 0 : Date.now() - board.started)) / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }
  function tickBoard() {
    const clock = board?.dialog.querySelector("[data-clock]");
    if (clock && clock.textContent !== boardClock()) clock.textContent = boardClock();
  }
  function drawBoard() {
    const { entry, room, link, dialog, started, elapsed, qr } = board;
    const shown = room ? dashed(room.code) : taskCode(entry);
    const title = room ? room.name : titleOf(entry);
    const address = `${siteUrl().replace(/^https?:\/\//, "")}#kod`;
    dialog.setAttribute("aria-label", title);
    dialog.innerHTML = `<header><span class="klass-chosen">${room ? `<strong>${tx("navJoin")}</strong>` : `${badge(entry.type)}<span>${esc(deadline(entry.day))}</span>`}</span><button type="button" class="btn btn-outline" data-board="close">✕ ${tx("close")}</button></header>
      <div class="klass-board-main"><h2>${esc(title)}</h2>
      <div class="klass-board-ways${qr ? " has-qr" : ""}">${qr ? `<div><div class="klass-qr" role="img" aria-label="${tx("link")}">${qr}</div><p>${tx("boardScan")}</p></div>` : ""}
      <div>${shown ? `<ol><li>${tx("boardStep1")} <b>${esc(address)}</b>${/[A-Z]/.test(address) ? `<br><small>${tx("boardCase")}</small>` : ""}</li><li>${tx("boardStep2")}</li></ol><p class="klass-board-code">${shown}</p>`
        : link ? `<p>${tx("boardTest")}</p><button type="button" class="btn btn-outline" data-board="copy">${tx("copyLink")}</button>` : `<p>${tx("boardServer")}</p>`}
      ${shown && entry?.files?.length ? `<p class="klass-board-note">${tx("codeNoFiles")}</p>` : ""}</div></div>
      </div>
      ${room ? "" : `<footer><span class="klass-board-clock" data-clock role="timer">${boardClock()}</span>
      <button type="button" class="btn btn-primary" data-board="toggle">${tx(started !== null ? "stop" : elapsed ? "continue" : "begin")}</button>
      ${started === null && elapsed ? `<button type="button" class="btn btn-outline" data-board="reset">${tx("reset")}</button>` : ""}</footer>`}`;
  }

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      window.MathKAAShell.toast(t(message));
    } catch {
      window.MathKAAShell.toast(t("copyFailed"));
    }
  }

  /* ---------- Events ---------- */
  function addStudents() {
    const names = [...new Set(ui.names.split(/\r?\n/).map(name => name.trim().replace(/\s+/g, " ")).filter(Boolean))];
    if (!names.length || names.some(name => name.length > LIMITS.name)) return notify("badNames", "error");
    const outcome = changeClass(item => {
      const known = new Set(item.students.map(student => student.name.toLocaleLowerCase()));
      const fresh = names.filter(name => {
        const key = name.toLocaleLowerCase();
        return known.has(key) ? false : known.add(key);
      });
      if (item.students.length + fresh.length > LIMITS.students) return "limitReached";
      item.students.push(...fresh.map(name => ({ id: newId(), name })));
      return fresh.length < names.length ? "sameNames" : "";
    });
    if (outcome === "limitReached") return notify(outcome, "error");
    ui.names = "";
    show("class");
    if (outcome) notify(outcome);
  }

  const account = server && window.createKAAKlassAccount({
    server, tx, t, esc, lang, button, heading, show, notify, render,
    // After signing in: back to the class or task that asked for it.
    done: () => (ui.join ? show("join") : task?.remote ? show("task") : show(isTeacher() ? "classes" : "my"))
  });
  const sheets = server && window.createKAAKlassSheets({
    server, code, store, tx, t, esc, button, heading, empty, time, show, notify, render, fail: error => fail(error), avatar: account.avatar
  });
  async function reviewCopy(back) {
    const { copy } = sheets;
    const sheet = cloud.sheets[copy.task];
    const score = copy.mark === "" ? null : Number(copy.mark);
    // Going back clears the mark on the server too.
    if (copy.state === "sent" && !back && score !== (sheet.marks[`u:${copy.id}`] ?? null)) await server.request("PUT", `tasks/${copy.task}/marks`, { who: `u:${copy.id}`, score });
    await server.request("PUT", sheets.copyPath(), { comment: copy.comment, back });
    await Promise.all([askSheet(copy.task), sheets.openCopy(copy.task, copy.id)]);
    render();
    notify(back ? "sheetGivenBack" : "saved");
  }
  // Runs one request about the open server class, then shows the class as the server now has it.
  async function onServer(method, path, body) {
    const id = ui.classId;
    await server.request(method, path, body);
    await askClass(id);
  }
  function pickSat(all) {
    ui.wizard.picked = new Set(all ? sat.sets.find(set => set.ref === ui.wizard.chosen.ref).ids : []);
    for (const box of root.querySelectorAll('[name="satQuestion"]')) box.checked = all;
    root.querySelector("[data-picked]").textContent = t("satPicked", { count: ui.wizard.picked.size });
  }
  const actions = {
    ...account?.actions,
    ...sheets?.actions,
    "sheet-new": () => {
      sheets.edit(null);
      ui.wizard.step = "sheet";
      show("wizard");
    },
    "sheet-edit": id => {
      sheets.edit(id);
      ui.wizard.step = "sheet";
      show("wizard");
    },
    "copy-open": async id => {
      await sheets.openCopy(ui.resultTask, id);
      render();
      root.querySelector("[data-copy] h2").focus();
    },
    "copy-back": () => reviewCopy(true),
    nav: id => (id === "account" ? account.open() : show(id, { adding: false, wizard: null })),
    "teacher-sign-in": () => account.open("teacher"),
    "join-sign-in": () => account.open("student"),
    join: async id => {
      const { approved } = await server.request("POST", "my/classes", { code: id });
      show("my", { join: null });
      if (!approved) notify("joinSent");
    },
    leave: async id => {
      if (!window.confirm(t("leaveConfirm"))) return;
      await server.request("DELETE", `my/classes/${id}`);
      show("my");
    },
    "open-mine": async id => {
      const entry = cloud.mine.flatMap(item => item.tasks).find(item => item.code === id);
      const known = recordOf(`server-${id}`);
      if (entry.type === "sheet") sheets.begin(id);
      setServerTask({ task: entry, test: null }, entry.sent && !(isMine(known) && known.result?.sent === entry.sent)
        ? { score: entry.score, items: null, at: entry.last, sent: entry.sent } : null);
      if (entry.type === "sheet") await sheets.load(id);
    },
    "send-again": async () => {
      await server.flush();
      render();
      if (server.waiting(task.remote).length) notify("error_offline", "error");
    },
    accept: async id => {
      await onServer("PUT", `classes/${ui.classId}/members/${id}`);
      stayOrShowClass();
    },
    decline: async id => {
      await onServer("DELETE", `classes/${ui.classId}/members/${id}`);
      stayOrShowClass();
    },
    "copy-class": () => copy(classLink(currentClass()), "linkCopied"),
    "new-code": async () => {
      if (!window.confirm(t("newCodeConfirm"))) return;
      await onServer("PATCH", `classes/${ui.classId}`, { newCode: true });
      show("class");
    },
    answers: async id => {
      const [data, { mathText }] = await Promise.all([
        server.request("GET", `tasks/${ui.resultTask}/results/${id}`), import("../shared/assessment/presentation.mjs")]);
      ui.answers = { id, ...data, math: mathText };
      render();
      root.querySelector("[data-answers] h2").focus();
    },
    "close-answers": () => {
      const { id } = ui.answers;
      ui.answers = null;
      render();
      root.querySelector(`[data-act="answers"][data-id="${id}"]`)?.focus();
    },
    "delete-result": async who => {
      if (!window.confirm(t("deleteResultConfirm"))) return;
      await server.request("DELETE", `tasks/${ui.resultTask}/results`, { who });
      await askSheet(ui.resultTask);
      render();
    },
    "export-sheet": exportSheet,
    "new-class": () => {
      // Students join a class on the server, so opening one needs a teacher's account.
      if (server && !isTeacher()) {
        ui.adding = true;
        return account.open("teacher");
      }
      show("classes", { adding: true, showArchived: false });
      root.querySelector('[name="className"]').focus();
    },
    "cancel-class": () => show("classes", { adding: false, className: "", classGrade: "" }),
    "toggle-archive": () => show("classes", { showArchived: !ui.showArchived, adding: false }),
    "open-class": async id => {
      if (cloud.classes?.some(item => item.id === id) && cloud.open?.id !== id) await askClass(id);
      show("class", { classId: id, tab: "tasks", resultTask: null, names: "", answers: null });
    },
    "class-journal": () => {
      const id = ui.classId;
      journalStart = page => page.openGroup(id);
      show("journal");
    },
    // The scores shown for a task go to the mark journal, for the members of the class only.
    "to-journal": () => {
      const item = currentClass();
      const entry = item.tasks.find(found => found.id === ui.resultTask);
      const scored = item.remote
        ? sheetRows(item, entry).filter(row => row.member).map(row => ({ id: row.who.slice(2), name: row.realName || row.name, score: row.score }))
        : item.students.map(student => ({ id: student.id, name: student.name, score: entry.marks[student.id]?.score ?? null }));
      const rows = scored.filter(row => row.score !== null).map(({ id, name, score }) => ({ id, name, percent: Math.round(score) }));
      if (!rows.length) return notify("journalNoScores", "error");
      const work = { id: `task-${entry.id}`, title: titleOf(entry).slice(0, 200), group: { id: String(item.id), name: item.name }, rows };
      journalStart = page => page.addWork(work);
      show("journal");
    },
    "class-page": () => show("class", { tab: "tasks", wizard: null }),
    tab: id => {
      Object.assign(ui, { tab: id, notice: "", noticeKind: "", answers: null });
      render();
      if (currentClass().remote) refresh().catch(fail);
      root.querySelector(`.klass-tabs [data-id="${id}"]`).focus({ preventScroll: true });
    },
    wizard: () => {
      show("wizard", { wizard: { step: 1, type: "lesson", query: "", grade: String(currentClass().grade ?? ""), chosen: null, day: "", attempts: 0, files: [], testsFailed: false, satFailed: false, picked: null } });
      void loadLessons().then(refreshMaterials);
    },
    "material-type": id => {
      ui.wizard.type = id;
      render();
      root.querySelector(`.klass-types [data-id="${id}"]`).focus({ preventScroll: true });
      if (id === "lesson") void loadLessons().then(refreshMaterials);
      if (id === "sat") loadSat().catch(() => { if (ui.wizard) ui.wizard.satFailed = true; }).then(refreshMaterials);
      if (id === "test") loadAssessment().catch(() => { if (ui.wizard) ui.wizard.testsFailed = true; }).then(refreshMaterials);
    },
    choose: id => {
      const source = { lesson: () => lessons, lab: labs, game: games, test: testList, sat: satList, sheet: () => sheets.list() }[ui.wizard.type]();
      const { type, ref, title } = source.find(item => item.ref === id);
      Object.assign(ui.wizard, { step: type === "sat" ? "sat" : 2, chosen: { type, ref, title } });
      if (type === "sat") ui.wizard.picked = new Set(sat.sets.find(set => set.ref === ref).ids);
      show("wizard");
    },
    "sat-all": () => pickSat(true),
    "sat-none": () => pickSat(false),
    "copy-result": async () => {
      saveProfile();
      const name = (ui.profile ?? "").trim();
      if (!name) {
        notify("resultNeedsName", "error");
        return root.querySelector('[name="profile"]').focus();
      }
      const finished = attemptsOf(task).filter(attempt => attempt.submittedAt !== null);
      const last = finished[finished.length - 1];
      try {
        const data = await code.encodeResult({ ref: task.ref, name, at: last.submittedAt, number: finished.length, responses: last.responses });
        await copy(`${siteUrl()}#klass-result=${data}`, "resultCopied");
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        notify("resultTooLarge", "error");
      }
    },
    "add-file": () => {
      ui.wizard.files.push({ name: "", url: "" });
      render();
      root.querySelector(`[name="fileName"][data-index="${ui.wizard.files.length - 1}"]`).focus();
    },
    "remove-file": id => {
      ui.wizard.files.splice(Number(id), 1);
      render();
      root.querySelector('[data-act="add-file"]').focus();
    },
    "wizard-back": () => {
      ui.wizard.step = ui.wizard.step === 2 && ui.wizard.chosen.type === "sat" ? "sat" : 1;
      show("wizard");
    },
    "open-sinaw": () => window.MathKAAShell.switchSection("constructor"),
    task: id => show("ready", { taskId: id }),
    board: openBoard,
    "copy-link": id => copy(taskLink(currentClass().tasks.find(item => item.id === id)), "linkCopied"),
    "copy-code": id => copy(taskCode(currentClass().tasks.find(item => item.id === id)), "codeCopied"),
    "try-task": async id => {
      const entry = currentClass().tasks.find(item => item.id === id);
      if (entry.remote) return setServerTask(await server.request("GET", `tasks/${id}`));
      const { type, ref, title, day, attempts, files = [], data } = entry;
      if (type === "test") await loadAssessment();
      setTask({ type, ref, title, day, attempts, files, data });
    },
    "delete-task": async id => {
      if (currentClass().remote) {
        if (!window.confirm(t("deleteServerTaskConfirm"))) return;
        await onServer("DELETE", `tasks/${id}`);
        return show("class");
      }
      if (!window.confirm(t("deleteTaskConfirm"))) return;
      changeClass(item => { item.tasks = item.tasks.filter(entry => entry.id !== id); });
      show("class");
    },
    "delete-student": async id => {
      if (!window.confirm(t("deleteStudentConfirm"))) return;
      if (currentClass().remote) {
        await onServer("DELETE", `classes/${ui.classId}/members/${id}`);
        cloud.sheets = {};
        saveRealName(id, "");
        return show("class");
      }
      changeClass(item => {
        item.students = item.students.filter(student => student.id !== id);
        for (const entry of item.tasks) delete entry.marks[id];
      });
      show("class");
    },
    "archive-class": async () => {
      if (currentClass().remote) {
        await onServer("PATCH", `classes/${ui.classId}`, { archived: !currentClass().archived });
        return show("classes", { showArchived: false });
      }
      changeClass(item => { item.archived = !item.archived; });
      show("classes", { showArchived: false });
    },
    "delete-class": async () => {
      if (!window.confirm(t("deleteClassConfirm", { name: currentClass().name }))) return;
      if (currentClass().remote) {
        await server.request("DELETE", `classes/${ui.classId}`);
        cloud.classes = cloud.classes?.filter(item => item.id !== ui.classId) ?? null;
        return show("classes", { classId: null, showArchived: false });
      }
      changeTeacher(data => { data.classes = data.classes.filter(item => item.id !== ui.classId); });
      show("classes", { classId: null, showArchived: false });
    },
    "open-recent": async id => {
      const item = recordOf(id);
      if (!item) return;
      if (item.type === "test" && !item.remote) await loadAssessment();
      task = item;
      show("task");
    },
    "start-task": async control => {
      control.disabled = true;
      try {
        await startTask();
      } finally {
        control.disabled = false;
      }
    },
    "finish-task": async () => {
      if (task.remote) {
        markTask({ doneAt: Date.now() });
        const sending = server.send({ attemptId: server.randomHex(8), code: task.remote, owner: user().id, responses: null });
        show("task");
        await sending;
        return render();
      }
      saveProfile();
      markTask({ doneAt: Date.now() });
      show("task");
    }
  };

  const forms = {
    ...account?.forms,
    "sheet-save": () => {
      const saved = sheets.saveEdited();
      if (!saved) return;
      Object.assign(ui.wizard, { step: 2, chosen: { type: "sheet", ref: saved.id, title: saved.title } });
      show("wizard");
    },
    "sat-pick": () => {
      if (!ui.wizard.picked.size) return notify("satNothing", "error");
      ui.wizard.step = 2;
      show("wizard");
    },
    "open-result": () => {
      const data = /#klass-result=([\w-]+)/.exec(ui.resultLink)?.[1];
      return data ? openResultLink(data).catch(() => notify("badResultLink", "error")) : notify("badResultLink", "error");
    },
    "save-result": () => {
      const { classId, taskId, name, score, studentId } = ui.incoming;
      const outcome = changeTeacher(data => {
        const item = data.classes.find(found => found.id === classId);
        const entry = item?.tasks.find(found => found.id === taskId);
        if (!entry) return "resultNoTaskText";
        let student = item.students.find(found => found.id === studentId) ?? (studentId === "new" ? namesake(item, name) : null);
        if (!student) {
          if (studentId !== "new") return "chooseStudent";
          if (item.students.length >= LIMITS.students) return "limitReached";
          student = { id: newId(), name };
          item.students.push(student);
        }
        entry.marks[student.id] = { done: true, score: score === null ? null : Math.round(score) };
        return "";
      });
      if (outcome) return notify(outcome, "error");
      show("class", { classId, tab: "results", resultTask: taskId, names: "", answers: null, incoming: null });
      notify("saved");
    },
    "copy-save": form => (form.reportValidity() ? reviewCopy(false) : undefined),
    "create-class": async () => {
      const name = ui.className.trim();
      if (!name) return notify("badName", "error");
      if (isTeacher()) {
        const { id: created } = await server.request("POST", "classes", { name, grade: Number(ui.classGrade) || null });
        await askClass(created);
        return show("class", { classId: created, tab: "students", adding: false, className: "", classGrade: "", resultTask: null, answers: null });
      }
      const id = newId();
      const added = changeTeacher(data => {
        if (data.classes.length >= LIMITS.classes) return false;
        data.classes.push({ id, name, grade: Number(ui.classGrade) || null, archived: false, createdAt: Date.now(), students: [], tasks: [] });
        return true;
      });
      if (!added) return notify("limitReached", "error");
      show("class", { classId: id, tab: "tasks", adding: false, className: "", classGrade: "", names: "", resultTask: null });
    },
    "edit-class": async form => {
      const name = form.elements.className.value.trim();
      if (!name) return notify("badName", "error");
      if (currentClass().remote) await onServer("PATCH", `classes/${ui.classId}`, { name, grade: Number(form.elements.classGrade.value) || null });
      else changeClass(item => Object.assign(item, { name, grade: Number(form.elements.classGrade.value) || null }));
      show("class");
      notify("saved");
    },
    "add-students": addStudents,
    "create-task": createTask,
    enter: async () => {
      saveProfile();
      const text = ui.code;
      if (await openCode(text)) ui.code = "";
      else notify(lessonsState === "failed" ? "lessonsFailed" : wrongCode(), "error");
    }
  };

  const fail = error => {
    if (server && error instanceof server.ServerError) {
      // The class or task is gone, or belongs to somebody else.
      if (error.status === 404 && cloud.open?.id === ui.classId && ["class", "wizard", "ready"].includes(ui.view)) cloud.open = null;
      render();
      return notify(`error_${error.key}`, "error");
    }
    console.error(error);
    notify("openFailed", "error");
  };

  function onInput(event) {
    const { name, value, dataset } = event.target;
    if (dataset.mark) return mark(event.target);
    if (name.startsWith("acc-")) return account.onInput(event.target);
    if (/^(sheet|copy)-/.test(name)) return sheets.onInput(event.target);
    if (name === "satQuestion") {
      ui.wizard.picked[event.target.checked ? "add" : "delete"](value);
      root.querySelector("[data-picked]").textContent = t("satPicked", { count: ui.wizard.picked.size });
    } else if (name === "resultLink") ui.resultLink = value;
    else if (name === "incomingStudent") {
      ui.incoming.studentId = value;
      render();
      root.querySelector('[name="incomingStudent"]').focus();
    } else if (name === "resultTask") {
      Object.assign(ui, { resultTask: value, answers: null });
      render();
      const list = root.querySelector('[name="resultTask"]');
      if (currentClass().remote) askSheet(value).then(render).then(() => root.querySelector('[name="resultTask"]')?.focus()).catch(fail);
      list.focus();
    } else if (event.target.form?.dataset.form === "edit-class") return;
    else if (["className", "classGrade", "names", "code", "profile"].includes(name)) {
      ui[name] = value;
      const shown = root.querySelector("[data-result-name]");
      if (name === "profile" && shown) shown.textContent = value.trim() || t("noName");
    } else if (["query", "materialGrade"].includes(name)) {
      ui.wizard[name === "query" ? "query" : "grade"] = value;
      refreshMaterials();
    } else if (name === "fileName" || name === "fileUrl") {
      ui.wizard.files[Number(dataset.index)][name === "fileName" ? "name" : "url"] = value;
    } else if (name === "day") ui.wizard.day = value;
    else if (name === "attempts") ui.wizard.attempts = Number(value);
  }

  function mark(field) {
    const { id } = field.dataset;
    const row = field.closest("tr");
    const done = row.querySelector('[data-mark="done"]');
    const score = row.querySelector('[data-mark="score"]');
    score.setCustomValidity(score.validity.badInput || score.validity.rangeOverflow || score.validity.rangeUnderflow || score.validity.stepMismatch ? t("badScore") : "");
    if (!score.checkValidity()) return score.reportValidity();
    // A written score means the work was done.
    if (field === score && score.value !== "") done.checked = true;
    changeClass(item => {
      const entry = item.tasks.find(found => found.id === ui.resultTask);
      if (!entry) return;
      if (!done.checked && score.value === "") delete entry.marks[id];
      else entry.marks[id] = { done: done.checked, score: score.value === "" ? null : Number(score.value) };
      root.querySelector("[data-summary]").textContent = summary(item, entry);
    });
  }

  async function saveMark(field) {
    const { validity, value } = field;
    field.setCustomValidity(validity.badInput || validity.rangeOverflow || validity.rangeUnderflow || validity.stepMismatch ? t("badScore") : "");
    if (!field.checkValidity()) return field.reportValidity();
    const [item, id, who, score] = [currentClass(), ui.resultTask, field.dataset.sheet, value === "" ? null : Number(value)];
    await server.request("PUT", `tasks/${id}/marks`, { who, score });
    await askSheet(id);
    const summaryLine = root.querySelector("[data-summary]");
    // The next field already has the focus, so only the summary changes now.
    if (summaryLine && ui.resultTask === id) summaryLine.textContent = sheetSummary(item, sheetRows(item, item.tasks.find(entry => entry.id === id)));
  }
  function saveRealName(id, name) {
    const names = realNames();
    if (name.trim()) names[id] = name.trim();
    else delete names[id];
    store().setItem(NAMES_KEY, JSON.stringify(names));
  }

  function watchServer() {
    let known = user()?.id;
    server.onChange(() => {
      if (user()?.id !== known) {
        known = user()?.id;
        cloud = emptyCloud();
        // The next person on this computer does not find the last one's task open.
        if (!known) task = null;
        sheets.reset();
        Object.assign(ui, { classId: null, answers: null, wizard: null, ...(known ? {} : { join: null, code: "" }) });
        if (!task && ui.view === "task") ui.view = "enter";
      }
      render();
    });
    server.onResult({
      sent: keepResult,
      refused: (_item, key) => {
        render();
        notify(`error_${key}`, "error");
      }
    });
    // A test can end while this section is closed, so its result does not wait for the page to open.
    void server.refresh().catch(() => {}).then(() => server.flush());
    setInterval(() => {
      if (document.visibilityState !== "visible" || !document.getElementById("section-live").classList.contains("active")) return;
      refresh(askNews).catch(() => {});
    }, CHECK_EVERY);
  }
  // The mark journal asks for classes and students here. Names stay in this browser with the marks.
  const roster = Object.freeze({
    async classes() {
      let remote = [];
      let failed = false;
      // Without internet the classes kept in this browser still open.
      if (isTeacher() && !user().mustChange) {
        try {
          remote = (await server.request("GET", "classes")).classes;
        } catch {
          failed = true;
        }
      }
      const list = [...remote, ...teacherData().classes].filter(item => !item.archived).map(({ id, name }) => ({ id: String(id), name }));
      return { list, failed };
    },
    async students(classId) {
      const local = teacherData().classes.find(item => item.id === classId);
      if (local) return local.students.map(({ id, name }) => ({ id, name }));
      if (!isTeacher()) return [];
      const names = realNames();
      const { members } = await server.request("GET", `classes/${classId}/members`);
      return members.filter(member => member.approved).map(({ id, name }) => ({ id: String(id), name: names[id] || name }));
    }
  });
  window.KAAKlass = Object.freeze({ submitTest, roster });

  document.addEventListener("DOMContentLoaded", () => {
    root = document.getElementById("kaaklass");
    root.addEventListener("click", event => {
      const control = event.target.closest("[data-act]");
      if (!control) {
        if (event.target.name === "link") event.target.select();
        return;
      }
      const { act, id } = control.dataset;
      Promise.resolve().then(() => actions[act](act === "start-task" ? control : id)).catch(fail);
    });
    root.addEventListener("submit", event => {
      if (inJournal(event)) return;
      event.preventDefault();
      Promise.resolve().then(() => forms[event.target.dataset.form](event.target)).catch(fail);
    });
    root.addEventListener("input", event => { if (!inJournal(event)) onInput(event); });
    root.addEventListener("change", event => {
      if (inJournal(event)) return;
      const { name, value, dataset } = event.target;
      if (name === "profile") saveProfile();
      else if (name === "realName") saveRealName(dataset.id, value);
      else if (dataset.sheet) saveMark(event.target).catch(fail);
    });
    new MutationObserver(() => {
      render();
      if (board) drawBoard();
    }).observe(html, { attributes: true, attributeFilter: ["lang"] });
    const section = document.getElementById("section-live");
    let wasActive = section.classList.contains("active");
    new MutationObserver(() => {
      const active = section.classList.contains("active");
      if (active === wasActive) return;
      wasActive = active;
      // Coming back from a test, lab or lesson: show what has changed.
      if (active) {
        render();
        if (user()) refresh().catch(() => {});
      } else renderReturnBar();
    }).observe(section, { attributes: true, attributeFilter: ["class"] });
    render();
    if (server) watchServer();
    window.addEventListener("hashchange", () => void openHash());
    void openHash();
  });
})();
