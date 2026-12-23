// MathKAA SAB-026: Grade 6 Chapter I interactive algebraic expression & table models.
// Pure recursive-descent AST evaluator (no eval/Function), original SVG output, KAADoska sanitizer safe.

const trAlg = {
  kaa: {
    variable: "Ózgeriwshi",
    customExpr: "Óz ańlatpańızdı kiritiń",
    apply: "Qollanıw",
    preset: "Mısal",
    step: "Qádem",
    reset: "Qayta baslaw",
    substitution: "Ornın almastırıw",
    operations: "Ámeller tártibi",
    result: "Nátiyje",
    tableTitle: "Mánisler kestesi",
    equal: "Teń (=)",
    notEqual: "Teń emes (≠)",
    activeRow: "Házirgi mánis",
    think: "Ózgeriwshi mánisin ózgertip, ańlatpanıń qalay ózgeriwin baqlań.",
    exprValid: "Ańlatpa durıs qabıl etildi.",
    errSyntax: "Sintaksis qátesi: tek sanlar, háripler hám + − × ÷ ( ) belgilerin qollanıń.",
    errParen: "Qawsırmalar teń emes.",
    errDivZero: "Nólge bóliw múmkin emes!",
    errVar: "Tek belgilengen ózgeriwshilerdi qollanıń",
    errLength: "Ańlatpa júdá uzın.",
    inputMachine: "Kiriw",
    ruleMachine: "Ańlatpa",
    outputMachine: "Shıǵıw",
    stepsDone: "Barlıq qádem ashıldı"
  },
  uz: {
    variable: "O‘zgaruvchi",
    customExpr: "O‘z ifodangizni kiriting",
    apply: "Qo‘llash",
    preset: "Misol",
    step: "Qadam",
    reset: "Qayta boshlash",
    substitution: "O‘rniga qo‘yish",
    operations: "Amallar tartibi",
    result: "Natija",
    tableTitle: "Qiymatlar jadvali",
    equal: "Teng (=)",
    notEqual: "Teng emas (≠)",
    activeRow: "Joriy qiymat",
    think: "O‘zgaruvchi qiymatini o‘zgartirib, ifoda qanday o‘zgarishini kuzating.",
    exprValid: "Ifoda to‘g‘ri qabul qilindi.",
    errSyntax: "Sintaksis xatosi: faqat sonlar, harflar va + − × ÷ ( ) belgilaridan foydalaning.",
    errParen: "Qavslar mos emas.",
    errDivZero: "Nolga bo‘lish mumkin emas!",
    errVar: "Faqat ruxsat etilgan o‘zgaruvchilardan foydalaning",
    errLength: "Ifoda juda uzun.",
    inputMachine: "Kirish",
    ruleMachine: "Ifoda",
    outputMachine: "Chiqish",
    stepsDone: "Barcha qadamlar ochildi"
  },
  ru: {
    variable: "Переменная",
    customExpr: "Введите своё выражение",
    apply: "Применить",
    preset: "Пример",
    step: "Шаг",
    reset: "Сбросить",
    substitution: "Подстановка",
    operations: "Порядок действий",
    result: "Результат",
    tableTitle: "Таблица значений",
    equal: "Равно (=)",
    notEqual: "Не равно (≠)",
    activeRow: "Текущее значение",
    think: "Меняйте значение переменной и наблюдайте, как меняется значение выражения.",
    exprValid: "Выражение принято.",
    errSyntax: "Синтаксическая ошибка: используйте только числа, буквы и знаки + − × ÷ ( ).",
    errParen: "Скобки не сбалансированы.",
    errDivZero: "Деление на ноль невозможно!",
    errVar: "Используйте только допустимые переменные",
    errLength: "Выражение слишком длинное.",
    inputMachine: "Вход",
    ruleMachine: "Выражение",
    outputMachine: "Выход",
    stepsDone: "Все шаги открыты"
  }
};

const PALETTE = ["#2563eb", "#0d9488", "#d97706", "#7c3aed"];

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
}

export function fmtAlgComma(s) {
  return String(s).replace(/\./g, ",");
}

export function prettyAlgExpr(s) {
  return fmtAlgComma(String(s ?? ""))
    .replace(/−/g, "-")
    .replace(/×/g, "*")
    .replace(/÷|:/g, "/")
    .replace(/\s+/g, "")
    .replace(/\*/g, " × ")
    .replace(/\//g, " ÷ ")
    .replace(/(?<=[0-9a-zA-Z)])\+/g, " + ")
    .replace(/(?<=[0-9a-zA-Z)])-/g, " − ");
}

function absBig(n) {
  return n < 0n ? -n : n;
}

function gcdBig(a, b) {
  a = absBig(a);
  b = absBig(b);
  while (b !== 0n) [a, b] = [b, a % b];
  return a || 1n;
}

function makeRat(n, d = 1n) {
  if (d === 0n) throw new AlgEvalError("errDivZero", "division by zero");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcdBig(n, d);
  return [n / g, d / g];
}

function parseNumberRat(raw) {
  const clean = String(raw).replace(",", ".");
  if (!/^-?\d+(?:\.\d+)?$/.test(clean)) throw new AlgEvalError("errSyntax", "bad number");
  const neg = clean.startsWith("-");
  const unsigned = neg ? clean.slice(1) : clean;
  const [a, b = ""] = unsigned.split(".");
  const num = BigInt(a + b) * (neg ? -1n : 1n);
  const den = 10n ** BigInt(b.length);
  return makeRat(num, den);
}

