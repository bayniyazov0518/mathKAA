// KAABaha diagnostics: grade and topic choice, questions with the cause of each wrong answer, and a skills map.
// A classic script, so the section also works when index.html is opened from disk.
(() => {
  const LEGACY_KEY = "vm_diag_history";
  const HISTORY_KEY = "mathkaa.diagnostics.v1";
  const HISTORY_LIMIT = 30;
  const GRADES = [5, 6, 7, 8, 9, 10, 11];
  const topics = window.KAA_DIAGNOSTICS;

  let topic = topics[0];
  let grade = topic.grade;
  let skillIds = null; // null asks every skill, a list repeats only those
  let index = 0;
  let selected = null;
  let checked = false;
  let answers = [];

  const lang = () => window.TRANSLATIONS[document.documentElement.lang] ? document.documentElement.lang : "kaa";
  const t = (key, vars = {}) =>
    window.TRANSLATIONS[lang()].diagnostics[key].replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const text = value => esc(value[lang()]);
  const math = value => window.MathEngine.renderMathInText(value[lang()]);
  const questions = () => topic.questions.filter(item => !skillIds || skillIds.includes(item.skill));
  const isCorrect = answer => topic.questions.find(item => item.id === answer.questionId).correctIndex === answer.choice;

  /* ---------- History ---------- */
  const count = value => Number.isInteger(value) && value >= 0;
  const validHistory = value => value?.version === 1 && Array.isArray(value.attempts) && value.attempts.every(item =>
    typeof item?.topicId === "string" && Number.isFinite(item.finishedAt) && count(item.correct) && count(item.total));
  const readHistory = () => window.MathKAAStorage.readJSON(HISTORY_KEY, validHistory)?.attempts ?? [];
  // The first version of this quiz saved only a clock time, so they are shown as they are and never rewritten.
  const readLegacy = () => window.MathKAAStorage.readJSON(LEGACY_KEY, value => Array.isArray(value) &&
    value.every(item => item && typeof item === "object")) ?? [];

  function saveAttempt() {
    const attempt = { topicId: topic.id, finishedAt: Date.now(), correct: answers.filter(isCorrect).length, total: answers.length };
    window.MathKAAStorage.setItem(HISTORY_KEY, JSON.stringify({
      version: 1, attempts: [attempt, ...readHistory()].slice(0, HISTORY_LIMIT)
    }));
  }

  function historyHtml() {
    const format = new Intl.DateTimeFormat(lang() === "kaa" ? "uz" : lang(), { dateStyle: "short", timeStyle: "short" });
    const rows = readHistory().map(item => {
      const source = topics.find(entry => entry.id === item.topicId);
      return [`${format.format(item.finishedAt)} · ${source ? source.title[lang()] : item.topicId}`, `${item.correct} / ${item.total}`];
    }).concat(readLegacy().map(item => [`${t("oldResult")} · ${item.date ?? ""}`, item.score]));
    return `<section class="diag-card"><h2>${esc(t("historyTitle"))}</h2>${rows.length
      ? `<ul class="diag-history">${rows.slice(0, 6).map(([label, score]) =>
        `<li><span>${esc(label)}</span><strong>${esc(score)}</strong></li>`).join("")}</ul>`
      : `<p class="diag-muted">${esc(t("noHistory"))}</p>`}</section>`;
  }

  /* ---------- Graph ---------- */
  function graphHtml(question, wrongOption) {
    const right = question.graph;
    const wrong = wrongOption?.graph ?? {};
    const lines = [...(right.lines ?? []), ...(wrong.lines ?? [])];
    const points = [...(right.points ?? []), ...(wrong.points ?? [])];
    const marks = [[-4, -4], [4, 4], ...points, ...lines.map(([, b]) => [0, b])];
    const low = axis => Math.floor(Math.min(...marks.map(point => point[axis]))) - 1;
    const high = axis => Math.ceil(Math.max(...marks.map(point => point[axis]))) + 1;
    const [x0, x1, y0, y1] = [low(0), high(0), low(1), high(1)];
    const unit = 24;
    const X = x => (x - x0) * unit;
    const Y = y => (y1 - y) * unit;
    const width = X(x1), height = Y(y0);
    const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
    const segment = (kind, [k, b]) =>
      `<line class="${kind}" x1="${X(x0)}" y1="${Y(k * x0 + b)}" x2="${X(x1)}" y2="${Y(k * x1 + b)}"></line>`;
    const dot = (kind, [x, y]) => `<circle class="${kind}" cx="${X(x)}" cy="${Y(y)}" r="6"></circle>`;
    const all = (kind, graph) => (graph.lines ?? []).map(item => segment(kind, item)).join("") +
      (graph.points ?? []).map(item => dot(kind, item)).join("");
    const hasWrong = Boolean(wrong.lines || wrong.points);
    return `<figure class="diag-graph"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(t("graphTitle"))}">
      <g class="grid">${range(x0, x1).map(x => `<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${height}"></line>`).join("")}${
      range(y0, y1).map(y => `<line x1="0" y1="${Y(y)}" x2="${width}" y2="${Y(y)}"></line>`).join("")}</g>
      <g class="axes"><line x1="0" y1="${Y(0)}" x2="${width}" y2="${Y(0)}"></line><line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${height}"></line></g>
      ${all("wrong", wrong)}${all("right", right)}
      <g class="ticks">${range(x0 + 1, x1 - 1).filter(x => x && x % 2 === 0).map(x => `<text x="${X(x)}" y="${Y(0) + 15}" text-anchor="middle">${x}</text>`).join("")}${
      range(y0 + 1, y1 - 1).filter(y => y && y % 2 === 0).map(y => `<text x="${X(0) - 6}" y="${Y(y) + 4}" text-anchor="end">${y}</text>`).join("")}
      <text x="${width - 10}" y="${Y(0) - 7}">x</text><text x="${X(0) + 8}" y="12">y</text></g></svg>
      <figcaption><span class="key right">${esc(t("graphRight"))}</span>${
      hasWrong ? `<span class="key wrong">${esc(t("graphWrong"))}</span>` : ""}</figcaption></figure>`;
  }

  /* ---------- Views ---------- */
  function pickerHtml() {
    const own = topics.filter(item => item.grade === grade);
    return `<div class="diag-picker"><div class="diag-grades" role="group" aria-label="${esc(t("gradeLabel"))}">${GRADES.map(item =>
      `<button type="button" data-diag-grade="${item}" aria-pressed="${item === grade}" aria-label="${esc(t("gradeName", { grade: item }))}">${item}</button>`).join("")}</div>
      <div class="diag-topics" role="group" aria-label="${esc(t("topicLabel"))}">${own.map(item =>
        `<button type="button" data-diag-topic="${esc(item.id)}" aria-pressed="${item === topic}">${text(item.title)}</button>`).join("")}</div></div>`;
  }

  function questionHtml() {
    const list = questions();
    const question = list[index];
    const right = checked && selected === question.correctIndex;
    const wrongOption = checked && !right ? question.options[selected] : null;
    const skill = topic.skills.find(item => item.id === question.skill);
    const optionClass = i => !checked ? "" : i === question.correctIndex ? "right" : i === selected ? "wrong" : "";
    return `<section class="diag-card diag-question">
      <div class="diag-meta"><span>${esc(t("progress", { n: index + 1, total: list.length }))}</span><span>${text(skill.title)}</span></div>
      <div class="diag-bar" aria-hidden="true"><span style="width:${(index + (checked ? 1 : 0)) / list.length * 100}%"></span></div>
      <h2 tabindex="-1" data-diag-heading>${math(question.prompt)}</h2>
      <div class="diag-options">${question.options.map((option, i) =>
        `<button type="button" class="${optionClass(i)}" data-diag-option="${i}" aria-pressed="${i === selected}"${checked ? " disabled" : ""}>
          <b>${"ABCD"[i]}</b><span>${math(option.text)}</span></button>`).join("")}</div>
      <div data-diag-feedback role="status">${checked ? `<div class="diag-feedback ${right ? "right" : "wrong"}">
        <strong>${esc(t(right ? "correctMsg" : "wrongMsg"))}</strong>
        ${right ? "" : `<p>${math(wrongOption.cause)}</p>`}
        <p>${right ? "" : `<b>${esc(t("solution"))}</b> `}${math(question.explanation)}</p></div>` : ""}</div>
      <div class="diag-actions">${checked
        ? `<button type="button" class="btn btn-primary" data-diag-action="next">${esc(t(index === list.length - 1 ? "finishBtn" : "nextBtn"))}</button>`
        : `<button type="button" class="btn btn-primary" data-diag-action="check"${selected === null ? " disabled" : ""}>${esc(t("checkBtn"))}</button>`}
        <button type="button" class="btn btn-outline" data-diag-action="restart">${esc(t("restartBtn"))}</button></div></section>
      <aside class="diag-side"><section class="diag-card"><h2>${esc(t("graphTitle"))}</h2>${checked
        ? graphHtml(question, wrongOption)
        : `<p class="diag-muted">${esc(t("graphHidden"))}</p>`}</section>${historyHtml()}</aside>`;
  }

  function resultHtml() {
    const skills = topic.skills.map(skill => {
      const own = answers.filter(answer => topic.questions.find(item => item.id === answer.questionId).skill === skill.id);
      return { ...skill, total: own.length, correct: own.filter(isCorrect).length };
    }).filter(skill => skill.total);
    const weak = skills.filter(skill => skill.correct < skill.total);
    const weakest = weak.reduce((low, skill) => !low || skill.correct / skill.total < low.correct / low.total ? skill : low, null);
    const state = skill => skill.correct === skill.total ? "strong" : skill.correct ? "partial" : "weak";
    const mistakes = answers.filter(answer => !isCorrect(answer));
    return `<div class="diag-result"><header class="diag-result-head"><div>
        <h2 tabindex="-1" data-diag-heading>${weakest ? esc(t("repeatSkill", { skill: weakest.title[lang()] })) : esc(t("allStrong"))}</h2>
        <p class="diag-muted">${esc(t("gradeName", { grade: topic.grade }))} · ${text(topic.title)}</p></div>
        <strong class="diag-score">${answers.length - mistakes.length} / ${answers.length}</strong></header>
      <div class="diag-columns"><section class="diag-card"><h2>${esc(t("skillsTitle"))}</h2><ul class="diag-skills">${skills.map(skill =>
        `<li class="${state(skill)}"><div><strong>${text(skill.title)}</strong><span>${skill.correct} / ${skill.total} · ${esc(t(state(skill)))}</span></div>
          <div class="diag-bar" aria-hidden="true"><span style="width:${skill.correct / skill.total * 100}%"></span></div></li>`).join("")}</ul></section>
        ${historyHtml()}</div>
      ${mistakes.length ? `<section class="diag-card"><h2>${esc(t("mistakesTitle"))}</h2><ol class="diag-mistakes">${mistakes.map(answer => {
        const question = topic.questions.find(item => item.id === answer.questionId);
        const option = question.options[answer.choice];
        return `<li><h3>${math(question.prompt)}</h3>
          <p><b>${esc(t("yourAnswer"))}</b> ${math(option.text)}</p>
          <p class="diag-feedback wrong">${math(option.cause)}</p>
          <p><b>${esc(t("rightAnswer"))}</b> ${math(question.options[question.correctIndex].text)}</p></li>`;
      }).join("")}</ol></section>` : ""}
      <div class="diag-actions">${weak.length ? `<button type="button" class="btn btn-primary" data-diag-action="repeat" data-skills="${
        esc(weak.map(skill => skill.id).join(" "))}">${esc(t("repeatBtn"))}</button>` : ""}
        <button type="button" class="btn btn-outline" data-diag-action="restart">${esc(t("restartBtn"))}</button></div></div>`;
  }

  function render(focus = false) {
    const root = document.getElementById("diagRoot");
    if (!root) return;
    const body = topic?.grade !== grade
      ? `<section class="diag-card"><h2>${esc(t("emptyTitle", { grade }))}</h2><p class="diag-muted">${esc(t("emptyText"))}</p></section>`
      : index < questions().length ? `<div class="diag-columns">${questionHtml()}</div>` : resultHtml();
    root.innerHTML = pickerHtml() + body;
    if (focus) root.querySelector("[data-diag-heading]")?.focus();
  }

  function start(nextTopic, skills = null) {
    topic = nextTopic;
    if (topic) grade = topic.grade;
    skillIds = skills;
    index = 0;
    selected = null;
    checked = false;
    answers = [];
  }

  /* ---------- Tabs: diagnostics and the teacher's grading workspace ---------- */
  function showTab(name) {
    for (const tab of document.querySelectorAll("[data-baha-tab]")) {
      const active = tab.dataset.bahaTab === name;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
  }

  function bind() {
    const tabs = document.querySelector(".baha-tabs");
    tabs.addEventListener("click", event => {
      const tab = event.target.closest("[data-baha-tab]");
      if (tab) showTab(tab.dataset.bahaTab);
    });
    tabs.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const other = tabs.querySelector('[aria-selected="false"]');
      showTab(other.dataset.bahaTab);
      other.focus();
    });
    document.getElementById("diagRoot").addEventListener("click", event => {
      const control = event.target.closest("button");
      if (!control || control.disabled) return;
      const { diagGrade, diagTopic, diagOption, diagAction } = control.dataset;
      const refocus = selector => document.querySelector(`#diagRoot ${selector}`)?.focus();
      if (diagGrade) {
        grade = Number(diagGrade);
        if (topic?.grade !== grade) {
          const first = topics.find(item => item.grade === grade);
          if (first) start(first);
        }
        render();
        refocus(`[data-diag-grade="${diagGrade}"]`);
      } else if (diagTopic) {
        if (diagTopic !== topic.id) start(topics.find(item => item.id === diagTopic));
        render();
        refocus(`[data-diag-topic="${diagTopic}"]`);
      } else if (diagOption) {
        selected = Number(diagOption);
        render();
        refocus(`[data-diag-option="${diagOption}"]`);
      } else if (diagAction === "check") {
        checked = true;
        answers.push({ questionId: questions()[index].id, choice: selected });
        render();
        refocus('[data-diag-action="next"]');
      } else if (diagAction === "next") {
        index += 1;
        selected = null;
        checked = false;
        if (index === questions().length) saveAttempt();
        render(true);
      } else if (diagAction === "repeat") {
        start(topic, control.dataset.skills.split(" "));
        render(true);
      } else if (diagAction === "restart") {
        start(topic);
        render(true);
      }
    });
  }

  window.KAABahaDiagnostics = {
    bind,
    render: () => render(),
    questionCount: topics.reduce((sum, item) => sum + item.questions.length, 0),
    open(topicId) {
      start(topics.find(item => item.id === topicId));
      showTab("diagnostics");
      render();
    }
  };
})();
