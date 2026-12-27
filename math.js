/**
 * VizualMatematika — Matematik formula parseri va rendereri
 * KaTeX (onlayn) bilan ishlaydi va oflayn muhitda ham o‘zining LaTeX->HTML
 * matematik formatlovchisi orqali kasr, daraja, indeks, ildiz va sistemalarni to‘g‘ri ko‘rsatadi.
 */
(function () {
  "use strict";

  const SYMBOL_MAP = {
    "\\Delta": "Δ",
    "\\alpha": "α",
    "\\beta": "β",
    "\\gamma": "γ",
    "\\theta": "θ",
    "\\pi": "π",
    "\\neq": "≠",
    "\\le": "≤",
    "\\ge": "≥",
    "\\pm": "±",
    "\\mp": "∓",
    "\\times": "×",
    "\\cdot": "·",
    "\\div": "÷",
    "\\parallel": "∥",
    "\\perp": "⊥",
    "\\infty": "∞",
    "\\Rightarrow": "⇒",
    "\\rightarrow": "→",
    "\\to": "→",
    "\\approx": "≈",
    "\\in": "∈",
    "\\notin": "∉",
    "\\circ": "°",
    "\\angle": "∠",
    "\\triangle": "△",
    "\\quad": " ",
    "\\,": " ",
    "\\;": " "
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readBracedGroup(str, startIdx) {
    if (str[startIdx] !== "{") {
      return { content: str[startIdx] || "", nextIdx: startIdx + 1 };
    }
    let depth = 0;
    let i = startIdx;
    while (i < str.length) {
      if (str[i] === "{") depth++;
      else if (str[i] === "}") {
        depth--;
        if (depth === 0) {
          return { content: str.slice(startIdx + 1, i), nextIdx: i + 1 };
        }
      }
      i++;
    }
    return { content: str.slice(startIdx + 1), nextIdx: str.length };
  }

  function convertLatexFallback(tex) {
    let s = String(tex || "").trim();
    if (!s) return "";

    // Handle \begin{cases}...\end{cases}
    const casesMatch = s.match(/^\\begin\{cases\}([\s\S]*?)\\end\{cases\}$/);
    if (casesMatch) {
      const rows = casesMatch[1]
        .split("\\\\")
        .map((r) => `<span class="math-case-row">${convertLatexFallback(r.trim())}</span>`)
        .join("");
      return `<span class="math-cases"><span class="math-brace">{</span><span class="math-cases-rows">${rows}</span></span>`;
    }

    // Strip \left and \right sizing prefixes
    s = s.replace(/\\left\s*/g, "").replace(/\\right\s*/g, "");

    let out = "";
    let i = 0;
    while (i < s.length) {
      if (s.startsWith("\\frac", i)) {
        i += 5;
        while (s[i] === " ") i++;
        const num = readBracedGroup(s, i);
        i = num.nextIdx;
        while (s[i] === " ") i++;
        const den = readBracedGroup(s, i);
        i = den.nextIdx;
        out += `<span class="math-frac"><span class="math-num">${convertLatexFallback(num.content)}</span><span class="math-den">${convertLatexFallback(den.content)}</span></span>`;
        continue;
      }

      if (s.startsWith("\\sqrt", i)) {
        i += 5;
        while (s[i] === " ") i++;
        const rad = readBracedGroup(s, i);
        i = rad.nextIdx;
        out += `<span class="math-sqrt"><span class="math-sqrt-sign">√</span><span class="math-radicand">${convertLatexFallback(rad.content)}</span></span>`;
        continue;
      }

      if (s[i] === "^") {
        i += 1;
        const grp = readBracedGroup(s, i);
        i = grp.nextIdx;
        out += `<sup>${convertLatexFallback(grp.content)}</sup>`;
        continue;
      }

      if (s[i] === "_") {
        i += 1;
        const grp = readBracedGroup(s, i);
        i = grp.nextIdx;
        out += `<sub>${convertLatexFallback(grp.content)}</sub>`;
        continue;
      }

      if (s[i] === "\\") {
        const cmdMatch = s.slice(i).match(/^\\[A-Za-z]+|^\\[,;]/);
        if (cmdMatch) {
          const cmd = cmdMatch[0];
          if (SYMBOL_MAP[cmd] !== undefined) {
            out += escapeHtml(SYMBOL_MAP[cmd]);
          } else if (cmd === "\\text" || cmd === "\\mathrm") {
            i += cmd.length;
            while (s[i] === " ") i++;
            const txt = readBracedGroup(s, i);
            i = txt.nextIdx;
            out += `<span class="math-text">${escapeHtml(txt.content)}</span>`;
            continue;
          } else {
            out += escapeHtml(cmd.slice(1));
          }
          i += cmd.length;
          continue;
        }
      }

      if (s[i] === "{" || s[i] === "}") {
        i += 1;
        continue;
      }

      const ch = s[i];
      if (/[a-zA-Z]/.test(ch)) {
        out += `<var class="math-var">${ch}</var>`;
      } else if (ch === "-") {
        out += "−";
      } else {
        out += escapeHtml(ch);
      }
      i += 1;
    }

    return out;
  }

  function renderLatexExpr(tex, displayMode) {
    const clean = String(tex || "").trim();
    if (!clean) return "";

    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        return window.katex.renderToString(clean, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: false
        });
      } catch (_) {
        // Fallback to built-in renderer
      }
    }

    const html = convertLatexFallback(clean);
    return `<span class="vm-math ${displayMode ? "vm-math-display" : "vm-math-inline"}">${html}</span>`;
  }

  /**
   * Matn ichidagi $$...$$ va $...$ formulalarni matematik ko‘rinishga o‘tkazadi.
   */
  function renderMathInText(text) {
    const raw = String(text || "");
    if (!raw) return "";

    // Split by $$...$$ or $...$. Inside a formula `\$` is a dollar sign, not its end.
    const tokenRegex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\\n])+?\$)/g;
    let result = "";
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(raw)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(raw.slice(lastIndex, match.index));
      }
      const token = match[0];
      if (token.startsWith("$$") && token.endsWith("$$")) {
        result += renderLatexExpr(token.slice(2, -2), true);
      } else {
        result += renderLatexExpr(token.slice(1, -1), false);
      }
      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < raw.length) {
      result += escapeHtml(raw.slice(lastIndex));
    }
    return result;
  }

  /**
   * Alohida formula maydoni (masalan: "y = kx + b" yoki "\frac{a}{b}") uchun to‘g‘ridan-to‘g‘ri matematik render.
   */
  function renderFormulaHtml(expr, displayMode = false) {
    const raw = String(expr || "").trim();
    if (!raw) return "";
    if (raw.includes("$")) {
      return renderMathInText(raw);
    }
    return renderLatexExpr(raw, displayMode);
  }

  window.MathEngine = {
    renderMathInText,
    renderFormulaHtml
  };
})();
