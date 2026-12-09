(function () {
  "use strict";

  const key = "mathkaa.kaadoska";
  const version = 1;
  const modes = ["white", "grid", "axes", "dark"];

  function validObject(obj) {
    if (!obj || typeof obj.color !== "string" || !/^#[\da-f]{6}$/i.test(obj.color)
        || !Number.isFinite(obj.size) || obj.size < 2 || obj.size > 14) return false;
    const point = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
    switch (obj.type) {
      case "stroke":
      case "erase":
      case "polygon":
        return Array.isArray(obj.points) && obj.points.length > 0 && obj.points.every(point);
      case "line":
      case "vector":
      case "circle":
      case "rect":
      case "triangle":
        return [obj.x1, obj.y1, obj.x2, obj.y2].every(Number.isFinite);
      case "text":
        return point(obj) && typeof obj.text === "string";
      case "graph":
        return Number.isInteger(obj.labelOffset) && Boolean(window.KAADoskaMath.compile(obj.expr));
      default:
        return false;
    }
  }

  function load() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(key));
      if (!saved || saved.version !== version || !modes.includes(saved.bgMode)
          || !Array.isArray(saved.objects) || !saved.objects.every(validObject)) return null;
      const snapshot = saved.snapshot;
      if (snapshot !== null && (!snapshot || typeof snapshot.src !== "string"
          || typeof snapshot.title !== "string"
          || ![snapshot.width, snapshot.height].every(n => Number.isFinite(n) && n > 0))) return null;
      return { bgMode: saved.bgMode, objects: saved.objects, snapshot };
    } catch {
      return null;
    }
  }

  function save({ bgMode, objects, snapshot }) {
    try {
      window.localStorage.setItem(key, JSON.stringify({ version, bgMode, objects, snapshot }));
    } catch {
      // A blocked or full store leaves the last successful save intact.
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

  window.KAADoskaData = { modes, load, save, history };
})();
