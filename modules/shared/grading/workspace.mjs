import { asNumber } from "../assessment/answers.mjs";
import { resultFor } from "../assessment/attempt.mjs";
import { validScale } from "../assessment/grading.mjs";
import { assessmentStorageKey, assessmentStore } from "../assessment/storage.mjs";
import {
  applyReviews, attemptGradeIdentity, bahaKey, classSheet, emptyGradebook, exampleScale, exportGradebook, fiveScale, fiveScaleId, gradeAttempt, gradebookStore,
  importGradebook, mergeGradebooks, quarterParts, quarterSheet, rubricIsValid, scoreEntry, termAt, validEntry, validGradebook
} from "./gradebook.mjs";
import { gradebookViews } from "./views.mjs";

const getter = () => window.MathKAAStorage;
const persistent = key => getter().status(key) === "persistent";
const store = gradebookStore(getter);
const attemptsStore = assessmentStore(getter);

// KAASınaw and KAAKlass show different tabs of one gradebook, so they share it here. Two copies
// would report each other's saves as conflicts.
const initial = store.read();
let gradebook = initial.data ?? emptyGradebook();
let revision = initial.revision;
let saveStatus = initial.status;

// Classes come from KAAKlass: classes() gives { list, failed }, students(classId) a list,
// and every item is { id, name }.
let classes = [];
const rosters = new Map();
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const peopleSource = () => window.KAAKlass.roster;

