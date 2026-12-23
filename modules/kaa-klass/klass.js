// KAAKlass, stage 1: classes and tasks without a server. The teacher's classes, names and marks
// stay in the teacher's browser; a student opens a task by code or link and shows the result.
(() => {
  "use strict";

  const code = window.KAAKlassCode;
  const TEACHER_KEY = "mathkaa.kaaklass.v1";
  const STUDENT_KEY = "mathkaa.kaaklass.student.v1";
  const SITE = "https://bayniyazov0518.github.io/mathKAA/";
  const GRADES = [5, 6, 7, 8, 9, 10, 11];
  const LIMITS = { classes: 100, students: 100, tasks: 500, recent: 20, name: 60 };
  const MATERIAL_TYPES = ["lesson", "lab", "game", "test"];
  const TYPE_ICON = { lesson: "lessons", lab: "visuals", game: "play", test: "constructor" };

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
  const isRecent = item => isRecord(item) && isId(item.id) && MATERIAL_TYPES.includes(item.type) && isRef(item.ref) &&
    isTitle(item.title) && code.validDay(item.day) && Number.isInteger(item.attempts) && item.attempts >= 0 &&
    item.attempts <= 10 && hasValidLink(item) &&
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
  const games = () => (window.APP_DATA?.games ?? []).map(game => ({
    type: "game", ref: game.id, grades: [],
    title: Object.fromEntries(["kaa", "uz", "ru"].map(key => [key, game.i18n?.[key]?.title ?? game.i18n?.kaa?.title ?? game.id]))
  }));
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

  /* ---------- State ---------- */
  const ui = {
    view: "classes", classId: null, tab: "tasks", showArchived: false, className: "", classGrade: "", adding: false,
    names: "", wizard: null, taskId: null, resultTask: null, code: "", profile: null, notice: "", noticeKind: ""
  };
  let task = null; // The task a student has open.
  let board = null;
  let root = null;

  const currentClass = () => teacherData().classes.find(item => item.id === ui.classId) ?? null;
  const siteUrl = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, "") : SITE);
  const taskCode = item => (item.type === "test" ? null : code.encodeCode(item));
  const taskLink = item => `${siteUrl()}#${item.type === "test" ? `klass-test=${item.data}`
    : item.data ? `klass-task=${item.data}` : `klass=${taskCode(item)}`}`;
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

  function nav() {
    const item = (view, label) => `<button type="button" data-act="nav" data-id="${view}"${
      (view === "enter") === ["enter", "task"].includes(ui.view) ? ' aria-current="page"' : ""}>${tx(label)}</button>`;
    return `<nav class="klass-nav" aria-label="KAAKlass">${item("classes", "navClasses")}${item("enter", "navEnter")}</nav>`;
  }

  function classesView() {
    const all = teacherData().classes;
    const shown = all.filter(item => item.archived === ui.showArchived);
    const active = all.filter(item => !item.archived);
    const stats = [
      ["statClasses", active.length],
      ["statStudents", active.reduce((sum, item) => sum + item.students.length, 0)],
      ["statTasks", active.reduce((sum, item) => sum + item.tasks.filter(isActive).length, 0)]
    ];
    const cards = shown.map(item => `<article class="klass-card klass-class">
      <h3>${esc(item.name)}</h3>
      <dl class="klass-facts"><div><dt>${tx("statStudents")}</dt><dd>${item.students.length}</dd></div>
        <div><dt>${tx("statTasks")}</dt><dd>${item.tasks.filter(isActive).length}</dd></div></dl>
      ${button(tx("open"), "open-class", { id: item.id, kind: "btn-primary", extra: ` aria-label="${tx("open")}: ${esc(item.name)}"` })}
    </article>`).join("");
    const archived = all.length - active.length;
    return `<section class="klass-hero"><div class="klass-hero-main">${heading("KAAKlass", 1)}<p>${tx("intro")}</p>
        ${button(tx("newClass"), "new-class", { kind: "klass-hero-button" })}</div>
        <dl class="klass-stats">${stats.map(([key, value]) => `<div><dt>${tx(key)}</dt><dd>${value}</dd></div>`).join("")}</dl></section>
      ${ui.adding ? classForm("create-class", ui.className, ui.classGrade, "newClass") : ""}
      <section class="klass-block"><div class="klass-head"><h2>${tx(ui.showArchived ? "archive" : "navClasses")}</h2>
        ${archived || ui.showArchived ? button(ui.showArchived ? tx("backToClasses") : tx("showArchive", { count: archived }), "toggle-archive") : ""}</div>
        ${cards ? `<div class="klass-grid">${cards}</div>` : ui.showArchived ? empty(tx("archiveEmpty"), "") : empty(tx("noClasses"), tx("noClassesText"))}
        <p class="klass-hint">${tx("localNote")}</p></section>`;
  }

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
    const body = { tasks: tasksTab, students: studentsTab, results: resultsTab, settings: settingsTab }[ui.tab](item);
    return `<button type="button" class="klass-back" data-act="nav" data-id="classes">← ${tx("navClasses")}</button>
      <div class="klass-head klass-title">${heading(esc(item.name) + (item.archived ? ` <small>${tx("archived")}</small>` : ""), 1)}
        ${item.archived ? "" : button(tx("giveTask"), "wizard", { kind: "btn-primary" })}</div>
      <nav class="klass-tabs" aria-label="${esc(item.name)}">${tabs.map(([id, label]) =>
        `<button type="button" data-act="tab" data-id="${id}"${ui.tab === id ? ' aria-current="page"' : ""}>${tx(label)}</button>`).join("")}</nav>
      ${body}`;
  }

  function tasksTab(item) {
    if (!item.tasks.length) return empty(tx("noTasks"), tx("noTasksText"));
    return `<ul class="klass-list">${[...item.tasks].reverse().map(entry => {
      const done = item.students.filter(student => entry.marks[student.id]?.done).length;
      return `<li class="klass-row"><div class="klass-row-main">${badge(entry.type)}<strong>${esc(titleOf(entry))}</strong>
        <span class="klass-meta">${esc(deadline(entry.day))}${isActive(entry) ? "" : ` · ${tx("over")}`}${
          entry.files?.length ? ` · ${tx("fileCount", { count: entry.files.length })}` : ""}${
          item.students.length ? ` · ${tx("doneCount", { done, all: item.students.length })}` : ""}</span></div>
        <div class="klass-actions">${button(tx("codeAndLink"), "task", { id: entry.id })}${button(tx("board"), "board", { id: entry.id })}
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
      <tbody>${rows}</tbody></table><p class="klass-hint">${tx("resultsNote")}</p></section>`;
  }

  function summary(item, entry) {
    const marks = item.students.map(student => entry.marks[student.id]).filter(Boolean);
    const scores = marks.map(mark => mark.score).filter(score => score !== null);
    const done = t("doneCount", { done: marks.filter(mark => mark.done).length, all: item.students.length });
    return scores.length ? `${done} · ${t("average", { value: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) })}` : done;
  }

  const settingsTab = item => `<div class="klass-columns">${classForm("edit-class", item.name, item.grade ?? "", "tabSettings")}
    <section class="klass-card"><h2>${tx("archiveOrDelete")}</h2><p>${tx("archiveText")}</p><div class="klass-actions">
      ${button(tx(item.archived ? "unarchive" : "toArchive"), "archive-class")}${button(tx("deleteClass"), "delete-class", { kind: "btn-danger-ghost" })}</div></section></div>`;

  function wizardView() {
    const { step } = ui.wizard;
    const steps = ["step1", "step2", "step3"].map((key, index) =>
      `<li${index + 1 === step ? ' aria-current="step"' : ""}><b>${index + 1}</b> ${tx(key)}</li>`).join("");
    return `<button type="button" class="klass-back" data-act="class-page">← ${esc(currentClass().name)}</button>
      <div class="klass-title">${heading(tx("giveTask"), 1)}</div><ol class="klass-steps">${steps}</ol>${step === 1 ? chooseStep() : termsStep()}`;
  }

  function chooseStep() {
    const { type, query, grade } = ui.wizard;
    return `<section class="klass-card"><div class="klass-types" role="group" aria-label="${tx("step1")}">${MATERIAL_TYPES.map(item =>
      `<button type="button" class="klass-pill" data-act="material-type" data-id="${item}" aria-pressed="${item === type}">${icon(TYPE_ICON[item])}${tx(`type_${item}`)}</button>`).join("")}</div>
      <div class="klass-fields"><label><span>${tx("search")}</span><input type="search" name="query" autocomplete="off" value="${esc(query)}"></label>
      <label><span>${tx("grade")}</span><select name="materialGrade"><option value="">${tx("allGrades")}</option>${GRADES.map(item =>
        `<option value="${item}"${String(item) === grade ? " selected" : ""}>${item}</option>`).join("")}</select></label></div>
      <div data-materials>${materialList()}</div></section>`;
  }

  function materialList() {
    const { type, query, grade } = ui.wizard;
    if (type === "lesson" && ["idle", "loading"].includes(lessonsState)) return `<p class="klass-hint" role="status">${tx("loading")}</p>`;
    if (type === "lesson" && lessonsState === "failed") return empty(tx("lessonsFailed"), "");
    if (type === "test" && !assessment) return ui.wizard.testsFailed ? empty(tx("testsFailed"), "") : `<p class="klass-hint" role="status">${tx("loading")}</p>`;
    const source = { lesson: () => lessons, lab: labs, game: games, test: testList }[type]();
    if (!source.length) return type === "test"
      ? `${empty(tx("noTests"), tx("noTestsText"))}${button(tx("openSinaw"), "open-sinaw")}` : empty(tx("noMaterials"), "");
    const needle = query.trim().toLocaleLowerCase();
    const found = source.filter(item => (!grade || !item.grades.length || item.grades.includes(Number(grade))) &&
      (!needle || [item.ref, ...(typeof item.title === "string" ? [item.title] : Object.values(item.title))]
        .some(text => String(text).toLocaleLowerCase().includes(needle))));
    if (!found.length) return empty(tx("nothingFound"), tx("nothingFoundText"));
    return `<ul class="klass-materials">${found.map(item => `<li><button type="button" data-act="choose" data-id="${esc(item.ref)}">
      <strong>${esc(localized(item.title))}</strong><span class="klass-meta">${item.grades.length ? tx("gradeShort", { grade: item.grades.join(", ") }) : ""}${
        item.count ? ` · ${tx("questions", { count: item.count })}` : ""}</span></button></li>`).join("")}</ul>`;
  }

  function termsStep() {
    const { chosen, day, attempts, files } = ui.wizard;
    const rows = files.map((file, index) => `<div class="klass-file-row">
      <label><span>${tx("fileName")}</span><input name="fileName" data-index="${index}" maxlength="80" autocomplete="off" value="${esc(file.name)}"></label>
      <label><span>${tx("fileLink")}</span><input name="fileUrl" data-index="${index}" maxlength="1000" inputmode="url" autocomplete="off" placeholder="https://drive.google.com/…" value="${esc(file.url)}"></label>
      <button type="button" class="klass-icon-button" data-act="remove-file" data-id="${index}" aria-label="${tx("remove")}: ${esc(file.name || t("fileDefault", { number: index + 1 }))}">✕</button></div>`).join("");
    return `<form class="klass-card klass-form" data-form="create-task"><div class="klass-chosen">${badge(chosen.type)}<strong>${esc(localized(chosen.title))}</strong></div>
      <div class="klass-fields"><label><span>${tx("deadline")}</span><input type="date" name="day" min="${code.dayToInput(today())}" max="2037-01-01" value="${esc(day)}"></label>
      ${chosen.type === "test" ? `<label><span>${tx("attempts")}</span><select name="attempts">${[0, 1, 2, 3, 5].map(value =>
        `<option value="${value}"${value === attempts ? " selected" : ""}>${value || tx("unlimited")}</option>`).join("")}</select></label>` : ""}</div>
      <p class="klass-hint">${tx("deadlineNote")}</p>
      <fieldset class="klass-fieldset"><legend>${tx("filesOptional")}</legend>${rows}
      ${files.length < code.MAX_FILES ? button(`+ ${tx("addFile")}`, "add-file") : ""}
      <p class="klass-hint">${tx("filesHow")}</p><p class="klass-hint">${tx("filesPublic")}</p></fieldset>${chosen.type === "test" ? `<p class="klass-hint">${tx("testNote")}</p>` : ""}
      <div class="klass-actions"><button type="submit" class="btn btn-primary">${tx("getCode")}</button>${button(tx("back"), "wizard-back")}</div></form>`;
  }

  function readyView() {
    const item = currentClass();
    const entry = item.tasks.find(found => found.id === ui.taskId);
    const shown = taskCode(entry);
    return `<button type="button" class="klass-back" data-act="class-page">← ${esc(item.name)}</button>
      <section class="klass-card klass-ready"><div class="klass-chosen">${badge(entry.type)}<span class="klass-meta">${esc(deadline(entry.day))}</span></div>
      ${heading(esc(titleOf(entry)), 1)}
      ${shown ? `<p class="klass-label">${tx("taskCode")}</p><p class="klass-code">${shown}</p>` : `<p>${tx("testNoCode")}</p>`}
      <label class="klass-form"><span>${tx("link")}</span><input name="link" readonly value="${esc(taskLink(entry))}"></label>
      <div class="klass-actions">${button(tx("copyLink"), "copy-link", { id: entry.id, kind: "btn-primary" })}
        ${shown ? button(tx("copyCode"), "copy-code", { id: entry.id }) : ""}${button(tx("board"), "board", { id: entry.id })}${button(tx("tryTask"), "try-task", { id: entry.id })}</div>
      ${fileList(entry)}${shown && entry.files?.length ? `<p class="klass-warning">${tx("codeNoFiles")}</p>` : ""}
      <p class="klass-hint">${tx(shown ? "readyNote" : "readyTestNote")}</p></section>`;
  }

  function enterView() {
    const data = studentData();
    ui.profile ??= data.name;
    const recent = data.recent.map(item => `<li class="klass-row"><div class="klass-row-main">${badge(item.type)}<strong>${esc(titleOf(item))}</strong>
      <span class="klass-meta">${esc(deadline(item.day))}${item.doneAt ? ` · ${tx("done")}` : ""}</span></div>
      ${button(tx("open"), "open-recent", { id: item.id, extra: ` aria-label="${tx("open")}: ${esc(titleOf(item))}"` })}</li>`).join("");
    return `<div class="klass-columns"><form class="klass-card klass-form klass-enter" data-form="enter">${heading(tx("navEnter"), 1)}<p>${tx("enterText")}</p>
      <label><span>${tx("taskCode")}</span><input name="code" class="klass-code-input" maxlength="12" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-1234" value="${esc(ui.code)}"></label>
      <label><span>${tx("profileName")}</span><input name="profile" maxlength="${LIMITS.name}" autocomplete="off" value="${esc(ui.profile)}"></label>
      <p class="klass-hint">${tx("profileNote")}</p><button type="submit" class="btn btn-primary">${tx("start")}</button></form>
      <section class="klass-card"><h2>${tx("recent")}</h2>${recent ? `<ul class="klass-list">${recent}</ul>` : `<p class="klass-hint">${tx("noRecent")}</p>`}</section></div>`;
  }

  const recordOf = id => studentData().recent.find(item => item.id === id) ?? null;
  function attemptsOf(item) {
    return (savedAssessments()?.attempts ?? []).filter(attempt => attempt.assessment.id === item.ref);
  }

  function taskView() {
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
          t("attemptNumber", { number: finished.length }));
      }
    } else if (saved.doneAt) result = resultCard(t("done"), saved.doneAt, "");
    return `<button type="button" class="klass-back" data-act="nav" data-id="enter">← ${tx("navEnter")}</button>
      <section class="klass-card klass-task"><div class="klass-chosen">${badge(task.type)}<span class="klass-meta">${esc(deadline(task.day))}</span></div>
      ${heading(esc(titleOf(task)), 1)}${late ? `<p class="klass-warning">${tx("lateText")}</p>` : ""}${fileList(task)}
      <label class="klass-form"><span>${tx("profileName")}</span><input name="profile" maxlength="${LIMITS.name}" autocomplete="off" value="${esc(ui.profile)}"></label>
      <div class="klass-actions">${blocked ? `<p class="klass-warning">${tx("noAttemptsLeft")}</p>` : button(tx(startLabel), "start-task", { kind: result ? "btn-outline" : "btn-primary" })}
      ${task.type !== "test" && saved.openedAt && !saved.doneAt ? button(tx("finish"), "finish-task", { kind: "btn-primary" }) : ""}</div>
      ${result || `<p class="klass-hint">${tx(`how_${task.type}`)}</p>`}</section>`;
  }

  function resultCard(value, at, extra) {
    const late = task.day !== null && code.dayOf(new Date(at)) > task.day;
    return `<div class="klass-result" role="status"><span class="klass-label">${tx("result")}</span>
      <strong data-result-name>${esc(ui.profile || t("noName"))}</strong><b>${esc(value)}</b>
      <span>${esc(time(at))}${extra ? ` · ${esc(extra)}` : ""}${late ? ` · ${tx("late")}` : ""}</span><p>${tx("showTeacher")}</p></div>`;
  }

  function render(focus = false) {
    if (!root) return;
    if (["class", "wizard", "ready"].includes(ui.view)) {
      const item = currentClass();
      if (!item) ui.view = "classes";
      else if (ui.view === "ready" && !item.tasks.some(found => found.id === ui.taskId)) ui.view = "class";
    }
    const view = { classes: classesView, class: classView, wizard: wizardView, ready: readyView, enter: enterView, task: taskView }[ui.view];
    root.innerHTML = `${nav()}<p class="klass-notice${ui.noticeKind ? ` is-${ui.noticeKind}` : ""}" data-notice role="status"${ui.notice ? "" : " hidden"}>${ui.notice ? tx(ui.notice) : ""}</p>${view()}`;
    if (focus) root.querySelector("[data-heading]")?.focus({ preventScroll: true });
    renderReturnBar();
  }
  function show(view, changes = {}) {
    Object.assign(ui, { notice: "", noticeKind: "" }, changes, { view });
    if (view !== "task" && /^#klass/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
    render(true);
  }
  function notify(key, kind = "") {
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
    const id = item.type === "test" ? `test-${item.ref}`.slice(0, 40) : `${item.type}-${taskCode(item)}`;
    task = { id, ...item, openedAt: null, doneAt: null };
    changeStudent(data => {
      const known = data.recent.find(entry => entry.id === id);
      if (known) {
        Object.assign(task, { openedAt: known.openedAt, doneAt: known.doneAt });
        // The same task opened by its code keeps the files its link brought earlier.
        if (!item.files.length && known.files?.length) Object.assign(task, { files: known.files, data: known.data });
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

  async function openCode(text) {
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
    const { day, attempts, files, test } = await code.decodeTest(data);
    await loadAssessment();
    if (!assessment.validAssessment(test) || !assessment.usableTest(test) || !/^klass-[0-9a-f]{16}$/.test(test.id)) throw new TypeError("invalid-link");
    setTask({ type: "test", ref: test.id, title: test.title, day, attempts, files, data });
  }

  async function openHash() {
    const hash = location.hash;
    if (hash === "#kod") {
      window.MathKAAShell.switchSection("live");
      show("enter");
      return;
    }
    const match = /^#(klass|klass-test|klass-task)=(.+)$/.exec(hash);
    if (!match) return;
    window.MathKAAShell.switchSection("live");
    ui.view = "enter";
    render();
    notify("loading");
    try {
      if (match[1] === "klass-test") await openTestLink(match[2]);
      else if (match[1] === "klass-task") await openTaskLink(match[2]);
      else if (!(await openCode(match[2]))) throw new TypeError("invalid-code");
    } catch (error) {
      if (location.hash !== hash) return;
      show("enter");
      const problem = match[1] !== "klass" && !window.DecompressionStream ? "oldBrowser"
        : match[1] !== "klass-test" && lessonsState === "failed" ? "lessonsFailed" : match[1] === "klass" ? "badCode" : "badLink";
      notify(problem, "error");
    }
  }

  async function startTask() {
    saveProfile();
    if (task.type === "test") {
      const { test } = await code.decodeTest(task.data);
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
    markTask({ openedAt: task.openedAt ?? Date.now() });
    window.MathKAAShell[{ lesson: "openLessonById", lab: "openLabById", game: "openGameById" }[task.type]](task.ref);
  }

  function saveProfile() {
    const name = (ui.profile ?? "").trim();
    if (name !== studentData().name) changeStudent(data => { data.name = name; });
  }

  /* ---------- Creating a task ---------- */
  async function createTask() {
    const { chosen, day: input, attempts } = ui.wizard;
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
      id: newId(), type: chosen.type, ref: chosen.ref, title: chosen.title, day,
      attempts: chosen.type === "test" ? attempts : 0, files, data: null, createdAt: Date.now(), marks: {}
    };
    if ((chosen.type === "test" || files.length) && !window.CompressionStream) return notify("oldBrowser", "error");
    if (chosen.type === "test") {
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

  /* ---------- Big screen ---------- */
  function openBoard(id) {
    const entry = currentClass()?.tasks.find(found => found.id === id);
    if (!entry) return;
    const dialog = document.createElement("dialog");
    dialog.className = "klass-board";
    board = { entry, dialog, started: null, elapsed: 0, timer: 0, qr: "" };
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
      } else if (act === "copy") void copy(taskLink(entry), "linkCopied");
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
    const { entry } = board;
    const link = taskLink(entry);
    if (link.length > MAX_QR_LINK) return;
    const { default: qrcode } = await import("../../vendor/qrcode/qrcode.mjs");
    const qr = qrcode(0, "L");
    qr.addData(link);
    qr.make();
    if (board?.entry !== entry) return;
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
    const { entry, dialog, started, elapsed, qr } = board;
    const shown = taskCode(entry);
    const address = `${siteUrl().replace(/^https?:\/\//, "")}#kod`;
    dialog.setAttribute("aria-label", titleOf(entry));
    dialog.innerHTML = `<header><span class="klass-chosen">${badge(entry.type)}<span>${esc(deadline(entry.day))}</span></span><button type="button" class="btn btn-outline" data-board="close">✕ ${tx("close")}</button></header>
      <div class="klass-board-main"><h2>${esc(titleOf(entry))}</h2>
      <div class="klass-board-ways${qr ? " has-qr" : ""}">${qr ? `<div><div class="klass-qr" role="img" aria-label="${tx("link")}">${qr}</div><p>${tx("boardScan")}</p></div>` : ""}
      <div>${shown ? `<ol><li>${tx("boardStep1")} <b>${esc(address)}</b>${/[A-Z]/.test(address) ? `<br><small>${tx("boardCase")}</small>` : ""}</li><li>${tx("boardStep2")}</li></ol><p class="klass-board-code">${shown}</p>`
        : `<p>${tx("boardTest")}</p><button type="button" class="btn btn-outline" data-board="copy">${tx("copyLink")}</button>`}
      ${shown && entry.files?.length ? `<p class="klass-board-note">${tx("codeNoFiles")}</p>` : ""}</div></div>
      </div>
      <footer><span class="klass-board-clock" data-clock role="timer">${boardClock()}</span>
      <button type="button" class="btn btn-primary" data-board="toggle">${tx(started !== null ? "stop" : elapsed ? "continue" : "begin")}</button>
      ${started === null && elapsed ? `<button type="button" class="btn btn-outline" data-board="reset">${tx("reset")}</button>` : ""}</footer>`;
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

  const actions = {
    nav: id => show(id, { adding: false, wizard: null }),
    "new-class": () => {
      show("classes", { adding: true, showArchived: false });
      root.querySelector('[name="className"]').focus();
    },
    "cancel-class": () => show("classes", { adding: false, className: "", classGrade: "" }),
    "toggle-archive": () => show("classes", { showArchived: !ui.showArchived, adding: false }),
    "open-class": id => show("class", { classId: id, tab: "tasks", resultTask: null, names: "" }),
    "class-page": () => show("class", { tab: "tasks", wizard: null }),
    tab: id => {
      Object.assign(ui, { tab: id, notice: "", noticeKind: "" });
      render();
      root.querySelector(`.klass-tabs [data-id="${id}"]`).focus({ preventScroll: true });
    },
    wizard: () => {
      show("wizard", { wizard: { step: 1, type: "lesson", query: "", grade: String(currentClass().grade ?? ""), chosen: null, day: "", attempts: 0, files: [], testsFailed: false } });
      void loadLessons().then(refreshMaterials);
    },
    "material-type": id => {
      ui.wizard.type = id;
      render();
      root.querySelector(`.klass-types [data-id="${id}"]`).focus({ preventScroll: true });
      if (id === "lesson") void loadLessons().then(refreshMaterials);
      if (id === "test") loadAssessment().catch(() => { if (ui.wizard) ui.wizard.testsFailed = true; }).then(refreshMaterials);
    },
    choose: id => {
      const source = { lesson: () => lessons, lab: labs, game: games, test: testList }[ui.wizard.type]();
      const { type, ref, title } = source.find(item => item.ref === id);
      Object.assign(ui.wizard, { step: 2, chosen: { type, ref, title } });
      show("wizard");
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
      ui.wizard.step = 1;
      show("wizard");
    },
    "open-sinaw": () => window.MathKAAShell.switchSection("constructor"),
    task: id => show("ready", { taskId: id }),
    board: openBoard,
    "copy-link": id => copy(taskLink(currentClass().tasks.find(item => item.id === id)), "linkCopied"),
    "copy-code": id => copy(taskCode(currentClass().tasks.find(item => item.id === id)), "codeCopied"),
    "try-task": async id => {
      const { type, ref, title, day, attempts, files = [], data } = currentClass().tasks.find(item => item.id === id);
      if (type === "test") await loadAssessment();
      setTask({ type, ref, title, day, attempts, files, data });
    },
    "delete-task": id => {
      if (!window.confirm(t("deleteTaskConfirm"))) return;
      changeClass(item => { item.tasks = item.tasks.filter(entry => entry.id !== id); });
      show("class");
    },
    "delete-student": id => {
      if (!window.confirm(t("deleteStudentConfirm"))) return;
      changeClass(item => {
        item.students = item.students.filter(student => student.id !== id);
        for (const entry of item.tasks) delete entry.marks[id];
      });
      show("class");
    },
    "archive-class": () => {
      changeClass(item => { item.archived = !item.archived; });
      show("classes", { showArchived: false });
    },
    "delete-class": () => {
      if (!window.confirm(t("deleteClassConfirm", { name: currentClass().name }))) return;
      changeTeacher(data => { data.classes = data.classes.filter(item => item.id !== ui.classId); });
      show("classes", { classId: null, showArchived: false });
    },
    "open-recent": async id => {
      const item = recordOf(id);
      if (!item) return;
      if (item.type === "test") await loadAssessment();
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
    "finish-task": () => {
      saveProfile();
      markTask({ doneAt: Date.now() });
      show("task");
    }
  };

  const forms = {
    "create-class": () => {
      const name = ui.className.trim();
      if (!name) return notify("badName", "error");
      const id = newId();
      const added = changeTeacher(data => {
        if (data.classes.length >= LIMITS.classes) return false;
        data.classes.push({ id, name, grade: Number(ui.classGrade) || null, archived: false, createdAt: Date.now(), students: [], tasks: [] });
        return true;
      });
      if (!added) return notify("limitReached", "error");
      show("class", { classId: id, tab: "tasks", adding: false, className: "", classGrade: "", names: "", resultTask: null });
    },
    "edit-class": form => {
      const name = form.elements.className.value.trim();
      if (!name) return notify("badName", "error");
      changeClass(item => Object.assign(item, { name, grade: Number(form.elements.classGrade.value) || null }));
      show("class");
      notify("saved");
    },
    "add-students": addStudents,
    "create-task": createTask,
    enter: async () => {
      saveProfile();
      const text = ui.code;
      if (await openCode(text)) ui.code = "";
      else notify(lessonsState === "failed" ? "lessonsFailed" : "badCode", "error");
    }
  };

  const fail = error => {
    console.error(error);
    notify("openFailed", "error");
  };

  function onInput(event) {
    const { name, value, dataset } = event.target;
    if (dataset.mark) return mark(event.target);
    if (name === "resultTask") {
      ui.resultTask = value;
      render();
      root.querySelector('[name="resultTask"]').focus();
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
      event.preventDefault();
      Promise.resolve().then(() => forms[event.target.dataset.form](event.target)).catch(fail);
    });
    root.addEventListener("input", onInput);
    root.addEventListener("change", event => {
      if (event.target.name === "profile") saveProfile();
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
      if (active) render();
      else renderReturnBar();
    }).observe(section, { attributes: true, attributeFilter: ["class"] });
    render();
    window.addEventListener("hashchange", () => void openHash());
    void openHash();
  });
})();
