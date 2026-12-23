/**
 * Juldızlı grafik: pure maths, shared by the game page and tests/oyin-grafik.mjs.
 * Board coordinates: 40 board units per y unit; x runs over the full width of the board.
 */
(function (root) {
  "use strict";

  const W = 640, H = 480, UNIT = 40, Y_MAX = 6;
  const EPS = 1e-6;

  function value(type, p, x) {
    switch (type) {
      case "linear": return p.k * x + p.b;
      case "vertex": return p.a * (x - p.m) ** 2 + p.n;
      case "zeros": return p.a * (x - p.p) * (x - p.q);
      case "exponent": return p.a ** (x - p.m) + p.n;
      case "sine": return p.A * Math.sin(p.k * x) + p.c;
      default: throw new Error(`Unknown function type: ${type}`);
    }
  }

  const xMax = chapter => (chapter.xUnit === "pi" ? 2 * Math.PI : 8);
  const starX = (chapter, x) => (chapter.xUnit === "pi" ? x * Math.PI : x);
  const toBoard = (chapter, x, y) => ({ x: W / 2 + (x / xMax(chapter)) * (W / 2), y: H / 2 - y * UNIT });

  function paramValues(def) {
    if (def.values) return def.values.slice();
    const list = [];
    const count = Math.round((def.max - def.min) / def.step);
    for (let i = 0; i <= count; i++) {
      const v = Math.round((def.min + i * def.step) * 1000) / 1000;
      if (v !== 0 || !def.nonzero) list.push(v);
    }
    return list;
  }

  function distToSegment(c, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = dx * dx + dy * dy;
    const t = len ? Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / len)) : 0;
    return Math.hypot(c.x - a.x - t * dx, c.y - a.y - t * dy);
  }

  /** Follows the graph from left to right until the edge of the board or the first obstacle. */
  function launch(chapter, level, p, samples = 1200) {
    const max = xMax(chapter);
    const discs = level.obstacles.map(([x, y, r]) => ({ ...toBoard(chapter, starX(chapter, x), y), r: r * UNIT }));
    const points = [];
    let crashX = null;
    for (let i = 0; i <= samples; i++) {
      const x = -max + (2 * max * i) / samples;
      const pt = toBoard(chapter, x, value(chapter.type, p, x));
      const prev = points[points.length - 1] || pt;
      points.push(pt);
      if (discs.some(d => distToSegment(d, prev, pt) < d.r)) { crashX = x; break; }
    }
    const stars = level.stars.map(([rawX, y]) => {
      const x = starX(chapter, rawX);
      const got = value(chapter.type, p, x);
      const onGraph = Math.abs(got - y) < EPS;
      return { rawX, x, y, got, onGraph, collected: onGraph && (crashX === null || x < crashX) };
    });
    return { points, stars, crashX, win: crashX === null && stars.every(s => s.collected) };
  }

  /** Every parameter choice that wins the level. Used to check the content. */
  function solutions(chapter, level) {
    let combos = [{}];
    for (const def of chapter.params) {
      combos = combos.flatMap(c => paramValues(def).map(v => ({ ...c, [def.id]: v })));
    }
    return combos.filter(p =>
      level.stars.every(([x, y]) => Math.abs(value(chapter.type, p, starX(chapter, x)) - y) < EPS)
      && launch(chapter, level, p).win);
  }

  const num = v => String(Math.round(v * 100) / 100 || 0).replace("-", "−").replace(".", ",");
  const isRounded = v => Math.abs(v - Math.round(v * 100) / 100) > EPS;
  const plus = v => (v === 0 ? "" : v > 0 ? ` + ${num(v)}` : ` − ${num(-v)}`);
  const factor = v => (v === 1 ? "" : v === -1 ? "−" : num(v));
  const shift = v => (v === 0 ? "<i>x</i>" : `(<i>x</i>${plus(-v)})`);

  function formula(type, p) {
    const y = "<i>y</i> = ";
    switch (type) {
      case "linear":
        return p.k === 0 ? y + num(p.b) : `${y}${factor(p.k)}<i>x</i>${plus(p.b)}`;
      case "vertex":
        return `${y}${factor(p.a)}${shift(p.m)}²${plus(p.n)}`;
      case "zeros":
        return p.p === p.q ? `${y}${factor(p.a)}${shift(p.p)}²`
          : p.q === 0 ? `${y}${factor(p.a)}${shift(0)}${shift(p.p)}`
          : `${y}${factor(p.a)}${shift(p.p)}${shift(p.q)}`;
      case "exponent":
        return `${y}${num(p.a)}<sup><i>x</i>${plus(-p.m)}</sup>${plus(p.n)}`;
      case "sine":
        return `${y}${factor(p.A)}${Math.abs(p.A) === 1 ? "" : " "}sin ${p.k === 1 ? "" : num(p.k)}<i>x</i>${plus(p.c)}`;
      default: return "";
    }
  }

  function piLabel(v) {
    if (v === 0) return "0";
    const sign = v < 0 ? "−" : "";
    const a = Math.abs(v);
    const den = [1, 2, 3, 4, 6].find(d => Math.abs(a * d - Math.round(a * d)) < EPS);
    if (!den) return `${num(v)}π`;
    const n = Math.round(a * den);
    return `${sign}${n === 1 ? "" : n}π${den === 1 ? "" : `/${den}`}`;
  }

  const xLabel = (chapter, rawX) => (chapter.xUnit === "pi" ? piLabel(rawX) : num(rawX));

  root.GrafikMath = { W, H, UNIT, Y_MAX, value, xMax, starX, toBoard, paramValues, launch, solutions, num, isRounded, formula, piLabel, xLabel };
})(globalThis);
