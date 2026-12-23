import { writeMathText, hasMathFraction } from "./math-notation.mjs";
import { numericAnswerMatches } from "../models/fraction-models.mjs";
import { ModelHost } from "./model-host.mjs";
import { fmt } from "../models/number-models.mjs";

export const ui = {
  kaa: {
    back: "Aldınǵı",
    next: "Keyingi",
    reveal: "Juwaptı / qádemdi kórsetiw",
    reset: "Qayta baslaw",
    correct: "Durıs!",
    wrong: "Jáne oylanıp kóriń.",
    check: "Tekseriw",
    answer: "Juwap",
    objective: "Maqset",
    draft: "Test nusqası",
    bridge: "Integraciya ele qosılmaǵan",
    source: "Sabaqlıq beti",
    supp: "Original MathKAA mısalı",
    teacher: "Muǵallim ushın",
    manual: "Ózińiz salıstırıń",
    unsupported: "Bul model ele tayarlanbaǵan"
  },
  uz: {
    back: "Oldingi",
    next: "Keyingi",
    reveal: "Javob / qadamni ko‘rsatish",
    reset: "Qayta boshlash",
    correct: "To‘g‘ri!",
    wrong: "Yana o‘ylab ko‘ring.",
    check: "Tekshirish",
    answer: "Javob",
    objective: "Maqsad",
    draft: "Sinov nusxasi",
    bridge: "Integratsiya hali ulanmagan",
    source: "Darslik beti",
    supp: "Original MathKAA misoli",
    teacher: "O‘qituvchi uchun",
    manual: "O‘zingiz solishtiring",
    unsupported: "Bu model hali tayyorlanmagan"
  },
  ru: {
    back: "Назад",
    next: "Далее",
    reveal: "Показать ответ / шаг",
    reset: "Сбросить",
    correct: "Верно!",
    wrong: "Попробуйте ещё.",
    check: "Проверить",
    answer: "Ответ",
    objective: "Цель",
    draft: "Тестовая версия",
    bridge: "Интеграция ещё не подключена",
    source: "Страница учебника",
    supp: "Авторский пример MathKAA",
    teacher: "Для учителя",
    manual: "Сравните самостоятельно",
    unsupported: "Модель ещё не реализована"
  }
};

export function pilotMath(s) {
  return s
    .replace(/\\underbrace\{([^{}]+)\}_\{\\text\{[^{}]*\}\}/g, "$1")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\times\b/g, "×")
    .replace(/\\approx\b/g, "≈")
    .replace(/\\[,; ]/g, " ");
}

// Independent original geometric companions for Part 2 focused slides (no textbook artwork).
const COMPANIONS = {
  madina: ["Madina", "Madina", "Мадина", "#2563eb"],
  aziza: ["Áziza", "Aziza", "Азиза", "#0d9488"],
  akmal: ["Ákmál", "Akmal", "Акмаль", "#7c3aed"],
  sardar: ["Sárdar", "Sardor", "Сардор", "#d97706"],
  robi: ["Robi", "Robi", "Роби", "#0d9488"]
};

