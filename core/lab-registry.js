/**
 * MathKAA Central Laboratory Registry & UniversalLabLayout
 * Designed to scale cleanly to 15 math branches and 150+ modular labs.
 */
(function () {
  "use strict";

  const MATH_DIRECTIONS = [
    { id: "numbers", kaa: "Sanlar hám xana birlikleri", uz: "Sonlar va xona birliklari", ru: "Числа и разряды" },
    { id: "fractions", kaa: "Ápiwayı hám onlıq bólshekler", uz: "Oddiy va o‘nli kasrlar", ru: "Обыкновенные и десятичные дроби" },
    { id: "ratios", kaa: "Qatnaslar hám procentler", uz: "Nisbatlar va foizlar", ru: "Отношения и проценты" },
    { id: "expressions", kaa: "Algebralıq ańlatpalar", uz: "Algebraik ifodalar", ru: "Алгебраические выражения" },
    { id: "equations", kaa: "Teńlemeler hám sistemalar", uz: "Tenglamalar va sistemalar", ru: "Уравнения и системы" },
    { id: "inequalities", kaa: "Teńsizlikler", uz: "Tengsizliklar", ru: "Неравенства" },
    { id: "functions", kaa: "Funkciyalar hám grafikler", uz: "Funksiyalar va grafiklar", ru: "Функции и графики" },
    { id: "geometry2d", kaa: "Planimetriya hám maydan", uz: "Planimetriya va yuza", ru: "Планиметрия и площадь" },
    { id: "triangles", kaa: "Úshmúyeshlikler hám Pifagor", uz: "Uchburchaklar va Pifagor", ru: "Треугольники и Пифагор" },
    { id: "circles", kaa: "Sheńber hám múyeshler", uz: "Aylana va burchaklar", ru: "Окружность и углы" },
    { id: "stereometry", kaa: "Stereometriya (3D kólem)", uz: "Stereometriya (3D hajm)", ru: "Стереометрия (3D объём)" },
    { id: "vectors", kaa: "Vektorlar hám koordinatalar", uz: "Vektorlar va koordinatalar", ru: "Векторы и координаты" },
    { id: "trigonometry", kaa: "Trigonometriya", uz: "Trigonometriya", ru: "Тригонометрия" },
    { id: "probability", kaa: "Ítimallıq hám kombinatorika", uz: "Ehtimollik va kombinatorika", ru: "Вероятность и комбинаторика" },
    { id: "statistics", kaa: "Statistika hám diagrammalar", uz: "Statistika va diagrammalar", ru: "Статистика и диаграммы" }
  ];

  const EXTRA_LABS = [];

  function registerLab(labDescriptor) {
    if (!labDescriptor || !labDescriptor.id) return false;
    const idx = EXTRA_LABS.findIndex((l) => l.id === labDescriptor.id);
    if (idx >= 0) EXTRA_LABS[idx] = labDescriptor;
    else EXTRA_LABS.push(labDescriptor);
    if (window.VisualLabs && Array.isArray(window.VisualLabs.LAB_DEFS)) {
      if (!window.VisualLabs.LAB_DEFS.some((d) => d.id === labDescriptor.id)) {
        window.VisualLabs.LAB_DEFS.push(labDescriptor);
      }
    }
    return true;
  }

  function getRegisteredLabs() {
    const core = window.VisualLabs ? window.VisualLabs.LAB_DEFS : [];
    return [...core, ...EXTRA_LABS];
  }

  function getDirections() {
    return MATH_DIRECTIONS;
  }

  /**
   * Safe wrapper for lab modules to render into the UniversalLabLayout
   */
  function mountLabSafe(renderFn, fallbackEl) {
    try {
      return renderFn();
    } catch (err) {
      if (fallbackEl) {
        fallbackEl.innerHTML = `<div class="insight-box" style="color:var(--danger);">Lab module error: ${String(err.message || err)}</div>`;
      }
      return null;
    }
  }

  window.CentralLabRegistry = {
    MATH_DIRECTIONS,
    registerLab,
    getRegisteredLabs,
    getDirections,
    mountLabSafe
  };
})();