// `tabs` are the parts to show: "attempts", "history", "class", "quick", "written", "rubrics", "scales".
export function mountGrading(container, tabs) {
  let view = tabs[0];
  let lang = locale();
  let message = "";
  let calculated = null;
  let scaleDraft = null;
  let rubricDraft = null;
  let written = newWritten();
  let evaluation = null;
  let review = null;
  let historyId = null;
  let journalGroup = "";
  let journalTerm = ""; // Empty for all marks, or the number of a quarter.
  let quarterDraft = null; // What the open record counts towards.
  let classWork = newClassWork();
  const quick = { title: "", maximum: "", earned: "", scaleId: null, groupId: "", studentId: "", ...quarterOf() };
  const defaultScale = () => gradebook.preferences.defaultScaleId ?? fiveScaleId;
  const t = (key, vars = {}) => window.TRANSLATIONS[lang].bahaMvp[key].replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  const local = value => typeof value === "string" ? value : value?.[lang] ?? "";
  const inAll = name => Object.fromEntries(["kaa","uz","ru"].map(key => [key, window.TRANSLATIONS[key].bahaMvp[name]]));
  const sample = () => exampleScale(inAll("sample"));
  const choices = () => [fiveScale(inAll("five")), sample(), ...gradebook.scales];
  const formats = Object.fromEntries(["kaa","uz","ru"].map(key => [key, {
    num: new Intl.NumberFormat(key === "kaa" ? "uz" : key, { maximumFractionDigits: 6 }),
    date: new Intl.DateTimeFormat(key === "kaa" ? "uz" : key, { dateStyle: "short", timeStyle: "short" }),
    day: new Intl.DateTimeFormat(key === "kaa" ? "uz" : key, { dateStyle: "short" })
  }]));
  const number = value => formats[lang].num.format(value);
  const date = (value, dayOnly = false) => {
    const stamp = new Date(value);
    return Number.isNaN(stamp.getTime()) ? "—" : formats[lang][dayOnly ? "day" : "date"].format(stamp);
  };
  const views = gradebookViews(t, local, number, date);

  function locale() {
    return ["kaa","uz","ru"].includes(document.documentElement.lang) ? document.documentElement.lang : "kaa";
  }

  function id(prefix) {
    return "baha-" + prefix + "-" + Array.from(crypto.getRandomValues(new Uint32Array(3)),
      value => value.toString(16).padStart(8, "0")).join("");
  }

  function choice(draft) {
    if (draft.scaleId === "@snapshot" && draft.snapshot) return draft.snapshot;
    return choices().find(scale => scale.id === draft.scaleId) ??
      choices().find(scale => scale.id === defaultScale());
  }

  function scaleOptions(draft) {
    return draft.snapshot ? [{ ...draft.snapshot, id: "@snapshot" }, ...choices()] : choices();
  }

  function selectedScale(draft) {
    return draft.scaleId === "@snapshot" && draft.snapshot ? "@snapshot" : choice(draft).id;
  }

  function newWritten() {
    return { id: id("entry"), title: "", scaleId: null, groupId: "", studentId: "", ...quarterOf(), rows: [newTask()] };
  }
  function newClassWork() {
    return { id: id("entry"), title: "", maximum: "", scaleId: null, groupId: "", ...quarterOf(), rows: [], typed: {} };
  }
  // The two form fields for a record's quarter, and back again.
  function quarterOf(entry) {
    return { part: entry?.quarter?.part ?? "", term: String(entry?.quarter?.term ?? termAt(entry?.savedAt ?? Date.now())) };
  }
  const quarterFrom = ({ part, term }) => part ? { quarter: { term: Number(term), part } } : {};

  /* Classes and students. A saved mark's own names stand in for what KAAKlass no longer has. */
  const withSaved = (list, saved) => saved && !list.some(item => item.id === saved.id) ? [...list, saved] : list;
  const people = draft => ({
    groups: withSaved(classes, draft.savedGroup), groupId: draft.groupId, studentId: draft.studentId, part: draft.part, term: draft.term,
    students: withSaved(rosters.get(draft.groupId) ?? [], draft.savedGroup?.id === draft.groupId ? draft.savedStudent : null)
  });
  // The part of a record that says whose mark it is; null when a class is chosen without a student.
  function whose(draft) {
    const { groups, students, groupId, studentId } = people(draft);
    if (!groupId) return {};
    const group = groups.find(item => item.id === groupId);
    const student = students.find(item => item.id === studentId);
    return group && student ? { group: { id: group.id, name: group.name }, student: { id: student.id, name: student.name }, ...quarterFrom(draft) } : null;
  }
  const chosen = entry => ({ groupId: entry?.group?.id ?? "", studentId: entry?.student?.id ?? "",
    savedGroup: entry?.group, savedStudent: entry?.student, ...quarterOf(entry) });
  const activeDraft = () => ({ quick, written, evaluate: evaluation, review, class: classWork })[view];

  function fillClassRows() {
    const { groupId, savedRows = [], typed } = classWork;
    const list = savedRows.reduce(withSaved, rosters.get(groupId) ?? []);
    classWork.rows = list.map(item => typed[item.id] ??= { id: item.id, name: item.name, earned: "" });
  }

  // Draws again only when something has changed, and leaves the reader where they were.
  function redraw() {
    const name = container.contains(document.activeElement) ? document.activeElement.name : "";
    render();
    if (name) container.querySelector(`[name="${CSS.escape(name)}"]`)?.focus();
  }
  async function loadClasses() {
    const { list, failed } = await peopleSource().classes();
    if (!sameList(list, classes)) {
      classes = list;
      redraw();
    }
    if (failed) tell("classesFailed");
  }
  async function loadStudents(groupId) {
    if (!groupId) return;
    const list = await peopleSource().students(groupId);
    if (sameList(list, rosters.get(groupId))) return;
    rosters.set(groupId, list);
    if (classWork.groupId === groupId) fillClassRows();
    redraw();
  }
  const load = work => void work.catch(error => {
    console.warn(error);
    tell("classesFailed");
  });
  function chooseGroup(draft, groupId) {
    Object.assign(draft, { groupId, studentId: "" });
    if (draft === classWork) {
      draft.typed = {};
      fillClassRows();
    }
    redraw();
    load(loadStudents(groupId));
  }

  function allGroups() {
    return gradebook.history.reduce((list, entry) => withSaved(list, entry.group), classes);
  }
  function newTask() {
    return { id: id("task"), title: "", maximum: "", earned: "", feedback: "" };
  }
  function newCriterion() {
    return { id: id("criterion"), title: "", maximum: "", weight: "", description: "",
      levels: [newLevel(), { ...newLevel(), points: "0" }] };
  }
  function newLevel() {
    return { id: id("level"), title: "", points: "", feedback: "" };
  }

  function warning() {
    if (saveStatus === "invalid-data" && revision === undefined) return "corrupt";
    if (saveStatus === "conflict") return "conflict";
    return ["empty","ok"].includes(saveStatus) && persistent(bahaKey) ? "" : "storage";
  }

  function notices() {
    for (const [selector, value] of [["[data-warning]", warning()], ["[data-message]", message]]) {
      const target = container.querySelector(selector);
      target.hidden = !value;
      target.textContent = value ? t(value) : "";
    }
  }

  function tell(value) {
    message = value;
    notices();
  }

  function saveData(next) {
    if (!validGradebook(next)) throw new TypeError("invalid-gradebook");
    gradebook = next;
    if (revision === undefined) {
      const current = store.read();
      if (current.status === "empty") revision = null;
      else {
        saveStatus = current.status === "ok" ? "conflict" : current.status;
        return false;
      }
    }
    const saved = store.save(next, revision);
    saveStatus = saved.status;
    if (saved.status === "ok") revision = saved.revision;
    return saved.status === "ok" && persistent(bahaKey);
  }

  function writeRecord(collection, value) {
    const rows = gradebook[collection];
    const next = rows.some(row => row.id === value.id)
      ? rows.map(row => row.id === value.id ? value : row)
      : [...rows, value];
    return saveData({ ...gradebook, [collection]: next });
  }

  function currentGrades(attempt) {
    const key = attempt.id + ":" + attempt.updatedAt;
    return gradebook.history.reduce((latest, entry) =>
      attemptGradeIdentity(entry) === key && (!latest || entry.savedAt > latest.savedAt) ? entry : latest, undefined);
  }

  function render(focus = false) {
    let content;
    switch (view) {
      case "scales": content = views.scales(choices(), defaultScale(), scaleDraft); break;
      case "rubrics": content = views.rubrics(gradebook.rubrics, rubricDraft); break;
      case "evaluate": content = views.evaluate(evaluation, choices(), selectedScale(evaluation), calculated, people(evaluation)); break;
      case "written": content = views.written(written, scaleOptions(written), selectedScale(written), calculated, people(written)); break;
      case "attempts": {
        const found = attemptsStore.read();
        const submissions = found.data?.attempts.filter(attempt => attempt.submittedAt !== null)
          .sort((a,b) => b.submittedAt - a.submittedAt) ?? [];
        content = views.attempts(submissions, currentGrades, found.data ? "" : "attemptDenied");
        break;
      }
      case "review": content = views.review(review, choices(), selectedScale(review), currentGrades(review.attempt), people(review)); break;
      case "history":
      case "entry": content = views.history(gradebook.history.slice().sort((a,b) => b.savedAt - a.savedAt),
        view === "entry" ? gradebook.history.find(entry => entry.id === historyId) : null, allGroups(), journalGroup,
        journalGroup && !journalTerm ? classSheet(gradebook.history, journalGroup, rosters.get(journalGroup)) : null,
        { term: journalTerm, page: journalGroup && journalTerm ? quarterPage() : null, scale: currentScale(), draft: quarterDraft }); break;
      case "class": content = views.classWork(classWork, scaleOptions(classWork), selectedScale(classWork), people(classWork)); break;
      default: content = views.quick(quick, choices(), choice(quick), calculated, people(quick));
    }
    container.innerHTML = views.shell(view, tabs, content);
    notices();
    if (focus) container.querySelector("[data-heading]")?.focus();
  }

  const currentScale = () => choices().find(scale => scale.id === defaultScale());
  const quarterPage = () => quarterSheet(gradebook.history, journalGroup, Number(journalTerm), rosters.get(journalGroup) ?? [], currentScale());

  function show(next, notice = "") {
    view = next;
    if (view === "entry") quarterDraft = quarterOf(gradebook.history.find(entry => entry.id === historyId));
    calculated = null;
    message = notice;
    render(true);
    if (activeDraft()?.groupId) load(loadStudents(activeDraft().groupId));
  }

  function editScale(source, duplicate = false) {
    scaleDraft = {
      id: source && !duplicate ? source.id : id("scale"), editing: Boolean(source && !duplicate),
      source: source && !duplicate ? source : null, language: lang,
      title: source ? local(source.title) : "", rounding: source?.rounding ?? "exact",
      thresholds: (source ?? sample()).thresholds.map(item => ({
        min: String(item.min), grade: local(item.grade), originalGrade: item.grade
      }))
    };
    show("scales");
  }

  function editRubric(source) {
    rubricDraft = {
      id: source?.id ?? id("rubric"), editing: Boolean(source), source, language: lang,
      title: local(source?.title), description: source?.description ?? "",
      criteria: source ? source.criteria.map(item => ({
        id: item.id, title: local(item.title), description: local(item.description),
        maximum: String(item.maximum), weight: item.weight === undefined ? "" : String(item.weight),
        levels: item.levels.map(level => ({ id: level.id, title: local(level.title),
          points: String(level.points), feedback: local(level.feedback) }))
      })) : [newCriterion()]
    };
    show("rubrics");
  }

  function localizedEdit(value, previous, language) {
    const entered = value.trim();
    return entered && previous && typeof previous === "object" ? { ...previous, [language]: entered } : entered;
  }

  function saveScale() {
    const { id, title, rounding, thresholds, source, language } = scaleDraft;
    const scale = { version: 1, id, title: localizedEdit(title, source?.title, language), rounding, thresholds: thresholds.map(item => ({
      min: asNumber(item.min), grade: localizedEdit(item.grade, item.originalGrade, language)
    })) };
    if (!validScale(scale)) return tell("invalidScale");
    const saved = writeRecord("scales", scale);
    scaleDraft = null;
    show("scales", saved ? "saved" : "memory");
  }

  function saveRubric() {
    const { id, title, description, criteria, source, language } = rubricDraft;
    const rubric = { version: 1, id, title: localizedEdit(title, source?.title, language), description: description.trim(),
      criteria: criteria.map(item => {
        const old = source?.criteria.find(criterion => criterion.id === item.id);
        return {
          id: item.id, title: localizedEdit(item.title, old?.title, language),
          description: localizedEdit(item.description, old?.description, language),
          maximum: asNumber(item.maximum), ...(item.weight.trim() ? { weight: asNumber(item.weight) } : {}),
          levels: item.levels.map(level => {
            const prior = old?.levels.find(entry => entry.id === level.id);
            return {
              id: level.id, title: localizedEdit(level.title, prior?.title, language), points: asNumber(level.points),
              feedback: localizedEdit(level.feedback, prior?.feedback, language)
            };
          })
        };
      }) };
    if (!rubricIsValid(rubric)) return tell("invalidRubric");
    const saved = writeRecord("rubrics", rubric);
    rubricDraft = null;
    show("rubrics", saved ? "saved" : "memory");
  }

  function remove(collection, key) {
    if (!window.confirm(t("confirmDelete"))) return;
    const next = { ...gradebook, [collection]: gradebook[collection].filter(item => item.id !== key) };
    if (collection === "scales" && gradebook.preferences.defaultScaleId === key) {
      next.preferences = { defaultScaleId: null };
    }
    show(view === "entry" ? "history" : view, saveData(next) ? "saved" : "memory");
  }

  function quickRows() {
    return [{ id: "quick-task", title: quick.title.trim() || t("quick"), maximum: asNumber(quick.maximum),
      earned: asNumber(quick.earned), feedback: "" }];
  }

  function evaluatedEntry(method) {
    const entry = { version: 1, savedAt: Date.now(), method };
    if (method === "quick") return { ...entry, id: id("entry"), title: quick.title.trim() || t("quick"), rows: quickRows(), scale: choice(quick) };
    if (method === "written") return {
      ...entry, id: written.id, title: written.title.trim(), scale: choice(written),
      rows: written.rows.map(item => ({
        ...item, title: item.title.trim(), maximum: asNumber(item.maximum), earned: asNumber(item.earned)
      }))
    };
    return {
      ...entry, id: id("entry"), title: evaluation.title.trim(), scale: choice(evaluation), method: "rubric",
      rubric: evaluation.rubric,
      selections: Object.fromEntries(evaluation.rubric.criteria.map((item,i) => [item.id,evaluation.selections[i]]))
    };
  }

  function calculate(method, persist) {
    const entry = evaluatedEntry(method);
    const who = whose({ quick, written, evaluate: evaluation }[method]);
    if (persist && !who) return tell("studentNeeded");
    Object.assign(entry, who);
    if (!validEntry(entry)) {
      calculated = null;
      const target = container.querySelector("[data-calculated]");
      target.replaceChildren();
      return tell({ quick: "invalidScore", written: "invalidWritten", evaluate: "incompleteRubric" }[method]);
    }
    if (persist) {
      const saved = writeRecord("history", entry);
      historyId = entry.id;
      if (method === "written") written = newWritten();
      // The next student of the class is marked for the same work.
      if (method === "quick") Object.assign(quick, { earned: "", studentId: "" });
      show("entry", saved ? "saved" : "memory");
    } else {
      computed(entry);
      tell("");
    }
  }

  function saveClassWork() {
    if (!classWork.groupId) return tell("classNeeded");
    const maximum = asNumber(classWork.maximum);
    const group = people(classWork).groups.find(item => item.id === classWork.groupId);
    const entry = {
      version: 1, id: classWork.id, savedAt: classWork.savedAt ?? Date.now(), method: "class", title: classWork.title.trim(),
      scale: choice(classWork), group: { id: group.id, name: group.name }, ...quarterFrom(classWork),
      rows: classWork.rows.filter(item => item.earned.trim()).map(item => ({
        id: item.id, title: item.name, maximum, earned: asNumber(item.earned), feedback: ""
      }))
    };
    if (!validEntry(entry)) return tell("invalidClassWork");
    const saved = writeRecord("history", entry);
    journalGroup = group.id;
    journalTerm = "";
    classWork = newClassWork();
    show("history", saved ? "saved" : "memory");
    load(loadStudents(group.id));
  }

  function reopenClassWork(entry) {
    classWork = {
      id: entry.id, editing: true, savedAt: entry.savedAt, title: local(entry.title), maximum: String(entry.rows[0].maximum),
      scaleId: "@snapshot", snapshot: entry.scale, groupId: entry.group.id, savedGroup: entry.group, ...quarterOf(entry),
      savedRows: entry.rows.map(item => ({ id: item.id, name: item.title })), rows: [],
      typed: Object.fromEntries(entry.rows.map(item => [item.id, { id: item.id, name: item.title, earned: String(item.earned) }]))
    };
    fillClassRows();
    show("class");
  }

  function saveQuarter() {
    const { quarter, ...entry } = gradebook.history.find(item => item.id === historyId);
    const saved = writeRecord("history", { ...entry, ...quarterFrom(quarterDraft) });
    show("entry", saved ? "saved" : "memory");
  }

  function exportQuarter() {
    const { rows } = quarterPage();
    // A decimal comma, as Excel expects it in Uzbek and Russian.
    const points = value => value === null ? "" : String(Math.round(value * 100) / 100).replace(".", ",");
    exportTable([
      [t("student"), ...Object.entries(quarterParts).map(([part, max]) => `${t(part)}, ${max}`), `${t("total")}, 100`, t("grade")],
      ...rows.map(line => [line.name, ...Object.keys(quarterParts).map(part => points(line.parts[part].points)), points(line.total), line.grade === null ? "" : local(line.grade)])
    ], ` ${t("term", { n: journalTerm })}`);
  }

  function exportSheet() {
    const { columns, rows } = classSheet(gradebook.history, journalGroup, rosters.get(journalGroup));
    const percent = value => value === null ? "" : Math.round(value);
    exportTable([
      [t("student"), ...columns.flatMap(item => [`${local(item.title)}, ${date(item.savedAt, true)}, %`, t("grade")]), `${t("average")}, %`],
      ...rows.map(line => [line.name, ...line.cells.flatMap(item => item ? [percent(item.percent), local(item.grade)] : ["", ""]), percent(line.average)])
    ]);
  }

  function exportTable(lines, suffix = "") {
    // A cell that starts like a formula would run in Excel, so it gets an apostrophe.
    const cell = value => `"${String(value).replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`;
    const group = allGroups().find(item => item.id === journalGroup);
    download(`\ufeff${lines.map(line => line.map(cell).join(";")).join("\r\n")}`, "text/csv;charset=utf-8",
      `${(group.name + suffix).replace(/[\\/:*?"<>|\p{C}\s]+/gu, " ").trim()}.csv`);
  }

  function computed(entry) {
    calculated = scoreEntry(entry);
    if (entry.method === "rubric") {
      const titles = new Map(entry.rubric.criteria.map(item => [item.id,item.title]));
      calculated.rows = calculated.rows.map(item => ({ ...item, title: titles.get(item.criterionId) }));
    } else calculated.rows = entry.rows;
    container.querySelector("[data-calculated]").innerHTML = views.totals(calculated) + (entry.method === "quick" ? "" : views.breakdown(calculated.rows)) + views.feedback(calculated.rows);
  }

  function reopenWritten(entry) {
    written = { ...chosen(entry), id: entry.id, editing: true, title: local(entry.title), scaleId: "@snapshot", snapshot: entry.scale,
      rows: entry.rows.map(item => ({ ...item, maximum: String(item.maximum), earned: String(item.earned) })) };
    show("written");
  }

  function openAttempt(key, notice = "") {
    const source = attemptsStore.read();
    const attempt = source.data?.attempts.find(item => item.id === key && item.submittedAt !== null);
    if (!attempt) return show("attempts", source.data ? "attemptConflict" : "attemptDenied");
    const previous = currentGrades(attempt);
    review = { ...chosen(previous), attempt, scaleId: previous?.scale.id ?? attempt.assessment.gradingScale?.id ?? null,
      fields: attempt.assessment.questions.filter(item => item.type === "open-response" &&
        Object.hasOwn(attempt.responses, item.id) && attempt.responses[item.id].trim()).map(item => {
        const saved = Object.hasOwn(attempt.reviews, item.id) ? attempt.reviews[item.id] : null;
        return { id: item.id, earned: saved ? String(saved.earned) : "", feedback: saved?.feedback ?? "" };
      })
    };
    show("review", notice);
  }

  function freshAttempt() {
    const source = attemptsStore.read();
    if (!source.data) {
      tell("attemptDenied");
      return null;
    }
    const attempt = source.data.attempts.find(item => item.id === review.attempt.id);
    if (!attempt || JSON.stringify(attempt) !== JSON.stringify(review.attempt)) {
      tell("attemptConflict");
      return null;
    }
    return { ...source, attempt };
  }

  function saveReview() {
    const source = freshAttempt();
    if (!source) return;
    const changes = review.fields.filter(item => item.earned.trim() || item.feedback.trim()).map(item => ({
      questionId: item.id, earned: asNumber(item.earned), feedback: item.feedback.trim()
    })).filter(item => {
      const old = source.attempt.reviews[item.questionId];
      return !old || old.earned !== item.earned || old.feedback !== item.feedback;
    });
    if (!changes.length) return tell(review.fields.some(item => !item.earned.trim()) ? "invalidReview" : "saved");
    let updated;
    try {
      updated = applyReviews(source.attempt, changes, Math.max(Date.now(), source.attempt.updatedAt + 1));
    } catch {
      return tell("invalidReview");
    }
    const result = attemptsStore.save({ ...source.data,
      attempts: source.data.attempts.map(item => item.id === updated.id ? updated : item)
    }, source.revision);
    if (result.status !== "ok") return tell(result.status === "conflict" ? "attemptConflict" : "attemptDenied");
    openAttempt(updated.id, persistent(assessmentStorageKey) ? "saved" : "memory");
  }

  function recordAttemptGrade() {
    const source = freshAttempt();
    if (!source) return;
    if (resultFor(source.attempt).status !== "final") return tell("pendingHint");
    const who = whose(review);
    if (!who) return tell("studentNeeded");
    const scale = choice(review);
    const result = gradeAttempt(source.attempt, scale);
    const rows = result.rows.map((item,i) => ({
      ...item, title: local(source.attempt.assessment.questions[i].prompt).slice(0, 200)
    }));
    const previous = currentGrades(source.attempt);
    const entry = { version: 1, id: previous?.id ?? id("entry"), savedAt: Date.now(), method: "attempt",
      title: source.attempt.assessment.title, attemptId: source.attempt.id,
      attemptRevision: source.attempt.updatedAt, rows, scale, ...who };
    const saved = writeRecord("history", entry);
    openAttempt(source.attempt.id, saved ? "saved" : "memory");
  }

  const exportData = () => download(exportGradebook(gradebook), "application/json", "mathkaa-baha-jurnali.json");

  function download(content, type, name) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function readPackage(input) {
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    try {
      if (file.size > 8 * 1024 * 1024) throw new RangeError("invalid-package-size");
      const data = importGradebook(await file.text());
      const combined = mergeGradebooks(gradebook, data);
      if (combined === gradebook) return tell("alreadyImported");
      if (!window.confirm(t("confirmImport"))) return;
      const saved = saveData(combined);
      if (view === "history") show("history", saved ? "imported" : "memory");
      else tell(saved ? "imported" : "memory");
    } catch {
      tell("invalidImport");
    }
  }

  function draftFor(form) {
    return { quick, written, class: classWork, scale: scaleDraft, "rubric-editor": rubricDraft,
      evaluate: evaluation, review, "attempt-grade": review, quarter: quarterDraft }[form];
  }

  container.addEventListener("input", event => {
    const control = event.target;
    const name = control.name;
    const form = control.form?.dataset.form;
    if (!name || !form) return;
    const keys = name.split(".");
    const leaf = keys.pop();
    const target = keys.reduce((item, key) => item[key], draftFor(form));
    target[leaf] = control.value;
    if (calculated !== null) {
      calculated = null;
      container.querySelector("[data-calculated]")?.replaceChildren();
    }
  });

  container.addEventListener("change", event => {
    if (event.target.hasAttribute("data-import")) void readPackage(event.target);
    else if (event.target.name === "groupId") chooseGroup(activeDraft(), event.target.value);
    else if (event.target.name === "journalGroup") {
      journalGroup = event.target.value;
      redraw();
      load(loadStudents(journalGroup));
    } else if (event.target.name === "journalTerm") {
      journalTerm = event.target.value;
      redraw();
    } else if (event.target.name === "scaleId" && view === "quick") {
      render();
      container.querySelector('[name="scaleId"]')?.focus();
    }
  });

  container.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.target.dataset.form;
    try {
      switch (form) {
        case "scale": saveScale(); break;
        case "rubric-editor": saveRubric(); break;
        case "review": saveReview(); break;
        case "attempt-grade": recordAttemptGrade(); break;
        case "class": saveClassWork(); break;
        case "quarter": saveQuarter(); break;
        case "quick":
        case "evaluate":
        case "written": calculate(form, event.submitter?.value === "save"); break;
      }
    } catch {
      tell(form === "attempt-grade" || form === "review" ? "invalidReview" : "invalidScore");
    }
  });

  function structuralChange(selector) {
    calculated = null;
    render();
    container.querySelector(selector)?.focus();
  }

  container.addEventListener("click", event => {
    const control = event.target.closest("[data-action]");
    if (!control) return;
    const { action, id: key } = control.dataset;
    const index = Number(key);
    try {
      switch (action) {
        case "nav": show(key); break;
        case "new-scale": editScale(); break;
        case "edit-scale": editScale(gradebook.scales.find(item => item.id === key)); break;
        case "duplicate-scale": editScale(choices().find(item => item.id === key), true); break;
        case "cancel-scale": scaleDraft = null; show("scales"); break;
        case "default-scale":
          show("scales", saveData({ ...gradebook,
            preferences: { defaultScaleId: key === fiveScaleId ? null : key } }) ? "saved" : "memory");
          break;
        case "delete-scale": remove("scales", key); break;
        case "add-threshold": {
          const last = scaleDraft.thresholds.length - 1;
          scaleDraft.thresholds.splice(last, 0, { min: "", grade: "" });
          structuralChange('[name="thresholds.' + last + '.min"]');
          break;
        }
        case "remove-threshold": scaleDraft.thresholds.splice(index,1); structuralChange('[name="title"]'); break;
        case "new-rubric": editRubric(); break;
        case "edit-rubric": editRubric(gradebook.rubrics.find(item => item.id === key)); break;
        case "cancel-rubric": rubricDraft = null; show("rubrics"); break;
        case "delete-rubric": remove("rubrics", key); break;
        case "add-criterion":
          rubricDraft.criteria.push(newCriterion());
          structuralChange('[name="criteria.' + (rubricDraft.criteria.length - 1) + '.title"]');
          break;
        case "remove-criterion": rubricDraft.criteria.splice(index,1); structuralChange('[name="title"]'); break;
        case "add-level": {
          const levels = rubricDraft.criteria[index].levels;
          levels.push(newLevel());
          structuralChange('[name="criteria.' + index + '.levels.' + (levels.length - 1) + '.title"]');
          break;
        }
        case "remove-level": {
          const [criterion, level] = key.split(":").map(Number);
          rubricDraft.criteria[criterion].levels.splice(level,1);
          structuralChange('[name="criteria.' + criterion + '.title"]');
          break;
        }
        case "evaluate-rubric": {
          const rubric = gradebook.rubrics.find(item => item.id === key);
          evaluation = { rubric, title: local(rubric.title), scaleId: null, groupId: "", studentId: "", ...quarterOf(), selections: rubric.criteria.map(() => "") };
          show("evaluate");
          break;
        }
        case "reset-class": classWork = newClassWork(); show("class"); break;
        case "edit-class-work": reopenClassWork(gradebook.history.find(item => item.id === key)); break;
        case "delete-entry": remove("history", key); break;
        case "export-sheet": journalTerm ? exportQuarter() : exportSheet(); break;
        case "reset-written": written = newWritten(); show("written"); break;
        case "edit-written": reopenWritten(gradebook.history.find(item => item.id === key)); break;
        case "add-task": written.rows.push(newTask()); structuralChange('[name="rows.' + (written.rows.length - 1) + '.title"]'); break;
        case "remove-task": written.rows.splice(index,1); structuralChange('[name="title"]'); break;
        case "refresh-attempts": show("attempts"); break;
        case "open-attempt": openAttempt(key); break;
        case "view-entry": historyId = key; show("entry"); break;
        case "export": exportData(); break;
      }
    } catch {
      tell("invalidScore");
    }
  });

  new MutationObserver(() => {
    const next = locale();
    if (next !== lang) {
      lang = next;
      render();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("storage", event => {
    if (event.key === assessmentStorageKey && view === "attempts") render();
    if (event.key === bahaKey && event.newValue !== revision) {
      saveStatus = "conflict";
      notices();
    }
  });

  const loadPeople = () => load(Promise.all([loadClasses(), loadStudents(view === "history" ? journalGroup : activeDraft()?.groupId)]));
  render();
  loadPeople();
  return {
    refresh() {
      render();
      loadPeople();
    },
    // Results of a KAAKlass task become class work in the journal. Doing it again brings in newer
    // scores and keeps marks the teacher wrote for students without a result.
    addWork({ id: workId, title, group, rows }) {
      const old = gradebook.history.find(item => item.id === workId);
      const fresh = rows.map(({ id, name, percent }) => ({ id, title: name, maximum: 100, earned: percent, feedback: "" }));
      const entry = {
        version: 1, id: workId, savedAt: old?.savedAt ?? Date.now(), method: "class", title, group,
        ...(old?.quarter && { quarter: old.quarter }),
        scale: old?.scale ?? choices().find(scale => scale.id === defaultScale()),
        rows: [...fresh, ...(old?.rows ?? []).filter(row => row.maximum === 100 && !fresh.some(item => item.id === row.id))]
      };
      const status = !validEntry(entry) ? "invalidClassWork" : writeRecord("history", entry) ? "saved" : "memory";
      journalGroup = group.id;
      journalTerm = "";
      show("history", status);
      loadPeople();
    },
    openGroup(groupId) {
      journalGroup = groupId;
      journalTerm = "";
      show("history");
      loadPeople();
    },
    // The next draw starts at the first tab, not in a record that was left open.
    reset() {
      view = tabs[0];
      message = "";
      calculated = null;
    }
  };
}
