(function () {
  "use strict";

  const data = window.KAADoskaData;
  const geo = window.KAADoskaGeometry;

  function create(board, tr, actions) {
    const get = id => document.getElementById(id);
    const root = get("eboardShell");
    const pageSelect = get("eboardPageSelect");
    const name = get("eboardPageName");
    const menu = get("eboardPageMenu");
    const properties = get("eboardProperties");
    const lock = properties.querySelector('[data-eb-object="lock"]');
    const pageButtons = [...root.querySelectorAll("[data-eb-page]")];
    const objectButtons = [...properties.querySelectorAll("[data-eb-object]")];
    const inputs = {
      color: get("eboardObjectColor"),
      size: get("eboardObjectSize"),
      scale: get("eboardObjectScale"),
      angle: get("eboardObjectAngle")
    };
    let pageSignature;
    let shownPage;
    let shownObject;
    const pageName = (page, index) => page.name || tr("eboard.pageDefault").replace("{n}", index + 1);

    function label(el, text) {
      el.setAttribute("aria-label", text);
      el.title = text;
    }

    function icon(el) {
      if (el.querySelector("svg")) el.querySelector("svg").remove();
      el.insertAdjacentHTML("afterbegin", window.MathKAAIcons.render("board-" + el.dataset.ebIcon));
    }

    function update() {
      const { pages, page } = board;
      const index = pages.indexOf(page);
      const labels = pages.map(pageName);
      const signature = JSON.stringify([pages.map(page => page.id), labels]);
      if (pageSignature !== signature) {
        pageSignature = signature;
        pageSelect.replaceChildren(...pages.map((item, index) => new Option(labels[index], item.id)));
      }
      pageSelect.value = page.id;
      if (shownPage !== page || document.activeElement !== name) name.value = page.name;
      shownPage = page;
      name.placeholder = labels[index];
      for (const btn of pageButtons) {
        const action = btn.dataset.ebPage;
        btn.disabled = ((action === "previous" || action === "earlier") && index === 0)
          || ((action === "next" || action === "later") && index === pages.length - 1)
          || (action === "delete" && pages.length === 1);
      }
      get("eboardZoomValue").textContent = Math.round(page.viewport.zoom * 100) + "%";
      const obj = actions.selected();
      properties.hidden = !obj;
      if (!obj) {
        shownObject = null;
        return;
      }
      const pose = geo.pose(obj);
      const values = { color: obj.color, size: obj.size, scale: Math.round(pose.scale * 100),
        angle: Math.round(pose.angle * 180 / Math.PI) };
      for (const [key, input] of Object.entries(inputs)) {
        input.disabled = Boolean(obj.locked || (obj.type === "image" && ["color", "size"].includes(key)));
        if (shownObject !== obj || document.activeElement !== input) input.value = values[key];
      }
      shownObject = obj;
      for (const btn of objectButtons) btn.disabled = Boolean(obj.locked && btn !== lock);
      const lockIcon = obj.locked ? "unlock" : "lock";
      if (lock.dataset.ebIcon !== lockIcon) {
        lock.dataset.ebIcon = lockIcon;
        icon(lock);
      }
      label(lock, tr(obj.locked ? "eboard.unlock" : "eboard.lock"));
      lock.setAttribute("aria-pressed", String(Boolean(obj.locked)));
    }

    function localize() {
      for (const el of root.querySelectorAll("[data-eb-label]")) label(el, tr(el.dataset.ebLabel));
      for (const el of root.querySelectorAll(".eboard-header button[data-i18n]")) label(el, tr(el.dataset.i18n));
      for (const btn of root.querySelectorAll("[data-eb-tool]")) {
        label(btn, tr(btn.querySelector("[data-i18n]").dataset.i18n));
      }
      update();
    }

    function changePage(action, confirmedPage) {
      const { pages, page } = board;
      const index = pages.indexOf(page);
      const delta = ["previous", "earlier"].includes(action) ? -1 : 1;
      const adjacent = pages[index + delta];
      if (["previous", "next"].includes(action)) {
        if (adjacent) actions.navigate(adjacent.id);
        return;
      }
      if (action === "delete") {
        if (pages.length === 1) return;
        if (!confirmedPage) {
          actions.confirm("eboard.pageDeleteConfirm", "eboard.delete", () => changePage(action, page));
          return;
        }
        if (confirmedPage !== page) return;
      }
      actions.resetSession();
      const next = [...pages];
      let id = page.id;
      if (action === "add" || action === "duplicate") {
        const created = action === "add" ? data.newPage() : {
          ...page, id: data.id(), name: tr("eboard.pageCopy").replace("{name}", pageName(page, index)).slice(0, 80),
          objects: [...page.objects], viewport: { ...page.viewport }
        };
        id = created.id;
        next.splice(index + 1, 0, created);
        menu.open = false;
      } else if (action === "delete") {
        next.splice(index, 1);
        id = next[Math.min(index, next.length - 1)].id;
        menu.open = false;
      } else if (adjacent) {
        [next[index], next[index + delta]] = [next[index + delta], next[index]];
      } else {
        return;
      }
      board.changePages(next, id);
    }

    pageSelect.addEventListener("change", () => actions.navigate(pageSelect.value));
    name.addEventListener("change", () => {
      const value = name.value.trim();
      if (value !== board.page.name) board.patch({ name: value });
    });
    name.addEventListener("keydown", e => {
      if (e.key === "Enter") name.blur();
    });
    pageButtons.forEach(btn => btn.addEventListener("click", () => changePage(btn.dataset.ebPage)));
    objectButtons.forEach(btn => btn.addEventListener("click", () => actions.object(btn.dataset.ebObject)));
    root.querySelectorAll("[data-eb-zoom]").forEach(btn => btn.addEventListener("click", () => {
      const direction = btn.dataset.ebZoom;
      if (direction === "reset") actions.resetViewport();
      else actions.zoom(direction === "in" ? 1.25 : 0.8);
    }));
    for (const [key, input] of Object.entries(inputs)) {
      input.addEventListener("change", () => {
        const object = actions.selected();
        if (!object || object.locked) return;
        if (key === "color") {
          actions.modify({ color: input.value });
          return;
        }
        const value = input.valueAsNumber;
        if (!Number.isFinite(value)) {
          input.blur();
          update();
          return;
        }
        const bounded = geo.clamp(value, Number(input.min), Number(input.max));
        if (key === "size") actions.modify({ size: bounded });
        else actions.modify({ pose: { ...geo.pose(object), [key]: key === "angle" ? bounded * Math.PI / 180 : bounded / 100 } });
      });
    }
    root.querySelectorAll("[data-eb-icon]").forEach(icon);
    return { update, localize, changePage };
  }

  window.KAADoskaWorkspaceUI = { create };
})();