function renderAvatarSvg(id) {
  const c = COMPANIONS[id]?.[3] || "#2563eb";
  if (id === "robi") {
    return `<svg viewBox="0 0 140 150" aria-hidden="true"><ellipse cx="70" cy="139" rx="48" ry="7" fill="#94a3b8" opacity=".2"/><path d="M70 17V7" stroke="${c}" stroke-width="5"/><circle cx="70" cy="7" r="5" fill="#f59e0b"/><rect x="27" y="17" width="86" height="67" rx="25" fill="#dbeafe" stroke="${c}" stroke-width="4"/><rect x="39" y="34" width="62" height="35" rx="12" fill="#0f172a"/><circle cx="55" cy="49" r="6" fill="#5eead4"/><circle cx="85" cy="49" r="6" fill="#5eead4"/><path d="M62 59Q70 65 78 59" fill="none" stroke="white" stroke-width="2"/><rect x="39" y="88" width="62" height="43" rx="16" fill="${c}"/><path d="M39 96L19 113M101 96L121 80" stroke="${c}" stroke-width="12" stroke-linecap="round"/><circle cx="70" cy="109" r="10" fill="#f59e0b"/><path d="M53 131V138M87 131V138" stroke="#0f172a" stroke-width="9" stroke-linecap="round"/></svg>`;
  }
  const girl = id === "madina" || id === "aziza";
  const badge = id === "aziza" ? "△" : id === "akmal" ? "×" : id === "sardar" ? "↗" : "?";
  return `<svg viewBox="0 0 140 150" aria-hidden="true"><ellipse cx="70" cy="139" rx="48" ry="7" fill="#94a3b8" opacity=".2"/>${
    girl ? '<path d="M32 48Q20 95 38 104L48 74H92L104 104Q119 90 107 48Z" fill="#293247"/>' : ""
  }<path d="M26 139Q26 92 55 88H85Q115 92 114 139Z" fill="${c}"/><path d="M56 83V96Q70 111 84 96V83" fill="#d79a6a"/><circle cx="70" cy="52" r="39" fill="#f0bb90"/><path d="M31 48Q22 13 61 10Q104 7 110 46Q86 43 72 25Q57 47 31 48" fill="#293247"/><circle cx="55" cy="56" r="3.5" fill="#0f172a"/><circle cx="85" cy="56" r="3.5" fill="#0f172a"/><path d="M62 72Q70 79 78 72" fill="none" stroke="#9a4d37" stroke-width="3" stroke-linecap="round"/><circle cx="44" cy="66" r="5" fill="#e89c87"/><circle cx="96" cy="66" r="5" fill="#e89c87"/><rect x="45" y="108" width="50" height="27" rx="6" fill="#fff" opacity=".9"/><text x="70" y="127" text-anchor="middle" font-size="18" font-weight="800" fill="${c}">${badge}</text></svg>`;
}

