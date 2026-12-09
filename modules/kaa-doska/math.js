(function () {
  "use strict";

  const functions = new Map(Object.entries({
    sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs,
    sqrt: Math.sqrt, log: Math.log10, ln: Math.log
  }));
  const operators = new Map([
    ["+", (a, b) => a + b], ["-", (a, b) => a - b],
    ["*", (a, b) => a * b], ["/", (a, b) => a / b],
    ["%", (a, b) => a % b], ["^", (a, b) => a ** b]
  ]);
  const precedence = { "+": 1, "-": 1, "*": 2, "/": 2, "%": 2, "^": 4 };
  // Recognize only known names, including adjacent factors such as 2pi and xsin(x).
  const tokenPattern = /(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|sqrt|sin|cos|tan|abs|log|ln|pi|[abcexπ+*/%^().-]/gy;

  function compile(raw, parameters = {}) {
    if (typeof raw !== "string" || raw.length > 512) return null;
    const input = raw.trim().toLowerCase().replace(/^(?:y|f\s*\(\s*x\s*\))\s*=\s*/, "");
    const tokens = [];
    for (let i = 0; i < input.length;) {
      if (/\s/.test(input[i])) {
        i++;
        continue;
      }
      tokenPattern.lastIndex = i;
      const match = tokenPattern.exec(input);
      if (!match) return null;
      const token = match[0];
      const number = /^[\d.]/.test(token);
      if (number && (!Number.isFinite(Number(token)) || /^[\d.]/.test(tokens.at(-1) || ""))) return null;
      tokens.push(token);
      i = tokenPattern.lastIndex;
    }

    let index = 0;
    function expect(token) {
      if (tokens[index++] !== token) throw new SyntaxError();
    }
    function expression(min) {
      const token = tokens[index++];
      let left;
      if (token === "+" || token === "-") {
        const operand = expression(3);
        left = token === "-" ? x => -operand(x) : operand;
      } else if (token === "(" || functions.has(token)) {
        const fn = functions.get(token);
        if (fn) expect("(");
        const argument = expression(1);
        expect(")");
        left = fn ? x => fn(argument(x)) : argument;
      } else if (token === "x") {
        left = x => x;
      } else if (["a", "b", "c"].includes(token) && Number.isFinite(parameters[token])) {
        left = () => parameters[token];
      } else if (token === "pi" || token === "π") {
        left = () => Math.PI;
      } else if (token === "e") {
        left = () => Math.E;
      } else if (token && Number.isFinite(Number(token))) {
        left = () => Number(token);
      } else {
        throw new SyntaxError();
      }
      while (index < tokens.length) {
        const next = tokens[index];
        const implicit = next === "(" || /^[\d.a-zπ]/.test(next);
        const op = implicit ? "*" : next;
        const rank = precedence[op];
        if (!rank || rank < min) break;
        if (!implicit) index++;
        const right = expression(rank + (op === "^" ? 0 : 1));
        const previous = left;
        const calculate = operators.get(op);
        left = x => calculate(previous(x), right(x));
      }
      return left;
    }
    try {
      const fn = expression(1);
      return index === tokens.length ? fn : null;
    } catch {
      return null;
    }
  }

  function trace(ctx, fn, left, right, unit, step = 2) {
    const sample = x => ({ x, y: -unit * fn(x / unit) });
    let connected = false;
    function segment(a, b, depth) {
      const mid = sample((a.x + b.x) / 2);
      const finite = [a.y, mid.y, b.y].every(Number.isFinite);
      if (finite && Math.abs(mid.y - (a.y / 2 + b.y / 2)) <= 0.75) {
        if (!connected) ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        connected = true;
      } else if (depth && [a.y, mid.y, b.y].some(Number.isFinite)) {
        segment(a, mid, depth - 1);
        segment(mid, b, depth - 1);
      } else {
        connected = false;
      }
    }
    let previous = sample(left);
    for (let x = left; x < right;) {
      const nextX = Math.min(x + step, right);
      if (nextX <= x) break;
      x = nextX;
      const next = sample(x);
      segment(previous, next, 6);
      previous = next;
    }
  }

  function zeros(fn, left, right, count = 1024) {
    if (!Number.isFinite(left) || !Number.isFinite(right) || !(right > left)
        || Math.max(Math.abs(left), Math.abs(right)) > 1e6) return [];
    const step = (right - left) / count;
    const values = Array.from({ length: count + 1 }, (_, i) => fn(left + i * step));
    if (values.every(y => y === 0)) return null;
    const roots = [];
    function accept(x, sampleScale = 1) {
      const tolerance = Math.min(1e-10, sampleScale * 1e-7);
      if (Math.abs(fn(x)) <= tolerance && !roots.some(root => Math.abs(root - x) <= Math.max(1e-8, step * 1e-4))) roots.push(x);
    }
    for (let i = 0; i <= count; i++) {
      const x = left + i * step;
      const y = values[i];
      const next = values[i + 1];
      if (y === 0) accept(x);
      if (Number.isFinite(y) && Number.isFinite(next) && Math.sign(y) * Math.sign(next) < 0) {
        let lo = x, hi = x + step;
        for (let iteration = 0; iteration < 48; iteration++) {
          const mid = (lo + hi) / 2;
          const value = fn(mid);
          if (!Number.isFinite(value)) break;
          if (Math.sign(value) === Math.sign(y)) lo = mid;
          else hi = mid;
        }
        accept((lo + hi) / 2, Math.min(Math.abs(y), Math.abs(next)));
      } else if (i > 0 && Math.abs(y) < Math.abs(values[i - 1]) && Math.abs(y) < Math.abs(next)) {
        let lo = x - step, hi = x + step;
        for (let iteration = 0; iteration < 48; iteration++) {
          const a = (2 * lo + hi) / 3, b = (lo + 2 * hi) / 3;
          if (Math.abs(fn(a)) < Math.abs(fn(b))) hi = b;
          else lo = a;
        }
        accept((lo + hi) / 2, Math.min(Math.abs(values[i - 1]), Math.abs(next)));
      } else if (i < count && Number.isFinite(y) !== Number.isFinite(next)) {
        let finite = Number.isFinite(y) ? x : x + step;
        let outside = Number.isFinite(y) ? x + step : x;
        for (let iteration = 0; iteration < 52; iteration++) {
          const mid = (finite + outside) / 2;
          if (Number.isFinite(fn(mid))) finite = mid;
          else outside = mid;
        }
        accept(finite, Math.abs(Number.isFinite(y) ? y : next));
      }
    }
    return roots.sort((a, b) => a - b);
  }

  window.KAADoskaMath = { compile, trace, zeros };
})();
