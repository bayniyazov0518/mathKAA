import { escapeHtml as esc, imageHtml, mathText } from "../assessment/presentation.mjs";
import { resultFor } from "../assessment/attempt.mjs";
import { gradeRows } from "../assessment/grading.mjs";
import { builtInScales, fiveScaleId, quarterParts, scoreEntry, terms } from "./gradebook.mjs";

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
  // Whose mark it is: `people` has the classes, the students of the chosen class and the choice.
  const groupField = people => field("group", select("groupId",
    [["", t("notChosen")], ...people.groups.map(item => [item.id, item.name])], people.groupId));
  const quarterFields = ({ part, term }) => `<div class="baha-columns">
    ${field("counts", select("part", [["", t("countsNot")], ...Object.entries(quarterParts).map(([key, max]) => [key, `${t(key)} — ${t("upTo", { max: number(max) })}`])], part))}
    ${field("quarter", select("term", terms.map(n => [String(n), t("term", { n })]), term))}</div>`;
  const whoFields = people => people.groups.length ? `<div class="baha-columns">${groupField(people)}
    ${people.groupId ? field("student", select("studentId", [["", t("chooseStudent")], ...people.students.map(item => [item.id, item.name])], people.studentId)) : ""}</div>
    ${people.groupId ? (people.students.length ? "" : blank("noStudents")) + quarterFields(people) : ""}` : "";
  const owner = entry => entry.group ? `<span class="baha-tag">${plain(entry.group.name)}${entry.student ? " · " + plain(entry.student.name) : ""}</span>` : "";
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

  const helpOf = scale => scale.id === fiveScaleId ? "fiveHelp" : "sampleHelp";
  function scaleDetails(scale) {
    return `<aside class="baha-scale-details"><h3>${plain(scale.title)}</h3>
      ${builtInScales.includes(scale.id) ? blank(helpOf(scale)) : ""}
      <dl>${scale.thresholds.map(row => `<div><dt>≥ ${esc(number(row.min))}%</dt><dd>${plain(row.grade)}</dd></div>`).join("")}</dl>
      <p class="baha-muted">${label("rounding")} · ${label(scale.rounding)}</p></aside>`;
  }

  function quick(draft, scales, scale, calculated, people) {
    return panel(`${header("quick")}<div class="baha-split"><form data-form="quick" class="baha-form">
      ${whoFields(people)}${field("workTitle", string("title", draft.title))}
      <div class="baha-columns">${field("maximum", decimal("maximum", draft.maximum))}
      ${field("earned", decimal("earned", draft.earned))}</div>
      ${scaleField(scales, scale.id)}
      ${actions(submit("calculate", "calculate"), submit("saveGrade", "save", true))}
      <div data-calculated aria-live="polite">${totals(calculated)}</div></form>${scaleDetails(scale)}</div>`);
  }

  function classWork(draft, scales, scaleId, people) {
    const none = !people.groups.length;
    return panel(`${header("classWork", draft.editing ? button("newWork", "reset-class") : "")}
      ${none ? blank("noClasses") : `<form class="baha-form" data-form="class">
      <div class="baha-columns">${draft.editing ? field("group", input("className", people.groups.find(item => item.id === people.groupId).name, "readonly")) : groupField(people)}
      ${field("workTitle", string("title", draft.title))}
      ${field("maximum", decimal("maximum", draft.maximum))}${scaleField(scales, scaleId)}</div>
      ${people.groupId ? quarterFields(people) : ""}
      ${!people.groupId ? "" : draft.rows.length ? `${blank("blankHint")}<ol class="baha-people">${draft.rows.map((item, i) =>
        `<li><label><span>${esc(item.name)}</span>${decimal("rows." + i + ".earned", item.earned)}</label></li>`).join("")}</ol>` : blank("noStudents")}
      ${actions(submit("saveClass", "save", true))}</form>`}`);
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
          ${builtInScales.includes(scale.id) ? note(t(helpOf(scale))) : ""}${current ? `<span class="baha-tag">${label("default")}</span>` : ""}`;
        return row(plain(scale.title), info, actions(
          builtInScales.includes(scale.id) ? "" : button("edit", "edit-scale", scale.id),
          button("duplicate", "duplicate-scale", scale.id),
          current ? "" : button("makeDefault", "default-scale", scale.id),
          builtInScales.includes(scale.id) ? "" : button("remove", "delete-scale", scale.id, "danger")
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

  function evaluate(draft, scales, scaleId, calculated, people) {
    const { rubric, title, selections } = draft;
    return panel(`${textHeader(rubric.title, button("back", "nav", "rubrics"))}${note(rubric.description)}
      <form class="baha-form" data-form="evaluate">
      ${whoFields(people)}${field("titleField", string("title", title))}${scaleField(scales, scaleId)}
      ${rubric.criteria.map((criterion, i) => `<fieldset class="baha-fieldset"><legend>${plain(criterion.title)}</legend>
        ${note(criterion.description)}
        ${field("level", select("selections." + i, [["",t("chooseLevel")], ...criterion.levels.map(level =>
          [level.id, local(level.title) + " · " + number(level.points) + " / " + number(criterion.maximum)])], selections[i]), { n: number(i + 1) })}
        ${criterion.levels.map(level => `<div class="baha-descriptor"><strong>${plain(level.title)}</strong> ${plain(level.feedback)}</div>`).join("")}
        </fieldset>`).join("")}
      ${actions(submit("calculate", "calculate"), submit("saveGrade", "save", true))}
      <div data-calculated aria-live="polite">${calculated ? totals(calculated) + breakdown(calculated.rows) + feedback(calculated.rows) : ""}</div></form>`);
  }

  function written(draft, scales, scaleId, calculated, people) {
    return panel(`${header(draft.editing ? "written" : "newWritten", draft.editing ? button("newWritten", "reset-written") : "")}
      <form class="baha-form" data-form="written">${whoFields(people)}${field("titleField", string("title", draft.title))}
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
          `${statuses(attempt, outcome)}${recorded ? owner(recorded) : ""}${attemptMetrics(attempt, outcome, recorded)}`,
          actions(button(outcome.status === "pending-review" ? "review" : "view", "open-attempt", attempt.id)));
      }).join("")}</div>` : blank("emptyAttempts")}`);
  }

  function review(draft, scales, scaleId, recorded, people) {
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
      ${whoFields(people)}${scaleField(scales, scaleId)}${actions(submit("saveGrade", "save", true))}</form>`;
    return panel(`${textHeader(attempt.assessment.title, button("back", "nav", "attempts"))}
      ${statuses(attempt, outcome)}${recorded ? owner(recorded) : ""}${attemptMetrics(attempt, outcome, recorded)}
      <ul class="baha-result-items">${resultList}</ul>${reviewControls}${gradeControls}`);
  }

  const percent = value => value === null ? "—" : esc(number(Math.round(value))) + "%";
  function sheet({ columns, rows }) {
    if (!rows.length) return blank("noStudents");
    if (!columns.length) return blank("emptyHistory");
    return `<div class="baha-sheet" tabindex="0" role="region" aria-label="${label("history")}"><table><thead><tr><th scope="col">${label("student")}</th>
      ${columns.map(column => `<th scope="col">${plain(column.title)}<small>${esc(date(column.savedAt, true))}</small>${column.quarter ? `<small>${label(column.quarter.part)} · ${label("term", { n: column.quarter.term })}</small>` : ""}</th>`).join("")}
      <th scope="col">${label("average")}</th></tr></thead>
      <tbody>${rows.map(line => `<tr><th scope="row">${esc(line.name)}</th>${line.cells.map((cell, i) => `<td>${cell ?
        `<button type="button" data-action="view-entry" data-id="${esc(cell.entryId)}" aria-label="${esc(line.name)}, ${plain(columns[i].title)}: ${plain(cell.grade)}, ${percent(cell.percent)}">${plain(cell.grade)}<small>${percent(cell.percent)}</small></button>` : "—"}</td>`).join("")}
        <td><strong>${percent(line.average)}</strong></td></tr>`).join("")}</tbody>
      <tfoot><tr><th scope="row">${label("average")}</th>${columns.map(column => `<td>${percent(column.average)}</td>`).join("")}<td></td></tr></tfoot></table></div>`;
  }

  const two = value => esc(number(Math.round(value * 100) / 100));
  function quarterSheet({ rows, year }, term, scale) {
    if (!rows.length) return blank("noStudents");
    if (rows.every(line => Object.values(line.parts).every(part => !part.count))) return blank("quarterEmpty");
    const names = Object.keys(quarterParts);
    const cell = (part, { points, count, needed, earned, maximum }) => {
      const detail = !count ? "" : part === "formative" ? label("markCount", { n: count }) :
        count < needed ? label("worksDone", { n: count, all: needed }) : `${two(earned)} / ${two(maximum)}`;
      return `<td>${points === null ? "—" : two(points)}${detail ? `<small>${detail}</small>` : ""}</td>`;
    };
    return `<p class="baha-muted">${esc(`${year}/${year + 1}`)} · ${plain(scale.title)}</p>
      <div class="baha-sheet" tabindex="0" role="region" aria-label="${label("term", { n: term })}"><table><thead><tr><th scope="col">${label("student")}</th>
      ${names.map(part => `<th scope="col">${label(part)}<small>${label("upTo", { max: quarterParts[part] })}</small></th>`).join("")}
      <th scope="col">${label("total")}<small>${label("upTo", { max: 100 })}</small></th><th scope="col">${label("grade")}</th></tr></thead>
      <tbody>${rows.map(line => `<tr><th scope="row">${esc(line.name)}</th>${names.map(part => cell(part, line.parts[part])).join("")}
        ${line.total === null ? `<td>—<small>${label("lacking", { parts: line.missing.map(part => t(part)).join(", ") })}</small></td><td>—</td>`
          : `<td><strong>${two(line.total)}</strong></td><td><strong>${plain(line.grade)}</strong></td>`}</tr>`).join("")}</tbody></table></div>
      ${blank("quarterHelp")}`;
  }
  const quarterForm = draft => `<form class="baha-form" data-form="quarter">${quarterFields(draft)}${actions(submit("save", "save"))}</form>`;

  function classEntry(entry, draft) {
    const rows = entry.rows.map(item => ({ ...item, ...gradeRows([item], entry.scale) }));
    return panel(`${textHeader(entry.title, actions(button("back", "nav", "history"), button("reopen", "edit-class-work", entry.id, "primary"),
        button("remove", "delete-entry", entry.id, "danger")))}
      <div class="baha-meta">${owner(entry)} ${esc(date(entry.savedAt))} · ${plain(entry.scale.title)}</div>
      <ul class="baha-result-items">${rows.map(item => `<li><span>${esc(item.title)}</span>
        <strong>${rowScore(item)} · ${percent(item.percent)} · ${plain(item.grade)}</strong></li>`).join("")}</ul>${quarterForm(draft)}`);
  }

  // `quarter` has the chosen quarter, its page, the scale for it and the fields of the open record.
  function history(items, entry, groups, groupId, page, quarter) {
    if (entry?.method === "class") return classEntry(entry, quarter.draft);
    if (entry) {
      const result = scoreEntry(entry);
      const labels = entry.method === "rubric" ? new Map(entry.rubric.criteria.map(item => [item.id,item.title])) : null;
      const rows = labels ? result.rows.map(item => ({ ...item, title: labels.get(item.criterionId) })) : entry.rows;
      return panel(`${textHeader(entry.title, actions(button("back", "nav", "history"),
        entry.method === "written" ? button("reopen", "edit-written", entry.id, "primary") : "", button("remove", "delete-entry", entry.id, "danger")))}
        <div class="baha-meta">${owner(entry)} ${esc(date(entry.savedAt))} · ${plain(entry.scale.title)}</div>${totals(result)}
        ${breakdown(rows)}${feedback(rows)}${entry.group ? quarterForm(quarter.draft) : ""}`);
    }
    return panel(`${header("history", actions(button("export", "export"), `<label class="baha-button baha-file">
      ${label("import")}<input type="file" accept=".json,application/json" data-import aria-label="${label("import")}"></label>`))}
      ${groups.length ? `<div class="baha-head">${field("group", select("journalGroup", [["", t("allMarks")], ...groups.map(item => [item.id, item.name])], groupId))}
        ${groupId ? field("quarter", select("journalTerm", [["", t("allTerms")], ...terms.map(n => [String(n), t("term", { n })])], quarter.term)) : ""}
        ${page?.columns.length || quarter.page?.rows.length ? button("toExcel", "export-sheet") : ""}</div>` : ""}
      ${quarter.page ? quarterSheet(quarter.page, quarter.term, quarter.scale) : page ? sheet(page) : items.length ? `<div class="baha-list">${items.map(entry => {
        const score = scoreEntry(entry);
        const result = entry.method === "class" ? label("average") + " " + percent(score.percent) :
          label("scoreSummary", { earned: number(score.earned), max: number(score.maximum) }) + " · " + plain(score.grade);
        return row(plain(entry.title), `${owner(entry)}<p class="baha-muted">${esc(date(entry.savedAt))} · ${result}</p>`,
          actions(button("view", "view-entry", entry.id), entry.method === "written" ? button("reopen", "edit-written", entry.id) : ""));
      }).join("")}</div>` : blank("emptyHistory")}`);
  }

  const section = key => ({ evaluate: "rubrics", review: "attempts", entry: "history" })[key] ?? key;
  function shell(view, tabs, content) {
    const nav = tabs.length < 2 ? "" : `<nav class="baha-nav" aria-label="${label("title")}">${tabs.map(key =>
      `<button type="button" data-action="nav" data-id="${key}"${key === section(view) ? ' aria-current="page"' : ""}>${label(key)}</button>`).join("")}</nav>`;
    return `${nav}
      <p class="baha-warning" data-warning role="status" hidden></p>
      <p class="baha-status" data-message role="status" hidden></p>${content}`;
  }

  return { shell, quick, classWork, scales, rubrics, evaluate, written, attempts, review, history, totals, breakdown, feedback };
}