function renderFocusedPart2Slide(root, state, host) {
  const d = root.ownerDocument;
  const s = state.slide;
  const l = state.value.locale;
  const t = ui[l] || ui.kaa;
  const r = state.value.reveal[s.slideId] || 0;
  const el = (tag, text = "", cls = "", p = root) => {
    const e = d.createElement(tag);
    if (["option", "input", "select", "button", "summary", "b", "strong"].includes(tag) || cls === "eyebrow") {
      e.textContent = text;
    } else if (text) {
      writeMathText(e, text, { symbolic: cls === "ks-p2-formula" });
    }
    if (cls) e.className = cls;
    p.append(e);
    return e;
  };
  const loc = (v) => v?.[l] || "";

  el(
    "div",
    s.sourceTrace.origin === "mathkaa_supplementary"
      ? `${s.template.slice(0, 3)} · ${t.supp}`
      : `${t.source} ${s.sourceTrace.printedPages[0]} · ${s.template.slice(0, 3)}`,
    "eyebrow"
  );
  el("h1", loc(s.i18n.heading));
  if (s.i18n.subheading) el("p", loc(s.i18n.subheading), "ks-p2-subheading");
  if (s.i18n.prompt) el("p", loc(s.i18n.prompt), "ks-p2-prompt");

  const companionId = s.sourceTrace.companionId;
  const stage = el("div", "", companionId ? "ks-p2-stage" : "ks-p2-stage no-companion");
  const visual = el("div", "", "ks-p2-visual", stage);
  if (s.model) {
    const box = el("div", "", "", visual);
    const instance = host.mount(box, s.model, l, (v) => {
      state.value.models[s.slideId] = v;
      state.save();
    });
    if (!instance) {
      el("p", t.unsupported, "notice", box);
    } else if (state.value.models[s.slideId] && !instance.setState(state.value.models[s.slideId])) {
      delete state.value.models[s.slideId];
    }
  }

  if (companionId && COMPANIONS[companionId]) {
    const compBox = el("aside", "", "ks-p2-companion", stage);
    compBox.innerHTML = renderAvatarSvg(companionId);
    const body = el("div", "", "ks-p2-comp-body", compBox);
    const localeIdx = ["kaa", "uz", "ru"].indexOf(l);
    el("b", COMPANIONS[companionId][localeIdx >= 0 ? localeIdx : 0], "", body);
    const speechText = loc(s.i18n.companionSpeech) || loc(s.expectedStudentAction);
    el("div", speechText, "ks-p2-speech", body);
  }

  if (s.i18n.bullets?.[l]?.length) {
    const grid = el("div", "", "ks-p2-objectives");
    for (const [i, itemText] of s.i18n.bullets[l].entries()) {
      const card = el("div", "", "", grid);
      el("strong", `${t.objective} ${i + 1}`, "", card);
      const span = d.createElement("span");
      writeMathText(span, itemText);
      card.append(span);
    }
  }

  if (s.mathData?.identitiesLatex?.length) {
    const eqWrap = el("div", "", "ks-p2-formulas");
    for (const eq of s.mathData.identitiesLatex) {
      el("div", pilotMath(eq), "ks-p2-formula", eqWrap);
    }
  }

  if (s.revealSteps?.length && r > 0) {
    const stepWrap = el("div", "", "ks-p2-steps");
    for (const step of s.revealSteps.slice(0, r)) {
      const card = el("div", "", "ks-p2-step", stepWrap);
      if (step.mathLatex) el("div", pilotMath(step.mathLatex), "ks-p2-formula", card);
      if (loc(step.explanation)) el("p", loc(step.explanation), "", card);
    }
  }

  if (s.interactiveItems?.length) {
    const quizBox = el("div", "", "ks-p2-quiz");
    for (const q of s.interactiveItems) {
      if (s.interactiveItems.length > 1 || loc(q.prompt)) {
        const promptEl = el("p", "", "ks-p2-quiz-prompt", quizBox);
        writeMathText(promptEl, loc(q.prompt));
      }
      if (q.mathExpression) el("div", pilotMath(q.mathExpression), "ks-p2-formula", quizBox);
      const form = el("form", "", "", quizBox);
      const storedKey = s.interactiveItems.length === 1 ? s.slideId : `${s.slideId}:${q.itemId}`;
      const savedVal = state.value.answers?.[storedKey] ?? "";
      const choice = q.kind === "multiple_choice" && Array.isArray(q.options);
      let readValue;
      if (choice && q.options.some((o) => hasMathFraction(loc(o)))) {
        const group = el("fieldset", "", "math-options", form);
        group.setAttribute("aria-label", loc(q.prompt) || t.answer);
        const name = `p2-choice-${s.slideId}-${q.itemId}`;
        for (const [i, o] of q.options.entries()) {
          const label = el("label", "", "math-option", group);
          const radio = d.createElement("input");
          radio.type = "radio";
          radio.name = name;
          radio.value = String(i);
          radio.checked = savedVal === String(i);
          label.append(radio);
          el("span", loc(o), "math-option-value", label);
        }
        readValue = () => group.querySelector("input:checked")?.value ?? "";
      } else if (choice) {
        const sel = d.createElement("select");
        sel.setAttribute("aria-label", loc(q.prompt) || t.answer);
        const blank = el("option", "—", "", sel);
        blank.value = "";
        for (const [i, o] of q.options.entries()) {
          const opt = el("option", loc(o), "", sel);
          opt.value = String(i);
        }
        sel.value = savedVal;
        form.append(sel);
        readValue = () => sel.value;
      } else {
        const inp = d.createElement("input");
        inp.type = "text";
        inp.setAttribute("aria-label", loc(q.prompt) || t.answer);
        inp.inputMode = typeof q.expectedAnswer === "number" && Number.isInteger(q.expectedAnswer) ? "numeric" : "decimal";
        inp.value = savedVal;
        form.append(inp);
        readValue = () => inp.value;
      }
      const btn = el("button", t.check, "primary", form);
      btn.type = "submit";
      const fb = el("div", "", "feedback", quizBox);
      fb.setAttribute("role", "status");

      const evaluate = () => {
        const raw = readValue().trim();
        const ok = choice ? raw !== "" && Number(raw) === q.expectedAnswer : numericAnswerMatches(raw, q.expectedAnswer);
        writeMathText(fb, ok ? loc(q.feedbackCorrect) || t.correct : loc(q.feedbackHint) || t.wrong);
        fb.className = "feedback " + (ok ? "good" : "bad");
        if (!state.value.answers || typeof state.value.answers !== "object") state.value.answers = {};
        state.value.answers[storedKey] = readValue();
        state.save();
        form.dispatchEvent(new CustomEvent("ks:quiz-feedback", { detail: { ok }, bubbles: true }));
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        evaluate();
      };
      if (r > 0) {
        const ansStr = choice
          ? loc(q.options[q.expectedAnswer])
          : typeof q.expectedAnswer === "number"
          ? Number.isInteger(q.expectedAnswer)
            ? fmt(q.expectedAnswer)
            : String(q.expectedAnswer).replace(".", ",")
          : loc(q.expectedAnswer);
        el("p", `${t.answer}: ${ansStr}`, "answer", quizBox);
      }
    }
  }

  const detail = el("details", "", "ks-p2-teacher");
  el("summary", t.teacher, "", detail);
  el("p", loc(s.teacherGuidance), "", detail);
  el("p", loc(s.expectedStudentAction), "", detail);

  return () => host.destroy();
}

