// Original MathKAA visual model; non-negative decimals, up to 3 fractional digits.
export function normalizeDecimal(v) {
  const s = String(v).trim().replace(",", ".");
  if (!/^\d{1,4}(\.\d{1,3})?$/.test(s)) throw Error("decimal domain");
  const [a, b = ""] = s.split(".");
  return String(Number(a)) + (b ? "." + b : "");
}

export function scaleDecimal(v, p) {
  if (!Number.isInteger(p) || p < 0 || p > 3) throw Error("power domain");
  const [a, b = ""] = normalizeDecimal(v).split(".");
  const s = a + b + "0".repeat(Math.max(0, p - b.length));
  const i = a.length + p;
  const left = s.slice(0, i).replace(/^0+(?=\d)/, "") || "0";
  const right = s.slice(i).replace(/0+$/, "");
  return left + (right ? "." + right : "");
}

export const comma = (s) => String(s).replace(".", ",");

const T = {
  kaa: {
    before: "Baslanǵı san",
    after: "Nátiyje",
    step: "Keyingi qádem ×10",
    reset: "Qayta baslaw",
    value: "San (0–9999,999)",
    factor: "Kóbeytiwshi",
    hint: "Hár qádemde razryad mánisi 10 ese artadı.",
    wrong: "0–9999,999 aralıǵında san kirgiziń.",
    labels: [
      "Millionlar",
      "Júz mıńlıqlar",
      "On mıńlıqlar",
      "Mıńlıqlar",
      "Júzlikler",
      "Onlıqlar",
      "Birlikler",
      "Onnan birler",
      "Júzden birler",
      "Mıńnan birler"
    ],
    reveal: "Modeldi ashıw",
    bottle: "ıdıs"
  },
  uz: {
    before: "Boshlang‘ich son",
    after: "Natija",
    step: "Keyingi qadam ×10",
    reset: "Qayta boshlash",
    value: "Son (0–9999,999)",
    factor: "Ko‘paytuvchi",
    hint: "Har qadamda xona qiymati 10 marta ortadi.",
    wrong: "0–9999,999 oralig‘ida son kiriting.",
    labels: [
      "Millionlar",
      "Yuz minglar",
      "O‘n minglar",
      "Minglar",
      "Yuzlar",
      "O‘nlar",
      "Birlar",
      "O‘ndan birlar",
      "Yuzdan birlar",
      "Mingdan birlar"
    ],
    reveal: "Modelni ochish",
    bottle: "idish"
  },
  ru: {
    before: "Исходное число",
    after: "Результат",
    step: "Следующий шаг ×10",
    reset: "Сбросить",
    value: "Число (0–9999,999)",
    factor: "Множитель",
    hint: "На каждом шаге разрядное значение растёт в 10 раз.",
    wrong: "Введите число от 0 до 9999,999.",
    labels: [
      "Миллионы",
      "Сотни тысяч",
      "Десятки тысяч",
      "Тысячи",
      "Сотни",
      "Десятки",
      "Единицы",
      "Десятые",
      "Сотые",
      "Тысячные"
    ],
    reveal: "Открыть модель",
    bottle: "бутылка"
  }
};

const palette = ["#2563eb", "#0d9488", "#7c3aed", "#0891b2", "#2563eb", "#0d9488", "#2563eb", "#d97706", "#7c3aed", "#0891b2"];