export function formatRat(rat, preferMixed = false) {
  const [n, d] = rat;
  if (d === 1n) return String(n);
  let f = d;
  for (const p of [2n, 5n]) {
    while (f % p === 0n) f /= p;
  }
  if (f === 1n) {
    let scale = 0;
    let k = 1n;
    while (k % d !== 0n) {
      scale++;
      k *= 10n;
    }
    const digits = String((absBig(n) * k) / d).padStart(scale + 1, "0");
    return `${n < 0n ? "-" : ""}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
  }
  if (preferMixed && absBig(n) > d) {
    const whole = absBig(n) / d;
    const rem = absBig(n) % d;
    return `${n < 0n ? "-" : ""}${whole} ${rem}/${d}`;
  }
  return `${n}/${d}`;
}

export class AlgEvalError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function tokenizeAlgebra(expr) {
  const normalized = String(expr ?? "")
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/−/g, "-")
    .replace(/×|·/g, "*")
    .replace(/÷|:/g, "/");
  if (!normalized) throw new AlgEvalError("errSyntax", "empty expression");
  if (normalized.length > 120) throw new AlgEvalError("errLength", "expression length exceeded");

  const tokens = [];
  let i = 0;
  while (i < normalized.length) {
    const ch = normalized[i];
    if (/\d/.test(ch)) {
      const m = normalized.slice(i).match(/^\d+(?:\.\d+)?/);
      if (!m) throw new AlgEvalError("errSyntax", "invalid number literal");
      tokens.push({ type: "num", value: m[0] });
      i += m[0].length;
    } else if (/[a-zA-Z]/.test(ch)) {
      tokens.push({ type: "var", value: ch });
      i++;
    } else if ("+-*/()".includes(ch)) {
      tokens.push({ type: ch, value: ch });
      i++;
    } else {
      throw new AlgEvalError("errSyntax", `unexpected character: ${ch}`);
    }
  }

  // Insert explicit '*' for implicit multiplication: 5q -> 5*q, 2(q+1) -> 2*(q+1), )( -> )*(, q(x) -> q*(x)
  const out = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    const prev = out[out.length - 1];
    if (
      prev &&
      (prev.type === "num" || prev.type === "var" || prev.type === ")") &&
      (cur.type === "var" || cur.type === "(" || (prev.type === "var" && cur.type === "num") || (prev.type === ")" && cur.type === "num"))
    ) {
      out.push({ type: "*", value: "*" });
    }
    out.push(cur);
  }
  return out;
}

export function parseAlgebraAst(expr, allowedVars = null) {
  const tokens = tokenizeAlgebra(expr);
  let i = 0;
  let depth = 0;

  function peek() {
    return tokens[i] || null;
  }

  function parsePrimary() {
    if (++depth > 32) throw new AlgEvalError("errSyntax", "expression too deeply nested");
    try {
      const tk = peek();
      if (!tk) throw new AlgEvalError("errSyntax", "unexpected end of expression");
      if (tk.type === "(") {
        i++;
        const inner = parseAddSub();
        if (peek()?.type !== ")") throw new AlgEvalError("errParen", "unbalanced parentheses");
        i++;
        return { kind: "group", inner };
      }
      if (tk.type === "-" || tk.type === "+") {
        i++;
        return { kind: "unary", op: tk.type, right: parsePrimary() };
      }
      if (tk.type === "num") {
        i++;
        return { kind: "num", raw: tk.value, rat: parseNumberRat(tk.value) };
      }
      if (tk.type === "var") {
        i++;
        if (Array.isArray(allowedVars) && allowedVars.length && !allowedVars.includes(tk.value)) {
          throw new AlgEvalError("errVar", `unknown variable: ${tk.value}`);
        }
        return { kind: "var", name: tk.value };
      }
      throw new AlgEvalError("errSyntax", `unexpected token: ${tk.value}`);
    } finally {
      depth--;
    }
  }

  function parseMulDiv() {
    let left = parsePrimary();
    while (peek()?.type === "*" || peek()?.type === "/") {
      const op = tokens[i++].type;
      const right = parsePrimary();
      left = { kind: "bin", op, left, right };
    }
    return left;
  }

  function parseAddSub() {
    let left = parseMulDiv();
    while (peek()?.type === "+" || peek()?.type === "-") {
      const op = tokens[i++].type;
      const right = parseMulDiv();
      left = { kind: "bin", op, left, right };
    }
    return left;
  }

  const ast = parseAddSub();
  if (i !== tokens.length) {
    if (peek()?.type === ")") throw new AlgEvalError("errParen", "unexpected closing parenthesis");
    throw new AlgEvalError("errSyntax", `unexpected trailing token: ${peek()?.value}`);
  }
  return ast;
}

function evalAstRat(node, varRats) {
  if (node.kind === "num") return node.rat;
  if (node.kind === "var") {
    if (!Object.hasOwn(varRats, node.name)) throw new AlgEvalError("errVar", `missing variable value: ${node.name}`);
    return varRats[node.name];
  }
  if (node.kind === "group") return evalAstRat(node.inner, varRats);
  if (node.kind === "unary") {
    const [n, d] = evalAstRat(node.right, varRats);
    return node.op === "-" ? [-n, d] : [n, d];
  }
  const a = evalAstRat(node.left, varRats);
  const b = evalAstRat(node.right, varRats);
  if (node.op === "+") return makeRat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  if (node.op === "-") return makeRat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
  if (node.op === "*") return makeRat(a[0] * b[0], a[1] * b[1]);
  return makeRat(a[0] * b[1], a[1] * b[0]);
}

export function evaluateAlgebraExpr(expr, vars = {}, opts = {}) {
  const ast = parseAlgebraAst(expr, opts.allowedVars || null);
  const varRats = {};
  for (const [k, v] of Object.entries(vars || {})) {
    varRats[k] = typeof v === "number" ? parseNumberRat(String(v)) : parseNumberRat(v);
  }
  const rat = evalAstRat(ast, varRats);
  const exactDot = formatRat(rat, Boolean(opts.preferMixed));
  const exactComma = fmtAlgComma(exactDot);
  const numeric = Number(rat[0]) / Number(rat[1]);
  return { rat, exactDot, exactComma, numeric, ast };
}

function renderAstText(node, varRats = null, wrap = false) {
  const fmtVal = (r) => fmtAlgComma(formatRat(r, false));
  if (node.kind === "num") return fmtAlgComma(node.raw);
  if (node.kind === "var") {
    if (!varRats) return node.name;
    const r = varRats[node.name];
    const s = fmtVal(r);
    return r[0] < 0n ? `(${s})` : s;
  }
  if (node.kind === "group") return `(${renderAstText(node.inner, varRats, false)})`;
  if (node.kind === "unary") return `${node.op === "-" ? "−" : ""}${renderAstText(node.right, varRats, true)}`;
  const opSym = { "+": " + ", "-": " − ", "*": " × ", "/": " ÷ " }[node.op];
  const txt = `${renderAstText(node.left, varRats, true)}${opSym}${renderAstText(node.right, varRats, true)}`;
  return wrap ? txt : txt;
}

export function evaluateAlgebraSteps(expr, vars = {}, opts = {}) {
  const res = evaluateAlgebraExpr(expr, vars, opts);
  const varRats = {};
  for (const [k, v] of Object.entries(vars || {})) {
    varRats[k] = parseNumberRat(String(v));
  }
  const symbolic = prettyAlgExpr(expr);
  const substituted = renderAstText(res.ast, varRats, false);
  const intermediateSteps = [];

  function collapseOnce(node) {
    if (node.kind === "num" || node.kind === "var") return { node, changed: false };
    if (node.kind === "group") {
      if (node.inner.kind === "num" || node.inner.kind === "var") {
        const rat = evalAstRat(node.inner, varRats);
        return { node: { kind: "num", raw: formatRat(rat), rat }, changed: true };
      }
      const sub = collapseOnce(node.inner);
      return { node: sub.changed ? { kind: "group", inner: sub.node } : node, changed: sub.changed };
    }
    if (node.kind === "unary") {
      const sub = collapseOnce(node.right);
      if (sub.changed) return { node: { kind: "unary", op: node.op, right: sub.node }, changed: true };
      const rat = evalAstRat(node, varRats);
      return { node: { kind: "num", raw: formatRat(rat), rat }, changed: true };
    }
    const leftDone = node.left.kind === "num" || node.left.kind === "var";
    const rightDone = node.right.kind === "num" || node.right.kind === "var";
    if (!leftDone) {
      const subL = collapseOnce(node.left);
      if (subL.changed) return { node: { ...node, left: subL.node }, changed: true };
    }
    if (!rightDone) {
      const subR = collapseOnce(node.right);
      if (subR.changed) return { node: { ...node, right: subR.node }, changed: true };
    }
    const rat = evalAstRat(node, varRats);
    return { node: { kind: "num", raw: formatRat(rat), rat }, changed: true };
  }

  let cur = res.ast;
  for (let k = 0; k < 6; k++) {
    const next = collapseOnce(cur);
    if (!next.changed) break;
    const text = renderAstText(next.node, varRats, false);
    if (text !== substituted && !intermediateSteps.includes(text)) {
      intermediateSteps.push(text);
    }
    cur = next.node;
  }
  if (!intermediateSteps.includes(res.exactComma)) intermediateSteps.push(res.exactComma);
  return { ...res, symbolic, substituted, steps: [substituted, ...intermediateSteps] };
}

function getEffectiveExprList(params, state) {
  const presets = Array.isArray(params.presets) && params.presets.length ? params.presets : null;
  const baseList = presets
    ? presets[Math.min(state.presetIndex || 0, presets.length - 1)].expressions
    : params.expressions || [];
  if (state.customExpr && baseList.length) {
    return [{ ...baseList[0], expr: state.customExpr }, ...baseList.slice(1)];
  }
  return baseList;
}

export function algebraExprSvg(params, state, locale = "kaa") {
  const t = trAlg[locale] || trAlg.kaa;
  const vName = params.varName || "x";
  const val = state.value;
  const exprList = getEffectiveExprList(params, state);
  const vars = { [vName]: val };
  const evaluated = exprList.map((item) => {
    try {
      const trace = evaluateAlgebraSteps(item.expr, vars);
      return { item, ok: true, trace };
    } catch (err) {
      return { item, ok: false, error: err };
    }
  });

  const first = evaluated[0];
  const primaryLabel = first?.item?.label?.[locale] || prettyAlgExpr(first?.item?.expr || vName);
  const a11yText = esc(
    `${vName} = ${fmtAlgComma(val)} · ${primaryLabel} = ${first?.ok ? first.trace.exactComma : "?"} · ${t.tableTitle}`.slice(0, 220)
  );

  const r = (x, y, w, h, fill, rx = 8, stroke = "none") =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
  const tx = (x, y, s, size = 18, fill = "#0f172a", weight = 700, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
  const ln = (x1, y1, x2, y2, c = "#cbd5e1", w = 2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="350" viewBox="0 0 800 350" role="img" aria-label="${a11yText}"><title>${a11yText}</title>`;
  svg += r(1, 1, 798, 348, "#f8fafc", 14, "#cbd5e1");

  // Header strip showing active variable pill
  svg += r(18, 16, 175, 42, "#dbeafe", 10, "#2563eb");
  svg += tx(105, 43, `${vName} = ${fmtAlgComma(val)}`, 21, "#1e3a8a", 800, "middle");
  const modeTitle = params.title?.[locale] || primaryLabel;
  svg += tx(780, 42, modeTitle, 17, "#475569", 700, "end");

  if (params.kind === "compare" && evaluated.length >= 2) {
    const a = evaluated[0];
    const b = evaluated[1];
    const vals = [a.ok ? a.trace.numeric : 0, b.ok ? b.trace.numeric : 0];
    const maxAbs = Math.max(1, ...vals.map((n) => Math.abs(n)));
    [a, b].forEach((entry, idx) => {
      const y = 78 + idx * 78;
      const col = idx === 0 ? "#2563eb" : "#0d9488";
      const soft = idx === 0 ? "#dbeafe" : "#ccfbf1";
      const exprTxt = prettyAlgExpr(entry.item.expr);
      const valTxt = entry.ok ? entry.trace.exactComma : "!";
      const barW = entry.ok ? Math.min(440, Math.max(18, (Math.abs(entry.trace.numeric) / maxAbs) * 420)) : 0;
      svg += r(24, y, 752, 66, "#ffffff", 10, "#e2e8f0");
      svg += r(34, y + 10, 185, 46, soft, 8, col);
      svg += tx(126, y + 40, exprTxt, 21, "#0f172a", 800, "middle");
      svg += r(234, y + 18, 430, 30, "#e2e8f0", 6);
      if (barW > 0) svg += r(234, y + 18, barW, 30, col, 6);
      svg += tx(760, y + 40, `= ${valTxt}`, 22, col, 800, "end");
    });
    const isSame = a.ok && b.ok && a.trace.rat[0] * b.trace.rat[1] === b.trace.rat[0] * a.trace.rat[1];
    svg += r(255, 240, 290, 36, isSame ? "#dcfce7" : "#fef3c7", 18, isSame ? "#16a34a" : "#d97706");
    svg += tx(400, 264, isSame ? t.equal : t.notEqual, 18, isSame ? "#166534" : "#92400e", 800, "middle");
  } else if (params.kind === "bar") {
    // Visual bar decomposition + division/multiplication block diagram
    const blockCount = Math.min(6, Math.max(1, Number(params.barRepeat || 1)));
    const showConstant = Number(params.barConstant || 0);
    const divisor = Number(params.barDivisor || 0);
    if (divisor >= 2) {
      svg += r(40, 92, 720, 62, "#dbeafe", 10, "#2563eb");
      const sw = 720 / divisor;
      for (let i = 0; i < divisor; i++) {
        if (i > 0) svg += ln(40 + i * sw, 92, 40 + i * sw, 154, "#2563eb", 2);
        svg += tx(40 + (i + 0.5) * sw, 129, i === 0 && first?.ok ? `${vName} ÷ ${divisor} = ${first.trace.exactComma}` : `${vName} ÷ ${divisor}`, Math.min(18, Math.max(13, sw / 8)), "#0f172a", 700, "middle");
      }
      svg += tx(400, 80, `${vName} = ${fmtAlgComma(val)}`, 16, "#2563eb", 700, "middle");
    } else {
      const totalParts = blockCount + (showConstant !== 0 ? 1 : 0);
      const unitW = Math.min(140, 640 / Math.max(1, totalParts));
      const startX = (800 - totalParts * unitW) / 2;
      for (let i = 0; i < blockCount; i++) {
        svg += r(startX + i * unitW + 3, 94, unitW - 6, 56, "#dbeafe", 9, "#2563eb");
        svg += tx(startX + (i + 0.5) * unitW, 128, `${vName} (${fmtAlgComma(val)})`, Math.min(17, Math.max(12, unitW / 7)), "#1e3a8a", 800, "middle");
      }
      if (showConstant !== 0) {
        const cx = startX + blockCount * unitW + 3;
        const cTxt = showConstant > 0 ? `+ ${fmtAlgComma(showConstant)}` : `− ${fmtAlgComma(Math.abs(showConstant))}`;
        svg += r(cx, 94, unitW - 6, 56, showConstant > 0 ? "#ccfbf1" : "#fee2e2", 9, showConstant > 0 ? "#0d9488" : "#dc2626");
        svg += tx(cx + (unitW - 6) / 2, 128, cTxt, 18, "#0f172a", 800, "middle");
      }
    }
    svg += r(130, 174, 540, 58, "#ffffff", 12, "#0d9488");
    svg += tx(400, 211, `${prettyAlgExpr(first?.item?.expr)} = ${first?.ok ? first.trace.exactComma : "—"}`, 23, "#0d9488", 800, "middle");
  } else {
    // Expression machine + live value cards
    svg += r(28, 76, 175, 92, "#dbeafe", 12, "#2563eb");
    svg += tx(115, 102, t.inputMachine, 14, "#1e40af", 700, "middle");
    svg += tx(115, 142, `${vName} = ${fmtAlgComma(val)}`, 24, "#0f172a", 800, "middle");
    svg += tx(226, 130, "→", 26, "#d97706", 800, "middle");
    svg += r(250, 76, 300, 92, "#f0fdfa", 12, "#0d9488");
    svg += tx(400, 102, t.ruleMachine, 14, "#0f766e", 700, "middle");
    svg += tx(400, 142, prettyAlgExpr(first?.item?.expr || ""), Math.min(24, Math.max(15, 290 / Math.max(6, String(first?.item?.expr || "").length))), "#0f172a", 800, "middle");
    svg += tx(574, 130, "→", 26, "#d97706", 800, "middle");
    svg += r(598, 76, 174, 92, "#fef3c7", 12, "#d97706");
    svg += tx(685, 102, t.outputMachine, 14, "#92400e", 700, "middle");
    svg += tx(685, 142, first?.ok ? first.trace.exactComma : "!", 26, "#92400e", 800, "middle");

    if (evaluated.length > 1) {
      const cardW = 744 / evaluated.length;
      evaluated.forEach((entry, idx) => {
        const cx = 28 + idx * cardW;
        const col = PALETTE[idx % PALETTE.length];
        svg += r(cx + 3, 184, cardW - 6, 62, "#ffffff", 9, col);
        svg += tx(cx + cardW / 2, 208, prettyAlgExpr(entry.item.expr), 16, "#475569", 700, "middle");
        svg += tx(cx + cardW / 2, 234, entry.ok ? `= ${entry.trace.exactComma}` : "÷ 0!", 20, col, 800, "middle");
      });
    }
  }

  // Step-by-step substitution bar at bottom of SVG
  svg += ln(24, 286, 776, 286, "#cbd5e1", 1);
  if (first?.ok) {
    const steps = first.trace.steps;
    const shownCount = Math.min(steps.length, Math.max(1, state.step + 1));
    const sw = 744 / steps.length;
    steps.forEach((st, idx) => {
      const bx = 28 + idx * sw;
      const revealed = idx < shownCount;
      svg += r(bx + 3, 294, sw - 6, 44, revealed ? "#e0f2fe" : "#e2e8f0", 8, revealed ? "#2563eb" : "none");
      svg += tx(bx + sw / 2, 322, revealed ? st : "?", Math.min(18, Math.max(12, (sw - 12) / Math.max(3, st.length * 0.65))), revealed ? "#0f172a" : "#64748b", 800, "middle");
    });
  } else {
    svg += r(28, 294, 744, 44, "#fee2e2", 8, "#dc2626");
    svg += tx(400, 322, t.errDivZero, 16, "#991b1b", 700, "middle");
  }

  return svg + "</svg>";
}

export function createG6AlgebraModel(root, binding, locale = "kaa", onChange = () => {}) {
  const p = binding?.initialParams;
  if (!p || !Array.isArray(p.expressions) || !p.expressions.length) {
    throw new Error("bad MOD-ALG-EXPR-TABLE params");
  }
  const t = trAlg[locale] || trAlg.kaa;
  const vName = p.varName || "x";
  const vMin = Number.isFinite(p.varMin) ? p.varMin : 0;
  const vMax = Number.isFinite(p.varMax) ? p.varMax : 15;
  const vStep = Number.isFinite(p.varStep) && p.varStep > 0 ? p.varStep : 1;
  const initVal = Number.isFinite(p.initialValue) ? p.initialValue : Math.round((vMin + vMax) / 2);

  let state = {
    value: initVal,
    step: Number.isInteger(p.initialStep) ? Math.max(0, p.initialStep) : 0,
    presetIndex: 0,
    customExpr: null
  };
  let dead = false;
  let customError = "";
  const d = root.ownerDocument;

  const el = (tag, text = "", parent = root, cls = "") => {
    const node = d.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };

  const emit = () => {
    render();
    onChange({ ...state });
  };

  function getMaxSteps() {
    const list = getEffectiveExprList(p, state);
    try {
      return Math.max(1, evaluateAlgebraSteps(list[0].expr, { [vName]: state.value }).steps.length - 1);
    } catch {
      return 1;
    }
  }

  function render() {
    if (dead) return;
    root.replaceChildren();
    root.classList.add("model", "ch07-model", "g6-alg-model");

    const visual = el("div", "", root, "ch07-visual");
    visual.innerHTML = algebraExprSvg(p, state, locale);

    el("p", t.think, root, "decimal-hint");

    // Primary interactive controls: slider + number input + presets + step + reset (>=44x44px hit targets)
    const controls = el("div", "", root, "decimal-controls ch07-controls g6-alg-controls");

    if (Array.isArray(p.presets) && p.presets.length > 1) {
      const pLab = el("label", `${t.preset}: `, controls);
      const pSel = el("select", "", pLab);
      pSel.setAttribute("aria-label", t.preset);
      for (const [idx, pr] of p.presets.entries()) {
        const op = el("option", pr.label?.[locale] || `${t.preset} ${idx + 1}`, pSel);
        op.value = String(idx);
      }
      pSel.value = String(state.presetIndex);
      pSel.onchange = () => {
        state = { ...state, presetIndex: Number(pSel.value), customExpr: null, step: 0 };
        customError = "";
        emit();
      };
    }

    const sliderWrap = el("label", `${t.variable} ${vName} = `, controls, "g6-alg-var-wrap");
    const slider = d.createElement("input");
    slider.type = "range";
    slider.min = String(vMin);
    slider.max = String(vMax);
    slider.step = String(vStep);
    slider.value = String(state.value);
    slider.setAttribute("aria-label", `${t.variable} ${vName}`);
    sliderWrap.append(slider);

    const numIn = d.createElement("input");
    numIn.type = "number";
    numIn.min = String(vMin);
    numIn.max = String(vMax);
    numIn.step = String(vStep);
    numIn.value = String(state.value);
    numIn.className = "g6-alg-num";
    numIn.setAttribute("aria-label", `${t.variable} ${vName} ${t.result}`);
    sliderWrap.append(numIn);

    const applyValue = (raw) => {
      const n = Number(raw);
      if (!Number.isFinite(n)) return;
      const clamped = Math.min(vMax, Math.max(vMin, n));
      state = { ...state, value: clamped };
      emit();
    };
    slider.oninput = () => applyValue(slider.value);
    numIn.onchange = () => applyValue(numIn.value);

    const maxSteps = getMaxSteps();
    const stepBtn = el("button", `${t.step} · ${Math.min(state.step, maxSteps)}/${maxSteps}`, controls);
    stepBtn.type = "button";
    stepBtn.disabled = state.step >= maxSteps;
    stepBtn.onclick = () => {
      state = { ...state, step: Math.min(maxSteps, state.step + 1) };
      emit();
    };

    const resetBtn = el("button", t.reset, controls);
    resetBtn.type = "button";
    resetBtn.onclick = () => {
      customError = "";
      state = { value: initVal, step: 0, presetIndex: 0, customExpr: null };
      emit();
    };

    if (p.editableExpression !== false) {
      const exprBar = el("form", "", root, "g6-alg-expr-form");
      const exprLab = el("label", `${t.customExpr} (${vName}): `, exprBar);
      const exprIn = d.createElement("input");
      exprIn.type = "text";
      exprIn.value = state.customExpr || getEffectiveExprList(p, state)[0]?.expr || vName;
      exprIn.setAttribute("aria-label", t.customExpr);
      exprLab.append(exprIn);
      const applyBtn = el("button", t.apply, exprBar);
      applyBtn.type = "submit";
      const statusEl = el("div", customError, root, customError ? "g6-alg-status bad" : "g6-alg-status");
      statusEl.setAttribute("role", "status");
      exprBar.onsubmit = (ev) => {
        ev.preventDefault();
        const raw = exprIn.value.trim();
        try {
          evaluateAlgebraExpr(raw, { [vName]: state.value }, { allowedVars: [vName] });
          customError = "";
          state = { ...state, customExpr: raw, step: 0 };
          emit();
        } catch (err) {
          customError = t[err?.code] || t.errSyntax;
          statusEl.textContent = customError;
          statusEl.className = "g6-alg-status bad";
        }
      };
    }

    // Dynamic Expression-Value Table
    const exprList = getEffectiveExprList(p, state);
    const baseSamples = Array.isArray(p.sampleValues) && p.sampleValues.length ? p.sampleValues : [0, 1, 2, 4, 6];
    const rowValues = [...baseSamples];
    if (!rowValues.includes(state.value)) rowValues.push(state.value);
    rowValues.sort((a, b) => a - b);

    const tableWrap = el("div", "", root, "g6-alg-table-wrap");
    const table = el("table", "", tableWrap, "g6-alg-table");
    const cap = el("caption", t.tableTitle, table);
    cap.className = "g6-alg-caption";
    const thead = el("thead", "", table);
    const hRow = el("tr", "", thead);
    el("th", vName, hRow);
    for (const item of exprList) {
      el("th", prettyAlgExpr(item.expr), hRow);
    }

    const tbody = el("tbody", "", table);
    for (const rv of rowValues) {
      const tr = el("tr", "", tbody);
      if (rv === state.value) tr.className = "is-active";
      const thCell = el("th", fmtAlgComma(rv), tr);
      thCell.scope = "row";
      for (const item of exprList) {
        try {
          const res = evaluateAlgebraExpr(item.expr, { [vName]: rv });
          el("td", res.exactComma, tr);
        } catch {
          el("td", "∅", tr);
        }
      }
    }
  }

  render();
  return {
    getState: () => ({ ...state }),
    setState(s) {
      if (!s || typeof s !== "object") return false;
      const val = Number(s.value);
      if (!Number.isFinite(val) || val < vMin || val > vMax) return false;
      const stp = Number(s.step ?? 0);
      if (!Number.isInteger(stp) || stp < 0 || stp > 8) return false;
      const pIdx = Number(s.presetIndex ?? 0);
      if (!Number.isInteger(pIdx) || pIdx < 0) return false;
      let nextCustom = null;
      if (s.customExpr !== null && s.customExpr !== undefined) {
        if (typeof s.customExpr !== "string") return false;
        try {
          evaluateAlgebraExpr(s.customExpr, { [vName]: val }, { allowedVars: [vName] });
          nextCustom = s.customExpr;
        } catch {
          return false;
        }
      }
      state = { value: val, step: stp, presetIndex: pIdx, customExpr: nextCustom };
      render();
      return true;
    },
    reset() {
      customError = "";
      state = { value: initVal, step: 0, presetIndex: 0, customExpr: null };
      emit();
    },
    exportSvg() {
      return root.querySelector("svg")?.outerHTML || null;
    },
    destroy() {
      dead = true;
      root.replaceChildren();
      root.classList.remove("model", "ch07-model", "g6-alg-model");
    }
  };
}


// =========================================================
// SAB-027 — MOD-ALG-BALANCE & MOD-WORD-BAR (Grade 6 Ch. I)
// =========================================================

const trBal = {
  kaa: {
    step: "Qádem",
    reset: "Qayta baslaw",
    preset: "Mısal",
    balanced: "Teńsalmaqlı (=)",
    solved: "Sheshim tabıldı",
    identity: "Barlıq mánisler ushın teń",
    contradiction: "Sheshimi joq",
    opSubConst: "Eki tárepten alıw",
    opAddConst: "Eki tárepke qosıw",
    opSubVar: "Eki tárepten belgisiz alıw",
    opDivCoeff: "Koefficientke bóliw",
    bothSides: "Eki pallaǵa teń ámel qollanıladı (teńlik saqlanadı).",
    verifyLabel: "Tekseriw",
    initialEq: "Baslanǵısh teńleme",
    leftPan: "Shep palla",
    rightPan: "Oń palla"
  },
  uz: {
    step: "Qadam",
    reset: "Qayta boshlash",
    preset: "Misol",
    balanced: "Muvozanatda (=)",
    solved: "Yechim topildi",
    identity: "Barcha qiymatlar uchun teng",
    contradiction: "Yechimi yo‘q",
    opSubConst: "Har ikki tomondan ayirish",
    opAddConst: "Har ikki tomonga qo‘shish",
    opSubVar: "Har ikki tomondan noma’lum ayirish",
    opDivCoeff: "Koeffitsiyentga bo‘lish",
    bothSides: "Har ikki pallaga bir xil amal qo‘llaniladi (tenglik saqlanadi).",
    verifyLabel: "Tekshirish",
    initialEq: "Boshlang‘ich tenglama",
    leftPan: "Chap palla",
    rightPan: "O‘ng palla"
  },
  ru: {
    step: "Шаг",
    reset: "Сбросить",
    preset: "Пример",
    balanced: "Равновесие (=)",
    solved: "Решение найдено",
    identity: "Верно при любом значении",
    contradiction: "Нет решений",
    opSubConst: "Вычесть из обеих частей",
    opAddConst: "Прибавить к обеим частям",
    opSubVar: "Вычесть переменную из обеих частей",
    opDivCoeff: "Разделить обе части",
    bothSides: "Одинаковое действие к обеим чашам сохраняет равенство.",
    verifyLabel: "Проверка",
    initialEq: "Исходное уравнение",
    leftPan: "Левая чаша",
    rightPan: "Правая чаша"
  }
};

function ratAdd(a, b) {
  return makeRat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
}
function ratSub(a, b) {
  return makeRat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
}
function ratMul(a, b) {
  return makeRat(a[0] * b[0], a[1] * b[1]);
}
function ratDiv(a, b) {
  if (b[0] === 0n) throw new AlgEvalError("errDivZero", "division by zero");
  return makeRat(a[0] * b[1], a[1] * b[0]);
}

function panToRats(side) {
  return {
    v: parseNumberRat(String(side?.varCoeff ?? 0)),
    c: parseNumberRat(String(side?.constant ?? 0))
  };
}

export function initBalanceState(params) {
  const L = panToRats(params.left);
  const R = panToRats(params.right);
  return {
    varName: params.left?.varName || params.right?.varName || params.varName || "x",
    lv: L.v,
    lc: L.c,
    rv: R.v,
    rc: R.c,
    history: []
  };
}

export function evalBalancePan(pan, xVal) {
  const xRat = parseNumberRat(String(xVal));
  const leftVal = ratAdd(ratMul(pan.lv, xRat), pan.lc);
  const rightVal = ratAdd(ratMul(pan.rv, xRat), pan.rc);
  return {
    leftVal,
    rightVal,
    equal: leftVal[0] * rightVal[1] === rightVal[0] * leftVal[1]
  };
}

export function solveBalancePan(pan) {
  const dv = ratSub(pan.lv, pan.rv);
  const dc = ratSub(pan.rc, pan.lc);
  if (dv[0] === 0n) {
    return { status: dc[0] === 0n ? "identity" : "contradiction", rootRat: null };
  }
  return { status: "unique", rootRat: ratDiv(dc, dv) };
}

export function applySymmetricOp(pan, op) {
  const next = {
    varName: pan.varName,
    lv: pan.lv,
    lc: pan.lc,
    rv: pan.rv,
    rc: pan.rc,
    history: [...(pan.history || [])]
  };
  const v = next.varName;
  if (op.type === "addConst") {
    const amt = parseNumberRat(String(op.amount));
    next.lc = ratAdd(next.lc, amt);
    next.rc = ratAdd(next.rc, amt);
    const s = fmtAlgComma(formatRat([absBig(amt[0]), amt[1]]));
    next.history.push(amt[0] < 0n ? `− ${s}` : `+ ${s}`);
  } else if (op.type === "addVar") {
    const amt = parseNumberRat(String(op.coeff));
    next.lv = ratAdd(next.lv, amt);
    next.rv = ratAdd(next.rv, amt);
    const absCoeff = [absBig(amt[0]), amt[1]];
    const coeffStr = absCoeff[0] === 1n && absCoeff[1] === 1n ? "" : fmtAlgComma(formatRat(absCoeff));
    next.history.push(amt[0] < 0n ? `− ${coeffStr}${v}` : `+ ${coeffStr}${v}`);
  } else if (op.type === "div") {
    const d = parseNumberRat(String(op.divisor));
    if (d[0] === 0n) throw new AlgEvalError("errDivZero", "cannot divide both sides by zero");
    next.lv = ratDiv(next.lv, d);
    next.lc = ratDiv(next.lc, d);
    next.rv = ratDiv(next.rv, d);
    next.rc = ratDiv(next.rc, d);
    next.history.push(`÷ ${fmtAlgComma(formatRat(d))}`);
  } else {
    throw new Error("unknown balance op");
  }
  return next;
}

export function buildGuidedBalanceSteps(initialPan) {
  const steps = [];
  let cur = initialPan;
  if (cur.rv[0] !== 0n) {
    cur = applySymmetricOp(cur, { type: "addVar", coeff: Number(ratSub([0n, 1n], cur.rv)[0]) / Number(cur.rv[1]) });
    steps.push(cur);
  }
  if (cur.lc[0] !== 0n) {
    cur = applySymmetricOp(cur, { type: "addConst", amount: Number(ratSub([0n, 1n], cur.lc)[0]) / Number(cur.lc[1]) });
    steps.push(cur);
  }
  if (cur.lv[0] !== 0n && !(cur.lv[0] === 1n && cur.lv[1] === 1n)) {
    const divVal = Number(cur.lv[0]) / Number(cur.lv[1]);
    cur = applySymmetricOp(cur, { type: "div", divisor: divVal });
    steps.push(cur);
  }
  return steps;
}

function formatPanSide(vRat, cRat, varName) {
  const parts = [];
  if (vRat[0] !== 0n) {
    const absV = [absBig(vRat[0]), vRat[1]];
    const coeff = absV[0] === 1n && absV[1] === 1n ? "" : fmtAlgComma(formatRat(absV));
    parts.push(`${vRat[0] < 0n ? "−" : ""}${coeff}${varName}`);
  }
  if (cRat[0] !== 0n || parts.length === 0) {
    const absC = fmtAlgComma(formatRat([absBig(cRat[0]), cRat[1]]));
    if (parts.length === 0) {
      parts.push(cRat[0] < 0n ? `−${absC}` : absC);
    } else {
      parts.push(cRat[0] < 0n ? `− ${absC}` : `+ ${absC}`);
    }
  }
  return parts.join(" ");
}

export function formatBalanceEquation(pan) {
  return `${formatPanSide(pan.lv, pan.lc, pan.varName)} = ${formatPanSide(pan.rv, pan.rc, pan.varName)}`;
}

export function algBalanceSvg(params, pan, locale = "kaa") {
  const t = trBal[locale] || trBal.kaa;
  const eqText = formatBalanceEquation(pan);
  const solved = pan.rv[0] === 0n && pan.lc[0] === 0n && pan.lv[0] === 1n && pan.lv[1] === 1n;
  const titleText = params.title?.[locale] || eqText;
  const a11yText = esc(`${titleText} · ${eqText} · ${t.balanced}`.slice(0, 220));

  const r = (x, y, w, h, fill, rx = 8, stroke = "none") =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
  const tx = (x, y, s, size = 18, fill = "#0f172a", weight = 700, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
  const ln = (x1, y1, x2, y2, c = "#475569", w = 3) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="350" viewBox="0 0 800 350" role="img" aria-label="${a11yText}"><title>${a11yText}</title>`;
  svg += r(1, 1, 798, 348, "#f8fafc", 14, "#cbd5e1");

  // Equation header banner
  svg += r(210, 14, 380, 44, solved ? "#dcfce7" : "#dbeafe", 10, solved ? "#16a34a" : "#2563eb");
  svg += tx(400, 43, eqText, 24, solved ? "#166534" : "#1e3a8a", 800, "middle");
  svg += tx(24, 41, t.leftPan, 14, "#475569", 700, "start");
  svg += tx(776, 41, t.rightPan, 14, "#475569", 700, "end");

  // Draw Pan Contents (left center x=190, right center x=610, base y=174)
  const drawPanItems = (cx, vRat, cRat) => {
    const varWhole = vRat[1] === 1n ? Number(vRat[0]) : 0;
    const drawVarCount = varWhole > 0 && varWhole <= 6 ? varWhole : vRat[0] !== 0n ? 1 : 0;
    const hasConst = cRat[0] !== 0n;
    const items = [];
    if (drawVarCount > 0) {
      if (varWhole > 0 && varWhole <= 6) {
        for (let i = 0; i < varWhole; i++) items.push({ kind: "var", txt: pan.varName });
      } else {
        const coeffTxt = vRat[0] === 1n && vRat[1] === 1n ? pan.varName : `${fmtAlgComma(formatRat(vRat))}${pan.varName}`;
        items.push({ kind: "var", txt: coeffTxt });
      }
    }
    if (hasConst) {
      items.push({
        kind: cRat[0] < 0n ? "neg" : "pos",
        txt: fmtAlgComma(formatRat(cRat))
      });
    }
    if (!items.length) items.push({ kind: "zero", txt: "0" });

    const maxW = 240;
    const gap = 6;
    const itemW = Math.min(72, Math.max(34, (maxW - gap * (items.length - 1)) / items.length));
    const totalW = items.length * itemW + gap * (items.length - 1);
    let sx = cx - totalW / 2;
    for (const it of items) {
      const fill = it.kind === "var" ? "#dbeafe" : it.kind === "pos" ? "#ccfbf1" : it.kind === "neg" ? "#fee2e2" : "#e2e8f0";
      const stroke = it.kind === "var" ? "#2563eb" : it.kind === "pos" ? "#0d9488" : it.kind === "neg" ? "#dc2626" : "#94a3b8";
      const fg = it.kind === "var" ? "#1e3a8a" : it.kind === "pos" ? "#0f766e" : it.kind === "neg" ? "#991b1b" : "#475569";
      svg += r(sx, 118, itemW, 52, fill, 8, stroke);
      svg += tx(sx + itemW / 2, 151, it.txt, Math.min(20, Math.max(13, itemW / Math.max(2, it.txt.length * 0.7))), fg, 800, "middle");
      sx += itemW + gap;
    }
  };

  drawPanItems(190, pan.lv, pan.lc);
  drawPanItems(610, pan.rv, pan.rc);

  // Two-pan scale geometry
  svg += ln(60, 174, 320, 174, "#0f172a", 4); // left pan
  svg += ln(480, 174, 740, 174, "#0f172a", 4); // right pan
  svg += ln(190, 174, 190, 206, "#64748b", 3);
  svg += ln(610, 174, 610, 206, "#64748b", 3);
  svg += ln(190, 206, 610, 206, "#334155", 6); // main beam (level = equality holds)
  svg += `<polygon points="400,206 370,256 430,256" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>`;
  svg += r(345, 256, 110, 14, "#0f172a", 5);
  svg += tx(400, 194, "=", 24, "#0d9488", 800, "middle");

  // Status & Operation History strip
  svg += ln(24, 282, 776, 282, "#cbd5e1", 1);
  const trail = [t.initialEq, ...pan.history];
  const maxShow = Math.min(4, trail.length);
  const slice = trail.slice(trail.length - maxShow);
  const bw = 744 / maxShow;
  slice.forEach((lbl, idx) => {
    const bx = 28 + idx * bw;
    const isLast = idx === maxShow - 1;
    svg += r(bx + 3, 294, bw - 6, 42, isLast && solved ? "#dcfce7" : "#e0f2fe", 8, isLast && solved ? "#16a34a" : "#2563eb");
    svg += tx(bx + bw / 2, 321, lbl, Math.min(16, Math.max(12, bw / Math.max(6, lbl.length * 0.7))), "#0f172a", 700, "middle");
  });

  return svg + "</svg>";
}

export function createG6BalanceModel(root, binding, locale = "kaa", onChange = () => {}) {
  const p = binding?.initialParams;
  if (!p || !p.left || !p.right) {
    throw new Error("bad MOD-ALG-BALANCE params");
  }
  const t = trBal[locale] || trBal.kaa;
  const presets = Array.isArray(p.presets) && p.presets.length ? p.presets : [p];
  let presetIndex = 0;
  let stepIndex = 0;
  let manualPan = null;
  let dead = false;
  const d = root.ownerDocument;

  const currentBase = () => presets[Math.min(presetIndex, presets.length - 1)] || p;
  const getPan = () => {
    if (manualPan) return manualPan;
    const basePan = initBalanceState(currentBase());
    const guided = buildGuidedBalanceSteps(basePan);
    return stepIndex > 0 ? guided[Math.min(stepIndex, guided.length) - 1] || basePan : basePan;
  };

  const el = (tag, text = "", parent = root, cls = "") => {
    const node = d.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };

  const serialize = () => ({ presetIndex, stepIndex, manual: manualPan ? formatBalanceEquation(manualPan) : null });
  const emit = () => {
    render();
    onChange(serialize());
  };

  function render() {
    if (dead) return;
    root.replaceChildren();
    root.classList.add("model", "ch07-model", "g6-bal-model");

    const base = currentBase();
    const initPan = initBalanceState(base);
    const guided = buildGuidedBalanceSteps(initPan);
    const pan = getPan();
    const sol = solveBalancePan(pan);

    const visual = el("div", "", root, "ch07-visual");
    visual.innerHTML = algBalanceSvg(base, pan, locale);

    el("p", t.bothSides, root, "decimal-hint");

    const controls = el("div", "", root, "decimal-controls ch07-controls g6-alg-controls");

    if (presets.length > 1) {
      const pLab = el("label", `${t.preset}: `, controls);
      const sel = el("select", "", pLab);
      sel.setAttribute("aria-label", t.preset);
      for (const [i, pr] of presets.entries()) {
        const op = el("option", pr.label?.[locale] || `${t.preset} ${i + 1}`, sel);
        op.value = String(i);
      }
      sel.value = String(presetIndex);
      sel.onchange = () => {
        presetIndex = Number(sel.value);
        stepIndex = 0;
        manualPan = null;
        emit();
      };
    }

    const stepBtn = el("button", `${t.step} · ${Math.min(stepIndex, guided.length)}/${guided.length}`, controls);
    stepBtn.type = "button";
    stepBtn.disabled = Boolean(manualPan) || stepIndex >= guided.length;
    stepBtn.onclick = () => {
      stepIndex = Math.min(guided.length, stepIndex + 1);
      emit();
    };

    // Interactive symmetric operations that ALWAYS preserve solution equality
    if (pan.rv[0] !== 0n) {
      const vAmt = -Number(pan.rv[0]) / Number(pan.rv[1]);
      const vBtn = el("button", `${vAmt < 0 ? "−" : "+"} ${fmtAlgComma(formatRat([absBig(pan.rv[0]), pan.rv[1]]))}${pan.varName}`, controls);
      vBtn.type = "button";
      vBtn.title = t.opSubVar;
      vBtn.onclick = () => {
        manualPan = applySymmetricOp(pan, { type: "addVar", coeff: vAmt });
        emit();
      };
    }
    if (pan.lc[0] !== 0n) {
      const cAmt = -Number(pan.lc[0]) / Number(pan.lc[1]);
      const cBtn = el("button", `${cAmt < 0 ? "−" : "+"} ${fmtAlgComma(formatRat([absBig(pan.lc[0]), pan.lc[1]]))}`, controls);
      cBtn.type = "button";
      cBtn.title = cAmt < 0 ? t.opSubConst : t.opAddConst;
      cBtn.onclick = () => {
        manualPan = applySymmetricOp(pan, { type: "addConst", amount: cAmt });
        emit();
      };
    }
    if (pan.rv[0] === 0n && pan.lv[0] !== 0n && !(pan.lv[0] === 1n && pan.lv[1] === 1n)) {
      const divAmt = Number(pan.lv[0]) / Number(pan.lv[1]);
      const dBtn = el("button", `÷ ${fmtAlgComma(formatRat(pan.lv))}`, controls);
      dBtn.type = "button";
      dBtn.title = t.opDivCoeff;
      dBtn.onclick = () => {
        manualPan = applySymmetricOp(pan, { type: "div", divisor: divAmt });
        emit();
      };
    }

    const resetBtn = el("button", t.reset, controls);
    resetBtn.type = "button";
    resetBtn.onclick = () => {
      stepIndex = 0;
      manualPan = null;
      emit();
    };

    // Solution & verification ledger
    const ledger = el("div", "", root, "ch07-ledger");
    const eqChip = el("div", "", ledger, "ch07-ledger-step");
    el("strong", formatBalanceEquation(pan), eqChip);
    if (sol.status === "unique" && sol.rootRat) {
      const xDec = fmtAlgComma(formatRat(sol.rootRat));
      const checkInit = evalBalancePan(initPan, formatRat(sol.rootRat));
      const verChip = el("div", "", ledger, "ch07-ledger-step");
      el(
        "span",
        `${t.verifyLabel} (${pan.varName} = ${xDec}): ${fmtAlgComma(formatRat(checkInit.leftVal))} = ${fmtAlgComma(formatRat(checkInit.rightVal))} ✓`,
        verChip
      );
    }
  }

  render();
  return {
    getState: serialize,
    setState(s) {
      if (!s || typeof s !== "object") return false;
      const pi = Number(s.presetIndex ?? 0);
      const si = Number(s.stepIndex ?? 0);
      if (!Number.isInteger(pi) || pi < 0 || pi >= presets.length) return false;
      if (!Number.isInteger(si) || si < 0 || si > 6) return false;
      presetIndex = pi;
      stepIndex = si;
      manualPan = null;
      render();
      return true;
    },
    reset() {
      presetIndex = 0;
      stepIndex = 0;
      manualPan = null;
      emit();
    },
    exportSvg() {
      return root.querySelector("svg")?.outerHTML || null;
    },
    destroy() {
      dead = true;
      root.replaceChildren();
      root.classList.remove("model", "ch07-model", "g6-bal-model");
    }
  };
}

const trBar = {
  kaa: {
    step: "Qádem",
    reset: "Qayta baslaw",
    preset: "Mısal",
    barCol: "Qatardıń atı",
    segCol: "Bólek",
    valCol: "Muǵdar / Ańlatpa",
    tableTitle: "Kesindili model kestesi",
    hint: "Kesindilerdiń uzınlıq qatnasın baqlań hám sheshiw qádemlerin ashıń."
  },
  uz: {
    step: "Qadam",
    reset: "Qayta boshlash",
    preset: "Misol",
    barCol: "Qator nomi",
    segCol: "Qism",
    valCol: "Miqdor / Ifoda",
    tableTitle: "Kesmali model jadvali",
    hint: "Kesmalar uzunlik nisbatini kuzating va yechish qadamlarini oching."
  },
  ru: {
    step: "Шаг",
    reset: "Сбросить",
    preset: "Пример",
    barCol: "Величина",
    segCol: "Отрезок",
    valCol: "Значение / Выражение",
    tableTitle: "Таблица ленточной схемы",
    hint: "Изучите пропорции отрезков и пошагово раскройте решение."
  }
};

const BAR_TONES = {
  blue: ["#dbeafe", "#2563eb", "#1e3a8a"],
  teal: ["#ccfbf1", "#0d9488", "#0f766e"],
  amber: ["#fef3c7", "#d97706", "#92400e"],
  purple: ["#ede9fe", "#7c3aed", "#5b21b6"],
  slate: ["#f1f5f9", "#64748b", "#334155"]
};

export function wordBarSvg(params, state, locale = "kaa") {
  const t = trBar[locale] || trBar.kaa;
  const presets = Array.isArray(params.presets) && params.presets.length ? params.presets : [params];
  const cfg = presets[Math.min(state.presetIndex || 0, presets.length - 1)] || params;
  const bars = cfg.bars || [];
  const braces = cfg.braces || [];
  const stages = cfg.stages || [];
  const layout = cfg.barLayout || "part_whole";
  const step = state.step || 0;

  const segSummary = bars
    .flatMap((b) => (b.segments || []).map((s) => s.label?.[locale] || (s.value !== undefined ? fmtAlgComma(s.value) : "?")))
    .join(", ");
  const titleText = cfg.title?.[locale] || params.title?.[locale] || t.tableTitle;
  const a11yText = esc(`${titleText} · ${layout} · ${segSummary}`.slice(0, 220));

  const r = (x, y, w, h, fill, rx = 8, stroke = "none") =>
    `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
  const tx = (x, y, s, size = 16, fill = "#0f172a", weight = 700, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
  const ln = (x1, y1, x2, y2, c = "#475569", w = 2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${a11yText}"><title>${a11yText}</title>`;
  svg += r(1, 1, 798, 358, "#f8fafc", 14, "#cbd5e1");
  svg += tx(24, 34, titleText, 18, "#0f172a", 800, "start");
  if (cfg.unit?.[locale]) svg += tx(776, 34, cfg.unit[locale], 15, "#2563eb", 700, "end");

  const barTotals = bars.map((b) =>
    (b.segments || []).reduce((acc, s) => acc + Math.max(0.5, Number(s.weight ?? Math.abs(s.value ?? 1) ?? 1)), 0)
  );
  const maxTotal = Math.max(1, ...barTotals);
  const railX = 176;
  const railMaxW = 580;
  const startY = 58;
  const rowStep = bars.length <= 2 ? 96 : 64;
  const barH = bars.length <= 2 ? 48 : 40;

  const segCoords = [];
  const narrowCallouts = [];

  bars.forEach((bar, bIdx) => {
    const y = startY + bIdx * rowStep + 14;
    const barTotalW = (barTotals[bIdx] / maxTotal) * railMaxW;
    const rowLbl = bar.label?.[locale] || `${t.segCol} ${bIdx + 1}`;
    const rowLblSize = Math.min(14, Math.max(10, Math.round((138 / Math.max(6, rowLbl.length * 0.62)) * 10) / 10));
    svg += tx(railX - 14, y + barH / 2 + 5, rowLbl, rowLblSize, "#334155", 700, "end");

    const rawWidths = (bar.segments || []).map((s) => (Math.max(0.5, Number(s.weight ?? Math.abs(s.value ?? 1) ?? 1)) / barTotals[bIdx]) * barTotalW);
    let cx = railX;
    const rowBoxes = [];
    (bar.segments || []).forEach((seg, sIdx) => {
      const sw = Math.max(36, rawWidths[sIdx]);
      const boxW = Math.max(24, sw - 2);
      const tone = BAR_TONES[seg.tone || (seg.unknown ? "amber" : sIdx % 2 === 0 ? "blue" : "teal")] || BAR_TONES.blue;
      svg += r(cx, y, boxW, barH, tone[0], 6, tone[1]);
      const segTxt = seg.label?.[locale] || (seg.value !== undefined ? fmtAlgComma(seg.value) : "?");
      const innerW = boxW - 8;
      if (segTxt.length * 6.4 <= innerW) {
        svg += tx(cx + boxW / 2, y + barH / 2 + 6, segTxt, Math.min(15.5, Math.max(10.5, innerW / Math.max(2, segTxt.length * 0.62))), tone[2], 800, "middle");
      } else {
        const shortCand = seg.value !== undefined ? fmtAlgComma(seg.value) : "?";
        const inBarTxt = shortCand.length * 6.8 <= innerW ? shortCand : "?";
        svg += tx(cx + boxW / 2, y + barH / 2 + 5, inBarTxt, 12.5, tone[2], 800, "middle");
        narrowCallouts.push({ bIdx, midX: cx + boxW / 2, barYTop: y, barYBot: y + barH, text: segTxt, tone });
      }
      rowBoxes.push({ x1: cx, x2: cx + boxW, yTop: y, yBot: y + barH });
      cx += sw;
    });
    segCoords.push(rowBoxes);
  });

  // Render accurate braces across specified segment ranges
  for (const br of braces) {
    const bi = br.barIndex ?? 0;
    const row = segCoords[bi];
    if (!row || !row.length) continue;
    const fromIdx = Math.max(0, br.fromIndex ?? 0);
    const toIdx = Math.min(row.length - 1, br.toIndex ?? row.length - 1);
    const x1 = row[fromIdx].x1;
    const x2 = row[toIdx].x2;
    const isTop = br.position === "top";
    const by = isTop ? row[0].yTop - 12 : row[0].yBot + 14;
    const tick = isTop ? 7 : -7;
    svg += ln(x1 + 2, by, x2 - 2, by, "#0f172a", 2);
    svg += ln(x1 + 2, by, x1 + 2, by + tick, "#0f172a", 2);
    svg += ln(x2 - 2, by, x2 - 2, by + tick, "#0f172a", 2);
    svg += tx((x1 + x2) / 2, isTop ? by - 5 : by + 16, br.label?.[locale] || "?", 14, "#b45309", 800, "middle");
  }

  // Render non-overlapping callout pills for narrow proportional segments
  for (const bIdx of new Set(narrowCallouts.map((c) => c.bIdx))) {
    const rowCalls = narrowCallouts.filter((c) => c.bIdx === bIdx);
    const hasBotBrace = braces.some((br) => (br.barIndex ?? 0) === bIdx && br.position !== "top");
    const putAbove = hasBotBrace || (bars.length > 2 && bIdx > 0);
    let lastRight = railX - 6;
    rowCalls.forEach((c, idx) => {
      const pillW = Math.min(220, Math.max(66, Math.round(c.text.length * 6.5 + 16)));
      const idealX = Math.max(railX, Math.min(railX + railMaxW - pillW, Math.round(c.midX - pillW / 2)));
      const stagger = idealX < lastRight + 4 ? (idx % 2) * 24 : 0;
      const pillX = Math.max(railX, Math.min(railX + railMaxW - pillW, idealX));
      lastRight = pillX + pillW;
      const pillY = putAbove ? c.barYTop - 28 - stagger : c.barYBot + 14 + stagger;
      const stemY1 = putAbove ? c.barYTop : c.barYBot;
      const stemY2 = putAbove ? pillY + 20 : pillY;
      const anchorX = Math.round(c.midX * 10) / 10;
      svg += ln(anchorX, stemY1, anchorX, stemY2, c.tone[1], 1.8);
      svg += `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="20" rx="7" fill="${c.tone[0]}" stroke="${c.tone[1]}" stroke-width="1.5" data-seg-callout="${bIdx}"/>`;
      svg += tx(pillX + pillW / 2, pillY + 14, c.text, 11.5, c.tone[2], 800, "middle");
    });
  }

  // Stage equation derivation strip at bottom
  svg += ln(24, 286, 776, 286, "#cbd5e1", 1);
  if (stages.length) {
    const shown = Math.max(1, Math.min(stages.length, step + 1));
    const sw = 744 / stages.length;
    stages.forEach((st, idx) => {
      const bx = 28 + idx * sw;
      const open = idx < shown;
      const label = open ? st.expr : "?";
      const val = open ? st.result : "…";
      svg += r(bx + 3, 296, sw - 6, 48, open ? "#e0f2fe" : "#e2e8f0", 8, open ? "#2563eb" : "none");
      svg += tx(bx + sw / 2, 316, label, Math.min(15, Math.max(11, sw / Math.max(5, label.length * 0.72))), "#334155", 700, "middle");
      svg += tx(bx + sw / 2, 337, val, Math.min(16, Math.max(12, sw / Math.max(4, val.length * 0.7))), open ? "#0d9488" : "#64748b", 800, "middle");
    });
  }

  return svg + "</svg>";
}

export function createWordBarModel(root, binding, locale = "kaa", onChange = () => {}) {
  const p = binding?.initialParams;
  if (!p || !Array.isArray(p.bars) || !p.bars.length) {
    throw new Error("bad MOD-WORD-BAR params");
  }
  const t = trBar[locale] || trBar.kaa;
  const presets = Array.isArray(p.presets) && p.presets.length ? p.presets : [p];
  let state = { presetIndex: 0, step: 0 };
  let dead = false;
  const d = root.ownerDocument;

  const el = (tag, text = "", parent = root, cls = "") => {
    const node = d.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };
  const emit = () => {
    render();
    onChange({ ...state });
  };

  function render() {
    if (dead) return;
    root.replaceChildren();
    root.classList.add("model", "ch07-model", "g6-bar-model");
    const cfg = presets[Math.min(state.presetIndex, presets.length - 1)] || p;
    const stages = cfg.stages || [];

    const visual = el("div", "", root, "ch07-visual");
    visual.innerHTML = wordBarSvg(p, state, locale);
    el("p", t.hint, root, "decimal-hint");

    const controls = el("div", "", root, "decimal-controls ch07-controls g6-alg-controls");
    if (presets.length > 1) {
      const pLab = el("label", `${t.preset}: `, controls);
      const sel = el("select", "", pLab);
      sel.setAttribute("aria-label", t.preset);
      for (const [i, pr] of presets.entries()) {
        const op = el("option", pr.label?.[locale] || `${t.preset} ${i + 1}`, sel);
        op.value = String(i);
      }
      sel.value = String(state.presetIndex);
      sel.onchange = () => {
        state = { presetIndex: Number(sel.value), step: 0 };
        emit();
      };
    }

    if (stages.length > 1) {
      const stepBtn = el("button", `${t.step} · ${Math.min(state.step + 1, stages.length)}/${stages.length}`, controls);
      stepBtn.type = "button";
      stepBtn.disabled = state.step >= stages.length - 1;
      stepBtn.onclick = () => {
        state = { ...state, step: Math.min(stages.length - 1, state.step + 1) };
        emit();
      };
    }

    const resetBtn = el("button", t.reset, controls);
    resetBtn.type = "button";
    resetBtn.onclick = () => {
      state = { presetIndex: 0, step: 0 };
      emit();
    };

    // Structured accessible table equivalent of bars & braces
    const tableWrap = el("div", "", root, "g6-alg-table-wrap");
    const table = el("table", "", tableWrap, "g6-alg-table");
    const cap = el("caption", t.tableTitle, table);
    cap.className = "g6-alg-caption";
    const thead = el("thead", "", table);
    const hr = el("tr", "", thead);
    el("th", t.barCol, hr);
    el("th", t.segCol, hr);
    el("th", t.valCol, hr);

    const tbody = el("tbody", "", table);
    for (const [bIdx, bar] of (cfg.bars || []).entries()) {
      for (const [sIdx, seg] of (bar.segments || []).entries()) {
        const tr = el("tr", "", tbody);
        if (seg.unknown) tr.className = "is-active";
        el("td", bar.label?.[locale] || `#${bIdx + 1}`, tr);
        el("td", String(sIdx + 1), tr);
        el("td", seg.label?.[locale] || fmtAlgComma(seg.value ?? "?"), tr);
      }
    }
  }

  render();
  return {
    getState: () => ({ ...state }),
    setState(s) {
      if (!s || typeof s !== "object") return false;
      const pi = Number(s.presetIndex ?? 0);
      const st = Number(s.step ?? 0);
      if (!Number.isInteger(pi) || pi < 0 || pi >= presets.length) return false;
      if (!Number.isInteger(st) || st < 0 || st > 10) return false;
      state = { presetIndex: pi, step: st };
      render();
      return true;
    },
    reset() {
      state = { presetIndex: 0, step: 0 };
      emit();
    },
    exportSvg() {
      return root.querySelector("svg")?.outerHTML || null;
    },
    destroy() {
      dead = true;
      root.replaceChildren();
      root.classList.remove("model", "ch07-model", "g6-bar-model");
    }
  };
}
