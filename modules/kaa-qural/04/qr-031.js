/* QR-031 project editor, platform context, persistence and export. */
(function () {
  "use strict";

  const model = window.KAABulitModel;
  const view = window.KAABulitView;
  const { strings, presets } = window.KAABulitLocale;
  const storage = window.MathKAAStorage;
  const storeKey = "kaaqural-v3-031";
  const $ = id => document.getElementById(id);
  const languages = ["kaa", "uz", "ru"];
  const themes = ["light", "dark"];
  const query = new URLSearchParams(location.search);
  const inFrame = parent !== window;
  const hosted = /^https?:$/.test(location.protocol) && window.origin !== "null";
  const newId = () => globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2);
  let lang = languages.includes(query.get("lang")) ? query.get("lang") : "kaa";
  let formatter;
  let status;
  let selected = "";
  let dirty = false;
  let pending;
  let timer;
  let data;
  let packing;

  function t(key) { return strings[key][languages.indexOf(lang)]; }
  function fmt(value, digits = 2) { return formatter[digits].format(value); }

  function validStore(value) {
    return value?.version === 1 && Array.isArray(value.library) && value.library.length <= 30 &&
      value.library.every(item => model.validate(item)) && new Set(value.library.map(item => item.id)).size === value.library.length &&
      value.library.some(item => item.id === value.active);
  }

  const saved = storage.readJSON(storeKey, validStore);
  const library = saved?.library.map(model.validate) || [];
  let active = saved?.active || "";
  let project = active ? model.validate(library.find(item => item.id === active)) : makeProject(0);
  if (themes.includes(query.get("theme"))) project.settings.theme = query.get("theme");

  function makeProject(preset, appearance = {}) {
    const source = preset === undefined ? "" : presets[lang][preset];
    const title = preset === undefined ? t("visual") : t(["algebra", "geometry", "statistics"][preset]);
    return { id: newId(), title, source, stop: "", language: lang, sensitive: false,
      words: model.sourceRows(source), settings: { ...model.defaults, ...appearance } };
  }

  function select(element, entries, value) {
    element.replaceChildren();
    for (const [id, label] of entries) {
      view.element("option", element, label).value = id;
    }
    element.value = value;
  }

  function say(message) {
    status = message;
    $("status").textContent = message ? t(message) : "";
    $("status").hidden = !message;
  }

  const choices = {
    shape: model.layouts, palette: model.palettes, font: model.fonts, orientation: ["horizontal", "mixed"]
  };
  const numbers = ["min", "max", "width", "height", "seed"];

  function renderControls() {
    $("title").value = project.title;
    $("source").value = project.source;
    $("stop").value = project.stop;
    $("text-language").value = project.language;
    $("sensitive").checked = project.sensitive;
    select($("reopen"), [["", "—"], ...library.map(item => [item.id, item.title])], active);
    select($("preset"), [["", "—"], ...["algebra", "geometry", "statistics"].map((key, i) => [String(i), t(key)])], "");
    for (const [key, ids] of Object.entries(choices)) {
      select($(key), ids.map(id => [id, t(id)]), project.settings[key]);
    }
    for (const key of numbers) $(key).value = project.settings[key];
    renderTheme();
  }

  function renderTheme() {
    document.documentElement.dataset.theme = project.settings.theme;
    $("theme").setAttribute("aria-pressed", String(project.settings.theme === "dark"));
    $("return").href = "../index.html?lang=" + lang + "&theme=" + project.settings.theme;
  }

  function renderSelection(fillFields = false) {
    const row = data.rows.find(item => item.word === selected);
    if (!row) selected = "";
    for (const item of $("stage").querySelectorAll("[data-word]")) {
      item.setAttribute("aria-pressed", String(item.dataset.word === selected));
    }
    $("selected").hidden = !row;
    $("selected").textContent = row
      ? [row.word, t("frequency") + " " + fmt(row.count), fmt(row.percentage) + "%"].join(" · ") : "";
    if (fillFields) {
      $("word").value = row?.word || "";
      $("frequency").value = row?.count ?? 1;
      $("weight").value = row?.weight ?? 1;
    }
    $("entry").value = selected;
    $("apply").textContent = t(row ? "update" : "add");
    $("remove").disabled = !row;
    const others = data.rows.filter(item => item.word !== selected);
    $("merge-field").hidden = !row || !others.length;
    $("merge").hidden = $("merge-field").hidden;
    select($("merge-target"), others.map(item => [item.word, item.word]), others[0]?.word || "");
  }

  function choose(word) {
    selected = word;
    renderSelection(true);
  }

  function renderStage() {
    const stage = $("stage");
    stage.replaceChildren();
    const { view: mode } = project.settings;
    document.querySelectorAll("[data-view]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.view === mode));
    });
    if (mode === "cloud") {
      stage.append(view.wordCloud(project.settings, packing, project.title, t, fmt, choose));
    } else if (!data.rows.length) {
      view.element("p", stage, t("empty"));
    } else {
      view[mode](stage, data, t, fmt, choose);
    }
    $("omitted").hidden = mode !== "cloud" || !packing.omitted.length;
    $("omitted-label").textContent = t("omitted") + " · " + fmt(packing.omitted.length);
    $("omitted-words").replaceChildren();
    for (const row of packing.omitted) {
      view.element("li", $("omitted-words"), row.word + " · " + t(row.reason));
    }
    renderSelection();
  }

  function refresh(fillFields = false, repack = true) {
    if (repack) {
      data = model.analysis(project);
      packing = model.layout(data.rows, project.settings, view.measure);
    }
    $("visual-title").textContent = project.title;
    const dl = $("summary");
    dl.replaceChildren();
    for (const [label, value] of [["total", fmt(data.total)], ["unique", fmt(data.rows.length)],
      ["filtered", fmt(data.ignored)], ["modes", data.modes.join(", ") || "—"]]) {
      view.element("dt", dl, t(label));
      view.element("dd", dl, value);
    }
    select($("entry"), [["", t("addMode")], ...data.rows.map(row => [row.word, row.word + " · " + fmt(row.count)])], selected);
    renderStage();
    if (fillFields) renderSelection(true);
  }

  function setLanguage() {
    formatter = Object.fromEntries([2, 4].map(digits => [digits,
      new Intl.NumberFormat(lang === "ru" ? "ru" : "uz-Latn", { maximumFractionDigits: digits })]));
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(node => { node.textContent = t(node.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    });
    $("languages").setAttribute("aria-label", t("language"));
    $("views").setAttribute("aria-label", t("view"));
    $("theme").setAttribute("aria-label", t("theme"));
    $("theme").title = t("theme");
    $("return").hidden = inFrame;
    renderControls();
    refresh(false, !packing);
    fullLabel();
    say(status);
  }

  function changed(fill = false, repack = true) {
    dirty = true;
    say(storage.status(storeKey) !== "persistent" ? "storage" : null);
    refresh(fill, repack);
  }

  const discard = () => !dirty || window.confirm(t("confirm"));

  function adopt(value, savedId = "") {
    project = value;
    active = savedId;
    selected = "";
    dirty = !savedId;
    say(storage.status(storeKey) !== "persistent" ? "storage" : null);
    renderControls();
    refresh(true);
  }

  function save(duplicate = false) {
    const value = model.validate(project);
    if (!value) { say("badProject"); return; }
    if (duplicate) value.id = newId();
    storeProject(value);
  }

  function storeProject(value) {
    const index = library.findIndex(item => item.id === value.id);
    if (index < 0 && library.length >= 30) { say("libraryLimit"); return; }
    if (index < 0) library.push(value);
    else library[index] = value;
    adopt(model.validate(value), value.id);
    persist();
  }

  function persist() {
    const ok = storage.setItem(storeKey, JSON.stringify({ version: 1, library, active }));
    say(ok ? "saved" : "storage");
  }

  $("new").onclick = () => {
    if (discard()) adopt(makeProject(undefined, { theme: project.settings.theme }));
  };
  $("save").onclick = () => save(false);
  $("duplicate").onclick = () => save(true);
  $("reopen").onchange = event => {
    const item = library.find(value => value.id === event.target.value);
    if (item && discard()) {
      adopt(model.validate(item), item.id);
      persist();
    } else event.target.value = active;
  };
  $("preset").onchange = event => {
    if (event.target.value && discard()) adopt(makeProject(Number(event.target.value), project.settings));
    event.target.value = "";
  };
  $("source").oninput = event => { project.source = event.target.value; dirty = true; };
  $("title").oninput = event => {
    project.title = event.target.value;
    $("visual-title").textContent = project.title;
    const title = $("stage").querySelector("svg title");
    if (title) title.textContent = project.title;
    dirty = true;
  };
  $("count").onclick = () => {
    const words = model.sourceRows(project.source);
    if (!words) { say("tooMany"); return; }
    if (project.words.length && !window.confirm(t("confirm"))) return;
    project.words = words;
    selected = "";
    changed(true);
  };
  $("clear").onclick = () => {
    if (!window.confirm(t("clear") + " · " + t("confirm"))) return;
    project.source = "";
    $("source").value = "";
    project.words = [];
    selected = "";
    changed(true);
  };
  $("text-language").onchange = event => { project.language = event.target.value; changed(true); };
  $("sensitive").onchange = event => { project.sensitive = event.target.checked; changed(true); };
  $("stop").oninput = event => { project.stop = event.target.value; changed(true); };
  $("entry").onchange = event => choose(event.target.value);

  function updateEntry(merge) {
    const row = data.rows.find(item => item.word === selected);
    const target = data.rows.find(item => item.word === $("merge-target").value);
    const word = merge ? target?.word : model.word($("word").value);
    const count = merge ? (row?.count ?? 0) + (target?.count ?? 0) : $("frequency").valueAsNumber;
    const weight = merge ? Math.max(row?.weight ?? 1, target?.weight ?? 1) : $("weight").valueAsNumber;
    if (!word || !model.integer(count, 0, model.maxCount) || !model.integer(weight, 1, 100)) {
      say("badWord");
      return;
    }
    const originals = new Set([...(row?.originals || []), ...(merge ? target.originals : [])]);
    const words = project.words.filter(item => !originals.has(item.word));
    const existing = words.find(item => item.word === word);
    if (existing) {
      const total = existing.count + count;
      if (!model.integer(total, 0, model.maxCount)) { say("badWord"); return; }
      project.words = words.map(item => item === existing
        ? { word, count: total, weight: Math.max(weight, item.weight) } : item);
    } else {
      if (words.length >= model.maxEntries) { say("tooMany"); return; }
      project.words = [...words, { word, count, weight }];
    }
    selected = model.fold(word, project.language, project.sensitive);
    changed(true);
  }

  $("apply").onclick = () => updateEntry(false);
  $("merge").onclick = () => updateEntry(true);
  $("remove").onclick = () => {
    const row = data.rows.find(item => item.word === selected);
    if (!row || !window.confirm(t("remove") + " · " + t("confirm"))) return;
    const originals = new Set(row.originals);
    project.words = project.words.filter(item => !originals.has(item.word));
    selected = "";
    changed(true);
  };

  for (const name of Object.keys(choices)) $(name).onchange = event => {
    project.settings[name] = event.target.value;
    changed(false, name !== "palette");
  };
  for (const name of numbers) $(name).onchange = event => {
    const candidate = model.validSettings({ ...project.settings, [name]: event.target.valueAsNumber });
    if (!candidate) {
      say("badSettings");
      event.target.value = project.settings[name];
      return;
    }
    project.settings = candidate;
    changed();
  };
  document.querySelectorAll("[data-view]").forEach(button => {
    button.onclick = () => { project.settings.view = button.dataset.view; changed(false, false); };
  });

  function fullLabel() {
    const on = document.body.classList.contains("presentation");
    $("full").textContent = t(on ? "exit" : "full");
    $("full").setAttribute("aria-pressed", String(on));
  }

  function presentation(on) {
    document.body.classList.toggle("presentation", on);
    fullLabel();
  }

  $("full").onclick = async () => {
    if (document.body.classList.contains("presentation")) {
      if (document.fullscreenElement) await document.exitFullscreen();
      presentation(false);
    } else {
      presentation(true);
      try { await document.documentElement.requestFullscreen?.(); }
      catch { /* Keep in-page presentation available. */ }
    }
  };
  document.addEventListener("fullscreenchange", () => presentation(Boolean(document.fullscreenElement)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !document.fullscreenElement) presentation(false);
  });
  document.querySelectorAll("[data-lang]").forEach(button => {
    button.onclick = () => { lang = button.dataset.lang; setLanguage(); };
  });
  for (const item of document.querySelectorAll("[data-icon]")) {
    const doc = new DOMParser().parseFromString(window.MathKAAIcons.render(item.dataset.icon)
      .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '), "image/svg+xml");
    item.append(document.importNode(doc.documentElement, true));
  }
  $("theme").onclick = () => applyTheme(project.settings.theme === "dark" ? "light" : "dark", true);

  function applyTheme(theme, local = false) {
    project.settings.theme = theme;
    renderTheme();
    renderStage();
    if (local) dirty = true;
  }

  function imageExport() {
    if (!model.validate(project)) { say("badProject"); return null; }
    const { width, height } = project.settings;
    const root = view.wordCloud(project.settings, packing, project.title, t, fmt);
    return { width, height, svg: new XMLSerializer().serializeToString(root) };
  }

  function download(blob, extension) {
    const url = URL.createObjectURL(blob);
    const link = view.element("a", document.body);
    link.download = "KAABulit-QR-031." + extension;
    link.href = url;
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  $("svg").onclick = () => {
    const result = imageExport();
    if (result) download(new Blob([result.svg], { type: "image/svg+xml;charset=utf-8" }), "svg");
  };
  $("png").onclick = async () => {
    const result = imageExport();
    if (!result) return;
    const url = URL.createObjectURL(new Blob([result.svg], { type: "image/svg+xml" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = view.element("canvas");
      canvas.width = result.width * 3;
      canvas.height = result.height * 3;
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const bytes = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (bytes) download(bytes, "png");
      else say("exportFail");
    } catch { say("exportFail"); }
    finally { URL.revokeObjectURL(url); }
  };
  $("csv").onclick = () => {
    const rows = [[t("word"), t("frequency"), t("relative"), t("percent")], ...data.rows.map(row =>
      [row.word, row.count, Number(row.relative.toFixed(8)), Number(row.percentage.toFixed(6))])];
    download(new Blob([model.csv(rows)], { type: "text/csv;charset=utf-8" }), "csv");
  };
  $("json").onclick = () => {
    const value = model.validate(project);
    if (!value) { say("badProject"); return; }
    const result = { format: "MathKAA.QR-031", version: 1, project: value };
    download(new Blob([JSON.stringify(result, null, 2)], { type: "application/json;charset=utf-8" }), "json");
  };
  $("import").onclick = () => $("file").click();
  $("file").onchange = async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      const value = file.size <= 2000000 ? model.parse(await file.text()) : null;
      if (!value) { say("badImport"); return; }
      if (!discard()) return;
      value.id = newId();
      storeProject(value);
    } catch { say("badImport"); }
  };
  $("print").onclick = () => window.print();

  function finishSend(ok) {
    clearTimeout(timer);
    pending = null;
    $("kaaBoardSend").disabled = false;
    say(ok ? "sent" : "sendFailed");
  }

  $("kaaBoardSend").onclick = () => {
    if (pending) return;
    if (!inFrame || !hosted) { say("sendContext"); return; }
    const payload = imageExport();
    if (!payload) return;
    pending = newId();
    $("kaaBoardSend").disabled = true;
    say("sending");
    parent.postMessage({ type: "KAAQURAL_EXPORT_TO_BOARD", version: 1, requestId: pending,
      toolId: "QR-031", mimeType: "image/svg+xml", ...payload }, location.origin);
    timer = setTimeout(() => finishSend(false), 4000);
  };

  window.addEventListener("message", event => {
    if (!inFrame || event.source !== parent ||
      (hosted ? event.origin !== location.origin : event.origin !== "null")) return;
    const message = event.data;
    if (message?.type === "KAAQURAL_SET_LANG" && languages.includes(message.lang)) {
      lang = message.lang;
      setLanguage();
    } else if (message?.type === "KAAQURAL_THEME" && themes.includes(message.theme)) {
      applyTheme(message.theme);
    } else if (hosted && message?.type === "KAAQURAL_EXPORT_ACK" && pending &&
      message.requestId === pending && typeof message.ok === "boolean") {
      finishSend(message.ok);
    }
  });

  setLanguage();
  renderSelection(true);
  if (storage.status(storeKey) !== "persistent") say("storage");
})();
