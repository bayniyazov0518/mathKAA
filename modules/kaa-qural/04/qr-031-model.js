/* QR-031 Unicode analysis, project validation and deterministic placement. */
(function (root) {
  "use strict";

  const maxCount = 1000000;
  const maxEntries = 1500;
  const maxSource = 80000;
  const maxWord = 256;
  const maxCloud = 150;
  const layouts = ["rectangle", "circle", "ellipse", "plus", "pi"];
  const palettes = ["mathkaa", "ocean", "warm"];
  const fonts = ["sans", "serif", "mono"];
  const defaults = { shape: "ellipse", palette: "mathkaa", font: "sans", orientation: "mixed",
    min: 19, max: 78, width: 760, height: 440, seed: 31, view: "cloud", theme: "light" };
  const languageCodes = ["kaa", "uz", "ru"];
  const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
  const key = value => typeof value === "string" && /^[a-z0-9-]{1,80}$/i.test(value);
  const safeText = (value, max) => typeof value === "string" && value.length <= max &&
    !/[\x00-\x08\x0b-\x0c\x0e-\x1f\uD800-\uDFFF\uFFFE\uFFFF]/u.test(value);
  const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  const baseLetter = String.raw`(?:[oOgG]ʻ|(?!ʻ)[\p{L}\p{N}])`;
  const segment = baseLetter + String.raw`(?:(?!ʻ)[\p{L}\p{N}\p{M}]|(?<=[oOgG])ʻ)*`;
  const alphabet = new RegExp(segment + "(?:[ʻ-]" + segment + ")*", "gu");

  function tokenize(source) {
    const normalized = source.normalize("NFC").replace(/['’‘ʼʻ\u0060]/gu, "ʻ");
    return [...normalized.matchAll(alphabet)].map(match => match[0]);
  }

  function word(source) {
    if (!safeText(source, maxWord) || !source.trim()) return null;
    const normalized = source.trim().normalize("NFC").replace(/['’‘ʼʻ\u0060]/gu, "ʻ");
    const [first] = tokenize(normalized);
    return first === normalized ? first : null;
  }

  function fold(value, language, sensitive) {
    if (sensitive) return value;
    // Karakalpak Latin pairs the dotless lowercase ı with uppercase Í.
    if (language === "kaa") return value.replaceAll("Í", "ı").replaceAll("İ", "i").toLowerCase();
    return value.toLowerCase().normalize("NFC");
  }

  function sourceRows(source) {
    if (!safeText(source, maxSource)) return null;
    const counts = new Map();
    for (const term of tokenize(source)) {
      if (term.length > maxWord) return null;
      counts.set(term, (counts.get(term) || 0) + 1);
      if (counts.size > maxEntries) return null;
    }
    return [...counts].map(([word, count]) => ({ word, count, weight: 1 }));
  }

  function analysis(project) {
    const group = value => fold(value, project.language, project.sensitive);
    const stop = new Set(tokenize(project.stop).map(group));
    const groups = new Map();
    let ignored = 0;
    for (const item of project.words) {
      const term = group(item.word);
      if (stop.has(term)) { ignored += item.count; continue; }
      const row = groups.get(term) || { word: term, count: 0, weight: 1, originals: [] };
      row.count += item.count;
      row.weight = Math.max(row.weight, item.weight);
      row.originals.push(item.word);
      groups.set(term, row);
    }
    const rows = [...groups.values()].sort((a, b) => b.count - a.count || b.weight - a.weight || order(a.word, b.word));
    const total = rows.reduce((sum, row) => sum + row.count, 0);
    for (const row of rows) {
      row.relative = total ? row.count / total : 0;
      row.percentage = row.relative * 100;
    }
    const max = rows[0]?.count || 0;
    return { rows, total, ignored, modes: max ? rows.filter(row => row.count === max).map(row => row.word) : [] };
  }

  function fontSize(count, maximum, minimumSize, maximumSize) {
    if (maximum <= 1) return minimumSize;
    return minimumSize + (maximumSize - minimumSize) * (count / maximum);
  }

  function validSettings(value) {
    if (!value || !layouts.includes(value.shape) || !palettes.includes(value.palette) ||
        !fonts.includes(value.font) || !["horizontal", "mixed"].includes(value.orientation) ||
        !["cloud", "table", "bars"].includes(value.view) || !["light", "dark"].includes(value.theme) ||
        !integer(value.min, 12, 96) || !integer(value.max, value.min + 1, 144) ||
        !integer(value.width, 320, 1200) || !integer(value.height, 240, 800) ||
        !integer(value.seed, 0, 4294967295)) return null;
    return Object.fromEntries(Object.keys(defaults).map(name => [name, value[name]]));
  }

  function validate(value) {
    if (!value || !key(value.id) || !safeText(value.title, 100) || !value.title.trim() ||
        /[\r\n\t]/u.test(value.title) || !safeText(value.source, maxSource) || !safeText(value.stop, 3000) ||
        !languageCodes.includes(value.language) || typeof value.sensitive !== "boolean" ||
        !Array.isArray(value.words) || value.words.length > maxEntries) return null;
    const settings = validSettings(value.settings);
    if (!settings) return null;
    const terms = new Set();
    const words = [];
    for (const entry of value.words) {
      if (!entry) return null;
      const term = word(entry.word);
      if (!term || terms.has(term) || !integer(entry.count, 0, maxCount) || !integer(entry.weight, 1, 100)) return null;
      terms.add(term);
      words.push({ word: term, count: entry.count, weight: entry.weight });
    }
    const { id, title, source, stop, language, sensitive } = value;
    return { id, title, source, stop, language, sensitive, words, settings };
  }

  function parse(source) {
    try {
      const value = JSON.parse(source);
      return value?.format === "MathKAA.QR-031" && value.version === 1 ? validate(value.project) : null;
    } catch {
      return null;
    }
  }

  function csv(rows) {
    return "\uFEFF" + rows.map(row => row.map(value => {
      let cell = String(value ?? "");
      if (typeof value === "string" && (/^[\s\uFEFF]*[=+\-@＝＋－＠]/u.test(cell) || /^[\t\r\n]/u.test(cell))) cell = "'" + cell;
      return '"' + cell.replaceAll('"', '""') + '"';
    }).join(",")).join("\r\n") + "\r\n";
  }

  const bounds = (x, y, width, height) => ({ left: x, top: y, right: x + width, bottom: y + height });
  const contains = (outer, inner) => inner.left >= outer.left && inner.top >= outer.top &&
    inner.right <= outer.right && inner.bottom <= outer.bottom;
  const intersects = (a, b) => a.left < b.right && a.right > b.left &&
    a.top < b.bottom && a.bottom > b.top;

  function shapeRects(shape, w, h) {
    if (shape === "plus") return [bounds(w * .08, h * .33, w * .84, h * .34),
      bounds(w * .34, h * .06, w * .32, h * .88)];
    if (shape === "pi") return [bounds(w * .10, h * .08, w * .80, h * .27),
      bounds(w * .18, h * .08, w * .24, h * .83), bounds(w * .58, h * .08, w * .24, h * .83)];
    return [bounds(12, 12, w - 24, h - 24)];
  }

  function boundary(shape, width, height) {
    if (shape === "circle" || shape === "ellipse") {
      const rx = (shape === "circle" ? Math.min(width, height) : width) / 2 - 12;
      const ry = height / 2 - 12;
      const limit = shape === "circle" ? rx : ry;
      return box => [box.left, box.right].every(x => [box.top, box.bottom].every(y =>
        ((x - width / 2) / rx) ** 2 + ((y - height / 2) / limit) ** 2 <= 1));
    }
    const rects = shapeRects(shape, width, height);
    return box => rects.some(rect => contains(rect, box));
  }

  function random(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function layout(rows, settings, measure) {
    const { width, height, seed, min, max, shape, orientation } = settings;
    const fits = boundary(shape, width, height);
    const randomValue = random(seed);
    const points = [];
    const step = 9;
    for (let y = height % step / 2; y <= height; y += step) {
      for (let x = width % step / 2; x <= width; x += step) {
        const score = ((x - width / 2) / width) ** 2 + ((y - height / 2) / height) ** 2 + randomValue() * .013;
        points.push({ x, y, score });
      }
    }
    points.sort((a, b) => a.score - b.score);
    const placed = [];
    const omitted = [];
    const maximum = rows.reduce((value, row) => Math.max(value, row.count), 0);
    const bucket = 36;
    const occupied = new Map();
    function cells(box, callback) {
      for (let i = Math.floor(box.left / bucket); i <= Math.floor(box.right / bucket); i++) {
        for (let j = Math.floor(box.top / bucket); j <= Math.floor(box.bottom / bucket); j++) {
          if (callback(i + ":" + j)) return true;
        }
      }
      return false;
    }
    const sorted = [...rows].sort((a, b) => b.count - a.count || b.weight - a.weight || order(a.word, b.word));
    for (const [index, row] of sorted.entries()) {
      if (!row.count) { omitted.push({ ...row, reason: "zero" }); continue; }
      if (index >= maxCloud) { omitted.push({ ...row, reason: "limit" }); continue; }
      const size = fontSize(row.count, maximum, min, max);
      const glyph = measure(row.word, size, settings.font);
      const angles = orientation === "horizontal" ? [0] : randomValue() < .30 ? [-90, 0] : [0, -90];
      const gap = 3;
      let placement;
      for (const angle of angles) {
        const w = (angle ? glyph.height : glyph.width) + gap * 2;
        const h = (angle ? glyph.width : glyph.height) + gap * 2;
        if (w > width || h > height) continue;
        for (const { x, y } of points) {
          const box = bounds(x - w / 2, y - h / 2, w, h);
          if (!fits(box) || cells(box, cell => occupied.get(cell)?.some(old => intersects(old, box)))) continue;
          placement = { ...row, x, y, angle, size, glyph, box, colorIndex: index };
          cells(box, cell => {
            if (!occupied.has(cell)) occupied.set(cell, []);
            occupied.get(cell).push(box);
          });
          break;
        }
        if (placement) break;
      }
      if (placement) placed.push(placement);
      else omitted.push({ ...row, reason: "noFit" });
    }
    return { placed, omitted };
  }

  root.KAABulitModel = { maxCount, maxEntries, maxSource, maxWord, maxCloud, layouts, palettes, fonts, defaults,
    integer, word, tokenize, fold, sourceRows, analysis, fontSize, validate, validSettings, parse, csv,
    layout, bounds, contains, intersects, boundary, shapeRects };
})(globalThis);
