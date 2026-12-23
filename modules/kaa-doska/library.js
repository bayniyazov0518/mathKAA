(function () {
  "use strict";

  const folders = { lesson: "kaa-sabaq/lessons/", lab: "kaa-lab/", tool: "kaa-qural/" };
  const probabilityFile = "06/QR-042-probability.html";
  const professionalTools = new Set(["06/QR-041-wheel.html", probabilityFile, "06/QR-045-blocks.html", "06/QR-046-balance.html", "06/QR-047-ornament.html"]);
  let lessons = () => [];

  function packagedPath(kind, path, base, labId) {
    if (!Object.hasOwn(folders, kind) || typeof path !== "string" || !path || path.length > 500) return null;
    try {
      const relative = decodeURIComponent(path).replace(/^\.\//, "");
      if (!/^[\p{L}\p{N} _./(),'’–-]+\.html$/iu.test(relative) || relative.includes("..")
          || relative.split("/").some(part => !part || part === ".")) return null;
      if (kind === "lab") {
        const number = /^(?:modules\/kaa-lab\/\d{2}-[a-z-]+\/LAB-(\d{3})-[a-z0-9-]+|labs\/lab_(\d{3}))\.html$/.exec(relative);
        if (!number) return null;
        const id = `LAB-${number[1] || number[2]}`;
        if (labId !== undefined && labId !== id) return null;
        const entry = window.CentralLabRegistry?.getPackagedLab(id);
        if (typeof entry?.file !== "string" || entry.file.replace(/^\.\//, "") !== relative) return null;
        const root = new URL("./", base);
        if (!["http:", "https:", "file:"].includes(root.protocol)) return null;
        const url = new URL(relative, root);
        return url.origin === root.origin && url.href.startsWith(root.href) ? url : null;
      }
      const root = new URL("modules/" + folders[kind], base);
      let name = relative;
      if (name.startsWith("modules/" + folders[kind])) name = name.slice(("modules/" + folders[kind]).length);
      else if (kind === "lesson" && name.startsWith("lessons/")) name = name.slice(8);
      else if (kind !== "tool") return null;
      if (kind === "tool" && !/^\d{2}\/QR-\d{3}\.html$/.test(name) && !professionalTools.has(name)) return null;
      const url = new URL(name, root);
      return url.origin === root.origin && url.href.startsWith(root.href) ? url : null;
    } catch { return null; }
  }

  const label = (entry, lang) => typeof entry.title === "string" ? entry.title : entry.title?.[lang] || entry.title?.kaa || entry.id;
  const key = entry => entry.kind + ":" + entry.id;
  const fold = value => value.normalize("NFC").toLowerCase().replace(/[’‘ʻʼ]/g, "'");
  const validId = id => typeof id === "string" && /^[\p{L}\p{N}_.:-]{1,128}$/u.test(id);

  function catalog(lang, base) {
    const result = new Map();
    function add(kind, entry, path, notes = []) {
      if (!validId(entry.id)) return;
      const url = packagedPath(kind, path, base, entry.id);
      if (!url && !notes.length) return;
      if (url && kind === "tool" && path === probabilityFile && ["dice", "coin"].includes(entry.initialMode)) {
        url.searchParams.set("mode", entry.initialMode);
      }
      const item = { kind, id: entry.id, title: label(entry, lang), url, notes };
      result.set(key(item), item);
    }
    for (const lesson of lessons()) add("lesson", lesson, lesson.file, lesson.notes);
    // The packaged registry supplies runnable files. Admin overrides never supply an iframe URL.
    for (const lab of window.KAALabCatalog150?.LABS_150 || []) {
      if (lab.status === "active") add("lab", lab, lab.file);
    }
    for (const tool of window.KAA_TOOLS || []) {
      if (tool.status === "active") add("tool", tool, tool.file);
    }
    return result;
  }

  function create(tr, actions) {
    const get = name => document.getElementById("eboard" + name);
    const panel = get("Library");
    const find = get("LibrarySearch"), filter = get("LibraryFilter"), results = get("LibraryResults");
    const pinned = get("LibraryPinned"), frame = get("LibraryFrame"), material = get("LibraryMaterial");
    const title = get("LibraryTitle"), state = get("LibraryStatus"), excerpt = get("LibraryExcerpt");
    const tabLink = get("LibraryTabLink");
    const openButton = get("LibraryOpen");
    let entries = new Map(), selected, viewing, lastPage, request, message = "";
    const t = key => tr("eboard." + key);
    const language = () => ["kaa", "uz", "ru"].includes(document.documentElement.lang) ? document.documentElement.lang : "kaa";
    const theme = () => document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const category = kind => t({ lab: "libraryLab", lesson: "libraryLesson", tool: "libraryTool" }[kind]);
    const resources = () => actions.page().resources || [];

    function status(value = "") {
      message = value;
      state.textContent = value ? t(value) : "";
    }

    function button(text, handler, glyph, value) {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "btn btn-sm btn-outline";
      node.textContent = text;
      window.KAADoskaWorkspaceUI.icon(node, glyph);
      if (value) node.dataset.ebResource = value;
      node.addEventListener("click", handler);
      return node;
    }

    function unmount() {
      request?.abort();
      request = null;
      selected = viewing = undefined;
      frame.hidden = true;
      frame.removeAttribute("src");
      material.replaceChildren();
      excerpt.hidden = true;
      tabLink.hidden = true;
      tabLink.removeAttribute("href");
      title.textContent = "";
      status();
    }

    function syncFrame() {
      const local = entries.get(selected);
      if (local?.url?.protocol === "file:" && !tabLink.hidden) tabLink.href = moduleUrl(local).href;
      const item = entries.get(viewing);
      if (!item || !frame.hasAttribute("src")) return;
      // A sandboxed document has an opaque origin. Send only presentation preferences.
      if (item.kind === "tool") {
        frame.contentWindow?.postMessage({ type: "KAAQURAL_THEME", theme: theme() }, "*");
        frame.contentWindow?.postMessage({ type: "KAAQURAL_SET_LANG", lang: language() }, "*");
      } else if (item.kind === "lab") {
        frame.contentWindow?.postMessage({ type: "setTheme", theme: theme() }, "*");
        frame.contentWindow?.postMessage({ type: "setLang", lang: language() }, "*");
      }
    }

    function moduleUrl(item) {
      const url = new URL(item.url);
      url.searchParams.set("lang", language());
      url.searchParams.set("theme", theme());
      return url;
    }

    function notes(item) {
      title.textContent = item.title;
      material.replaceChildren(...item.notes.map(value => {
        const p = document.createElement("p");
        p.textContent = value;
        return p;
      }));
      excerpt.hidden = !item.notes.length;
      frame.title = item.title;
    }

    async function open(item) {
      const id = key(item);
      if (selected === id) return;
      unmount();
      selected = id;
      notes(item);
      if (!item.url) return;
      if (item.url.protocol === "file:") {
        tabLink.href = moduleUrl(item).href;
        tabLink.hidden = false;
        status("libraryFileNotice");
        return;
      }
      const controller = request = new AbortController();
      status("libraryLoading");
      try {
        const url = new URL(item.url);
        if (url.protocol !== "file:") {
          const response = await fetch(url, { method: "HEAD", signal: controller.signal, redirect: "error" });
          if (!response.ok) throw new Error("File unavailable");
        }
        if (request !== controller) return;
        viewing = id;
        frame.src = moduleUrl(item).href;
        frame.hidden = false;
      } catch {
        if (request === controller) {
          selected = undefined;
          status("libraryUnavailable");
        }
      }
    }
    frame.addEventListener("load", () => {
      if (!viewing || frame.hidden) return;
      status();
      syncFrame();
    });
    window.addEventListener("message", event => {
      if (!panel.open || frame.hidden || event.source !== frame.contentWindow || event.origin !== "null") return;
      const item = entries.get(viewing);
      if (item?.kind === "lab" && event.data?.type === "returnToOrigin" && event.data.labId === item.id) {
        panel.close();
      }
    });

    function group() {
      const page = actions.page().id;
      if (lastPage !== page) {
        lastPage = page;
        unmount();
      }
      const list = resources();
      get("LibraryCount").textContent = list.length ? String(list.length) : "";
      if (!panel.open) return;
      pinned.replaceChildren(...list.map(ref => {
        const entry = entries.get(key(ref));
        const row = document.createElement("li");
        if (entry) row.append(button(entry.title, () => open(entry), "external", key(entry)));
        else row.append(document.createTextNode(t("libraryUnavailable") + " · " + ref.id));
        const remove = button(t("libraryRemove"), () => {
          if (selected === key(ref)) unmount();
          actions.change(list.filter(item => key(item) !== key(ref)));
        }, "minus");
        row.append(remove);
        return row;
      }));
      search();
    }

    function search() {
      const query = fold(find.value.trim());
      const list = resources();
      const matches = [...entries.values()].filter(item =>
        (!filter.value || item.kind === filter.value) && fold(item.id + " " + item.title).includes(query));
      results.replaceChildren(...matches.map(item => {
        const row = document.createElement("li");
        const added = list.some(value => key(value) === key(item));
        const action = button((added ? t("libraryView") : t("libraryInsert")) + " · " + item.title, () => {
          if (!added) {
            if (list.length >= 200) { status("libraryLimit"); return; }
            actions.change([...resources(), { kind: item.kind, id: item.id }]);
          }
          open(item);
          title.focus();
        }, added ? "external" : "add", key(item));
        const type = document.createElement("small");
        type.textContent = category(item.kind);
        row.append(action, type);
        return row;
      }));
      get("LibraryEmpty").hidden = matches.length > 0;
    }

    function localize() {
      const current = filter.value;
      entries = catalog(language(), document.baseURI);
      filter.replaceChildren(new Option(t("libraryAll"), ""), ...Object.keys(folders)
        .filter(kind => [...entries.values()].some(entry => entry.kind === kind)).map(kind => new Option(category(kind), kind)));
      filter.value = current;
      find.placeholder = t("librarySearch");
      if (selected && entries.has(selected)) notes(entries.get(selected));
      else if (selected) unmount();
      status(message);
      syncFrame();
      group();
    }

    openButton.addEventListener("click", () => {
      panel.showModal();
      localize();
      find.focus();
    });
    get("LibraryClose").addEventListener("click", () => panel.close());
    panel.addEventListener("close", () => openButton.focus());
    find.addEventListener("input", search);
    filter.addEventListener("change", search);
    excerpt.addEventListener("click", () => {
      const item = entries.get(selected);
      if (!item?.notes.length) return;
      actions.excerpt(item.title, item.notes[0]);
      panel.close();
    });
    new MutationObserver(() => {
      if (!document.getElementById("section-eboard").classList.contains("active")) {
        if (panel.open) panel.close();
        unmount();
      }
    }).observe(document.getElementById("section-eboard"), { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(syncFrame).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    group();
    return { update: group, localize };
  }

  window.KAADoskaLibrary = { create, packagedPath, validId, configure(provider) { lessons = provider; } };
})();
