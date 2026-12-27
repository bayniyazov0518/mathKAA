/**
 * MathKAA KAALab — the mathematics of the trigonometry laboratory.
 * Solves f(kx) = m and f(kx) > m, and writes the answer the way a textbook does.
 * No page code here: tests/trig-lab.mjs checks every answer against the function itself.
 */
(function (root) {
  "use strict";

  const PI = Math.PI;
  const EPS = 1e-9;
  const FUNCTIONS = ["sin", "cos", "tg", "ctg"];
  const value = (fn, t) => ({ sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: (x) => Math.cos(x) / Math.sin(x) })[fn](t);
  const period = (fn) => (fn === "sin" || fn === "cos" ? 2 : 1); // in units of π

  const R2 = Math.SQRT2 / 2;
  const R3 = Math.sqrt(3) / 2;
  // [value, text, the angle of the inverse function as a fraction of π]
  const ROUND = [[0, "0"], [0.5, "1/2"], [R2, "√2/2"], [R3, "√3/2"], [1, "1"]];
  const LINE = [[0, "0"], [1 / Math.sqrt(3), "√3/3"], [1, "1"], [Math.sqrt(3), "√3"]];
  const mirrored = (list) => [...list.slice(1).reverse().map(([v, s]) => [-v, `−${s}`]), ...list];
  const exactValues = (fn) => mirrored(period(fn) === 2 ? ROUND : LINE);
  const near = (a, b) => Math.abs(a - b) < EPS;

  const number = (x, digits = 2) => {
    const text = Math.abs(x).toFixed(digits).replace(/\.?0+$/, "").replace(".", ",");
    return (x < 0 && text !== "0" ? "−" : "") + text;
  };
  // 0,25 stays a decimal, 1/3 and √3 keep their exact form.
  const SPECIAL = mirrored([...ROUND, ...LINE.filter(([v]) => v % 1), [Math.SQRT2, "√2"], [1.5, "3/2"]]);
  function plain(m) {
    const known = SPECIAL.find(([v]) => near(v, m));
    if (known) return known[1];
    if (near(m * 100, Math.round(m * 100))) return number(m);
    for (let d = 3; d <= 12; d++) if (near(m * d, Math.round(m * d))) return `${m < 0 ? "−" : ""}${Math.abs(Math.round(m * d))}/${d}`;
    return number(m, 4);
  }
  const exactText = (fn, m) => (exactValues(fn).find(([v]) => near(v, m)) ?? [0, plain(m)])[1];

  /* ---------- Fractions of π ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  function fraction(n, d) {
    const g = gcd(n, d) || 1;
    return d < 0 ? [-n / g, -d / g] : [n / g, d / g];
  }
  // 5/6 → "5π/6"; `letter` adds n: "2πn/3"
  function piText([n, d], letter = "") {
    if (n === 0) return "0";
    const top = `${Math.abs(n) === 1 ? "" : Math.abs(n)}π${letter}`;
    return `${n < 0 ? "−" : ""}${top}${d === 1 ? "" : `/${d}`}`;
  }
  const join = (first, second) => (first === "0" || !first ? second : second.startsWith("−") ? `${first} − ${second.slice(1)}` : `${first} + ${second}`);

  /* ---------- The angle whose sine, cosine, … is m ---------- */
  function inverse(fn, m) {
    const angle = { sin: Math.asin, cos: Math.acos, tg: Math.atan, ctg: (x) => PI / 2 - Math.atan(x) }[fn](m);
    for (const d of [1, 2, 3, 4, 6]) {
      const n = Math.round((angle / PI) * d);
      if (near((n / d) * PI, angle)) return { angle, part: fraction(n, d) };
    }
    const name = { sin: "arcsin", cos: "arccos", tg: "arctg", ctg: "arcctg" }[fn];
    const [text, positive] = [plain(m), plain(-m)];
    // arcsin and arctg are odd; the other two are not.
    if (m < 0 && (fn === "sin" || fn === "tg")) return { angle, name: positive.includes("/") ? `${name}(${positive})` : `${name} ${positive}`, sign: -1 };
    return { angle, name: m < 0 || text.includes("/") ? `${name}(${text})` : `${name} ${text}`, sign: 1 };
  }
  // (s·α + shift·π) / k, where k is a fraction
  function term(alpha, s, shift, k) {
    const value = (s * alpha.angle + (shift * PI)) * (k[1] / k[0]);
    const over = (part) => fraction(part[0] * k[1], part[1] * k[0]);
    if (alpha.part) return { value, text: piText(over(fraction(s * alpha.part[0] + shift * alpha.part[1], alpha.part[1]))) };
    const own = `${k[1] === 1 ? "" : k[1]}${k[1] === 1 ? "" : "·"}${alpha.name}${k[0] === 1 ? "" : `/${k[0]}`}`;
    const signed = s * alpha.sign < 0 ? `−${own}` : own;
    return { value, text: shift ? join(piText(over([shift, 1])), signed) : signed };
  }
  const every = (fn, k, turns = period(fn)) => piText(fraction(turns * k[1], k[0]), "n");

  /**
   * f(kx) = m. roots: one x of each family, repeated every `step`.
   */
  function solveEquation(fn, m, k = [1, 1]) {
    const step = (period(fn) * PI * k[1]) / k[0];
    if (period(fn) === 2 && Math.abs(m) > 1 + EPS) return { roots: [], step, text: "x ∈ ∅" };
    const alpha = inverse(fn, m);
    const one = (s, shift, turns) => {
      const root = term(alpha, s, shift, k);
      return { roots: [root.value], step: (turns * PI * k[1]) / k[0], text: `x = ${join(root.text, every(fn, k, turns))}` };
    };
    if (fn === "tg" || fn === "ctg") return one(1, 0, 1);
    if (near(m, 0)) return one(1, 0, 1);
    if (near(Math.abs(m), 1)) return one(1, 0, 2);
    const first = term(alpha, 1, 0, k);
    if (fn === "cos") {
      return { roots: [first.value, -first.value], step, text: `x = ±${first.text} + ${every(fn, k)}` };
    }
    const minus = first.text.startsWith("−");
    return {
      roots: [first.value, term(alpha, -1, 1, k).value], step,
      text: `x = (−1)${minus ? "ⁿ⁺¹" : "ⁿ"} · ${minus ? first.text.slice(1) : first.text} + ${every(fn, k, 1)}`
    };
  }

  /**
   * f(kx) sign m, sign is one of > < ≥ ≤. from–to is one interval, repeated every `step`;
   * closed says whether its ends belong to it.
   */
  function solveInequality(fn, sign, m, k = [1, 1]) {
    const greater = sign === ">" || sign === "≥";
    const strict = sign === ">" || sign === "<";
    const step = (period(fn) * PI * k[1]) / k[0];
    const none = { kind: "none", step, text: "x ∈ ∅" };
    const all = { kind: "all", step, text: "x ∈ ℝ" };
    const alpha = () => inverse(fn, m);
    const between = (a, b, closedA = !strict, closedB = !strict) => {
      const n = every(fn, k);
      return {
        kind: "interval", from: a.value, to: b.value, step, closed: [closedA, closedB],
        text: `${join(a.text, n)} ${closedA ? "≤" : "<"} x ${closedB ? "≤" : "<"} ${join(b.text, n)}`
      };
    };
    if (fn === "tg" || fn === "ctg") {
      const edge = (n, d) => term({ angle: (n / d) * PI, part: [n, d] }, 1, 0, k);
      const own = term(alpha(), 1, 0, k);
      const rising = fn === "tg";
      const [low, high] = rising ? [edge(-1, 2), edge(1, 2)] : [edge(0, 1), edge(1, 1)];
      return greater === rising ? between(own, high, !strict, false) : between(low, own, false, !strict);
    }
    if (m > 1 + EPS) return greater ? none : all;
    if (m < -1 - EPS) return greater ? all : none;
    const atTop = near(m, 1);
    if (atTop || near(m, -1)) {
      const reached = atTop === greater; // sin x ≥ 1 or sin x ≤ −1: only the points themselves
      if (reached ? strict : !strict) return reached ? none : all;
      const { roots, text } = solveEquation(fn, m, k);
      return reached ? { kind: "points", roots, step, text } : { kind: "except", roots, step, text: text.replace("=", "≠") };
    }
    const a = alpha();
    if (fn === "sin") return greater ? between(term(a, 1, 0, k), term(a, -1, 1, k)) : between(term(a, -1, -1, k), term(a, 1, 0, k));
    return greater ? between(term(a, -1, 0, k), term(a, 1, 0, k)) : between(term(a, 1, 0, k), term(a, -1, 2, k));
  }

  root.KAALabTrig = { FUNCTIONS, value, period, exactValues, exactText, plain, number, fraction, piText, solveEquation, solveInequality };
})(typeof window === "undefined" ? globalThis : window);