export function decimalSvg(p, step, locale) {
  const t = T[locale] || T.kaa;
  const v = normalizeDecimal(p.value);
  const result = scaleDecimal(v, step);
  const factor = 10 ** p.power;
  // Clean SVG compliant with KAADoska qural-bridge SVG allowlist (no style, class, or non-100-multiple weights).
  const start = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="310" viewBox="0 0 800 310" font-family="system-ui, sans-serif" role="img" aria-label="${comma(v)} × ${10 ** step} = ${comma(result)}">`;
  const txt = (x, y, s, size = 20, fill = "currentColor", w = 600) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${w}" text-anchor="middle">${s}</text>`;
  const rect = (x, y, w, h, c, o = 1, r = 12) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" fill-opacity="${o}" rx="${r}"/>`;

  let h = start;
  if (p.mode === "compare" || p.mode === "hero") {
    [1, 2, 3].forEach((n, i) => {
      const x = 16 + i * 260;
      h +=
        rect(x, 32, 248, 220, palette[i], 0.12, 24) +
        txt(x + 124, 82, "× " + 10 ** n, 32, palette[i], 800) +
        txt(x + 124, 128, comma(v), 28) +
        txt(x + 124, 165, "↓", 28, palette[i]) +
        txt(x + 124, 219, step >= n ? comma(scaleDecimal(v, n)) : "?", 38, palette[i], 800);
    });
    return h + txt(400, 290, `${t.factor}: ${factor}`, 18) + "</svg>";
  }
  if (p.mode === "scene") {
    for (let i = 0; i < 10; i++) {
      const x = 32 + i * 74;
      h +=
        rect(x + 13, 28, 26, 15, "#2563eb") +
        `<path d="M${x + 13} 43 L${x + 13} 57 Q${x} 67 ${x} 85 V192 Q${x} 205 ${x + 12} 205 H${x + 40} Q${x + 52} 205 ${x + 52} 192 V85 Q${x + 52} 67 ${x + 39} 57 V43Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>` +
        rect(x + 3, 119, 46, 81, "#0d9488", 0.75, 8) +
        txt(x + 26, 108, "0,35", 13, "#0f172a", 700) +
        txt(x + 26, 232, String(i + 1), 14);
    }
    return h + txt(400, 280, `10 × 0,35 L = ${step ? "3,5 L" : "?"}`, 32, "#0d9488", 800) + "</svg>";
  }
  if (p.mode === "discs") {
    const [a, b = ""] = v.split(".");
    const digits = [...(a + b)].map((d, i) => ({ n: Number(d), exp: a.length - 1 - i })).filter((d) => d.n);
    const col = 740 / Math.max(1, digits.length);
    for (let i = 0; i < digits.length; i++) {
      const { n, exp } = digits[i];
      const x = 30 + i * col;
      h += rect(x, 12, col - 12, 235, palette[i], 0.1);
      for (let j = 0; j < n; j++) {
        const cx = x + (col - 12) / 2 + ((j % 3) - 1) * Math.min(48, (col - 12) / 4);
        const cy = 54 + Math.floor(j / 3) * 60;
        const discUnit = comma(scaleDecimal(exp + step < 0 ? "0." + "0".repeat(-exp - step - 1) + "1" : "1" + "0".repeat(exp + step), 0));
        h += `<circle cx="${cx}" cy="${cy}" r="${Math.min(22, (col - 12) / 9)}" fill="${palette[i]}"/>` + txt(cx, cy + 5, discUnit, 12, "white", 700);
      }
      const lblUnit = comma(exp + step < 0 ? "0." + "0".repeat(-exp - step - 1) + "1" : "1" + "0".repeat(exp + step));
      h += txt(x + (col - 12) / 2, 224, `${n} × ${lblUnit}`, 18);
    }
    return h + txt(400, 285, `${comma(v)} × ${10 ** step} = ${comma(result)}`, 33, "#2563eb", 800) + "</svg>";
  }

  // Place-value cells: fixed decimal separator, digits shift left.
  const [a, b = ""] = v.split(".");
  const minExp = -Math.max(1, b.length);
  const maxExp = Math.max(2, a.length - 1 + p.power);
  const exps = [];
  for (let e = maxExp; e >= minExp; e--) exps.push(e);
  const w = 760 / exps.length;
  const row = (s, y) => {
    const [aa, bb = ""] = s.split(".");
    return exps
      .map((e, i) => {
        const d = e >= 0 ? aa[aa.length - 1 - e] : bb[-e - 1];
        return rect(20 + i * w, y, w - 3, 75, palette[9 - (e + 3)] || "#2563eb", 0.13, 8) + (d !== undefined ? txt(20 + (i + 0.5) * w, y + 48, d, 38, "currentColor", 800) : "");
      })
      .join("");
  };
  exps.forEach((e, i) => {
    const x = 20 + (i + 0.5) * w;
    h += txt(x, 27, comma(e >= 0 ? "1" + "0".repeat(e) : "0." + "0".repeat(-e - 1) + "1"), Math.min(18, w * 0.22), "currentColor", 700);
  });
  h += row(v, 43) + '<g id="decimal-result-row">' + row(result, 166) + "</g>";
  const commaX = 20 + (maxExp + 1) * w - 1.5;
  h += `<line x1="${commaX}" x2="${commaX}" y1="37" y2="244" stroke="#d97706" stroke-width="4" stroke-dasharray="5 5"/>` + txt(commaX, 112, ",", 30, "#d97706") + txt(commaX, 235, ",", 30, "#d97706");
  if (step > 0) {
    h +=
      `<path d="M${commaX + w * 0.5} 133 H${commaX + w * 0.5 - step * w}" stroke="#0d9488" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M${commaX + w * 0.5 - step * w + 10} 126 L${commaX + w * 0.5 - step * w} 133 L${commaX + w * 0.5 - step * w + 10} 140" fill="none" stroke="#0d9488" stroke-width="4"/>`;
  }
  h += txt(400, 284, `${comma(v)} × ${10 ** step} = ${comma(result)}`, 33, "#2563eb", 800);
  return h + "</svg>";
}

