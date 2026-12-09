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
  const tokenPattern = /(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|sqrt|sin|cos|tan|abs|log|ln|pi|[exπ+*/%^().-]/gy;

  function compile(raw) {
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

  window.KAADoskaMath = { compile, trace };
})();
