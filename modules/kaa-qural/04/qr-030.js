/* QR-030 editor, persistence, exports and platform integration. */
(function () {
  "use strict";

  const math = window.KAAPikirMath;
  const chart = window.KAAPikirChart;
  const locale = window.KAAPikirLocale;
  const storage = window.MathKAAStorage;
  const key = "kaaqural-v3-030";
  const $ = id => document.getElementById(id);
  const langs = ["kaa", "uz", "ru"];
  const themes = ["light", "dark"];
  const query = new URLSearchParams(location.search);
  const initialLang = langs.includes(query.get("lang")) ? query.get("lang") : "kaa";
  const embedded = parent !== window;
  const hosted = ["http:", "https:"].includes(location.protocol) && window.origin !== "null";

  function validStore(value) {
    return value?.version === 1 && Array.isArray(value.library) && value.library.length <= 50 &&
      value.library.every(item => math.validate(item)) &&
      new Set(value.library.map(item => item.id)).size === value.library.length &&
      value.prefs && math.charts.includes(value.prefs.chart) && themes.includes(value.prefs.theme) &&
      ["counts", "percents", "grid"].every(name => typeof value.prefs[name] === "boolean") &&
      (value.active === null || value.library.some(item => item.id === value.active));
  }

  const saved = storage.readJSON(key, validStore);
  const prefs = { chart: "vertical", theme: "light", counts: true, percents: true, grid: true, ...saved?.prefs };
  if (themes.includes(query.get("theme"))) prefs.theme = query.get("theme");
  let lang = initialLang;
  let formatter;
  let statusKey;
  let library = saved?.library.map(item => math.validate(item)) || [];
  let active = saved?.active || null;
  let dirty = false;
  let previous = "";
  let comparison = [];
  let pending = null;
  let timer;

  function t(name) {
    return name === "label" ? locale.label[lang] : locale.strings[name][langs.indexOf(lang)];
  }

  function fmt(value, places = 2) {
    return formatter[places].format(value);
  }

  function migrate() {
    const order = [initialLang, ...langs.filter(code => code !== initialLang)];
    for (const code of order) {
      const raw = storage.readJSON("kaaqural-v2-30-" + code, value => typeof value === "string");
      if (!raw) continue;
      const [question, ...answers] = raw.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
      const migrated = math.validate(math.survey(locale.strings.editor[langs.indexOf(code)], question, answers));
      if (migrated) library.push(migrated);
    }
    return library[0]?.id || null;
  }

  function persist(silent = false) {
    const ok = storage.setItem(key, JSON.stringify({ version: 1, library, active, prefs }));
    if (!ok || !silent) say(ok ? "saved" : "storage");
    return ok;
  }

  if (!saved && storage.status(key) === "persistent") active = migrate();
  let current = library.find(item => item.id === active);
  current = current ? math.validate(current) : preset(0);

  function preset(index) {
    const [title, question, labels] = locale.examples[lang][index];
    return math.survey(title, question, labels, index === 0 ? [10, 20, 30] : [12, 4, 9, 5]);
  }

  function node(tag, parent, value) {
    const element = document.createElement(tag);
    if (value !== undefined) element.textContent = value;
    parent?.append(element);
    return element;
  }

  function optionList(select, entries, selected) {
    select.replaceChildren();
    for (const [value, label] of entries) {
      const item = node("option", select, label);
      item.value = value;
    }
    select.value = selected;
  }

  function say(key) {
    statusKey = key;
    $("status").hidden = !key;
    $("status").textContent = key ? t(key) : "";
  }

  function labelInput(parent, label, input) {
    const field = node("label", parent);
    node("span", field, label);
    field.append(input);
  }

  function renderOptions(focus) {
    const root = $("options");
    root.replaceChildren();
    current.options.forEach((item, index) => {
      const row = node("div", root);
      row.className = "option-row";
      const head = node("div", row);
      head.className = "option-head";
      const label = node("input");
      label.value = item.label;
      label.maxLength = 100;
      label.dataset.field = "label";
      labelInput(head, t("option") + " " + (index + 1), label);
      label.oninput = () => { item.label = label.value; edited(); };
      const color = node("input");
      color.type = "color";
      color.value = item.color;
      labelInput(head, t("color"), color);
      color.oninput = () => { item.color = color.value; edited(); };
      const votes = node("div", row);
      votes.className = "vote-row";
      const number = node("input");
      number.type = "number";
      number.min = 0;
      number.max = math.limit;
      number.step = 1;
      number.value = item.votes;
      number.dataset.field = "votes";
      const controls = node("div", row);
      controls.className = "row";
      const boundButton = (parent, glyph, key, run, disabled = false) => {
        const button = node("button", parent, glyph);
        button.type = "button";
        button.disabled = disabled;
        button.title = t(key);
        button.setAttribute("aria-label", t(key) + " · " + (index + 1));
        button.onclick = run;
        return button;
      };
      function vote(value) {
        if (!math.count(value)) { say("invalidCount"); return; }
        const dropped = current.respondents !== null && value > current.respondents;
        if (dropped) {
          current.respondents = null;
          $("respondents").value = "";
        }
        item.votes = value;
        number.value = value;
        minus.disabled = value === 0;
        plus.disabled = value === math.limit;
        edited();
        if (dropped) say("respondentHint");
      }
      const minus = boundButton(votes, "−", "dec", () => vote(item.votes - 1), !item.votes);
      labelInput(votes, t("count"), number);
      const plus = boundButton(votes, "+", "inc", () => vote(item.votes + 1), item.votes === math.limit);
      number.onchange = () => {
        const value = number.valueAsNumber;
        number.value = item.votes;
        vote(value);
      };
      function move(to) {
        [current.options[index], current.options[to]] = [current.options[to], item];
        renderOptions(to);
        edited();
      }
      boundButton(controls, "↑", "up", () => move(index - 1), index === 0);
      boundButton(controls, "↓", "down", () => move(index + 1), index === current.options.length - 1);
      boundButton(controls, "×", "remove", () => {
        if (!window.confirm(t("remove") + " · " + t("confirm"))) return;
        current.options.splice(index, 1);
        renderOptions(Math.min(index, current.options.length - 1));
        edited();
      }, current.options.length <= 2);
    });
    $("add").disabled = current.options.length >= 12;
    if (focus !== undefined) root.children[focus]?.querySelector("input")?.focus();
  }

  function renderEditor() {
    $("title").value = current.title;
    $("question").value = current.question;
    $("mode").value = current.mode;
    $("respondent-field").hidden = current.mode !== "multiple";
    $("respondents").value = current.respondents ?? "";
    optionList($("reopen"), [["", "—"], ...library.map(item => [item.id, item.title])], active || "");
    optionList($("preset"), [["", "—"], ["0", t("presetTopics")], ["1", t("presetTravel")]], "");
    renderOptions();
  }

  function namedTable(parent, header, rows) {
    const frame = node("div", parent);
    frame.className = "table-wrap";
    const table = node("table", frame);
    const heading = node("tr", node("thead", table));
    for (const label of header) node("th", heading, label).scope = "col";
    const body = node("tbody", table);
    for (const values of rows) {
      const row = node("tr", body);
      values.forEach((value, index) => {
        const cell = node(index === 0 ? "th" : "td", row, value);
        if (index === 0) cell.scope = "row";
      });
    }
  }

  const multiple = () => current.mode === "multiple";
  const hasRespondents = () => multiple() && current.respondents !== null;
  const percentLabel = () => t(multiple() ? "selection" : "percent");
  const percent = value => fmt(value) + "%";
  const freqHeader = () => [t("option"), t("count"), t("relative"), percentLabel(), t("angle"),
    ...(hasRespondents() ? [t("respondent")] : [])];

  function renderResults() {
    const data = math.stats(current);
    $("chart-title").textContent = current.title;
    $("chart-question").textContent = current.question;
    const display = $("chart-view");
    const legend = $("legend");
    display.replaceChildren();
    legend.replaceChildren();
    if (prefs.chart === "table") {
      namedTable(display, freqHeader(), data.rows.map(row => [
        row.label, fmt(row.votes), fmt(row.relative, 4), percent(row.percentage), fmt(row.angle, 4) + "°",
        ...(hasRespondents() ? [percent(row.respondentPercentage)] : [])
      ]));
    } else {
      chart.draw(display, current, data, prefs, t, fmt);
      data.rows.forEach((row, index) => {
        const entry = node("li", legend);
        const swatch = node("span", entry);
        swatch.className = "swatch";
        swatch.style.backgroundColor = row.color;
        swatch.setAttribute("aria-hidden", "true");
        const label = node("div", entry, (index + 1) + ". " + row.label);
        const metrics = chart.metrics(row, prefs, fmt, multiple() ? t("selectionShare") : "");
        if (metrics) node("span", label, metrics).className = "metric";
        if (prefs.percents && hasRespondents()) {
          node("span", label, t("respondentShare") + " " + percent(row.respondentPercentage)).className = "metric";
        }
      });
    }
    const summary = $("summary");
    summary.replaceChildren();
    const metrics = [[multiple() ? "selections" : "count", fmt(data.total)],
      ["max", fmt(data.max)], ["min", fmt(data.min)], ["modes", data.modes.join(", ") || "—"]];
    if (hasRespondents()) metrics.splice(1, 0, ["respondents", fmt(current.respondents)]);
    for (const [key, value] of metrics) {
      node("dt", summary, t(key));
      node("dd", summary, value);
    }
    $("respondent-formula").hidden = !multiple();
    $("multi-note").hidden = !multiple();
    const alignment = current.options.map(item => [item.id, item.label]);
    if (!alignment.some(([id]) => id === comparison[0])) comparison[0] = alignment[0][0];
    if (!alignment.some(([id]) => id === comparison[1])) comparison[1] = alignment[1][0];
    optionList($("first"), alignment, comparison[0]);
    optionList($("second"), alignment, comparison[1]);
    const votes = id => current.options.find(item => item.id === id).votes;
    $("difference").value = fmt(Math.abs(votes(comparison[0]) - votes(comparison[1])));
    renderComparison();
  }

  function renderComparison() {
    optionList($("previous"), [["", "—"], ...current.snapshots.map((item, index) =>
      [item.id, (index + 1) + ". " + item.title])], previous);
    const target = $("comparison-view");
    target.replaceChildren();
    const baseline = current.snapshots.find(item => item.id === previous);
    if (!baseline) return;
    node("p", target, t("alignment"));
    const respondentColumns = hasRespondents() && baseline.mode === "multiple" && baseline.respondents !== null;
    const signed = value => value === null ? "—" : (value > 0 ? "+" : "") + fmt(value);
    const value = row => row ? fmt(row.votes) : t("missing");
    namedTable(target, [t("option"), t("previous"), t("current"), "Δ " + t("count"), "Δ " + t("points"),
      ...(respondentColumns ? ["Δ " + t("respondent")] : [])],
    math.compare(current, baseline).map(row => [
      row.now && row.then && row.now.label !== row.then.label
        ? row.then.label + " → " + row.now.label : (row.now || row.then).label,
      value(row.then), value(row.now), signed(row.absolute), signed(row.points),
      ...(respondentColumns ? [signed(row.respondentPoints)] : [])
    ]));
  }

  function edited() {
    dirty = true;
    say(null);
    renderResults();
  }

  function renderLocale() {
    formatter = Object.fromEntries([2, 4].map(places => [places,
      new Intl.NumberFormat({ kaa: "uz-Latn", uz: "uz-Latn", ru: "ru" }[lang], { maximumFractionDigits: places })]));
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = prefs.theme;
    $("return").hidden = embedded;
    $("return").href = "../index.html?lang=" + lang + "&theme=" + prefs.theme;
    document.querySelectorAll("[data-t]").forEach(element => { element.textContent = t(element.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    });
    $("languages").setAttribute("aria-label", t("language"));
    $("theme").setAttribute("aria-label", t("theme"));
    $("theme").title = t("theme");
    optionList($("chart"), math.charts.map(name => [name, t(name)]), prefs.chart);
    for (const name of ["counts", "percents", "grid"]) $(name).checked = prefs[name];
    renderEditor();
    renderResults();
    fullscreenLabel();
    say(statusKey);
  }

  function storeSurvey(item, notify = true) {
    const index = library.findIndex(survey => survey.id === item.id);
    if (index === -1 && library.length >= 50) { say("surveyLimit"); return false; }
    if (index === -1) library.push(item);
    else library[index] = item;
    active = item.id;
    current = math.validate(item);
    dirty = false;
    renderEditor();
    persist(!notify);
    return true;
  }

  function replace(item) {
    current = item;
    previous = "";
    comparison = [];
    dirty = false;
    renderEditor();
    renderResults();
    say(null);
  }

  function adopt(item) {
    active = library.some(entry => entry.id === item.id) ? item.id : null;
    replace(item);
    dirty = active === null;
    persist(true);
  }

  function validateCurrent() {
    const item = math.validate(current);
    if (!item) say("invalid");
    return item;
  }

  const confirmDiscard = () => !dirty || window.confirm(t("confirm"));
  $("new").onclick = () => {
    if (confirmDiscard()) adopt(math.survey(t("editor"), t("question"), [t("option") + " 1", t("option") + " 2"]));
  };
  $("save").onclick = () => {
    const item = validateCurrent();
    if (item) storeSurvey(item);
  };
  $("duplicate").onclick = () => {
    const item = validateCurrent();
    if (item) {
      item.id = math.id();
      storeSurvey(item);
    }
  };
  $("preset").onchange = event => {
    if (event.target.value && confirmDiscard()) adopt(preset(Number(event.target.value)));
    event.target.value = "";
  };
  $("reopen").onchange = event => {
    const item = library.find(item => item.id === event.target.value);
    if (item && confirmDiscard()) adopt(math.validate(item));
    else event.target.value = active || "";
  };
  $("snapshot").onclick = () => {
    const item = validateCurrent();
    if (!item) return;
    if (item.snapshots.length >= 24) { say("snapshotLimit"); return; }
    item.snapshots.push({ ...math.validate(item, true), id: math.id() });
    if (storeSurvey(item)) {
      previous = item.snapshots.at(-1).id;
      renderComparison();
    }
  };
  $("reset").onclick = () => {
    if (!window.confirm(t("reset") + " · " + t("confirm"))) return;
    current.options.forEach(item => { item.votes = 0; });
    current.respondents = null;
    renderEditor();
    edited();
  };
  $("add").onclick = () => {
    current.options.push(math.option(t("option") + " " + (current.options.length + 1), current.options.length));
    renderOptions(current.options.length - 1);
    edited();
  };
  for (const key of ["title", "question"]) $(key).oninput = event => {
    current[key] = event.target.value.replace(/[\r\n\t]/g, " ");
    edited();
  };
  $("mode").onchange = event => {
    current.mode = event.target.value;
    if (!multiple()) current.respondents = null;
    $("respondent-field").hidden = !multiple();
    $("respondents").value = current.respondents ?? "";
    edited();
  };
  $("respondents").onchange = event => {
    const field = event.target;
    const value = field.value === "" && !field.validity.badInput ? null : field.valueAsNumber;
    if (value !== null && (!math.count(value) || value === 0 || value < math.stats(current).max)) {
      field.value = current.respondents ?? "";
      say("respondentHint");
      return;
    }
    current.respondents = value;
    edited();
  };
  $("previous").onchange = event => { previous = event.target.value; renderComparison(); };
  $("first").onchange = event => { comparison[0] = event.target.value; renderResults(); };
  $("second").onchange = event => { comparison[1] = event.target.value; renderResults(); };
  for (const name of ["chart", "counts", "percents", "grid"]) $(name).onchange = event => {
    prefs[name] = name === "chart" ? event.target.value : event.target.checked;
    renderResults();
    persist(true);
  };

  function exportImage() {
    const valid = validateCurrent();
    if (!valid) return null;
    const element = chart.draw(null, valid, math.stats(valid), prefs, t, fmt, true);
    const width = Number(element.getAttribute("width"));
    const height = Number(element.getAttribute("height"));
    const svg = new XMLSerializer().serializeToString(element);
    return { width, height, svg };
  }

  function download(blob, ext) {
    const url = URL.createObjectURL(blob);
    const link = node("a", document.body);
    link.download = "KAAPikir-QR-030." + ext;
    link.href = url;
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  $("svg").onclick = () => {
    const output = exportImage();
    if (output) download(new Blob([output.svg], { type: "image/svg+xml;charset=utf-8" }), "svg");
  };
  $("png").onclick = async () => {
    const output = exportImage();
    if (!output) return;
    const url = URL.createObjectURL(new Blob([output.svg], { type: "image/svg+xml" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = node("canvas");
      canvas.width = output.width * 2;
      canvas.height = output.height * 2;
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const file = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (file) download(file, "png");
      else say("exportFail");
    } catch { say("exportFail"); }
    finally { URL.revokeObjectURL(url); }
  };
  $("csv").onclick = () => {
    if (!validateCurrent()) return;
    const rows = math.stats(current).rows.map(row => [row.label, row.votes,
      Number(row.relative.toFixed(8)), Number(row.percentage.toFixed(6)), Number(row.angle.toFixed(6)),
      ...(hasRespondents() ? [Number(row.respondentPercentage.toFixed(6))] : [])]);
    const text = math.csv([[t("title"), current.title], [t("question"), current.question], freqHeader(), ...rows]);
    download(new Blob([text], { type: "text/csv;charset=utf-8" }), "csv");
  };
  $("json").onclick = () => {
    const item = validateCurrent();
    if (!item) return;
    const data = { format: "MathKAA.QR-030", version: 1, survey: item };
    download(new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" }), "json");
  };
  $("import").onclick = () => $("file").click();
  $("file").onchange = async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      const item = file.size <= 2000000 ? math.parse(await file.text()) : null;
      if (!item) { say("badImport"); return; }
      if (!confirmDiscard()) return;
      item.id = math.id();
      if (storeSurvey(item)) {
        previous = "";
        comparison = [];
        renderResults();
      }
    } catch { say("badImport"); }
  };
  $("print").onclick = () => window.print();

  function fullscreenLabel() {
    const on = document.body.classList.contains("presentation");
    $("full").textContent = t(on ? "exit" : "full");
    $("full").setAttribute("aria-pressed", String(on));
  }

  function presentation(on) {
    document.body.classList.toggle("presentation", on);
    fullscreenLabel();
  }

  $("full").onclick = async () => {
    if (document.body.classList.contains("presentation")) {
      if (document.fullscreenElement) await document.exitFullscreen();
      presentation(false);
      return;
    }
    presentation(true);
    try { await document.documentElement.requestFullscreen?.(); } catch { /* In-page presentation. */ }
  };
  document.addEventListener("fullscreenchange", () => presentation(Boolean(document.fullscreenElement)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !document.fullscreenElement) presentation(false);
  });

  $("theme").onclick = () => {
    prefs.theme = prefs.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = prefs.theme;
    $("return").href = "../index.html?lang=" + lang + "&theme=" + prefs.theme;
    renderResults();
    persist(true);
  };
  document.querySelectorAll("[data-lang]").forEach(button => {
    button.onclick = () => { lang = button.dataset.lang; renderLocale(); };
  });

  // Bridge v1. The host validates the registered frame and canonical tool path before insertion.
  $("kaaBoardSend").onclick = () => {
    if (pending) return;
    if (!embedded || !hosted) { say("sendContext"); return; }
    const payload = exportImage();
    if (!payload) return;
    pending = math.id();
    $("kaaBoardSend").disabled = true;
    say("sending");
    parent.postMessage({ type: "KAAQURAL_EXPORT_TO_BOARD", version: 1, requestId: pending,
      toolId: "QR-030", mimeType: "image/svg+xml", ...payload }, location.origin);
    timer = setTimeout(() => finishSend(false), 4000);
  };

  function finishSend(ok) {
    clearTimeout(timer);
    pending = null;
    $("kaaBoardSend").disabled = false;
    say(ok ? "sent" : "sendFailed");
  }

  window.addEventListener("message", event => {
    if (!embedded || event.source !== parent ||
        (hosted ? event.origin !== location.origin : event.origin !== "null")) return;
    const message = event.data;
    if (message?.type === "KAAQURAL_SET_LANG" && langs.includes(message.lang)) {
      lang = message.lang;
      renderLocale();
    } else if (message?.type === "KAAQURAL_THEME" && themes.includes(message.theme)) {
      prefs.theme = message.theme;
      document.documentElement.dataset.theme = prefs.theme;
      renderResults();
    } else if (hosted && message?.type === "KAAQURAL_EXPORT_ACK" && pending &&
               message.requestId === pending && typeof message.ok === "boolean") {
      finishSend(message.ok);
    }
  });

  renderLocale();
  let chartWidth = $("chart-view").clientWidth;
  if (typeof ResizeObserver === "function") new ResizeObserver(() => {
    const width = $("chart-view").clientWidth;
    if (width !== chartWidth) {
      chartWidth = width;
      if (prefs.chart !== "table") renderResults();
    }
  }).observe($("chart-view"));
  if (!saved && active) persist(true);
  if (storage.status(key) !== "persistent") say("storage");
})();