export function createDecimalModel(root, binding, locale, onChange = () => {}) {
  const base = { ...binding.initialParams, value: normalizeDecimal(binding.initialParams.value) };
  const t = T[locale] || T.kaa;
  let st = { value: base.value, power: base.power, step: 0, opened: !base.quiz };
  let dead = false;

  function el(tag, text, par = root) {
    const e = root.ownerDocument.createElement(tag);
    e.textContent = text;
    par.append(e);
    return e;
  }
  function emit() {
    render();
    onChange({ ...st });
  }
  function render() {
    if (dead) return;
    root.replaceChildren();
    root.className = "model decimal-model";
    if (!st.opened) {
      const b = el("button", t.reveal);
      b.type = "button";
      b.onclick = () => {
        st.opened = true;
        emit();
      };
      return;
    }
    const p = { ...base, ...st };
    const wrap = el("div", "");
    wrap.className = "decimal-visual";
    wrap.innerHTML = decimalSvg(p, st.step, locale);
    const hint = el("p", t.hint);
    hint.className = "decimal-hint";
    const controls = el("div", "");
    controls.className = "decimal-controls";
    if (base.interactive) {
      const lab = el("label", t.value + " ", controls);
      const inp = el("input", "", lab);
      inp.value = comma(st.value);
      inp.inputMode = "decimal";
      inp.maxLength = 9;
      inp.onchange = () => {
        try {
          st.value = normalizeDecimal(inp.value);
          st.step = 0;
          emit();
        } catch {
          inp.setCustomValidity(t.wrong);
          inp.reportValidity();
        }
      };
      inp.oninput = () => inp.setCustomValidity("");
      const select = el("select", "", controls);
      select.setAttribute("aria-label", t.factor);
      [1, 2, 3].forEach((n) => {
        const o = el("option", "×" + 10 ** n, select);
        o.value = n;
        o.selected = n === st.power;
      });
      select.onchange = () => {
        st.power = Number(select.value);
        st.step = 0;
        emit();
      };
    }
    const next = el("button", t.step, controls);
    next.type = "button";
    next.disabled = st.step === st.power;
    next.onclick = () => {
      st.step++;
      emit();
      if (!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        (root.querySelector("#decimal-result-row") || root.querySelector("svg"))?.animate?.(
          [
            { opacity: 0.5, transform: "translateX(12px)" },
            { opacity: 1, transform: "translateX(0)" }
          ],
          { duration: 260 }
        );
      }
    };
    const reset = el("button", t.reset, controls);
    reset.type = "button";
    reset.onclick = () => {
      st.step = 0;
      emit();
    };
  }
  render();
  return {
    getState: () => ({ ...st }),
    setState(s) {
      try {
        const value = normalizeDecimal(s.value);
        if (
          !Number.isInteger(s.power) ||
          s.power < 1 ||
          s.power > 3 ||
          !Number.isInteger(s.step) ||
          s.step < 0 ||
          s.step > s.power ||
          typeof s.opened !== "boolean" ||
          (!base.interactive && (s.power !== base.power || value !== base.value))
        ) {
          return false;
        }
        st = { value, power: s.power, step: s.step, opened: s.opened };
        render();
        return true;
      } catch {
        return false;
      }
    },
    reset() {
      st = { value: base.value, power: base.power, step: 0, opened: !base.quiz };
      emit();
    },
    exportSvg() {
      return root.querySelector("svg")?.outerHTML || null;
    },
    destroy() {
      dead = true;
      root.replaceChildren();
    }
  };
}
