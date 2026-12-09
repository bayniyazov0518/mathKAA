(function () {
  "use strict";

  const key = "mathkaa.kaadoska";
  const version = 4;
  const modes = ["white", "grid", "axes", "dark"];
  const defaultViewport = { x: 0, y: 0, zoom: 1 };
  let sequence = 0;
  let lastValidSave;

  function id() {
    return window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${++sequence}`;
  }

  function newPage() {
    return { id: id(), name: "", bgMode: "grid", objects: [], snapshot: null,
      resources: [], answer: "", viewport: { ...defaultViewport } };
  }

  function point(p) {
    return p && Number.isFinite(p.x) && Number.isFinite(p.y);
  }

  function validObject(obj) {
    if (!obj || typeof obj.color !== "string" || !/^#[\da-f]{6}$/i.test(obj.color)
        || !Number.isFinite(obj.size) || obj.size < 2 || obj.size > 14) return false;
    if (obj.pose && (!point(obj.pose) || !Number.isFinite(obj.pose.angle)
        || !Number.isFinite(obj.pose.scale) || !(obj.pose.scale >= 0.1 && obj.pose.scale <= 12))) return false;
    if (obj.protectedIds && (!Array.isArray(obj.protectedIds)
        || !obj.protectedIds.every(id => typeof id === "string"))) return false;
    switch (obj.type) {
      case "stroke":
      case "erase":
      case "polygon":
        return Array.isArray(obj.points) && obj.points.length > 0
          && obj.points.every(p => point(p) && (p.pressure === undefined
            || (typeof p.pressure === "number" && p.pressure >= 0 && p.pressure <= 1)));
      case "line":
      case "vector":
      case "circle":
      case "rect":
      case "triangle":
        return [obj.x1, obj.y1, obj.x2, obj.y2].every(Number.isFinite);
      case "text":
        return point(obj) && typeof obj.text === "string";
      case "construction": {
        const n = obj.kind === "point" ? 1 : ["angle", "sector", "angleGuide"].includes(obj.kind) ? 3 : 2;
        return window.KAADoskaConstructions.kinds.includes(obj.kind) && Array.isArray(obj.points)
          && obj.points.length === n && obj.points.every(point)
          && (!["parallel", "perpendicular"].includes(obj.kind) || Number.isFinite(obj.direction))
          && (obj.yaw === undefined || Number.isFinite(obj.yaw));
      }
      case "formula":
        return point(obj) && window.KAADoskaFormulas.valid(obj.formula);
      case "image":
        return point(obj) && [obj.width, obj.height].every(n => Number.isFinite(n) && n > 0 && n <= 16000)
          && Boolean(window.KAADoskaFiles?.rasterSource(obj.src));
      case "graph":
        return Number.isInteger(obj.labelOffset)
          && (obj.parameters === undefined || (obj.parameters && ["a", "b", "c"].every(key =>
            Number.isFinite(obj.parameters[key]) && Math.abs(obj.parameters[key]) <= 20)))
          && Boolean(window.KAADoskaMath.compile(obj.expr, obj.parameters));
      default:
        return false;
    }
  }

  function validContent(page) {
    if (!page || !modes.includes(page.bgMode) || !Array.isArray(page.objects)
        || !page.objects.every(validObject)) return false;
    if (page.answer !== undefined && (typeof page.answer !== "string" || page.answer.length > 400)) return false;
    if (page.resources !== undefined) {
      if (!Array.isArray(page.resources) || page.resources.length > 200 || !page.resources.every(item =>
        item && Object.keys(item).length === 2 && ["lesson", "lab", "tool"].includes(item.kind)
        && typeof item.id === "string" && /^[\p{L}\p{N}_.:-]{1,128}$/u.test(item.id))) return false;
      if (new Set(page.resources.map(item => item.kind + ":" + item.id)).size !== page.resources.length) return false;
    }
    const snapshot = page.snapshot;
    return snapshot === null || (snapshot && typeof snapshot.src === "string"
      && typeof snapshot.title === "string"
      && [snapshot.width, snapshot.height].every(n => Number.isFinite(n) && n > 0));
  }

  function uniqueIds(items) {
    const ids = items.map(item => item.id);
    return ids.every(value => typeof value === "string" && value.length)
      && new Set(ids).size === ids.length;
  }

  function migrate(saved) {
    if (saved?.version === 1 && validContent(saved)) {
      const page = {
        ...newPage(), bgMode: saved.bgMode, snapshot: saved.snapshot,
        objects: saved.objects.map((obj, index) => ({ ...obj, id: `legacy-${index}` }))
      };
      return { pages: [page], activeId: page.id };
    }
    if (![2, 3, version].includes(saved?.version) || !Array.isArray(saved.pages) || !saved.pages.length
        || !saved.pages.every(page => validContent(page) && typeof page.name === "string"
          && point(page.viewport) && typeof page.viewport.zoom === "number"
          && Math.abs(page.viewport.x) <= 1e6 && Math.abs(page.viewport.y) <= 1e6
          && page.viewport.zoom >= 0.25 && page.viewport.zoom <= 4 && uniqueIds(page.objects))
        || !uniqueIds(saved.pages) || !saved.pages.some(page => page.id === saved.activeId)) return null;
    return { pages: saved.pages, activeId: saved.activeId };
  }

  function load() {
    try {
      const stored = window.localStorage.getItem(key);
      const book = migrate(JSON.parse(stored));
      if (book) lastValidSave = stored;
      return book;
    } catch {
      return null;
    }
  }

  function save({ pages, activeId }) {
    try {
      const current = window.localStorage.getItem(key);
      // Preserve an unreadable or newer workspace for recovery.
      if (current !== null && current !== lastValidSave && !migrate(JSON.parse(current))) return;
      const serialized = JSON.stringify({ version, pages, activeId });
      if (current !== serialized) window.localStorage.setItem(key, serialized);
      lastValidSave = serialized;
      return true;
    } catch {
      // A blocked or full store leaves the last successful save intact.
      return false;
    }
  }

  function recoverable() {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null || raw === lastValidSave) return null;
      try { return migrate(JSON.parse(raw)) ? null : raw; }
      catch { return raw; }
    } catch { return null; }
  }

  function recover(raw, { pages, activeId }) {
    try {
      if (raw === null || recoverable() !== raw) return false;
      const next = JSON.stringify({ version, pages, activeId });
      window.localStorage.setItem(key, next);
      lastValidSave = next;
      return true;
    } catch { return false; }
  }

  function project(book) {
    return JSON.stringify({ kind: "KAADoska", version, pages: book.pages, activeId: book.activeId });
  }

  function importProject(raw) {
    if (typeof raw !== "string" || raw.length > 64_000_000) return null;
    try {
      const source = JSON.parse(raw);
      if (source?.kind !== undefined && source.kind !== "KAADoska") return null;
      const book = migrate(source);
      if (!book || book.pages.some(page => page.snapshot && !window.KAADoskaFiles?.rasterSource(page.snapshot.src))) {
        return null;
      }
      return book;
    } catch {
      return null;
    }
  }

  function history(onChange) {
    const done = [];
    const undone = [];
    return {
      run(command) {
        command.apply();
        done.push(command);
        undone.length = 0;
        onChange();
      },
      undo() {
        if (!done.length) return;
        const command = done.pop();
        command.revert();
        undone.push(command);
        onChange();
      },
      redo() {
        if (!undone.length) return;
        const command = undone.pop();
        command.apply();
        done.push(command);
        onChange();
      },
      get undoCount() { return done.length; },
      get redoCount() { return undone.length; }
    };
  }

  function workspace(restored, onChange) {
    const first = restored?.pages[0] || newPage();
    let pages = restored?.pages || [first];
    let activeId = restored?.activeId || first.id;
    const commands = history(onChange);
    const active = () => pages.find(page => page.id === activeId);
    return {
      history: commands,
      get pages() { return pages; },
      get activeId() { return activeId; },
      get page() { return active(); },
      navigate(id) {
        if (id === activeId || !pages.some(page => page.id === id)) return;
        activeId = id;
        onChange();
      },
      setViewport(viewport, persist = true) {
        active().viewport = viewport;
        if (persist) save(this);
      },
      patch(next, page = active()) {
        if (!pages.includes(page)) return;
        const previous = Object.fromEntries(Object.keys(next).map(key => [key, page[key]]));
        commands.run({
          apply() { Object.assign(page, next); activeId = page.id; },
          revert() { Object.assign(page, previous); activeId = page.id; }
        });
      },
      changePages(next, id) {
        const previous = pages;
        const previousId = activeId;
        commands.run({
          apply() { pages = next; activeId = id; },
          revert() { pages = previous; activeId = previousId; }
        });
      }
    };
  }

  window.KAADoskaData = { modes, id, newPage, defaultViewport, migrate, load, save,
    history, workspace, project, importProject, recoverable, recover };
})();