export function renderSlide(root, state) {
  root.replaceChildren();
  const s = state.slide;
  const host = new ModelHost();
  if (state.lesson.grade >= 6 || state.lesson.part === 2 || s.slideId.startsWith("G05-P02-")) {
    return renderFocusedPart2Slide(root, state, host);
  }

  const d = root.ownerDocument;
  const l = state.value.locale;
  const t = ui[l] || ui.kaa;
  const m = s.mathData;
  const r = state.value.reveal[s.slideId] || 0;
  const el = (tag, text = "", cls = "", p = root) => {
    const e = d.createElement(tag);
    if (["option", "input", "select", "button", "summary"].includes(tag) || ["eyebrow", "notice"].includes(cls)) {
      e.textContent = text;
    } else {
      writeMathText(e, text, { symbolic: ["equation", "expression"].includes(cls) });
    }
    if (cls) e.className = cls;
    p.append(e);
    return e;
  };
  const loc = (v) => v?.[l] || "";

  el(
    "div",
    s.sourceTrace.origin === "mathkaa_supplementary"
      ? `${s.template.slice(0, 3)} · ${t.supp}`
      : `${s.template.slice(0, 3)} · ${t.source} ${s.sourceTrace.printedPages.join("–")}`,
    "eyebrow"
  );
  el("h1", loc(s.i18n.heading));
  for (const k of ["subheading", "prompt", "companionSpeech"]) if (s.i18n[k]) el("p", loc(s.i18n[k]), k);
  if (s.i18n.bullets) {
    const ul = el("ul");
    for (const x of s.i18n.bullets[l]) el("li", x, "", ul);
  }
  if (Array.isArray(m.identitiesLatex)) {
    for (const x of m.identitiesLatex) {
      const f =
        s.slideId === "G05-P01-C01-P004-S04"
          ? x.includes("1000")
            ? "10 × 100 000 = 1 000 × 1 000 = 1 000 000"
            : "1 000 000"
          : pilotMath(x);
      el("div", f, "equation");
    }
  }
  if (m.table) {
    const table = el("table", "", "math-practice-table");
    const head = el("tr", "", "", el("thead", "", "", table));
    for (const x of ["", ...m.table.headers]) el("th", x, "", head);
    const body = el("tbody", "", "", table);
    for (const row of m.table.rows) {
      const tr = el("tr", "", "", body);
      for (const [i, v] of row.entries()) el(i === 0 ? "th" : "td", v === null ? "—" : fmt(v), "", tr);
    }
  }
  if (Array.isArray(m.wordBars) && m.wordBars.length <= 6) {
    const diagram = el("div", "", "word-bars");
    const max = Math.max(...m.wordBars.map((row) => row.segments.reduce((a, b) => a + b.value, 0)));
    for (const row of m.wordBars) {
      el("div", loc(row.label), "shift-row-title", diagram);
      const line = el("div", "", "word-bar-row", diagram);
      for (const [i, segment] of row.segments.entries()) {
        const bar = el("div", loc(segment.label), "word-bar-seg", line);
        bar.style.flexBasis = `${(100 * segment.value) / max}%`;
        bar.style.background = i % 2 ? "#0D9488" : "#2563EB";
      }
    }
  }
  if (s.model) {
    const box = el("div");
    const instance = host.mount(box, s.model, l, (v) => {
      state.value.models[s.slideId] = v;
      state.save();
    });
    if (!instance) el("p", t.unsupported, "notice", box);
    else if (state.value.models[s.slideId] && !instance.setState(state.value.models[s.slideId])) delete state.value.models[s.slideId];
  }
  if (m.pairItems) {
    const row = el("div", "", "pair-items");
    for (const x of m.pairItems) {
      const b = el("div", x.key + ") " + fmt(x.value), "pair", row);
      if (r) el("p", loc(x.words), "", b);
    }
  }
  for (const step of (s.revealSteps || []).slice(0, r)) {
    const box = el("div", "", "step");
    el("div", pilotMath(step.mathLatex), "equation", box);
    el("p", loc(step.explanation), "", box);
  }
  function item(x, manual = false) {
    const box = el("div", "", "exercise");
    el("p", loc(x.prompt), "", box);
    if (x.mathExpression) el("div", pilotMath(x.mathExpression), "expression", box);
    let read;
    const choice = x.kind === "multiple_choice";
    const storedKey = !manual && (s.interactiveItems || []).length ? ((s.interactiveItems || []).length === 1 ? s.slideId : `${s.slideId}:${x.itemId}`) : null;
    const savedVal = storedKey ? state.value.answers?.[storedKey] ?? "" : "";
    if (choice && x.options.some((o) => hasMathFraction(loc(o)))) {
      const group = el("fieldset", "", "math-options", box);
      group.setAttribute("aria-label", loc(x.prompt));
      const name = `choice-${s.slideId}-${x.itemId}`;
      for (const [i, o] of x.options.entries()) {
        const label = el("label", "", "math-option", group);
        const radio = el("input", "", "", label);
        radio.type = "radio";
        radio.name = name;
        radio.value = String(i);
        radio.dataset.answerIndex = String(i);
        radio.checked = savedVal === String(i);
        el("span", loc(o), "math-option-value", label);
      }
      read = () => group.querySelector("input:checked")?.value ?? "";
    } else if (choice) {
      const input = el("select", "", "", box);
      input.setAttribute("aria-label", loc(x.prompt));
      const blank = el("option", "—", "", input);
      blank.value = "";
      for (const [i, o] of x.options.entries()) {
        const opt = el("option", loc(o), "", input);
        opt.value = String(i);
      }
      if (savedVal !== "") input.value = savedVal;
      read = () => input.value;
    } else {
      const input = el("input", "", "", box);
      input.type = "text";
      input.setAttribute("aria-label", loc(x.prompt));
      if (typeof x.expectedAnswer === "number") input.inputMode = Number.isInteger(x.expectedAnswer) ? "numeric" : "decimal";
      if (savedVal !== "") input.value = savedVal;
      read = () => input.value.trim();
    }
    const btn = el("button", t.check, "", box);
    const fb = el("p", "", "feedback", box);
    fb.setAttribute("role", "status");
    btn.onclick = () => {
      const v = read();
      if (storedKey) {
        if (!state.value.answers || typeof state.value.answers !== "object") state.value.answers = {};
        state.value.answers[storedKey] = v;
        state.save();
      }
      if (manual || typeof x.expectedAnswer !== "number") {
        writeMathText(fb, t.manual + ": " + loc(x.expectedAnswer));
        return;
      }
      const ok = choice ? v !== "" && Number(v) === x.expectedAnswer : numericAnswerMatches(v, x.expectedAnswer);
      writeMathText(fb, ok ? loc(x.feedbackCorrect) || t.correct : loc(x.feedbackHint) || t.wrong);
      fb.className = "feedback " + (ok ? "good" : "bad");
    };
    if (r) {
      el(
        "p",
        t.answer +
          ": " +
          (choice
            ? loc(x.options[x.expectedAnswer])
            : typeof x.expectedAnswer === "number"
            ? Number.isInteger(x.expectedAnswer)
              ? fmt(x.expectedAnswer)
              : String(x.expectedAnswer).replace(".", ",")
            : loc(x.expectedAnswer)),
        "answer",
        box
      );
    }
  }
  for (const x of s.interactiveItems || []) item(x);
  for (const x of m.exercise2_digitsToWords || [])
    item({ kind: "word_form_match", prompt: { kaa: "2" + x.sub + ") " + fmt(x.value), uz: "2" + x.sub + ") " + fmt(x.value), ru: "2" + x.sub + ") " + fmt(x.value) }, expectedAnswer: x.expected }, true);
  if (s.bridgeActions?.length) for (const x of s.bridgeActions) el("div", `${x.targetModule} · ${x.resourceId} — ${t.bridge}`, "notice");
  if (s.i18n.supplementaryBadgeNote) el("p", loc(s.i18n.supplementaryBadgeNote), "note");
  const detail = el("details");
  el("summary", t.teacher, "", detail);
  el("p", loc(s.teacherGuidance), "", detail);
  el("p", loc(s.expectedStudentAction), "", detail);
  return () => host.destroy();
}
