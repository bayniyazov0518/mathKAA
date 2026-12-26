// Worksheets: the teacher writes exercises, every student answers in a copy of their own, and the
// teacher marks each copy or gives it back. klass.js shows these views and passes in its helpers.
window.createKAAKlassSheets = ({ server, code, store, tx, t, esc, button, heading, empty, time, show, notify, render, fail, avatar }) => {
  const TEMPLATES_KEY = "mathkaa.kaaklass.sheets.v1";
  const DRAFTS_KEY = "mathkaa.kaaklass.drafts.v1";
  const MAX_TEMPLATES = 100;
  const MAX_DRAFTS = 20;
  // The free plan counts every write, so typing is sent to the server in portions.
  const SAVE_EVERY = 10000;
  const SYMBOLS = ["²", "³", "√", "·", "÷", "±", "≤", "≥", "≠", "π", "°", "½", "∠", "△", "∥", "⊥"];
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const shortId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), byte => byte.toString(16).padStart(2, "0")).join("");
  const math = text => window.MathEngine?.renderMathInText(text) ?? esc(text);

  /* ---------- The teacher's worksheets, kept in this browser. A backup file can put anything here. ---------- */
  const isTemplate = value => isRecord(value) && /^sheet-[0-9a-f]{12}$/.test(value.id) && typeof value.title === "string" &&
    value.title.trim() !== "" && value.title.length <= 200 && code.validSheet(value);
  const isTemplates = value => isRecord(value) && value.version === 1 && Array.isArray(value.sheets) &&
    value.sheets.length <= MAX_TEMPLATES && value.sheets.every(isTemplate);
  const templates = () => store().readJSON(TEMPLATES_KEY, isTemplates) ?? { version: 1, sheets: [] };
  const template = id => templates().sheets.find(item => item.id === id) ?? null;
  function changeTemplates(edit) {
    const data = templates();
    edit(data);
    store().setItem(TEMPLATES_KEY, JSON.stringify(data));
  }

  /* ---------- Writing a worksheet ---------- */
  let edited = null;
  const blankItem = () => ({ id: shortId(), prompt: "", long: false });
  const preview = text => (/[$\\^_]/.test(text) ? `<span class="klass-label">${tx("sheetPreview")}</span> ${math(text)}` : "");
  const symbols = () => `<div class="klass-symbols" role="group" aria-label="${tx("sheetSymbols")}">${SYMBOLS.map(symbol =>
    `<button type="button" data-act="sheet-symbol" data-id="${symbol}">${symbol}</button>`).join("")}</div>`;

  function editorView() {
    const items = edited.items.map((item, index) => `<li class="klass-sheet-item"><div class="klass-head"><strong>${tx("sheetItem", { number: index + 1 })}</strong>
      ${edited.items.length > 1 ? `<button type="button" class="klass-icon-button" data-act="sheet-remove-item" data-id="${item.id}" aria-label="${tx("remove")}: ${tx("sheetItem", { number: index + 1 })}">✕</button>` : ""}</div>
      <label><span class="klass-sr">${tx("sheetItem", { number: index + 1 })}</span><textarea name="sheet-prompt" data-item="${item.id}" rows="2" maxlength="${code.SHEET.prompt}">${esc(item.prompt)}</textarea></label>
      <p class="klass-sheet-preview" data-preview="${item.id}">${preview(item.prompt)}</p>
      <label class="klass-inline"><input type="checkbox" name="sheet-long" data-item="${item.id}"${item.long ? " checked" : ""}><span>${tx("sheetLong")}</span></label></li>`).join("");
    return `<form class="klass-card klass-form klass-sheet-form" data-form="sheet-save"><h2>${tx(edited.id ? "sheetEdit" : "sheetNew")}</h2>
      <label><span>${tx("sheetTitle")}</span><input name="sheet-title" maxlength="200" required autocomplete="off" value="${esc(edited.title)}"></label>
      <label><span>${tx("sheetIntro")}</span><textarea name="sheet-intro" rows="2" maxlength="${code.SHEET.prompt}">${esc(edited.intro)}</textarea></label>
      <ol class="klass-sheet-items">${items}</ol>
      ${edited.items.length < code.SHEET.items ? button(`+ ${tx("sheetAddItem")}`, "sheet-add-item") : ""}
      <p class="klass-hint">${tx("sheetMathNote")}</p>${symbols()}
      <div class="klass-actions"><button type="submit" class="btn btn-primary">${tx("sheetSave")}</button>${button(tx("cancel"), "wizard-back")}</div></form>`;
  }
  const listTop = () => button(`+ ${tx("sheetNew")}`, "sheet-new", { kind: "btn-primary" });
  const rowActions = item => `<span class="klass-actions">${button(tx("sheetEditShort"), "sheet-edit", { id: item.ref, extra: ` aria-label="${tx("sheetEditShort")}: ${esc(item.title)}"` })}
    <button type="button" class="klass-icon-button" data-act="sheet-delete" data-id="${esc(item.ref)}" aria-label="${tx("remove")}: ${esc(item.title)}">✕</button></span>`;

  /* ---------- A student's copy ---------- */
  let open = null; // { code, sheet, answers, state, comment, mark, status } or, for the teacher, { code, sheet, preview: true }
  let timer = 0;
  const isDrafts = value => isRecord(value) && Object.keys(value).length <= MAX_DRAFTS && Object.entries(value).every(([key, draft]) =>
    /^[0-9a-f]{24}:[0-9A-Z]{6}$/.test(key) && isRecord(draft) && Number.isSafeInteger(draft.at) && code.validSheetAnswers(draft.answers));
  const drafts = () => store().readJSON(DRAFTS_KEY, isDrafts) ?? {};
  const draftKey = task => `${server.user().id}:${task}`;
  // Answers the server does not have yet stay in this browser, so a lost connection loses nothing.
  function keepDraft(key, answers) {
    const all = drafts();
    delete all[key];
    if (answers) all[key] = { at: Date.now(), answers };
    const kept = Object.entries(all).sort((a, b) => b[1].at - a[1].at).slice(0, MAX_DRAFTS);
    store().setItem(DRAFTS_KEY, JSON.stringify(Object.fromEntries(kept)));
  }
  const waits = task => server.waiting(task).some(item => item.owner === server.user()?.id);

  // Called before the page is drawn, so an earlier copy never shows in place of the new one.
  function begin(task) {
    clearTimeout(timer);
    timer = 0;
    open = { code: task, loading: true };
  }
  async function load(task) {
    begin(task);
    // What was typed last must reach the server before the copy is read back.
    await saving;
    const { sheet, answers, rest } = await server.request("GET", `tasks/${task}/copy`);
    if (open?.code !== task) return;
    if (!code.validSheet(sheet) || !code.validSheetAnswers(answers)) throw new TypeError("invalid-sheet");
    const key = draftKey(task);
    const draft = rest.state === "sent" ? null : drafts()[key];
    if (rest.state === "sent" && !waits(task)) keepDraft(key, null);
    open = { code: task, sheet, ...rest, answers: draft?.answers ?? answers, status: draft ? "sheetNotSaved" : rest.at ? "sheetSaved" : "" };
    render();
    if (draft && !waits(task)) void save();
  }
  function setStatus(key) {
    if (!open) return;
    open.status = key;
    const line = document.querySelector("[data-sheet-status]");
    if (line) line.textContent = key ? t(key) : "";
  }
  let saving = Promise.resolve();
  function save() {
    clearTimeout(timer);
    timer = 0;
    const current = open;
    saving = saving.then(() => saveNow(current));
    return saving;
  }
  async function saveNow(current) {
    if (!current?.sheet || current.preview || current.state === "sent" || !server.user() || waits(current.code)) return;
    const key = draftKey(current.code);
    const sent = JSON.stringify(current.answers);
    if (!drafts()[key]) return;
    try {
      await server.request("PUT", `tasks/${current.code}/copy`, { answers: current.answers });
      if (JSON.stringify(current.answers) !== sent) return saveNow(current);
      keepDraft(key, null);
      if (open === current) setStatus("sheetSaved");
    } catch (error) {
      if (open !== current) return;
      if (error.key === "alreadySent") {
        // Handed in from another device.
        keepDraft(key, null);
        load(current.code).catch(fail);
        return;
      }
      setStatus("sheetNotSaved");
      if (error.status === 0 || error.status === 429 || error.status >= 500) later(SAVE_EVERY * 3);
    }
  }
  function later(delay = SAVE_EVERY) {
    if (!timer) timer = setTimeout(() => void save(), delay);
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void save(); });
  window.addEventListener("online", () => void save());

  function exercises(locked) {
    return `${open.sheet.intro.trim() ? `<p class="klass-sheet-text">${math(open.sheet.intro)}</p>` : ""}
      <ol class="klass-sheet-items">${open.sheet.items.map((item, index) => {
        const answer = open.answers?.[item.id] ?? "";
        const label = `aria-label="${tx("sheetAnswer", { number: index + 1 })}"`;
        const field = locked ? `<p class="klass-sheet-answer">${answer.trim() ? math(answer) : `<i>${tx("noAnswer")}</i>`}</p>`
          : item.long ? `<textarea name="sheet-answer" data-item="${item.id}" rows="4" maxlength="${code.SHEET.answer}" ${label}>${esc(answer)}</textarea>`
            : `<input name="sheet-answer" data-item="${item.id}" maxlength="500" autocomplete="off" ${label} value="${esc(answer)}">`;
        return `<li class="klass-sheet-item"><div class="klass-sheet-text"><b>${index + 1}.</b> ${math(item.prompt)}</div>${field}</li>`;
      }).join("")}</ol>`;
  }
  // The part of the task page that belongs to the worksheet.
  function studentView(task) {
    if (open?.code !== task || open.loading) return `<p class="klass-hint" role="status">${tx("loading")}</p>`;
    if (open.preview) return exercises(false);
    const waiting = waits(task);
    const locked = waiting || open.state === "sent";
    const comment = open.comment ? `<div class="klass-comment"><span class="klass-label">${tx("sheetComment")}</span><p>${esc(open.comment)}</p></div>` : "";
    const card = waiting ? `<div class="klass-result" role="status"><strong>${tx("notSentYet")}</strong><p>${tx("notSentText")}</p>${button(tx("sendAgain"), "send-again")}</div>`
      : open.state === "sent" ? `<div class="klass-result" role="status"><strong>${tx("sheetSent")}</strong>${open.mark === null
        ? `<p>${tx("needsReview")}</p>` : `<b>${Math.round(open.mark)}%</b>`}</div>` : "";
    return `${open.state === "back" && !waiting ? `<p class="klass-warning">${tx("sheetBackText")}</p>` : ""}${card}${comment}
      ${exercises(locked)}${locked ? "" : `${symbols()}<p class="klass-hint" data-sheet-status role="status">${open.status ? tx(open.status) : ""}</p>
      <div class="klass-actions">${button(tx("sheetHandIn"), "sheet-hand-in", { kind: "btn-primary" })}</div>`}`;
  }

  async function handIn() {
    const current = open;
    const missing = current.sheet.items.filter(item => !current.answers[item.id]?.trim()).length;
    if (!window.confirm(missing ? t("sheetHandInMissing", { count: missing }) : t("sheetHandInConfirm"))) return;
    clearTimeout(timer);
    timer = 0;
    keepDraft(draftKey(current.code), current.answers);
    await server.send({ attemptId: server.randomHex(8), code: current.code, owner: server.user().id, responses: current.answers });
    render();
  }
  // The server has taken a sheet that may have waited for the internet.
  function sent({ code: task, owner }) {
    if (server.user()?.id === owner) keepDraft(draftKey(task), null);
    if (open?.code === task && open.sheet) open.state = "sent";
  }

  /* ---------- The teacher looks at one copy ---------- */
  let copy = null; // { task, id, sheet, answers, state, comment, mark }
  async function openCopy(task, id) {
    const { sheet, answers, rest } = await server.request("GET", `tasks/${task}/copies/${id}`);
    if (!code.validSheet(sheet) || !code.validSheetAnswers(answers)) throw new TypeError("invalid-sheet");
    copy = { task, id, sheet, answers, ...rest, mark: rest.mark === null ? "" : String(rest.mark) };
  }
  function copyCard(task, rows) {
    const row = copy?.task === task && rows.find(found => found.who === `u:${copy.id}`);
    if (!row) return "";
    const next = nextCopy(rows);
    return `<section class="klass-card klass-copy" data-copy><div class="klass-head"><h2 tabindex="-1"><span class="klass-person">${avatar(row.icon, 32)}<span>${esc(row.realName || row.name)}</span></span></h2>${button(tx("close"), "copy-close")}</div>
      <p class="klass-hint">${tx({ draft: "sheetDraft", sent: "sheetSent", back: "sheetBack" }[copy.state])}${copy.at ? ` · ${esc(time(copy.at))}` : ""}</p>
      <ol class="klass-sheet-items">${copy.sheet.items.map((item, index) => {
        const answer = copy.answers[item.id] ?? "";
        return `<li class="klass-sheet-item"><div class="klass-sheet-text"><b>${index + 1}.</b> ${math(item.prompt)}</div><p class="klass-sheet-answer">${answer.trim() ? math(answer) : `<i>${tx("noAnswer")}</i>`}</p></li>`;
      }).join("")}</ol>
      <form class="klass-form" data-form="copy-save">${copy.state === "sent" ? `<label class="klass-score-field"><span>${tx("score")}</span><input type="number" name="copy-mark" min="0" max="100" step="1" inputmode="numeric" value="${esc(copy.mark)}"></label>` : ""}
      <label><span>${tx("sheetComment")}</span><textarea name="copy-comment" rows="3" maxlength="1000">${esc(copy.comment)}</textarea></label>
      <div class="klass-actions"><button type="submit" class="btn btn-primary">${tx("save")}</button>${copy.state === "sent" ? button(tx("sheetGiveBack"), "copy-back") : ""}
      ${next ? button(`${tx("sheetNext")} →`, "copy-open", { id: next.who.slice(2) }) : ""}</div></form></section>`;
  }
  // The next student whose work waits for a mark.
  function nextCopy(rows) {
    const from = rows.findIndex(row => row.who === `u:${copy.id}`);
    return [...rows.slice(from + 1), ...rows.slice(0, Math.max(from, 0))].find(row => row.copy?.state === "sent" && row.mark === null) ?? null;
  }
  const copyPath = () => `tasks/${copy.task}/copies/${copy.id}`;

  let lastField = null;
  document.addEventListener("focusin", event => {
    if (event.target.name?.startsWith?.("sheet-") && "selectionStart" in event.target && event.target.type !== "checkbox") lastField = event.target;
  });

  const actions = {
    "sheet-symbol": symbol => {
      const field = lastField?.isConnected ? lastField : document.querySelector('#kaaklass :is([name="sheet-answer"], [name="sheet-prompt"])');
      if (!field || (field.maxLength > 0 && field.value.length >= field.maxLength)) return;
      field.focus();
      field.setRangeText(symbol, field.selectionStart, field.selectionEnd, "end");
      field.dispatchEvent(new Event("input", { bubbles: true }));
    },
    "sheet-add-item": () => {
      edited.items.push(blankItem());
      render();
      document.querySelector("#kaaklass .klass-sheet-item:last-child textarea").focus();
    },
    "sheet-remove-item": id => {
      edited.items = edited.items.filter(item => item.id !== id);
      render();
      document.querySelector('#kaaklass [data-act="sheet-add-item"]').focus();
    },
    "sheet-delete": id => {
      if (!window.confirm(t("sheetDeleteConfirm"))) return;
      changeTemplates(data => { data.sheets = data.sheets.filter(item => item.id !== id); });
      render();
    },
    "sheet-hand-in": handIn,
    "copy-close": () => {
      const { id } = copy;
      copy = null;
      render();
      document.querySelector(`#kaaklass [data-act="copy-open"][data-id="${id}"]`)?.focus();
    }
  };

  return Object.freeze({
    actions, editorView, listTop, rowActions, studentView, begin, load, sent, copyCard, openCopy, copyPath,
    list: () => templates().sheets.map(item => ({ type: "sheet", ref: item.id, title: item.title, grades: [], exercises: item.items.length })).reverse(),
    template,
    edit(id) {
      const found = id && template(id);
      edited = found ? structuredClone(found) : { id: null, title: "", intro: "", items: [blankItem()] };
    },
    // Returns the saved worksheet, or null when something is missing.
    saveEdited() {
      const items = edited.items.filter(item => item.prompt.trim() !== "");
      const sheet = { id: edited.id ?? `sheet-${shortId()}`, title: edited.title.trim(), intro: edited.intro, items };
      if (!isTemplate(sheet)) return notify("sheetIncomplete", "error"), null;
      const known = template(sheet.id);
      if (!known && templates().sheets.length >= MAX_TEMPLATES) return notify("limitReached", "error"), null;
      changeTemplates(data => { data.sheets = [...data.sheets.filter(item => item.id !== sheet.id), sheet]; });
      return sheet;
    },
    preview(task, sheet) {
      clearTimeout(timer);
      open = { code: task, sheet, answers: {}, preview: true };
    },
    get copy() { return copy; },
    reset() {
      clearTimeout(timer);
      timer = 0;
      open = copy = null;
    },
    save,
    onInput({ name, value, checked, dataset }) {
      if (name === "copy-mark") copy.mark = value;
      else if (name === "copy-comment") copy.comment = value;
      else if (name === "sheet-title") edited.title = value;
      else if (name === "sheet-intro") edited.intro = value;
      else if (name === "sheet-prompt") {
        edited.items.find(item => item.id === dataset.item).prompt = value;
        document.querySelector(`[data-preview="${dataset.item}"]`).innerHTML = preview(value);
      } else if (name === "sheet-long") edited.items.find(item => item.id === dataset.item).long = checked;
      else if (name === "sheet-answer" && !open.preview) {
        open.answers[dataset.item] = value;
        keepDraft(draftKey(open.code), open.answers);
        setStatus("sheetSaving");
        later();
      }
    }
  });
};
