import { imageTypes, maxImageBytes, validImageSource } from "../shared/assessment/media.mjs";
import { mathText } from "../shared/assessment/presentation.mjs";
import { answerFraction, asNumber } from "../shared/assessment/answers.mjs";
import { remainingSeconds, resultFor, saveAnswer, startAttempt, submitAttempt } from "../shared/assessment/attempt.mjs";
import { diagnosticQuestions, validAssessment, validQuestion } from "../shared/assessment/model.mjs";
import { assessmentForImport, assessmentStorageKey, assessmentStore, emptyAssessmentData, exportAssessment, importAssessment } from "../shared/assessment/storage.mjs";
import { mountGrading } from "../shared/grading/workspace.mjs";
import { choiceType, createViews, types, usableTest } from "./professional-views.mjs";

const root = document.getElementById("sinaw-professional");
export const sinaw = root ? mount(root) : null;

function mount(container) {
  const store = assessmentStore(() => window.MathKAAStorage);
  const persistent = () => window.MathKAAStorage.status(assessmentStorageKey) === "persistent";
  const initial = store.read();
  let data = initial.data ?? emptyAssessmentData();
  let revision = initial.revision;
  let storageStatus = initial.status;
  const legacy = diagnosticQuestions(window.APP_DATA?.questions ?? []);
  const html = document.documentElement;
  let lang = locale();
  let view = "overview";
  let editor = null;
  let questionDraft = null;
  let preview = null;
  let currentAttempt = null;
  let position = 0;
  let checkedResponse = null;
  let notice = "";
  let timer = 0;
  const formatters = Object.fromEntries(["kaa", "uz", "ru"].map(key => [key, {
    number: new Intl.NumberFormat(key === "kaa" ? "uz" : key, { maximumFractionDigits: 3 }),
    date: new Intl.DateTimeFormat(key === "kaa" ? "uz" : key, { dateStyle: "short", timeStyle: "short" })
  }]));
  const number = value => formatters[lang].number.format(value);
  const date = value => {
    const timestamp = new Date(value);
    return Number.isNaN(timestamp.getTime()) ? "" : formatters[lang].date.format(timestamp);
  };
  const localized = (value, language = lang) => typeof value === "string" ? value : value?.[language] ?? "";
  const t = (key, vars = {}) => {
    const value = window.TRANSLATIONS[lang].sinawMvp[key];
    return value.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  };
  const views = createViews(t, localized, number, date);
  // The teacher checks and grades submitted tests here. The marks go to the journal in KAAKlass.
  const gradingRoot = document.createElement("div");
  gradingRoot.id = "sinaw-grading";
  gradingRoot.className = "baha-workspace";
  let grading = null;

  function locale() {
    return ["kaa", "uz", "ru"].includes(html.lang) ? html.lang : "kaa";
  }

  function id(prefix) {
    const sequence = crypto.getRandomValues(new Uint32Array(4));
    return prefix + "-" + Array.from(sequence, item => item.toString(16).padStart(8, "0")).join("");
  }

  function refreshSavedData(preserveResult = false) {
    if (!["ok", "empty"].includes(storageStatus)) return false;
    const latest = store.read();
    if (!latest.data || latest.revision === revision) return false;
    if (preserveResult && !latest.data.attempts.some(item => item.id === currentAttempt && item.submittedAt !== null)) {
      return false;
    }
    data = latest.data;
    revision = latest.revision;
    storageStatus = latest.status;
    return true;
  }

  function persist(collection, record) {
    const previous = data[collection];
    data = { ...data, [collection]: previous.some(item => item.id === record.id)
      ? previous.map(item => item.id === record.id ? record : item) : [...previous, record] };
    return write();
  }

  function write() {
    // A corrupted value has no usable revision. Leave it available for recovery.
    if (storageStatus === "invalid-data" && revision === undefined) return false;
    // An initially denied read supplies an unknown revision. A later write can detect
    // an empty store safely but must never overwrite an existing value.
    if (revision === undefined) {
      const snapshot = store.read();
      if (snapshot.status === "empty") revision = snapshot.revision;
      else if (snapshot.status === "ok") storageStatus = "conflict";
      else storageStatus = snapshot.status;
    }
    if (revision === undefined) return false;
    const saved = store.save(data, revision);
    storageStatus = saved.status;
    if (saved.status === "ok") revision = saved.revision;
    return saved.status === "ok" && persistent();
  }

  const currentBank = () => [...data.questions, ...legacy.filter(item => !data.questions.some(local => item.id === local.id))];
  const currentQuestions = () => view === "editor" ? editor.test.questions : data.questions;
  const recordAttempt = () => data.attempts.find(item => item.id === currentAttempt);
  const activeQuestion = attempt => attempt.assessment.questions.find(item => item.id === attempt.order[position]);
  const answerFor = (attempt, question) => Object.hasOwn(attempt.responses, question.id) ? attempt.responses[question.id] : null;
  const existingTest = key => data.assessments.find(item => item.id === key);
  const clock = attempt => Math.max(Date.now(), attempt.updatedAt);

  function updateMessages() {
    const warning = container.querySelector("[data-storage-warning]");
    const message = container.querySelector("[data-feedback]");
    const key = storageStatus === "conflict" ? "conflict" :
      storageStatus === "invalid-data" && revision === undefined ? "invalidStore" :
      ["ok", "empty"].includes(storageStatus) && persistent() ? "" : "unavailable";
    if (warning) {
      warning.hidden = !key;
      if (key && warning.textContent !== t(key)) warning.textContent = t(key);
    }
    if (message) {
      message.hidden = !notice;
      if (message.textContent !== (notice ? t(notice) : "")) message.textContent = notice ? t(notice) : "";
    }
  }

  function render(focus = false) {
    clearInterval(timer);
    let content;
    switch (view) {
      case "editor": content = views.editor(editor, currentBank()); break;
      case "question": content = views.questionEditor(questionDraft, questionNeighbors()); break;
      case "bank": content = views.bank(data.questions, legacy); break;
      case "preview": content = views.preview(preview); break;
      case "attempt": content = views.attemptView(recordAttempt(), position, checkedResponse); break;
      case "result": {
        const attempt = recordAttempt();
        content = views.result(attempt, resultFor(attempt));
        break;
      }
      case "history": content = views.history(data.attempts); break;
      case "grading": content = ""; break;
      default: content = views.dashboard(data, legacy);
    }
    container.innerHTML = views.nav(view) + '<p data-storage-warning class="sinaw-warning" role="status" hidden></p>' +
      '<p data-feedback class="sinaw-status" role="status" hidden></p>' + '<div class="sinaw-content">' + content + '</div>';
    if (view === "grading") {
      container.querySelector(".sinaw-content").append(gradingRoot);
      if (grading) grading.refresh();
      else grading = mountGrading(gradingRoot, ["attempts"]);
    }
    updateMessages();
    if (focus) container.querySelector("[data-sinaw-heading], [data-heading]")?.focus();
    if (view === "attempt") {
      refreshAttempt();
      if (view === "attempt" && recordAttempt().assessment.timeLimitSeconds !== null) {
        timer = window.setInterval(refreshAttempt, 250);
      }
    }
  }

  function show(target, message = "") {
    // Grading saves reviews into the same record.
    if (target === "overview" || target === "history" || view === "grading") refreshSavedData();
    if (target === "grading") grading?.reset();
    notice = message;
    view = target;
    render(true);
  }

  function announce(message) {
    notice = message;
    updateMessages();
  }

  function newEditor(test) {
    const initialTest = test ?? {
      version: 1, id: id("test"), title: "", grade: 5, subject: "mathematics", topic: "",
      mode: "practice", shuffle: false, timeLimitSeconds: null, questions: []
    };
    editor = {
      test: structuredClone(initialTest), existing: Boolean(test), dirty: false,
      fields: {
        title: localized(initialTest.title), instructions: localized(initialTest.instructions),
        grade: String(initialTest.grade), topic: initialTest.topic, mode: initialTest.mode, shuffle: initialTest.shuffle,
        time: initialTest.timeLimitSeconds === null ? "" : String(initialTest.timeLimitSeconds / 60)
      }
    };
  }

  function captureEditor(form) {
    const fields = new FormData(form);
    editor.fields = Object.fromEntries(["title", "instructions", "grade", "topic", "mode", "time"].map(key => [key, fields.get(key)]));
    editor.fields.shuffle = fields.has("shuffle");
  }

  function editText(original, value, { optional = false } = {}) {
    const trimmed = value.trim();
    if (original && typeof original === "object") {
      return trimmed ? { ...original, [lang]: trimmed } : optional ? original : "";
    }
    return trimmed || (optional ? undefined : "");
  }

  function definitionFromEditor() {
    const { fields, test } = editor;
    return {
      ...test, title: editText(test.title, fields.title), instructions: editText(test.instructions, fields.instructions, { optional: true }),
      grade: Number(fields.grade), topic: fields.topic.trim(), mode: fields.mode, shuffle: fields.shuffle,
      timeLimitSeconds: fields.time ? Math.round(Number(fields.time) * 60) : null
    };
  }

  function questionNeighbors() {
    const questions = questionDraft.origin === "editor" ? editor.test.questions : data.questions;
    const index = questions.findIndex(item => item.id === questionDraft.existingId);
    return index < 0 ? {} : { previous: questions[index - 1], next: questions[index + 1] };
  }

  function openQuestion(original, origin = view) {
    const type = original?.type ?? "single-choice";
    const correct = Array.isArray(original?.answer) ? original.answer : [original?.answer];
    const defaultOptions = () => Array.from({ length: 3 }, () => ({ id: id("opt"), label: "", correct: false }));
    questionDraft = {
      source: original, origin, image: original?.image && { ...original.image }, uploads: new Map(), existingId: original?.id ?? id("q"),
      options: choiceType(type) && original ? original.options.map(option => ({
        id: option, label: localized(original.labels[option]), correct: correct.includes(option),
        image: Object.hasOwn(original.optionImages ?? {}, option) ? { ...original.optionImages[option] } : undefined
      })) : defaultOptions(),
      fields: {
        type, prompt: localized(original?.prompt), points: String(original?.points ?? 1),
        difficulty: original?.difficulty ?? "standard", explanation: localized(original?.explanation),
        tolerance: String(original?.tolerance ?? 0), partialCredit: Boolean(original?.partialCredit),
        answer: type === "true-false" ? String(original.answer) :
          type === "fill-blank" ? original.answer.join("\n") :
          ["numeric", "fraction"].includes(type) ? String(original.answer) : "",
        x: type === "coordinate" ? String(original.answer[0]) : "",
        y: type === "coordinate" ? String(original.answer[1]) : ""
      }
    };
    show("question");
  }

  function captureQuestion(form) {
    const fields = new FormData(form);
    const draft = questionDraft;
    const previous = draft.fields.type;
    for (const key of ["type", "points", "difficulty", "prompt", "explanation", "answer", "x", "y", "tolerance"]) {
      if (fields.has(key)) draft.fields[key] = fields.get(key);
    }
    if (draft.image) draft.image.alt = fields.get("alt-prompt").trim();
    if (choiceType(previous)) {
      const correct = fields.getAll("correct");
      draft.fields.partialCredit = fields.has("partialCredit");
      for (const item of draft.options) {
        item.label = fields.get("option-" + item.id);
        item.correct = correct.includes(item.id);
        if (item.image) item.image.alt = fields.get("alt-option-" + item.id).trim();
      }
    }
    if (previous !== draft.fields.type && draft.fields.type === "true-false") draft.fields.answer = "true";
    else if (previous === "true-false" && previous !== draft.fields.type) draft.fields.answer = "";
    if (previous !== draft.fields.type && draft.fields.type === "single-choice") {
      const first = draft.options.find(item => item.correct);
      for (const item of draft.options) item.correct = item === first;
    }
  }

  function buildQuestion() {
    const { source, options, fields, existingId, origin } = questionDraft;
    const { type } = fields;
    const question = {
      version: 1, id: existingId, type, points: Number(fields.points),
      weight: source?.weight, bloom: source?.bloom, difficulty: fields.difficulty,
      topic: origin === "editor" ? editor.fields.topic.trim() || undefined : source?.topic,
      prompt: editText(source?.prompt, fields.prompt), image: questionDraft.image,
      explanation: editText(source?.explanation, fields.explanation, { optional: true })
    };
    if (choiceType(type)) {
      question.options = options.map(item => item.id);
      question.labels = Object.fromEntries(options.map(item => [item.id, editText(source?.labels?.[item.id], item.label)]));
      const images = options.filter(item => item.image);
      if (images.length) question.optionImages = Object.fromEntries(images.map(item => [item.id, item.image]));
      const correct = options.filter(item => item.correct).map(item => item.id);
      question.answer = type === "single-choice" ? correct[0] : correct;
      if (type === "multiple-choice") question.partialCredit = fields.partialCredit;
    } else if (type === "true-false") question.answer = fields.answer === "true";
    else if (type === "fill-blank") question.answer = fields.answer.split("\n").map(value => value.trim()).filter(Boolean);
    else if (type === "fraction") question.answer = fields.answer.trim();
    else if (type === "numeric" || type === "coordinate") {
      question.tolerance = fields.tolerance.trim() ? asNumber(fields.tolerance) : 0;
      question.answer = type === "numeric" ? asNumber(fields.answer) : [asNumber(fields.x), asNumber(fields.y)];
    }
    return question;
  }

  function updateQuestions(question) {
    if (view === "bank" || questionDraft?.origin === "bank" && view === "question") {
      return persist("questions", question);
    }
    const questions = editor.test.questions;
    editor.test.questions = questions.some(item => item.id === question.id)
      ? questions.map(item => item.id === question.id ? question : item) : [...questions, question];
    editor.dirty = true;
    return true;
  }

  function duplicate(question, toBank = false) {
    const copy = { ...structuredClone(question), id: id("q") };
    return toBank ? persist("questions", copy) : updateQuestions(copy);
  }

  function begin(test) {
    if (!test || !usableTest(test)) return;
    if (test.mode === "examination" && !window.confirm(t("examConfirm"))) return;
    const attempt = startAttempt(test, { id: id("attempt"), now: Date.now() });
    persist("attempts", attempt);
    openAttempt(attempt);
  }

  function openAttempt(attempt) {
    currentAttempt = attempt.id;
    const first = attempt.order.findIndex(id => !Object.hasOwn(attempt.responses, id));
    position = first < 0 ? 0 : first;
    checkedResponse = null;
    show(attempt.submittedAt === null ? "attempt" : "result");
  }

  // A test from a KAAKlass server code has no real answers here, so a score counted in this
  // browser would be wrong. The attempt goes to KAAKlass, and the server grades it.
  const isServerTest = attempt => attempt.assessment.id.startsWith("klass-server-");
  function removeAttempt(attempt) {
    data = { ...data, attempts: data.attempts.filter(item => item.id !== attempt.id) };
    write();
  }

  function finish(attempt, timedOut = false) {
    if (isServerTest(attempt)) {
      const submitted = submitAttempt(attempt, clock(attempt));
      window.KAAKlass.submitTest(submitted);
      removeAttempt(attempt);
      show("overview");
      return;
    }
    persist("attempts", submitAttempt(attempt, clock(attempt)));
    show("result", timedOut ? "timeUp" : "");
  }

  function refreshAttempt() {
    const attempt = recordAttempt();
    const time = remainingSeconds(attempt, clock(attempt));
    if (time === 0) {
      finish(attempt, true);
      return;
    }
    const display = container.querySelector("[data-timer]");
    if (display) {
      const value = Math.floor(time / 60) + ":" + String(time % 60).padStart(2, "0");
      if (display.textContent !== value) display.textContent = value;
    }
    const progress = container.querySelector("[data-progress]");
    const label = t("answered", { count: number(Object.keys(attempt.responses).length), total: number(attempt.order.length) });
    if (progress.textContent !== label) progress.textContent = label;
    for (const item of container.querySelectorAll("[data-question-id]")) {
      const answered = Object.hasOwn(attempt.responses, item.dataset.questionId);
      item.classList.toggle("is-answered", answered);
    }
  }

  function readResponse(target, question) {
    const area = container.querySelector("[data-active-question]");
    if (question.type === "multiple-choice") {
      const answers = [...area.querySelectorAll("input:checked")].map(item => item.value);
      return answers.length ? answers : null;
    }
    if (question.type === "coordinate") {
      const answers = ["x", "y"].map(axis => area.querySelector('[name="' + axis + '"]').value.trim());
      return answers.some(Boolean) ? answers : null;
    }
    if (question.type === "true-false") return target.value === "true";
    return target.value.trim() || null;
  }

  function answer(target) {
    const attempt = recordAttempt();
    const question = activeQuestion(attempt);
    const now = clock(attempt);
    if (remainingSeconds(attempt, now) === 0) {
      finish(attempt, true);
      return;
    }
    const saved = saveAnswer(attempt, question.id, readResponse(target, question), now);
    persist("attempts", saved);
    checkedResponse = null;
    container.querySelector("[data-practice-feedback]").replaceChildren();
    updateMessages();
    refreshAttempt();
  }

  function checkAnswer() {
    const attempt = recordAttempt();
    const question = activeQuestion(attempt);
    const response = answerFor(attempt, question);
    const credit = answerFraction(question, response);
    checkedResponse = response === null ? "unanswered" : credit === null ? "review" :
      credit === 1 ? "true" : credit === 0 ? "false" : "partial";
    container.querySelector("[data-practice-feedback]").innerHTML = views.practiceFeedback(question, checkedResponse);
  }

  function jump(next) {
    const attempt = recordAttempt();
    if (next < 0 || next >= attempt.order.length) return;
    position = next;
    checkedResponse = null;
    render();
    container.querySelector("#sinaw-active-prompt")?.focus();
  }

  function exportTest(test) {
    const url = URL.createObjectURL(new Blob([exportAssessment(test)], { type: "application/json" }));
    const link = document.createElement("a");
    link.download = "kaasinaw-" + test.id + ".json";
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importTest(input) {
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    let imported;
    try {
      if (file.size > 8 * 1024 * 1024) throw new RangeError();
      imported = importAssessment(await file.text());
      if (!usableTest(imported)) throw new TypeError();
      if (view === "overview") refreshSavedData();
      imported = assessmentForImport(data.assessments, imported, () => id("test"));
    } catch {
      announce("importError");
      return;
    }
    if (!imported) return announce("alreadyImported");
    const saved = persist("assessments", imported);
    if (view === "overview") show("overview", saved ? "imported" : "sessionOnly");
    else announce(saved ? "imported" : "sessionOnly");
  }

  function exitEditor(target) {
    if (view === "question" || (view === "editor" || view === "preview") && editor?.dirty) {
      if (!window.confirm(t("unsaved"))) return false;
      questionDraft = null;
      editor = null;
    }
    show(target);
    return true;
  }

  function imageTarget(draft, key) {
    return key === "prompt" ? draft : draft.options.find(item => key === "option-" + item.id);
  }

  async function uploadImage(input) {
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    const draft = questionDraft;
    const key = input.dataset.image;
    const target = imageTarget(draft, key);
    if (!target) return;
    const request = {};
    draft.uploads.set(key, request);
    const current = () => questionDraft === draft && view === "question" &&
      imageTarget(draft, key) === target && draft.uploads.get(key) === request;
    try {
      if (!imageTypes.includes(file.type) || file.size > maxImageBytes) throw new TypeError("image");
      const src = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      if (!validImageSource(src)) throw new TypeError("image");
      const image = new Image();
      image.src = src;
      await image.decode();
      if (!current()) return;
      target.image = { src, alt: target.image?.alt ?? "" };
      notice = "";
      render();
      container.querySelector('[name="alt-' + key + '"]')?.focus();
    } catch {
      if (current()) announce("imageError");
    } finally {
      if (draft.uploads.get(key) === request) draft.uploads.delete(key);
    }
  }

  function insertMath(button) {
    const field = button.form.elements.namedItem(button.dataset.id);
    const { value, maxLength, selectionStart, selectionEnd } = field;
    const formula = button.dataset.formula;
    if (value.length + formula.length - (selectionEnd - selectionStart) > maxLength) {
      return announce("invalidQuestion");
    }
    field.setRangeText(formula, selectionStart, selectionEnd, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
  }

  container.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { action, id: key } = button.dataset;
    switch (action) {
      case "overview":
      case "bank":
      case "history":
      case "grading": exitEditor(action); break;
      case "new-test": newEditor(); show("editor"); break;
      case "edit-test": newEditor(existingTest(key)); show("editor"); break;
      case "preview-test":
        preview = existingTest(key);
        newEditor(preview);
        show("preview");
        break;
      case "open-editor": show("editor"); break;
      case "new-question": openQuestion(); break;
      case "edit-question": openQuestion(currentQuestions().find(item => item.id === key)); break;
      case "cancel-question": show(questionDraft.origin); questionDraft = null; break;
      case "duplicate-question": {
        const saved = duplicate(currentQuestions().find(item => item.id === key));
        show(view, view === "bank" ? saved ? "questionSaved" : "sessionOnly" : "");
        break;
      }
      case "delete-question":
        if (!window.confirm(t("removeConfirm"))) break;
        if (view === "editor") {
          editor.test.questions = editor.test.questions.filter(item => item.id !== key);
          editor.dirty = true;
        } else {
          data = { ...data, questions: data.questions.filter(item => item.id !== key) };
          write();
        }
        show(view);
        break;
      case "copy-bank": show("bank", duplicate(legacy.find(item => item.id === key), true) ? "questionSaved" : "sessionOnly"); break;
      case "add-bank": {
        const selected = container.querySelector('[name="bankQuestion"]').value;
        const question = currentBank().find(item => item.id === selected);
        if (question) {
          duplicate(question);
          show("editor");
        }
        break;
      }
      case "insert-math": insertMath(button); break;
      case "remove-image": {
        questionDraft.uploads.delete(key);
        imageTarget(questionDraft, key).image = undefined;
        render();
        const upload = container.querySelector('[data-image="' + key + '"]');
        upload.closest("details").open = true;
        upload.focus();
        break;
      }
      case "add-option": {
        const option = { id: id("opt"), label: "", correct: false };
        questionDraft.options.push(option);
        render();
        container.querySelector('[name="option-' + option.id + '"]').focus();
        break;
      }
      case "remove-option":
        questionDraft.uploads.delete("option-" + key);
        questionDraft.options = questionDraft.options.filter(item => item.id !== key);
        render();
        container.querySelector(".sinaw-option-editor input")?.focus();
        break;
      case "start-test": begin(existingTest(key)); break;
      case "start-preview": begin(preview); break;
      case "resume": openAttempt(data.attempts.find(item => item.id === key)); break;
      case "goto-question": jump(Number(key)); break;
      case "previous": jump(position - 1); break;
      case "next": jump(position + 1); break;
      case "check-answer": checkAnswer(); break;
      case "submit":
        if (window.confirm(t("submitConfirm")) && view === "attempt") finish(recordAttempt());
        break;
      case "export-test": exportTest(existingTest(key)); break;
    }
  });

  container.addEventListener("input", event => {
    const form = event.target.form;
    if (form?.dataset.form === "editor") {
      if (event.target.name === "bankQuestion") container.querySelector('[data-action="add-bank"]').disabled = !event.target.value;
      else {
        captureEditor(form);
        editor.dirty = true;
      }
    } else if (form?.dataset.form === "question") {
      const previous = questionDraft.fields.type;
      captureQuestion(form);
      const preview = [...form.querySelectorAll("[data-math-preview]")].find(item => item.dataset.mathPreview === event.target.name);
      if (preview) preview.innerHTML = mathText(event.target.value);
      if (questionDraft.fields.type !== previous) {
        render();
        container.querySelector('[name="type"]').focus();
      }
    } else if (event.target.matches("[data-response]")) answer(event.target);
  });

  container.addEventListener("change", event => {
    if (event.target.matches("[data-import]")) void importTest(event.target);
    if (event.target.matches("[data-image]")) void uploadImage(event.target);
  });

  container.addEventListener("invalid", event => {
    const details = event.target.closest(".sinaw-content-tools");
    if (details) details.open = true;
  }, true);

  container.addEventListener("submit", event => {
    event.preventDefault();
    if (event.target.dataset.form === "editor") {
      captureEditor(event.target);
      const test = definitionFromEditor();
      if (!validAssessment(test)) return announce(test.questions.length ? "invalidTest" : "emptyQuestions");
      if (event.submitter?.value === "preview") {
        preview = test;
        show("preview");
      } else {
        const saved = persist("assessments", test);
        editor = null;
        show("overview", saved ? "testSaved" : "sessionOnly");
      }
    } else if (event.target.dataset.form === "question") {
      captureQuestion(event.target);
      if (questionDraft.uploads.size) return announce("imageLoading");
      const question = buildQuestion();
      if (!validQuestion(question)) return announce("invalidQuestion");
      const { origin } = questionDraft;
      const action = event.submitter?.value;
      const { previous, next } = questionNeighbors();
      const saved = updateQuestions(question);
      if (action === "save-add") return openQuestion(undefined, origin);
      if (action === "save-previous" && previous) return openQuestion(previous, origin);
      if (action === "save-next" && next) return openQuestion(next, origin);
      questionDraft = null;
      show(origin, origin === "bank" ? saved ? "questionSaved" : "sessionOnly" : "");
    }
  });

  new MutationObserver(() => {
    const next = locale();
    if (next === lang) return;
    // Apply authored edits to the language in which they were entered before changing the view.
    if (editor || questionDraft) saveLocalizedDraft(next);
    lang = next;
    render();
  }).observe(html, { attributes: true, attributeFilter: ["lang"] });

  const section = container.closest(".view-section");
  function refreshVisibleResults() {
    if (view === "grading") return;
    if (section?.classList.contains("active") && ["overview", "history", "result"].includes(view) &&
        refreshSavedData(view === "result")) render();
  }
  if (section) {
    new MutationObserver(refreshVisibleResults).observe(section, { attributes: true, attributeFilter: ["class"] });
  }
  window.addEventListener("storage", event => {
    if (event.key === assessmentStorageKey) refreshVisibleResults();
  });

  function saveLocalizedDraft(next) {
    if (editor) {
      const title = editText(editor.test.title, editor.fields.title);
      const instructions = editText(editor.test.instructions, editor.fields.instructions, { optional: true });
      if (title) {
        editor.test.title = title;
        editor.fields.title = localized(title, next);
      }
      editor.test.instructions = instructions;
      editor.fields.instructions = localized(instructions, next);
    }
    if (view === "question" && questionDraft.source) {
      const question = buildQuestion();
      // Preserve current form values for incomplete questions. No display labels are discarded.
      if (!validQuestion(question)) return;
      questionDraft.source = question;
      questionDraft.fields.prompt = localized(question.prompt, next);
      questionDraft.fields.explanation = localized(question.explanation, next);
      if (choiceType(question.type)) {
        for (const item of questionDraft.options) item.label = localized(question.labels[item.id], next);
      }
    }
  }

  render();

  return {
    // KAAKlass opens a test that came in a task link. The attempt keeps its own copy of the test.
    // `fresh` drops unfinished work that somebody else left on this computer.
    startShared(test, { fresh = false } = {}) {
      if (!exitEditor("overview")) return false;
      let running = data.attempts.find(item => item.assessment.id === test.id && item.submittedAt === null);
      if (running && fresh) {
        removeAttempt(running);
        running = null;
      }
      if (running) openAttempt(running);
      else begin(test);
      return view === "attempt" || view === "result";
    }
  };
}
