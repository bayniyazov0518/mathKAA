import { escapeHtml as esc, imageHtml, mathText } from "../shared/assessment/presentation.mjs";
import { resultFor } from "../shared/assessment/attempt.mjs";
import { sampleScaleId, scoreEntry } from "./gradebook.mjs";

export function gradebookViews(t, local, number, date) {
  const label = (key, vars) => esc(t(key, vars));
  const plain = value => esc(local(value));
  const button = (key, action, id = "", kind = "", vars) =>
    `<button class="baha-button ${kind}" type="button" data-action="${action}" data-id="${esc(id)}">${label(key, vars)}</button>`;
  const submit = (key, value, primary = false) =>
    `<button class="baha-button ${primary ? "primary" : ""}" type="submit" value="${value}">${label(key)}</button>`;
  const field = (key, control, vars) => `<label class="baha-field"><span>${label(key, vars)}</span>${control}</label>`;
  const input = (name, value, attr = "") =>
    `<input name="${esc(name)}" value="${esc(value)}" ${attr}>`;
  const decimal = (name, value, maxlength = 64) => input(name, value, `inputmode="decimal" maxlength="${maxlength}"`);
  const string = (name, value, maxlength = 200) => input(name, value, `maxlength="${maxlength}"`);
  const area = (name, value) => `<textarea name="${esc(name)}" rows="2" maxlength="4000">${esc(value)}</textarea>`;
  const option = (value, title, selected) =>
    `<option value="${esc(value)}"${value === selected ? " selected" : ""}>${esc(title)}</option>`;
  const select = (name, options, selected) =>
    `<select name="${esc(name)}">${options.map(([value, title]) => option(value, title, selected)).join("")}</select>`;
  const scaleField = (scales, scaleId) =>
    field("scale", select("scaleId", scales.map(scale => [scale.id, local(scale.title)]), scaleId));
  const header = (key, actions = "", vars) =>
    `<div class="baha-head"><h2 data-heading tabindex="-1">${label(key, vars)}</h2>${actions}</div>`;
  const textHeader = (value, actions = "") =>
    `<div class="baha-head"><h2 data-heading tabindex="-1">${plain(value)}</h2>${actions}</div>`;
  const actions = (...children) => `<div class="baha-actions">${children.join("")}</div>`;
  const panel = content => `<section class="baha-panel">${content}</section>`;
  const row = (title, detail, controls) =>
    `<article class="baha-row"><div><h3>${title}</h3>${detail}</div>${controls}</article>`;
  const blank = key => `<p class="baha-note">${label(key)}</p>`;
  const note = value => value ? `<p class="baha-muted">${plain(value)}</p>` : "";
  const metric = (key, value) => `<div><dt>${label(key)}</dt><dd>${value}</dd></div>`;

  function totals(result) {
    if (!result) return "";
    return `<dl class="baha-totals">${metric("earned", esc(number(result.earned)) + " / " + esc(number(result.maximum)))}
      ${metric("missing", esc(number(result.missing)))}
      ${metric("percent", esc(number(result.percent)) + "%")}
      ${metric("grade", plain(result.grade))}
      ${result.gradedPercent !== result.percent ? metric("gradedPercent", esc(number(result.gradedPercent)) + "%") : ""}
    </dl>`;
  }

  const rowScore = item => label("scoreSummary", { earned: number(item.earned), max: number(item.maximum) }) +
    (item.weight !== undefined && item.weight !== 1 ? " × " + esc(number(item.weight)) : "");
  const breakdown = rows =>
    `<ul class="baha-result-items">${rows.map(item =>
      `<li><span>${plain(item.title)}</span><strong>${rowScore(item)}</strong></li>`).join("")}</ul>`;

  function feedback(rows) {
    const withFeedback = rows.filter(item => item.feedback);
    if (!withFeedback.length) return "";
    return `<div class="baha-feedback"><h3>${label("feedbackSummary")}</h3><ul>${withFeedback.map(item =>
      `<li><strong>${plain(item.title)}</strong> ${plain(item.feedback)}</li>`).join("")}</ul></div>`;
  }

  function scaleDetails(scale) {
    return `<aside class="baha-scale-details"><h3>${plain(scale.title)}</h3>
      ${scale.id === sampleScaleId ? blank("sampleHelp") : ""}
      <dl>${scale.thresholds.map(row => `<div><dt>≥ ${esc(number(row.min))}%</dt><dd>${plain(row.grade)}</dd></div>`).join("")}</dl>
      <p class="baha-muted">${label("rounding")} · ${label(scale.rounding)}</p></aside>`;
  }

  function quick(draft, scales, scale, calculated) {
    return panel(`${header("quick")}<div class="baha-split"><form data-form="quick" class="baha-form">
      <div class="baha-columns">${field("maximum", decimal("maximum", draft.maximum))}
      ${field("earned", decimal("earned", draft.earned))}</div>
      ${scaleField(scales, scale.id)}
      ${actions(submit("calculate", "calculate"), submit("saveGrade", "save", true))}
      <div data-calculated aria-live="polite">${totals(calculated)}</div></form>${scaleDetails(scale)}</div>`);
  }

  function scales(items, defaultScale, draft) {
    if (draft) {
      return panel(`${header(draft.editing ? "editScale" : "newScale", button("cancel", "cancel-scale"))}
        <form class="baha-form" data-form="scale"><div class="baha-columns">
        ${field("titleField", string("title", draft.title))}
        ${field("rounding", select("rounding", ["exact","nearest","down","up"].map(key => [key,t(key)]), draft.rounding))}
        </div>${blank("scaleHint")}
        <div class="baha-list">${draft.thresholds.map((item, i) => `<fieldset class="baha-fieldset">
          <legend>${i + 1}</legend><div class="baha-columns">
          ${field("minimum", decimal("thresholds." + i + ".min", item.min))}
          ${field("grade", string("thresholds." + i + ".grade", item.grade))}
          </div>${draft.thresholds.length > 1 ? button("remove", "remove-threshold", i, "quiet") : ""}</fieldset>`).join("")}</div>
        ${actions(draft.thresholds.length < 100 ? button("addThreshold", "add-threshold") : "", submit("save", "save", true))}
        </form>`);
    }
    return panel(`${header("scales", button("newScale", "new-scale", "", "primary"))}
      <div class="baha-list">${items.map(scale => {
        const current = scale.id === defaultScale;
        const info = `<p class="baha-muted">${esc(scale.thresholds.map(item => local(item.grade) + " ≥ " + number(item.min) + "%").join(" · "))}</p>
          ${scale.id === sampleScaleId ? note(t("sampleHelp")) : ""}${current ? `<span class="baha-tag">${label("default")}</span>` : ""}`;
        return row(plain(scale.title), info, actions(
          scale.id === sampleScaleId ? "" : button("edit", "edit-scale", scale.id),
          button("duplicate", "duplicate-scale", scale.id),
          current ? "" : button("makeDefault", "default-scale", scale.id),
          scale.id === sampleScaleId ? "" : button("remove", "delete-scale", scale.id, "danger")
        ));
      }).join("")}</div>`);
  }

  function rubricEditor(draft) {
    return panel(`${header(draft.editing ? "editRubric" : "newRubric", button("cancel", "cancel-rubric"))}
      <form class="baha-form" data-form="rubric-editor">
      ${field("titleField", string("title", draft.title))}${field("description", area("description", draft.description))}
      ${blank("criterionHint")}
      ${draft.criteria.map((criterion, i) => {
        const base = "criteria." + i + ".";
        return `<fieldset class="baha-fieldset"><legend>${label("criterion", { n: number(i + 1) })}</legend>
          ${field("titleField", string(base + "title", criterion.title))}
          ${field("description", area(base + "description", criterion.description))}
          <div class="baha-columns">${field("maximum", decimal(base + "maximum", criterion.maximum))}
          ${field("weight", decimal(base + "weight", criterion.weight))}</div><h3>${label("levels")}</h3>
          ${criterion.levels.map((level, j) => {
            const prefix = base + "levels." + j + ".";
            return `<fieldset class="baha-fieldset level"><legend>${label("level", { n: number(j + 1) })}</legend>
              <div class="baha-columns">${field("titleField", string(prefix + "title", level.title))}
              ${field("earned", decimal(prefix + "points", level.points))}</div>
              ${field("feedback", area(prefix + "feedback", level.feedback))}
              ${criterion.levels.length > 1 ? button("remove", "remove-level", i + ":" + j, "quiet") : ""}</fieldset>`;
          }).join("")}
          ${actions(criterion.levels.length < 100 ? button("addLevel", "add-level", i) : "",
            draft.criteria.length > 1 ? button("remove", "remove-criterion", i, "danger") : "")}
        </fieldset>`;
      }).join("")}
      ${actions(draft.criteria.length < 200 ? button("addCriterion", "add-criterion") : "", submit("save", "save", true))}
      </form>`);
  }

  function rubrics(list, draft) {
    if (draft) return rubricEditor(draft);
    return panel(`${header("rubrics", button("newRubric", "new-rubric", "", "primary"))}
      ${list.length ? `<div class="baha-list">${list.map(rubric => row(plain(rubric.title), note(rubric.description),
        actions(button("evaluate", "evaluate-rubric", rubric.id, "primary"), button("edit", "edit-rubric", rubric.id),
          button("remove", "delete-rubric", rubric.id, "danger")))).join("")}</div>` : blank("emptyRubrics")}`);
  }

  function evaluate(draft, scales, scaleId, calculated) {
    const { rubric, title, selections } = draft;
    return panel(`${textHeader(rubric.title, button("back", "nav", "rubrics"))}${note(rubric.description)}
      <form class="baha-form" data-form="evaluate">
      ${field("titleField", string("title", title))}${scaleField(scales, scaleId)}
      ${rubric.criteria.map((criterion, i) => `<fieldset class="baha-fieldset"><legend>${plain(criterion.title)}</legend>
        ${note(criterion.description)}
        ${field("level", select("selections." + i, [["",t("chooseLevel")], ...criterion.levels.map(level =>
          [level.id, local(level.title) + " · " + number(level.points) + " / " + number(criterion.maximum)])], selections[i]), { n: number(i + 1) })}
        ${criterion.levels.map(level => `<div class="baha-descriptor"><strong>${plain(level.title)}</strong> ${plain(level.feedback)}</div>`).join("")}
        </fieldset>`).join("")}
      ${actions(submit("calculate", "calculate"), submit("saveGrade", "save", true))}
      <div data-calculated aria-live="polite">${calculated ? totals(calculated) + breakdown(calculated.rows) + feedback(calculated.rows) : ""}</div></form>`);
  }

  function written(draft, scales, scaleId, calculated) {
    return panel(`${header(draft.editing ? "written" : "newWritten", draft.editing ? button("newWritten", "reset-written") : "")}
      <form class="baha-form" data-form="written">${field("titleField", string("title", draft.title))}
      ${scaleField(scales, scaleId)}
      ${draft.rows.map((item,i) => `<fieldset class="baha-fieldset"><legend>${label("task", { n: number(i + 1) })}</legend>
        ${field("titleField", string("rows." + i + ".title", item.title))}<div class="baha-columns">
        ${field("maximum", decimal("rows." + i + ".maximum", item.maximum))}
        ${field("earned", decimal("rows." + i + ".earned", item.earned))}</div>
        ${field("feedback", area("rows." + i + ".feedback", item.feedback))}
        ${draft.rows.length > 1 ? button("remove", "remove-task", i, "quiet") : ""}</fieldset>`).join("")}
      ${actions(draft.rows.length < 200 ? button("addTask", "add-task") : "",
        submit("calculate", "calculate"), submit("saveWritten", "save", true))}
      <div data-calculated aria-live="polite">${calculated ? totals(calculated) + breakdown(calculated.rows) + feedback(calculated.rows) : ""}</div></form>`);
  }

  function statuses(attempt, outcome) {
    const automatic = attempt.assessment.questions.filter(question => question.type !== "open-response").length;
    const manual = outcome.status === "pending-review" ? "pending" :
      Object.keys(attempt.reviews).length ? "reviewed" : "manualNotNeeded";
    return `<div class="baha-actions"><span class="baha-tag">${label("automaticCount", { n: number(automatic) })}</span>
      <span class="baha-tag">${label(manual)}</span></div>`;
  }

  function attemptMetrics(attempt, outcome, recorded) {
    const grade = recorded ? scoreEntry(recorded).grade : outcome.finalGrade;
    return `<dl class="baha-totals">
      ${metric("date", esc(date(attempt.submittedAt)))}
      ${metric(outcome.status === "pending-review" ? "provisional" : "earned",
        esc(number(outcome.earned)) + " / " + esc(number(outcome.maximum)))}
      ${metric("percent", outcome.percent === null ? "—" : esc(number(outcome.percent)) + "%")}
      ${metric(recorded ? "graded" : "grade", grade === null ? "—" : plain(grade))}
      </dl>`;
  }

  function attempts(items, grades, statusKey) {
    return panel(`${header("attempts", button("refresh", "refresh-attempts"))}
      ${statusKey ? blank(statusKey) : items.length ? `<div class="baha-list">${items.map(attempt => {
        const outcome = resultFor(attempt);
        const recorded = grades(attempt);
        return row(plain(attempt.assessment.title),
          `${statuses(attempt, outcome)}${attemptMetrics(attempt, outcome, recorded)}`,
          actions(button(outcome.status === "pending-review" ? "review" : "view", "open-attempt", attempt.id)));
      }).join("")}</div>` : blank("emptyAttempts")}`);
  }

  function review(draft, scales, scaleId, recorded) {
    const { attempt, fields } = draft;
    const outcome = resultFor(attempt);
    const prompt = question => mathText(local(question.prompt));
    const content = question => imageHtml(question.image) + (question.optionImages ?
      '<ul>' + question.options.map(id => '<li>' + mathText(local(question.labels[id])) +
        imageHtml(question.optionImages[id]) + '</li>').join("") + '</ul>' : "");
    const pending = outcome.status === "pending-review";
    const resultList = outcome.items.map((item, i) => {
      const question = attempt.assessment.questions[i];
      return `<li><div>${prompt(question)}${content(question)}</div>
        <strong>${item.needsReview ? label("pending") : rowScore(item)}</strong></li>`;
    }).join("");
    const reviewControls = fields.length ? `<form class="baha-form" data-form="review">
      ${fields.map((item, i) => {
        const q = attempt.assessment.questions.find(entry => entry.id === item.id);
        return `<fieldset class="baha-fieldset"><legend>${prompt(q)}</legend>${imageHtml(q.image)}
          <div class="baha-answer"><strong>${label("studentAnswer")}</strong>
          <p>${esc(attempt.responses[item.id])}</p></div>
          <div class="baha-columns">${field("earned", decimal("fields." + i + ".earned", item.earned))}
          ${field("feedback", area("fields." + i + ".feedback", item.feedback))}</div>
          <p class="baha-muted">${label("minMax", { max: number(q.points) })}</p></fieldset>`;
      }).join("")}
      ${actions(submit("submitReview", "save", true))}</form>` : "";
    const gradeControls = pending ? blank("pendingHint") : `<form class="baha-form" data-form="attempt-grade">
      ${scaleField(scales, scaleId)}${actions(submit("saveGrade", "save", true))}</form>`;
    return panel(`${textHeader(attempt.assessment.title, button("back", "nav", "attempts"))}
      ${statuses(attempt, outcome)}${attemptMetrics(attempt, outcome, recorded)}
      <ul class="baha-result-items">${resultList}</ul>${reviewControls}${gradeControls}`);
  }

  function history(items, entry) {
    if (entry) {
      const result = scoreEntry(entry);
      const labels = entry.method === "rubric" ? new Map(entry.rubric.criteria.map(item => [item.id,item.title])) : null;
      const rows = labels ? result.rows.map(item => ({ ...item, title: labels.get(item.criterionId) })) : entry.rows;
      return panel(`${textHeader(entry.title, actions(button("back", "nav", "history"),
        entry.method === "written" ? button("reopen", "edit-written", entry.id, "primary") : ""))}
        <div class="baha-meta">${esc(date(entry.savedAt))} · ${plain(entry.scale.title)}</div>${totals(result)}
        ${breakdown(rows)}${feedback(rows)}`);
    }
    return panel(`${header("history", actions(button("export", "export"), `<label class="baha-button baha-file">
      ${label("import")}<input type="file" accept=".json,application/json" data-import aria-label="${label("import")}"></label>`))}
      ${items.length ? `<div class="baha-list">${items.map(entry => {
        const score = scoreEntry(entry);
        return row(plain(entry.title), `<p class="baha-muted">${esc(date(entry.savedAt))} ·
          ${label("scoreSummary", { earned: number(score.earned), max: number(score.maximum) })} · ${plain(score.grade)}</p>`,
          actions(button("view", "view-entry", entry.id), entry.method === "written" ? button("reopen", "edit-written", entry.id) : ""));
      }).join("")}</div>` : blank("emptyHistory")}`);
  }

  const section = key => ({ evaluate: "rubrics", review: "attempts", entry: "history" })[key] ?? key;
  function shell(view, content) {
    return `<div class="baha-banner"><div><h1>${label("title")}</h1><p>${label("subtitle")}</p></div>
      ${button("legacy", "legacy")}</div>
      <nav class="baha-nav" aria-label="${label("title")}">${["quick","scales","rubrics","written","attempts","history"].map(key =>
        `<button type="button" data-action="nav" data-id="${key}"${key === section(view) ? ' aria-current="page"' : ""}>${label(key)}</button>`).join("")}</nav>
      <p class="baha-warning" data-warning role="status" hidden></p>
      <p class="baha-status" data-message role="status" hidden></p>${content}`;
  }

  return { shell, quick, scales, rubrics, evaluate, written, attempts, review, history, totals, breakdown, feedback };
}
