import { escapeHtml as esc, imageHtml, mathText } from "../shared/assessment/presentation.mjs";
import { imageTypes } from "../shared/assessment/media.mjs";

export const types = Object.freeze([
  "single-choice", "multiple-choice", "true-false", "numeric", "fraction", "fill-blank", "coordinate", "open-response"
]);
export const choiceType = type => type === "single-choice" || type === "multiple-choice";
export const usableTest = test => ["practice", "examination"].includes(test.mode) &&
  test.questions.every(question => types.includes(question.type));

const checked = selected => selected ? " checked" : "";
const selected = condition => condition ? " selected" : "";
const attr = (name, value) => value === undefined ? "" : ' ' + name + '="' + esc(value) + '"';

export function createViews(t, localized, number, date) {
  const text = (key, vars) => esc(t(key, vars));
  const author = value => esc(localized(value));
  const math = value => mathText(localized(value));
  const optionContent = (question, id) => math(question.labels[id]) + imageHtml(question.optionImages?.[id]);
  const button = (key, action, id, variant = "secondary", vars) =>
    '<button type="button" class="sinaw-button ' + variant + '" data-action="' + action + '"' +
    attr("data-id", id) + '>' + text(key, vars) + '</button>';
  const submit = (key, value, variant = "primary") =>
    '<button type="submit" class="sinaw-button ' + variant + '" value="' + value + '">' + text(key) + '</button>';
  const field = (key, control) => '<label class="sinaw-field"><span>' + text(key) + '</span>' + control + '</label>';
  const input = (name, value, extra = "") => '<input name="' + name + '" value="' + esc(value) + '" ' + extra + '>';
  const textarea = (name, value, extra = "") =>
    '<textarea name="' + name + '" ' + extra + '>' + esc(value) + '</textarea>';
  const option = (value, label, current) =>
    '<option value="' + esc(value) + '"' + selected(value === current) + '>' + esc(label) + '</option>';
  const select = (name, options, current) => '<select name="' + name + '">' +
    options.map(value => option(value, t(value), current)).join("") + '</select>';
  const checkbox = (name, key, value) => '<label class="sinaw-check"><input type="checkbox" name="' + name + '"' +
    checked(value) + '><span>' + text(key) + '</span></label>';
  const heading = key => '<h2 tabindex="-1" data-sinaw-heading>' + text(key) + '</h2>';
  const empty = key => '<p class="sinaw-empty">' + text(key) + '</p>';
  const count = n => text("questionsCount", { count: number(n) });
  const testMeta = test => '<span>' + text("grade") + ' ' + number(test.grade) + '</span><span>' +
    author(test.topic) + '</span><span>' + count(test.questions.length) + '</span><span>' + text(test.mode) + '</span>';
  const questionMeta = question =>
    '<span>' + text(types.includes(question.type) ? question.type : "unsupported") + '</span><span>' +
    text("pointsCount", { count: number(question.points) }) + '</span><span>' +
    text(question.difficulty ?? "standard") + '</span>';
  const row = (title, meta, actions) => '<article class="sinaw-row"><div class="sinaw-row-copy"><h3>' +
    title + '</h3><div class="sinaw-meta">' + meta + '</div></div><div class="sinaw-actions">' + actions + '</div></article>';

  function attemptRow(attempt, complete) {
    const title = author(attempt.assessment.title);
    const meta = testMeta(attempt.assessment) + '<time>' + esc(date(attempt.startedAt)) + '</time>';
    const actions = usableTest(attempt.assessment)
      ? button(complete ? "seeResult" : "resume", "resume", attempt.id)
      : '<span>' + text("unsupported") + '</span>';
    return row(title, meta, actions);
  }

  function dashboard(data, diagnostics) {
    const ongoing = data.attempts.filter(attempt => attempt.submittedAt === null).slice().reverse();
    const stats = [
      [data.assessments.length, "savedTests"], [data.questions.length + diagnostics.length, "bank"],
      [data.attempts.length - ongoing.length, "history"]
    ];
    return '<div class="sinaw-hero"><div class="sinaw-hero-main"><h1 tabindex="-1" data-sinaw-heading>' + text("title") +
      '</h1><p>' + text("subtitle") + '</p><div class="sinaw-actions">' +
      button("newTest", "new-test", undefined, "hero-action") + '</div></div><dl class="sinaw-stats">' +
      stats.map(([value, key]) => '<div><dt>' + text(key) + '</dt><dd>' + number(value) + '</dd></div>').join("") +
      '</dl></div><section class="sinaw-card"><div class="sinaw-section-head"><h2>' + text("savedTests") +
      '</h2><label class="sinaw-button secondary sinaw-file">' + text("importTest") +
      '<input type="file" data-import accept=".json,application/json" aria-label="' + text("importTest") + '"></label></div>' +
      (data.assessments.length ? '<div class="sinaw-list">' + data.assessments.slice().reverse().map(test => {
        const actions = usableTest(test)
          ? button("edit", "edit-test", test.id, "quiet") + button("preview", "preview-test", test.id) +
            button(test.mode === "examination" ? "startExam" : "startPractice", "start-test", test.id, "primary")
          : '<span>' + text("unsupported") + '</span>';
        return row(author(test.title), testMeta(test), actions + button("exportTest", "export-test", test.id, "quiet"));
      }).join("") + '</div>' : empty("emptyTests")) + '</section>' +
      (ongoing.length ? '<section class="sinaw-card"><h2>' + text("activeAttempts") +
        '</h2><div class="sinaw-list">' + ongoing.map(attempt => attemptRow(attempt, false)).join("") + '</div></section>' : "");
  }

  function editor(draft, bank) {
    const { fields, test } = draft;
    const topics = [...new Set([t("linear"), t("functions"), ...bank.map(q => q.topic).filter(Boolean)
      .map(topic => ["linear", "functions"].includes(topic) ? t(topic) : topic)])];
    return '<section class="sinaw-card"><div class="sinaw-section-head">' + heading(draft.existing ? "editTest" : "newTest") +
      button("backToTests", "overview", undefined, "quiet") + '</div><form data-form="editor" class="sinaw-form">' +
      field("testTitle", input("title", fields.title, 'required maxlength="200"')) +
      '<div class="sinaw-grid three">' +
      field("grade", '<select name="grade">' + Array.from({ length: 7 }, (_, i) =>
        option(String(i + 5), number(i + 5), fields.grade)).join("") + '</select>') +
      field("topic", input("topic", fields.topic, 'required maxlength="200" list="sinaw-topics"') +
        '<datalist id="sinaw-topics">' + topics.map(value => option(value, value)).join("") + '</datalist>') +
      field("mode", select("mode", ["practice", "examination"], fields.mode)) + '</div>' +
      field("instructions", textarea("instructions", fields.instructions, 'maxlength="4000" rows="3"')) +
      '<div class="sinaw-grid two">' +
      field("timeLimit", input("time", fields.time, 'type="number" min="0.016666666666666666" max="1440" step="any" placeholder="' + text("noLimit") + '"')) +
      checkbox("shuffle", "shuffle", fields.shuffle) + '</div><section class="sinaw-divider"><div class="sinaw-section-head"><h3>' +
      text("questions") + ' <span class="sinaw-int-count">' + number(test.questions.length) + '</span></h3>' +
      button("addQuestion", "new-question", undefined, "secondary") + '</div>' +
      (test.questions.length ? '<div class="sinaw-list">' + test.questions.map(question => row(math(question.prompt),
        questionMeta(question), button("edit", "edit-question", question.id, "quiet") +
        button("duplicate", "duplicate-question", question.id, "quiet") +
        button("remove", "delete-question", question.id, "danger"))).join("") + '</div>' : empty("emptyQuestions")) +
      '<div class="sinaw-bank-add">' +
      field("fromBank", '<select name="bankQuestion"><option value="">' + text("chooseQuestion") + '</option>' +
        bank.filter(q => types.includes(q.type)).map(q => option(q.id, localized(q.prompt))).join("") + '</select>') +
      '<button type="button" class="sinaw-button secondary" data-action="add-bank" disabled>' + text("addQuestion") +
      '</button></div></section><div class="sinaw-actions sinaw-footer">' +
      submit("saveTest", "save") + submit("preview", "preview", "secondary") + '</div></form></section>';
  }

  const formulas = [
    ["fractionMath", String.raw`\frac{a}{b}`], ["rootMath", String.raw`\sqrt{x}`],
    ["powerMath", "x^{2}"], ["subscriptMath", "x_{1}"], ["piMath", String.raw`\pi`]
  ];
  function mediaControls(key, image, value) {
    return '<details class="sinaw-content-tools"' + (image ? ' open' : '') + '><summary>' + text("contentTools") +
      '</summary><div class="sinaw-actions" role="group" aria-label="' + text("insertMath") + '">' +
      formulas.map(([label, latex]) => '<button type="button" class="formula-chip" data-action="insert-math"' +
        attr("data-id", key) + attr("data-formula", "$" + latex + "$") + attr("aria-label", t(label)) +
        attr("title", t(label)) + '>' + mathText("$" + latex + "$") + '</button>').join("") + '</div>' +
      '<div class="sinaw-math-preview" data-math-preview="' + esc(key) + '">' + mathText(value) + '</div>' +
      field("uploadImage", '<input type="file" data-image="' + esc(key) + '" accept="' + imageTypes.join(",") + '">') +
      (image ? imageHtml(image) + field("imageAlt", input("alt-" + key, image.alt, 'maxlength="200" required')) +
        button("removeImage", "remove-image", key, "quiet") : "") + '</details>';
  }

  function questionEditor(draft, neighbors) {
    const { fields, options, source } = draft;
    let keyControls;
    if (choiceType(fields.type)) {
      keyControls = '<fieldset class="sinaw-option-editor"><legend>' + text("correctAnswer") + '</legend>' +
        options.map((item, index) => {
          const vars = { number: number(index + 1) };
          return '<div class="sinaw-option-row"><input type="' + (fields.type === "single-choice" ? "radio" : "checkbox") +
            '" name="correct" value="' + esc(item.id) + '" aria-label="' + text("correctOption", vars) + '"' +
            checked(item.correct) + '><div class="sinaw-option-content"><input name="option-' + esc(item.id) + '" value="' + esc(item.label) +
            '" aria-label="' + text("option", vars) + '" required maxlength="1000">' + mediaControls("option-" + item.id, item.image, item.label) + '</div>' +
            (options.length > 2 ? button("removeOption", "remove-option", item.id, "danger", vars) : "") + '</div>';
        }).join("") +
        (options.length < 20 ? button("addOption", "add-option", undefined, "secondary") : "") +
        (fields.type === "multiple-choice" ? checkbox("partialCredit", "partialCredit", fields.partialCredit) : "") +
        '</fieldset>';
    } else if (fields.type === "open-response") {
      keyControls = '<p class="sinaw-note">' + text("questionFormHint") + '</p>';
    } else if (fields.type === "true-false") {
      keyControls = field("correctAnswer", select("answer", ["true", "false"], fields.answer));
    } else if (fields.type === "fill-blank") {
      keyControls = field("accepted", textarea("answer", fields.answer, 'required maxlength="8000" rows="3"'));
    } else if (fields.type === "coordinate") {
      keyControls = '<div class="sinaw-grid three"><label class="sinaw-field"><span>x</span>' +
        input("x", fields.x, 'required maxlength="64" inputmode="decimal"') +
        '</label><label class="sinaw-field"><span>y</span>' + input("y", fields.y, 'required maxlength="64" inputmode="decimal"') +
        '</label>' + field("tolerance", input("tolerance", fields.tolerance, 'maxlength="64" inputmode="decimal"')) + '</div>';
    } else {
      keyControls = '<div class="sinaw-grid two">' + field("correctAnswer", input("answer", fields.answer, 'required maxlength="132"')) +
        (fields.type === "numeric" ? field("tolerance", input("tolerance", fields.tolerance, 'maxlength="64" inputmode="decimal"')) : "") +
        '</div>';
    }
    return '<section class="sinaw-card"><div class="sinaw-section-head">' + heading(source ? "editQuestion" : "newQuestion") +
      button("cancel", "cancel-question", undefined, "quiet") + '</div><form data-form="question" class="sinaw-form">' +
      '<div class="sinaw-grid three">' + field("type", select("type", types, fields.type)) +
      field("points", input("points", fields.points, 'type="number" min="0.001" max="1000000" step="any" required')) +
      field("difficulty", select("difficulty", ["introductory", "standard", "advanced"], fields.difficulty)) +
      '</div><p class="sinaw-muted">' + text("typesNote") + '</p>' +
      field("prompt", textarea("prompt", fields.prompt, 'required maxlength="4000" rows="3"')) +
      mediaControls("prompt", draft.image, fields.prompt) +
      keyControls + field("explanation", textarea("explanation", fields.explanation, 'maxlength="4000" rows="2"')) +
      '<div class="sinaw-actions sinaw-footer">' + submit("save", "save") +
      (draft.origin === "editor" ? submit("saveAdd", "save-add", "secondary") : "") +
      (neighbors.previous ? submit("savePrevious", "save-previous", "quiet") : "") +
      (neighbors.next ? submit("saveNext", "save-next", "quiet") : "") + '</div></form></section>';
  }

  function bank(local, diagnostics) {
    const rows = (questions, editable) => '<div class="sinaw-list">' + questions.map(question => {
      const actions = !types.includes(question.type) ? "" : editable
        ? button("edit", "edit-question", question.id, "quiet") +
          button("duplicate", "duplicate-question", question.id, "quiet") +
          button("remove", "delete-question", question.id, "danger")
        : button("copyToBank", "copy-bank", question.id);
      return row(math(question.prompt), questionMeta(question), actions);
    }).join("") + '</div>';
    return '<section class="sinaw-card"><div class="sinaw-section-head">' + heading("bank") +
      button("newQuestion", "new-question", undefined, "primary") + '</div>' +
      '<h3 class="sinaw-subhead">' + text("localBank") + '</h3>' + (local.length ? rows(local, true) : empty("emptyBank")) +
      (diagnostics.length ? '<h3 class="sinaw-subhead">' + text("diagnostic") + '</h3>' + rows(diagnostics, false) : "") + '</section>';
  }

  function preview(test) {
    return '<section class="sinaw-card"><div class="sinaw-section-head">' + heading("preview") +
      button("backToEditor", "open-editor", undefined, "quiet") + '</div><h3>' + author(test.title) +
      '</h3><div class="sinaw-meta">' + testMeta(test) + '</div>' +
      (test.mode === "practice" || test.timeLimitSeconds !== null ? '<p class="sinaw-muted">' +
        text(test.mode === "practice" ? "practiceHint" : "examResume") + '</p>' : "") +
      (test.instructions ? '<p class="sinaw-instructions">' + math(test.instructions) + '</p>' : "") +
      '<ol class="sinaw-preview">' + test.questions.map(q => '<li><div>' + math(q.prompt) + imageHtml(q.image) + '</div><div class="sinaw-meta">' +
        questionMeta(q) + '</div>' + (choiceType(q.type) ? '<ul>' + q.options.map(id => '<li>' + optionContent(q, id) + '</li>').join("") +
        '</ul>' : "") + '</li>').join("") + '</ol><div class="sinaw-actions sinaw-footer">' +
      button(test.mode === "examination" ? "startExam" : "startPractice", "start-preview", undefined, "primary") + '</div></section>';
  }

  function response(question, value) {
    if (choiceType(question.type) || question.type === "true-false") {
      const opts = question.type === "true-false" ? ["true", "false"] : question.options;
      const multi = question.type === "multiple-choice";
      return '<div class="sinaw-choices">' + opts.map(id => {
        const label = question.type === "true-false" ? text(id) : optionContent(question, id);
        return '<label><input data-response type="' + (multi ? "checkbox" : "radio") +
          '" name="response" value="' + esc(id) + '"' + checked(multi ? value?.includes(id) : String(value) === id) +
          '><span>' + label + '</span></label>';
      }).join("") + '</div>';
    }
    if (question.type === "coordinate") {
      return '<div class="sinaw-grid two"><label class="sinaw-field"><span>x</span>' +
        input("x", value?.[0], 'data-response maxlength="64" inputmode="decimal"') +
        '</label><label class="sinaw-field"><span>y</span>' +
        input("y", value?.[1], 'data-response maxlength="64" inputmode="decimal"') + '</label></div>';
    }
    return field("answer", question.type === "open-response"
      ? textarea("response", value, 'data-response maxlength="4000" rows="5"')
      : input("response", value, 'data-response maxlength="' + (question.type === "fraction" ? '132" inputmode="text"' :
        question.type === "numeric" ? '64" inputmode="decimal"' : '4000"')));
  }

  function attemptView(attempt, index, feedback) {
    const test = attempt.assessment;
    const question = test.questions.find(item => item.id === attempt.order[index]);
    const practice = test.mode === "practice";
    return '<section class="sinaw-card"><div class="sinaw-section-head"><div><div class="sinaw-meta">' +
      '<span>' + text(test.mode) + '</span><span data-progress></span></div><h2 tabindex="-1" data-sinaw-heading>' +
      author(test.title) + '</h2></div>' +
      (test.timeLimitSeconds === null ? "" : '<div class="sinaw-timer"><span>' + text("timeRemaining") +
        '</span><output data-timer></output></div>') + '</div>' +
      (test.instructions ? '<p class="sinaw-instructions">' + math(test.instructions) + '</p>' : "") +
      '<nav class="sinaw-pager" aria-label="' + text("questionNav") + '">' + attempt.order.map((id, i) =>
        '<button type="button" data-action="goto-question" data-id="' + i + '" data-question-id="' + esc(id) +
        '" aria-label="' + text("questionNumber", { number: number(i + 1) }) + '"' +
        (i === index ? ' aria-current="step"' : "") + '>' + number(i + 1) + '</button>').join("") + '</nav>' +
      '<div class="sinaw-question" data-active-question><p class="sinaw-meta">' +
      text("questionOf", { number: number(index + 1), total: number(attempt.order.length) }) +
      '</p><h3 tabindex="-1" id="sinaw-active-prompt">' + math(question.prompt) + '</h3>' + imageHtml(question.image) +
      '<div role="group" aria-labelledby="sinaw-active-prompt">' +
      response(question, Object.hasOwn(attempt.responses, question.id) ? attempt.responses[question.id] : null) +
      '</div><div aria-live="polite" data-practice-feedback>' + (feedback ? practiceFeedback(question, feedback) : "") +
      '</div></div><div class="sinaw-section-head sinaw-footer"><div class="sinaw-actions">' +
      (index > 0 ? button("previous", "previous") : "") +
      (index < attempt.order.length - 1 ? button("next", "next") : "") +
      (practice ? button("check", "check-answer", undefined, "quiet") : "") +
      '</div><div class="sinaw-actions">' + button("backToTests", "overview", undefined, "quiet") +
      button("submit", "submit", undefined, "primary") + '</div></div></section>';
  }

  function practiceFeedback(question, key) {
    return '<p class="sinaw-note"><strong>' + text(key) + '</strong>' +
      (question.explanation && !["review", "unanswered"].includes(key) ? ' ' + math(question.explanation) : "") + '</p>';
  }

  function result(attempt, score) {
    return '<section class="sinaw-card"><div class="sinaw-section-head">' + heading("result") +
      button("backToTests", "overview", undefined, "quiet") + '</div><div class="sinaw-result"><div><h3>' +
      author(attempt.assessment.title) + '</h3><p>' + text(score.status === "final" ? "final" : "review") +
      '</p></div><strong data-result-score>' + text("score", { earned: number(score.earned), total: number(score.maximum) }) +
      (score.percent === null ? "" : ' · ' + number(score.percent) + '%') + '</strong></div>' +
      (score.status === "pending-review" ? '<p class="sinaw-note">' + text("reviewNote") + '</p>' : "") +
      '<div class="sinaw-list">' + score.items.map((item, index) => {
        const question = attempt.assessment.questions[index];
        const answer = Object.hasOwn(attempt.responses, question.id) ? attempt.responses[question.id] : null;
        const showAnswer = value => {
          if (Array.isArray(value)) return value.map(showAnswer).join(", ");
          if (choiceType(question.type)) return optionContent(question, value);
          if (question.type === "true-false") return text(String(value));
          return esc(value);
        };
        return '<article class="sinaw-row"><div class="sinaw-row-copy"><h3>' + math(question.prompt) + '</h3>' + imageHtml(question.image) + '<div class="sinaw-meta">' +
          text(item.needsReview ? "review" : "score", { earned: number(item.earned), total: number(item.maximum) }) +
          '</div>' + (answer === null ? '<p class="sinaw-muted">' + text("unanswered") + '</p>' :
            '<p class="sinaw-answer-summary"><strong>' + text("answer") + '</strong> ' + showAnswer(answer) + '</p>') +
          (question.explanation ? '<p class="sinaw-muted">' + math(question.explanation) + '</p>' : "") +
          '</div></article>';
      }).join("") + '</div></section>';
  }

  function history(attempts) {
    const completed = attempts.filter(a => a.submittedAt !== null).slice().reverse();
    return '<section class="sinaw-card">' + heading("history") + (completed.length ?
      '<div class="sinaw-list">' + completed.map(a => attemptRow(a, true)).join("") + '</div>' : empty("emptyHistory")) +
      '</section>';
  }

  function nav(view) {
    return '<nav class="sinaw-nav" aria-label="' + text("title") + '">' +
      [["overview", "overview"], ["bank", "bank"], ["history", "history"], ["grading", "grading"]].map(([key, action]) =>
        '<button type="button" data-action="' + action + '"' +
        (view === key ? ' aria-current="page"' : "") + '>' + text(key) + '</button>').join("") + '</nav>';
  }

  return { dashboard, editor, questionEditor, bank, preview, attemptView, practiceFeedback, result, history, nav };
}
