/**
 * MathKAA KAALab — reads a function typed by hand and solves it.
 * The text becomes a tree and the tree becomes a function: nothing typed is ever run as code.
 * read("2sin x + cos 3x") → tree; build(tree) → function; solve(built, "=", 1) → every x.
 */
(function (root) {
  "use strict";

  const T = root.KAALabTrig;
  const PI = Math.PI;
  const TURN = 2 * PI;
  const LONGEST = 80;
  const NAMES = { arcsin: "arcsin", arccos: "arccos", arcctg: "arcctg", arctg: "arctg", arctan: "arctg", asin: "arcsin", acos: "arccos", atan: "arctg", sin: "sin", cos: "cos", ctg: "ctg", cot: "ctg", tan: "tg", tg: "tg", sqrt: "√", abs: "abs", pi: "π" };
  const CALLS = {
    sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: (v) => Math.cos(v) / Math.sin(v),
    arcsin: Math.asin, arccos: Math.acos, arctg: Math.atan, arcctg: (v) => PI / 2 - Math.atan(v),
    "√": (v) => (v < 0 && v > -1e-12 ? 0 : Math.sqrt(v)), abs: Math.abs
  };
  const TRIG = new Set(["sin", "cos", "tg", "ctg"]);
  const PARAMS = "abcdk"; // letters that become sliders
  const RAISED = { "²": "2", "³": "3", "⁴": "4" };

  /* ---------- Text → tree ---------- */
  function tokens(text) {
    const source = text.toLowerCase().replace(/х/g, "x").replace(/а/g, "a").replace(/с/g, "c")
      .replace(/[−–—]/g, "-").replace(/[·×∙]/g, "*").replace(/[:÷]/g, "/").replace(/½/g, "(1/2)");
    const list = [];
    let i = 0;
    while (i < source.length) {
      const rest = source.slice(i);
      const number = /^(\d+([.,]\d+)?|[.,]\d+)/.exec(rest);
      const name = /^(arcsin|arccos|arcctg|arctg|arctan|asin|acos|atan|sin|cos|ctg|cot|tan|tg|sqrt|abs|pi)/.exec(rest);
      if (/^\s/.test(rest)) i++;
      else if (number) { list.push({ t: "number", v: Number(number[0].replace(",", ".")) }); i += number[0].length; }
      else if (name) { list.push(NAMES[name[0]] === "π" ? { t: "π" } : { t: "call", v: NAMES[name[0]] }); i += name[0].length; }
      else if (rest[0] === "√") { list.push({ t: "call", v: "√" }); i++; }
      else if (RAISED[rest[0]]) { list.push({ t: "^" }, { t: "number", v: Number(RAISED[rest[0]]) }); i++; }
      else if ("π°x+-*/^()|".includes(rest[0])) { list.push({ t: rest[0] }); i++; }
      else if (PARAMS.includes(rest[0])) { list.push({ t: "param", v: rest[0] }); i++; }
      else throw new Error("symbol");
    }
    return list;
  }

  function read(text) {
    if (text.length > LONGEST) throw new Error("long");
    const list = tokens(text);
    let at = 0;
    let bars = 0; // how many |…| are open
    const peek = () => list[at]?.t;
    const take = (type) => { if (peek() !== type) throw new Error("order"); return list[at++]; };
    const starts = () => ["number", "π", "x", "param", "call", "("].includes(peek()) || (peek() === "|" && !bars);

    function sum() {
      let left = product();
      while (peek() === "+" || peek() === "-") left = { t: list[at++].t, a: left, b: product() };
      return left;
    }
    function product() {
      let left = signed();
      for (;;) {
        if (peek() === "*" || peek() === "/") left = { t: list[at++].t, a: left, b: signed() };
        else if (starts()) left = { t: "*", a: left, b: power() };
        else return left;
      }
    }
    function signed() {
      if (peek() === "-") { at++; return { t: "neg", a: signed() }; }
      if (peek() === "+") { at++; return signed(); }
      return power();
    }
    function power() {
      let base = atom();
      if (peek() === "°") { at++; base = { t: "°", a: base }; }
      if (peek() !== "^") return base;
      at++;
      const minus = peek() === "-" && at++;
      const top = peek() === "(" ? atom() : take("number") && { t: "number", v: list[at - 1].v };
      return { t: "^", a: base, b: minus ? { t: "neg", a: top } : top };
    }
    function atom() {
      const type = peek();
      if (type === "number" || type === "param") { const { t, v } = list[at++]; return { t, v }; }
      if (type === "π" || type === "x") { at++; return { t: type }; }
      if (type === "(") { at++; const inside = sum(); take(")"); return inside; }
      if (type === "|") {
        at++;
        bars++;
        const inside = sum();
        take("|");
        bars--;
        return { t: "call", v: "abs", a: inside };
      }
      if (type === "call") return call();
      throw new Error("order");
    }
    // "sin 2x cos x" is sin(2x) · cos x, "sin²x" is (sin x)², "sin x/2" is (sin x)/2.
    function call() {
      const { v } = take("call");
      let raise = null;
      if (peek() === "^") {
        at++;
        raise = { t: "number", v: take("number").v };
      }
      let inside;
      if (peek() === "(" || (peek() === "|" && !bars)) inside = atom();
      else if (v === "√") inside = atom();
      else {
        const minus = peek() === "-" && at++;
        if (peek() === "call") inside = call();
        else {
          inside = power();
          for (;;) {
            if (starts() && peek() !== "call") inside = { t: "*", a: inside, b: power() };
            else if (peek() === "*" && !has(inside) && ["x", "π", "number", "param"].includes(list[at + 1]?.t)) { at++; inside = { t: "*", a: inside, b: power() }; }
            else break;
          }
        }
        if (minus) inside = { t: "neg", a: inside };
      }
      const made = { t: "call", v, a: inside };
      return raise ? { t: "^", a: made, b: raise } : made;
    }
    const tree = sum();
    if (at < list.length) throw new Error("order");
    return tree;
  }
  const has = (node, type = "x") => Boolean(node) && (node.t === type || has(node.a, type) || has(node.b, type));

  // Splits "2sin x ≥ 1" into its sides. Without a sign there is only the left side.
  function readLine(text) {
    const clean = text.replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=/i, "").replace(/>=|⩾/g, "≥").replace(/<=|⩽/g, "≤");
    const [left, sign, right, more] = clean.split(/([=<>≥≤])/);
    if (more !== undefined) throw new Error("order");
    if (!sign) return { tree: read(left) };
    const [a, b] = [read(left), read(right)];
    if (!has(b) && !has(b, "param")) return { tree: a, sign, level: compile(b, {})(0) };
    return { tree: { t: "-", a, b }, sign, level: 0 };
  }

  /* ---------- Tree → text ---------- */
  function write(node, place = 0) {
    const wrap = (text, level) => (place > level ? `(${text})` : text);
    switch (node.t) {
      case "number": return String(node.v).replace(".", ",");
      case "param": return node.v;
      case "x": case "π": return node.t;
      case "+": return wrap(`${write(node.a, 1)} + ${write(node.b, 1.5)}`, 1);
      case "-": return wrap(`${write(node.a, 1)} − ${write(node.b, 1.5)}`, 1);
      case "°": return `${write(node.a, 4)}°`;
      case "neg": return wrap(`−${write(node.a, 2)}`, 1);
      case "*": {
        const wave = node.b.t === "call" || (node.b.t === "^" && node.b.a.t === "call");
        const [a, b] = [write(node.a, 2), write(node.b, wave ? 2 : 2.5)];
        const close = /[\dπa-dk]$/.test(a) && !/^[\d−]/.test(b) && (node.a.t !== "call" || (node.a.v === "√" && wave));
        return wrap(close ? `${a}${/^(arc|sin|cos|tg|ctg)/.test(b) ? " " : ""}${b}` : `${a} · ${b}`, 2);
      }
      case "/": {
        const top = write(node.a, 2);
        return wrap(`${node.a.t === "call" && TRIG.has(node.a.v) ? `(${top})` : top}/${write(node.b, 3)}`, 2);
      }
      case "^": {
        const raised = { 2: "²", 3: "³", 4: "⁴" }[node.b.t === "number" ? node.b.v : 0];
        if (node.a.t === "call" && TRIG.has(node.a.v) && raised) return wrap(callText(node.a, raised), 2.2);
        return `${write(node.a, 4)}${raised ?? `^${node.b.t === "number" ? write(node.b) : `(${write(node.b)})`}`}`;
      }
      default: return node.v === "abs" ? `|${write(node.a)}|` : node.v === "√" ? `√${/^[\dx,]+$|^π$/.test(write(node.a)) && write(node.a).length === 1 ? write(node.a) : `(${write(node.a)})`}` : wrap(callText(node), 2.2);
    }
  }
  function callText(node, raised = "") {
    const inside = write(node.a);
    return `${node.v}${raised}${/^[\d,]*π?[a-dk]?x?$/.test(inside) ? `${raised ? "" : " "}${inside}` : `(${inside})`}`;
  }

  /* ---------- Tree → function ---------- */
  function compile(node, params) {
    if (node.t === "number") return () => node.v;
    if (node.t === "param") return () => params[node.v] ?? 1;
    if (node.t === "π") return () => PI;
    if (node.t === "x") return (x) => x;
    const a = compile(node.a, params);
    if (node.t === "neg") return (x) => -a(x);
    if (node.t === "°") return (x) => (a(x) * PI) / 180;
    if (node.t === "call") { const run = CALLS[node.v]; return (x) => run(a(x)); }
    const b = compile(node.b, params);
    return { "+": (x) => a(x) + b(x), "-": (x) => a(x) - b(x), "*": (x) => a(x) * b(x), "/": (x) => a(x) / b(x), "^": (x) => a(x) ** b(x) }[node.t];
  }
  // kx + c, or null
  function straight(node, params) {
    if (!has(node)) return [0, compile(node, params)(0)];
    if (node.t === "x") return [1, 0];
    const a = node.a && straight(node.a, params);
    const b = node.b && straight(node.b, params);
    if (!a || (node.b && !b) || node.t === "call" || node.t === "^") return null;
    if (node.t === "neg") return [-a[0], -a[1]];
    if (node.t === "°") return a.map((v) => (v * PI) / 180);
    if (node.t === "+") return [a[0] + b[0], a[1] + b[1]];
    if (node.t === "-") return [a[0] - b[0], a[1] - b[1]];
    if (node.t === "/") return b[0] ? null : [a[0] / b[1], a[1] / b[1]];
    if (a[0] && b[0]) return null;
    return [a[0] * b[1] + b[0] * a[1], a[1] * b[1]];
  }
  // a₁·f(k₁x + c₁) + a₂·f(k₂x + c₂) + … + d, or null
  function waves(node, params, a = 1) {
    if (!has(node)) return { terms: [], d: a * compile(node, params)(0) };
    const both = (second) => {
      const [p, q] = [waves(node.a, params, a), waves(node.b, params, second)];
      return p && q && { terms: [...p.terms, ...q.terms], d: p.d + q.d };
    };
    if (node.t === "+") return both(a);
    if (node.t === "-") return both(-a);
    if (node.t === "neg") return waves(node.a, params, -a);
    if (node.t === "*" && !has(node.a)) return waves(node.b, params, a * compile(node.a, params)(0));
    if ((node.t === "*" || node.t === "/") && !has(node.b)) {
      const by = compile(node.b, params)(0);
      return waves(node.a, params, node.t === "*" ? a * by : a / by);
    }
    if (node.t !== "call" || !TRIG.has(node.v)) return null;
    const inside = straight(node.a, params);
    return inside && inside[0] ? { terms: [{ fn: node.v, a, k: inside[0], c: inside[1] }], d: 0 } : null;
  }
  // The speeds k of everything that turns; null when something does not repeat.
  function speeds(node, params) {
    if (!has(node)) return [];
    if (node.t === "x") return null;
    if (node.t === "call" && TRIG.has(node.v)) {
      const inside = straight(node.a, params);
      if (inside) return inside[0] ? [Math.abs(inside[0])] : [];
    }
    const a = speeds(node.a, params);
    const b = node.b ? speeds(node.b, params) : [];
    return a && b && [...a, ...b];
  }
  // What must not be zero: denominators, cos for tg, sin for ctg.
  function forbidden(node, params, list = []) {
    if (!node || !has(node)) return list;
    if (node.t === "/" && has(node.b)) list.push(compile(node.b, params));
    if (node.t === "^" && compile(node.b, params)(0) < 0) list.push(compile(node.a, params));
    if (node.t === "call" && (node.v === "tg" || node.v === "ctg")) {
      const inside = compile(node.a, params);
      list.push(node.v === "tg" ? (x) => Math.cos(inside(x)) : (x) => Math.sin(inside(x)));
    }
    forbidden(node.a, params, list);
    return forbidden(node.b, params, list);
  }
  function ratio(value, most = 60) {
    for (let d = 1; d <= most; d++) {
      const n = Math.round(value * d);
      if (Math.abs(n / d - value) < 1e-9 * Math.max(1, Math.abs(value))) return T.fraction(n, d);
    }
    return null;
  }
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  function repeat(f, list, holes) {
    if (!list) return null;
    if (!list.length) return TURN;
    const parts = list.map((k) => ratio(k / list[0]));
    if (parts.some((part) => !part)) return null;
    const below = parts.reduce((all, [, d]) => (all * d) / gcd(all, d), 1);
    const common = parts.reduce((all, [n, d]) => gcd(all, (n * below) / d), 0) / below;
    let period = TURN / (list[0] * common);
    if (period / (TURN / Math.max(...list)) > 200) return null;
    // sin²x repeats sooner than sin x.
    const same = (shift) => {
      for (let i = 0; i < 97; i++) {
        const x = 0.0137 + (i * period) / 97;
        const [a, b] = [f(x), f(x + shift)];
        if (Number.isFinite(a) !== Number.isFinite(b) || Math.abs(a - b) > 1e-8 * Math.max(1, Math.abs(a) ** 2)) return false;
        // 1 written as tg x · ctg x still has holes, and they must repeat too.
        if (holes.some((h) => Math.abs(Math.abs(h(x)) - Math.abs(h(x + shift))) > 1e-8)) return false;
      }
      return true;
    };
    for (const j of [2, 2, 2, 3, 3, 5, 7]) if (same(period / j)) period /= j;
    return period;
  }

  function build(tree, params = {}) {
    const f = compile(tree, params);
    const list = speeds(tree, params);
    const holes = forbidden(tree, params);
    return { tree, f, waves: waves(tree, params), period: repeat(f, list, holes), fastest: Math.max(1, ...(list ?? [4])), forbidden: holes };
  }
  const paramsOf = (node, found = new Set()) => {
    if (node?.t === "param") found.add(node.v);
    if (node?.a) paramsOf(node.a, found);
    if (node?.b) paramsOf(node.b, found);
    return [...found].sort();
  };

  /* ---------- Solving ---------- */
  function halve(test, a, b) { // the place between a and b where test changes
    const first = test(a);
    for (let i = 0; i < 70; i++) {
      const c = (a + b) / 2;
      if (test(c) === first) a = c; else b = c;
    }
    return [a, b];
  }
  function lowest(g, a, b) {
    for (let i = 0; i < 90; i++) {
      const [p, q] = [a + (b - a) / 3, b - (b - a) / 3];
      if (g(p) < g(q)) b = q; else a = p;
    }
    return (a + b) / 2;
  }
  // Every zero of g from `from` to `to`, and every place where g begins or stops to exist.
  function zeros(g, from, to, count) {
    const [found, edges] = [[], []];
    const xs = Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
    const ys = xs.map(g);
    const scale = 1e-7 * Math.max(1, ...ys.filter(Number.isFinite).map(Math.abs).sort((a, b) => a - b).slice(0, Math.ceil(count * 0.7)).slice(-1));
    const size = (x) => { const v = Math.abs(g(x)); return Number.isNaN(v) ? Infinity : v; };
    for (let i = 0; i <= count; i++) {
      const y = ys[i];
      if (y === 0) { found.push(xs[i]); continue; }
      if (i < count) {
        const next = ys[i + 1];
        if (Number.isNaN(y) !== Number.isNaN(next)) edges.push(halve((x) => Number.isNaN(g(x)), xs[i], xs[i + 1])[Number.isNaN(y) ? 1 : 0]);
        else if (y * next < 0) {
          const [a, b] = halve((x) => g(x) > 0, xs[i], xs[i + 1]);
          const x = size(a) < size(b) ? a : b;
          if (size(x) < scale) found.push(x);
        }
      }
      // The curve may only touch the line.
      if (i > 0 && i < count && y * ys[i - 1] > 0 && y * ys[i + 1] > 0 && Math.abs(y) <= Math.abs(ys[i - 1]) && Math.abs(y) <= Math.abs(ys[i + 1])) {
        const x = lowest(size, xs[i - 1], xs[i + 1]);
        if (size(x) < 1e-11 * Math.max(1, scale * 1e7)) found.push(x);
      }
    }
    return { found, edges };
  }
  // A place that is a round part of π, or a round number, becomes exactly that.
  function round(x) {
    for (const [unit, most] of [[PI, 24], [1, 12]]) {
      const d = Array.from({ length: most }, (_, i) => i + 1).find((n) => Math.abs((x / unit) * n - Math.round((x / unit) * n)) < 3e-8 * n);
      if (d) return (Math.round((x / unit) * d) / d) * unit;
    }
    return x;
  }
  function tidy(list, from, period) {
    const out = [];
    for (const raw of list.map(round).sort((a, b) => a - b)) {
      let x = raw;
      if (period) {
        x = raw - period * Math.floor((raw - from) / period + 1e-9);
        if (Math.abs(x) < 1e-9) x = 0;
      }
      if (!out.some((known) => Math.abs(known - x) < 1e-6)) out.push(x);
    }
    return out.sort((a, b) => a - b);
  }

  function place(x, degrees, letter = "") {
    if (degrees) {
      const value = (x * 180) / PI;
      const near = Math.abs(value * 10 - Math.round(value * 10)) < 1e-5;
      return { text: `${T.number(value, 1)}°${letter && "·n"}`, near: !near };
    }
    const turn = ratio(x / PI, 24);
    if (turn) return { text: T.piText(turn, letter), near: false };
    const plain = ratio(x, 12);
    if (plain) {
      const [n, d] = plain;
      const top = letter ? (Math.abs(n) === 1 ? letter : `${Math.abs(n)}${letter}`) : Math.abs(n);
      return { text: `${n < 0 ? "−" : ""}${top}${d === 1 ? "" : `/${d}`}`, near: false };
    }
    return { text: `${T.number(x, 3)}${letter && `·${letter}`}`, near: true };
  }
  const add = (a, b) => (!b ? a : a === "0" || a === "0°" ? b : `${a} + ${b}`);

  /**
   * built sign level, sign is one of = > < ≥ ≤. Without a period only `from`–`to` is searched.
   * kind: none | all | except (all but roots) | some (intervals and separate roots).
   */
  function solve(built, sign, level, { from = -TURN, to = TURN, degrees = false } = {}) {
    const { f, period } = built;
    const [start, end] = period ? [0, period] : [from, to];
    const count = Math.min(6000, Math.max(500, Math.round((160 * built.fastest * (end - start)) / TURN)));
    const slip = (end - start) * 0.000377; // zero and π/2 should not fall on the grid, and the ends overlap
    const g = (x) => f(x) - level;
    const area = period ? [start - 7 * slip, end + 9.3 * slip] : [start, end];
    const look = (h) => zeros(h, ...area, count);
    const step = period ?? 1e9;
    const n = period ? place(period, degrees, "n").text : "";

    const key = `${start},${end}`;
    if (built.holes?.key !== key) built.holes = { key, list: tidy(built.forbidden.flatMap((h) => look(h).found), start, period) };
    const holes = built.holes.list;
    const isHole = (x) => holes.some((h) => Math.abs(h - x) < 1e-6 || (period && Math.abs(Math.abs(h - x) - period) < 1e-6));
    const samples = Array.from({ length: 60 }, (_, i) => g(area[0] + ((i + 0.37) * (area[1] - area[0])) / 60)).filter((v) => !Number.isNaN(v));
    const flat = samples.length > 0 && samples.every((v) => Math.abs(v) < 1e-10);
    const seen = flat ? { found: [], edges: look(g).edges } : look(g);
    const roots = tidy(seen.found, start, period).filter((x) => !isHole(x));
    const equal = sign === "=" || sign === "≥" || sign === "≤";
    const holds = (v) => (flat ? equal && Number.isFinite(v) : sign === ">" || sign === "≥" ? v > 0 : sign === "=" ? false : v < 0);

    let answer;
    if (sign === "=" && !flat) answer = { kind: roots.length ? "some" : "none", list: [], roots };
    else {
      const cuts = tidy([...roots, ...holes, ...seen.edges], start, period);
      const lines = period
        ? cuts.map((x, i) => [x, i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + period])
        : [start, ...cuts.filter((x) => x > start + 1e-6 && x < end - 1e-6), end].map((x, i, all) => [x, all[i + 1]]).slice(0, -1);
      if (!lines.length) lines.push([start, end]);
      const rim = (x) => !period && (x === start || x === end) && holds(g(x)); // the edge of the picture, not of the answer
      const own = (x) => rim(x) || equal && !isHole(x) && Number.isFinite(f(x)) && (flat || Math.abs(g(x)) < 1e-5 || holds(g(x)));
      const good = lines.filter(([a, b]) => holds(g(a + (b - a) * 0.4871)));
      const single = equal ? roots.filter((x) => !good.some(([a, b]) => [a, b].some((e) => Math.abs(e - x) < 1e-6 || (period && Math.abs(Math.abs(e - x) - period) < 1e-6)))) : [];
      if (good.length === lines.length && (period || !cuts.length || cuts.every(own))) {
        const left = cuts.filter((x) => !own(x));
        answer = left.length ? { kind: "except", list: [], roots: left } : { kind: "all", list: [], roots: [] };
      } else {
        const list = [];
        for (const [a, b] of good) {
          const before = list[list.length - 1];
          if (before && Math.abs(before.to - a) < 1e-6 && own(a)) { before.to = b; before.closed[1] = own(b); }
          else list.push({ from: a, to: b, closed: [own(a), own(b)] });
        }
        // The last interval may go on into the first one of the next turn.
        const [first, last] = [list[0], list[list.length - 1]];
        if (period && list.length > 1 && Math.abs(last.to - first.from - period) < 1e-6 && own(first.from)) {
          first.from = last.from - period;
          first.closed[0] = last.closed[0];
          list.pop();
        }
        for (const item of period && list.length === 1 ? list : []) {
          if (Math.abs(item.from - period) + Math.abs(item.to - period) < Math.abs(item.from) + Math.abs(item.to) - 1e-9) { item.from -= period; item.to -= period; }
        }
        answer = { kind: list.length || single.length ? "some" : "none", list, roots: single };
      }
    }
    // Equally spaced points are written once: 0, π, 2π … → πn.
    let gap = step;
    if (period && answer.roots.length > 1) {
      for (let j = answer.roots.length; j > 1; j--) {
        const shift = period / j;
        const fits = answer.roots.every((x) => answer.roots.some((y) => { const q = (x + shift - y) / period; return Math.abs(q - Math.round(q)) < 1e-6; }));
        if (fits) { gap = shift; answer.roots = tidy(answer.roots, 0, shift); break; }
      }
    }
    return { ...answer, step, gap, text: words(answer, n, period ? place(gap, degrees, "n").text : "", period && gap, degrees, period ? null : [start, end]) };
  }

  function words({ kind, list, roots }, n, gapText, gap, degrees, within) {
    const at = (x, tail) => { const p = place(x, degrees); return { near: p.near, text: add(p.text, tail) }; };
    const frame = within ? `[${within.map((x) => place(x, degrees).text).join("; ")}]: ` : "";
    if (kind === "none") return `${frame}x ∈ ∅`;
    if (kind === "all") return `${within ? frame : ""}x ∈ ℝ`;
    const parts = list.map(({ from, to, closed }) => `${at(from, n).text} ${closed[0] ? "≤" : "<"} x ${closed[1] ? "≤" : "<"} ${at(to, n).text}`);
    if (roots.length) {
      const pair = gap && roots.length === 2 && Math.abs(roots[0] + roots[1] - gap) < 1e-6;
      const shown = pair ? [roots[0]] : roots;
      const texts = shown.map((x) => at(x, gapText));
      const mark = kind === "except" ? "≠" : texts.some((t) => t.near) ? "≈" : "=";
      parts.push(`x ${mark} ${texts.map((t) => (pair ? `±${t.text}` : t.text)).join("; ")}`);
    }
    return `${frame}${parts.slice(0, 6).join("; ")}${parts.length > 6 ? "; …" : ""}`;
  }

  root.KAALabFormula = { LONGEST, read, readLine, write, build, paramsOf, solve, ratio, constant: (text) => { const tree = read(text); if (has(tree) || has(tree, "param")) throw new Error("level"); return compile(tree, {})(0); } };
})(typeof window === "undefined" ? globalThis : window);
