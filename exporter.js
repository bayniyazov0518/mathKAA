/**
 * VizualMatematika — Offline Word (.doc) hujjat eksportchisi
 * JavaScript Blob orqali internetsiz Microsoft Word (.doc) faylini yaratadi.
 */
(function () {
  "use strict";

  const SUB_MAP = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  const SUP_MAP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /**
   * LaTeX matnni Word (.doc) ichida toza ko‘rinadigan Unicode/HTML formatga o‘tkazadi.
   */
  function formatMathForWord(text) {
    let s = String(text || "");
    s = s.replace(/\$\$/g, "").replace(/\$/g, "");
    s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, body) =>
      body.split("\\\\").map((r) => r.trim()).join(" ; ")
    );
    s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
    s = s
      .replace(/\\Delta/g, "Δ")
      .replace(/\\alpha/g, "α")
      .replace(/\\beta/g, "β")
      .replace(/\\pi/g, "π")
      .replace(/\\neq/g, "≠")
      .replace(/\\le/g, "≤")
      .replace(/\\ge/g, "≥")
      .replace(/\\pm/g, "±")
      .replace(/\\times/g, "×")
      .replace(/\\cdot/g, "·")
      .replace(/\\parallel/g, "∥")
      .replace(/\\perp/g, "⊥")
      .replace(/\\Rightarrow/g, "⇒")
      .replace(/\\rightarrow/g, "→")
      .replace(/\\infty/g, "∞")
      .replace(/\\angle/g, "∠")
      .replace(/\\triangle/g, "△")
      .replace(/\\circ/g, "°")
      .replace(/\\quad/g, " ")
      .replace(/\\left|\\right/g, "");

    s = s.replace(/_\{([^{}]+)\}/g, (_, g) => g.split("").map((c) => SUB_MAP[c] || c).join(""));
    s = s.replace(/_([0-9])/g, (_, d) => SUB_MAP[d] || d);
    s = s.replace(/\^\{([^{}]+)\}/g, (_, g) => g.split("").map((c) => SUP_MAP[c] || c).join(""));
    s = s.replace(/\^([0-9])/g, (_, d) => SUP_MAP[d] || d);
    s = s.replace(/[{}]/g, "");
    return escapeHtml(s);
  }

  const LABELS = {
    kaa: {
      docHeader: "VIZUALMATEMATIKA — METODIKALÍQ SABAQ ISLENBESI",
      passport: "1. Sabaq pasportı",
      timing: "2. 45 minutlıq xronometraj kestesi (5 + 15 + 15 + 10 min)",
      guiding: "3. Baǵdarlawshı sorawlar",
      errors: "4. Kóp ushırasatuǵın qáteler hám olardı dúzetiw",
      homework: "5. Úyge tapsırma",
      colStage: "Basqısh hám waqıt",
      colTeacher: "Oqıtıwshı iskerligi",
      colStudent: "Oqıwshı iskerligi",
      colVisual: "Visual ortalıqtaǵı háreket",
      colMistake: "Qáte",
      colFix: "Dúzetiw jolı",
      fGrade: "Klass",
      fSection: "Bólim",
      fTopic: "Tema",
      fObj: "Oqıw maqseti",
      fVisual: "Visual ortalıq",
      fParams: "Tiykarǵı parametrler / Formula",
      fDuration: "Dawamlılıǵı",
      min: "minut"
    },
    uz: {
      docHeader: "VIZUALMATEMATIKA — METODIK DARS ISHLANMASI",
      passport: "1. Dars pasporti",
      timing: "2. 45 daqiqalik xronometraj jadvali (5 + 15 + 15 + 10 daq)",
      guiding: "3. Yo‘naltiruvchi savollar",
      errors: "4. Ko‘p uchraydigan xatolar va ularni tuzatish",
      homework: "5. Uyga vazifa",
      colStage: "Bosqich va vaqt",
      colTeacher: "O‘qituvchi faoliyati",
      colStudent: "O‘quvchi faoliyati",
      colVisual: "Vizual muhitdagi harakat",
      colMistake: "Xato",
      colFix: "Tuzatish yo‘li",
      fGrade: "Sinf",
      fSection: "Bo‘lim",
      fTopic: "Mavzu",
      fObj: "O‘quv maqsadi",
      fVisual: "Vizual muhit",
      fParams: "Asosiy parametrlar / Formula",
      fDuration: "Davomiyligi",
      min: "daqiqa"
    },
    ru: {
      docHeader: "ВИЗУАЛМАТЕМАТИКА — МЕТОДИЧЕСКАЯ РАЗРАБОТКА УРОКА",
      passport: "1. Паспорт урока",
      timing: "2. Хронометраж урока (5 + 15 + 15 + 10 мин)",
      guiding: "3. Направляющие вопросы",
      errors: "4. Типичные ошибки и способы исправления",
      homework: "5. Домашнее задание",
      colStage: "Этап и время",
      colTeacher: "Деятельность учителя",
      colStudent: "Деятельность ученика",
      colVisual: "Действие в визуальной среде",
      colMistake: "Ошибка",
      colFix: "Способ исправления",
      fGrade: "Класс",
      fSection: "Раздел",
      fTopic: "Тема",
      fObj: "Цель обучения",
      fVisual: "Визуальная среда",
      fParams: "Ключевые параметры / Формула",
      fDuration: "Длительность",
      min: "минут"
    }
  };

  function buildWordHtmlFromGenerated(plan) {
    const lbl = LABELS[plan.lang] || LABELS.kaa;
    const passportRows = plan.passportRows
      .map(([k, v]) => `<tr><th style="width:30%;background:#f0f9ff;">${escapeHtml(k)}</th><td>${formatMathForWord(v)}</td></tr>`)
      .join("");

    const timingRows = plan.timelineRows
      .map(
        (r) => `
      <tr>
        <td><b>${escapeHtml(r.stage)}</b></td>
        <td>${formatMathForWord(r.teacher)}</td>
        <td>${formatMathForWord(r.student)}</td>
        <td style="background:#f4fbf8;">${formatMathForWord(r.visualAction)}</td>
      </tr>`
      )
      .join("");

    const qRows = plan.guidingQuestions.map((q) => `<li>${formatMathForWord(q)}</li>`).join("");
    const errRows = plan.commonErrors
      .map(([m, f]) => `<tr><td>${formatMathForWord(m)}</td><td>${formatMathForWord(f)}</td></tr>`)
      .join("");
    const hwRows = plan.homework.map((h) => `<li>${formatMathForWord(h)}</li>`).join("");

    return wrapWordDocument(lbl.docHeader, `
      <h2>${escapeHtml(plan.tpl.passportHeading)}</h2>
      <table><tbody>${passportRows}</tbody></table>

      <h2>${escapeHtml(plan.tpl.timingHeading)}</h2>
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(plan.tpl.cols.stage)}</th>
            <th>${escapeHtml(plan.tpl.cols.teacher)}</th>
            <th>${escapeHtml(plan.tpl.cols.student)}</th>
            <th>${escapeHtml(plan.tpl.cols.visual)}</th>
          </tr>
        </thead>
        <tbody>${timingRows}</tbody>
      </table>

      <h2>${escapeHtml(plan.tpl.guidingHeading)}</h2>
      <ol>${qRows}</ol>

      <h2>${escapeHtml(plan.tpl.errorsHeading)}</h2>
      <table>
        <thead><tr><th>${escapeHtml(plan.tpl.errorCols.mistake)}</th><th>${escapeHtml(plan.tpl.errorCols.fix)}</th></tr></thead>
        <tbody>${errRows}</tbody>
      </table>

      <h2>${escapeHtml(plan.tpl.homeworkHeading)}</h2>
      <ul>${hwRows}</ul>
    `);
  }

  function buildWordHtmlFromLesson(lesson, content, lang) {
    if (content && content.generatedPlan) {
      return buildWordHtmlFromGenerated(content.generatedPlan);
    }

    const lbl = LABELS[lang] || LABELS.uz;
    const passportRows = [
      [lbl.fGrade, `${lesson.grade}`],
      [lbl.fSection, content.sectionTitle || lesson.branch || "Matematika"],
      [lbl.fTopic, content.title || ""],
      [lbl.fObj, content.objective || ""],
      [lbl.fVisual, lesson.visualTool || lesson.visualEnv || "VizualMatematika"],
      [lbl.fParams, lesson.formula || "-"],
      [lbl.fDuration, `${lesson.duration || 45} ${lbl.min}`]
    ]
      .map(([k, v]) => `<tr><th style="width:30%;background:#f0f9ff;">${escapeHtml(k)}</th><td>${formatMathForWord(v)}</td></tr>`)
      .join("");

    let timingHtml = "";
    if (Array.isArray(content.stages) && content.stages.length) {
      const rows = content.stages
        .map((st) => {
          const stageLabel = st.time && !st.stage.includes(st.time) ? `${st.stage} (${st.time})` : st.stage;
          const tagsList = [];
          if (st.tag5E) tagsList.push(st.tag5E);
          if (Array.isArray(st.tags4K) && st.tags4K.length) tagsList.push(...st.tags4K);
          const tagsLine = tagsList.length ? `<div style="font-size:8.5pt;color:#047857;margin-top:2pt;">${escapeHtml(tagsList.join(" • "))}</div>` : "";
          const teacherCell = st.teacher || st.activity || "";
          const studentCell = st.student || "-";
          const visualCell = st.visualAction || st.activity || "";
          return `
          <tr>
            <td><b>${escapeHtml(stageLabel)}</b>${tagsLine}</td>
            <td>${formatMathForWord(teacherCell)}</td>
            <td>${formatMathForWord(studentCell)}</td>
            <td style="background:#f4fbf8;">${formatMathForWord(visualCell)}</td>
          </tr>`;
        })
        .join("");

      timingHtml = `
        <h2>${escapeHtml(lbl.timing)}</h2>
        <table>
          <thead>
            <tr>
              <th>${escapeHtml(lbl.colStage)}</th>
              <th>${escapeHtml(lbl.colTeacher)}</th>
              <th>${escapeHtml(lbl.colStudent)}</th>
              <th>${escapeHtml(lbl.colVisual)}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>`;
    } else if (content.scenarioText) {
      timingHtml = `<h2>${escapeHtml(lbl.timing)}</h2><p>${formatMathForWord(content.scenarioText).replace(/\n/g, "<br/>")}</p>`;
    }

    const guidingHtml = Array.isArray(content.guidingQuestions) && content.guidingQuestions.length
      ? `<h2>${escapeHtml(lbl.guiding)}</h2><ol>${content.guidingQuestions.map((q) => `<li>${formatMathForWord(q)}</li>`).join("")}</ol>`
      : "";

    const errorsHtml = Array.isArray(content.commonErrors) && content.commonErrors.length
      ? `<h2>${escapeHtml(lbl.errors)}</h2><table><thead><tr><th>${escapeHtml(lbl.colMistake)}</th><th>${escapeHtml(lbl.colFix)}</th></tr></thead><tbody>${content.commonErrors.map(([m, f]) => `<tr><td>${formatMathForWord(m)}</td><td>${formatMathForWord(f)}</td></tr>`).join("")}</tbody></table>`
      : content.tips
      ? `<h2>${escapeHtml(lbl.errors)}</h2><p>${formatMathForWord(content.tips)}</p>`
      : "";

    const hwHtml = Array.isArray(content.homework) && content.homework.length
      ? `<h2>${escapeHtml(lbl.homework)}</h2><ul>${content.homework.map((h) => `<li>${formatMathForWord(h)}</li>`).join("")}</ul>`
      : "";

    return wrapWordDocument(lbl.docHeader, `
      <h2>${escapeHtml(lbl.passport)}</h2>
      <table><tbody>${passportRows}</tbody></table>
      ${timingHtml}
      ${guidingHtml}
      ${errorsHtml}
      ${hwHtml}
    `);
  }

  function wrapWordDocument(headerTitle, bodyHtml) {
    return `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(headerTitle)}</title>
  <style>
    @page { size: A4; margin: 1.6cm; }
    body { font-family: "Calibri", "Arial", sans-serif; font-size: 11pt; color: #0f172a; line-height: 1.45; }
    h1 { font-size: 14pt; color: #0c4a6e; text-align: center; border-bottom: 2px solid #059669; padding-bottom: 6pt; margin-bottom: 12pt; }
    h2 { font-size: 11.5pt; color: #0c4a6e; margin-top: 14pt; margin-bottom: 6pt; border-left: 3pt solid #059669; padding-left: 6pt; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 10pt; font-size: 10pt; }
    th, td { border: 1px solid #64748b; padding: 5pt 7pt; text-align: left; vertical-align: top; }
    th { background: #e0f2fe; color: #0c4a6e; font-weight: bold; }
    ol, ul { margin: 4pt 0 8pt 18pt; }
    li { margin-bottom: 3pt; }
  </style>
</head>
<body>
  <h1>${escapeHtml(headerTitle)}</h1>
  ${bodyHtml}
</body>
</html>`;
  }

  function downloadBlob(htmlContent, filenameSlug) {
    const safeName = String(filenameSlug || "dars-ishlanmasi")
      .replace(/[^\w\u0400-\u04FF-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "dars-ishlanmasi";

    const blob = new Blob(["\ufeff", htmlContent], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeName}.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportGeneratedPlan(plan) {
    if (!plan) return;
    const html = buildWordHtmlFromGenerated(plan);
    downloadBlob(html, `${plan.grade}-klass-${plan.topic}`);
  }

  function exportLesson(lesson, content, lang) {
    if (!lesson || !content) return;
    const html = buildWordHtmlFromLesson(lesson, content, lang);
    downloadBlob(html, `${lesson.grade}-klass-${content.title || lesson.id}`);
  }

  window.DocExporter = {
    exportGeneratedPlan,
    exportLesson,
    buildWordHtmlFromGenerated,
    buildWordHtmlFromLesson
  };
})();
