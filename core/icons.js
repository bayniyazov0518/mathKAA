/**
 * MathKAA Unified Interactive SVG Icon System
 * Consistent viewBox="0 0 24 24", rounded geometry, duotone accents,
 * and individual SVG class targets for hover & click micro-animations.
 */
(function () {
  "use strict";

  const ICON_SHAPES = {
    home: `<rect class="anim-lift" x="3" y="4" width="8" height="7" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="8" height="5" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="13" width="8" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/><rect class="anim-lift" x="13" y="11" width="8" height="9" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>`,
    lessons: `<path d="M12 6.5C8.5 4.2 5.2 4.3 3 5.7v13.2c2.8-1.4 6-1.2 9 .9 3-2.1 6.2-2.3 9-.9V5.7C18.8 4.3 15.5 4.2 12 6.5z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path class="anim-page" d="M12 6.5v13.3M15.2 9.2h3.2M15.2 12.6h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    visuals: `<path d="M9 3h6m-5 0v5.8L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 8.8V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path class="anim-liquid" d="M6.8 15h10.4l1.6 3a1.4 1.4 0 0 1-1.2 2.1H6.4A1.4 1.4 0 0 1 5.2 18z" fill="currentColor" fill-opacity="0.22"/><circle class="anim-liquid" cx="12" cy="17.5" r="1" fill="currentColor"/>`,
    eboard: `<rect x="2.5" y="3.5" width="19" height="13.5" rx="2.5" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 20.5h7M12 17v3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="anim-line" d="M6.5 12.8l3.5-3.6 3 2.2 4.5-4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
    sat: `<path class="anim-lift" d="M12 5L2.5 9.5 12 14l9.5-4.5z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 11.6v4.6c1.5 1.5 3.4 2.3 5.5 2.3s4-.8 5.5-2.3v-4.6M21.5 9.5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    constructor: `<rect x="4" y="4.5" width="16" height="16.5" rx="3" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M9 4.5V3h6v1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="anim-check" d="M8.2 13l2.6 2.7 5.2-5.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    task: `<path d="M5.5 3.5h9l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-11.5A1.5 1.5 0 0 1 4 20.5v-15.5A1.5 1.5 0 0 1 5.5 3.5z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path class="anim-shift" d="M8.5 10.5h7M8.5 14h7M8.5 17.5h4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    play: `<rect x="2.5" y="6.5" width="19" height="11" rx="4.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><path d="M6.5 12h4M8.5 10v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle class="anim-btn" cx="15.3" cy="10.8" r="1.1" fill="currentColor"/><circle class="anim-btn" cx="17.5" cy="13.2" r="1.1" fill="currentColor"/>`,
    tools: `<path class="anim-open" d="M12 4.2l5.8 14.5M12 4.2L6.2 18.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="4.2" r="1.6" fill="currentColor"/><path d="M7.5 14.5h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    studio: `<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8"/><rect class="anim-block" x="13" y="13" width="7.5" height="7.5" rx="2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.8"/>`,
    formula: `<rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path class="anim-line" d="M15.5 7.5H9.2l3.8 4.5-3.8 4.5h6.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    life: `<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><g class="anim-spin"><ellipse cx="12" cy="12" rx="4" ry="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 12h17" stroke="currentColor" stroke-width="1.5"/></g>`,
    live: `<circle class="anim-dot" cx="9" cy="8.5" r="3" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/><path d="M3.2 19.5c0-3 2.6-4.8 5.8-4.8s5.8 1.8 5.8 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle class="anim-dot" cx="16.8" cy="9.5" r="2.2" stroke="currentColor" stroke-width="1.7"/><path d="M16.5 14.8c2.4.2 4.3 1.7 4.3 4.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    library: `<path class="anim-stack" d="M3.5 7l8.5-3.2L20.5 7 12 10.2z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M3.5 12l8.5 3.2 8.5-3.2M3.5 16.8L12 20l8.5-3.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    ai: `<path d="M12 4.5c-4.5 0-7.5 3.1-7.5 7.2 0 2.5 1.2 4.6 3.2 5.8V20h8.6v-2.5c2-1.2 3.2-3.3 3.2-5.8 0-4.1-3-7.2-7.5-7.2z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><circle class="anim-spark" cx="9.2" cy="10.8" r="1.2" fill="currentColor"/><circle class="anim-spark" cx="14.8" cy="10.8" r="1.2" fill="currentColor"/><circle class="anim-spark" cx="12" cy="14.5" r="1.2" fill="currentColor"/><path d="M9.2 10.8h5.6l-2.8 3.7z" fill="none" stroke="currentColor" stroke-width="1.3"/>`,
    atest: `<path d="M8.6 13.6L7 21l5-2.6L17 21l-1.6-7.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="9" r="6" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><path class="anim-check" d="M9.4 9.2l1.9 1.9 3.4-3.7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
    community: `<circle class="anim-node" cx="6" cy="7" r="2.3" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><circle class="anim-node" cx="18" cy="7" r="2.3" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><circle class="anim-node" cx="12" cy="17.5" r="2.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><path d="M8.1 8.1l7.8 0M7.3 9.1l3.6 6.2M16.7 9.1l-3.6 6.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`
  };

  const CATEGORY_ICON_SHAPES = {
    "01-arithmetic": `<rect x="3.5" y="4" width="17" height="16" rx="3" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M8 9.5h1.5v5M13.5 9.5h2.5v2.3h-2.5V15h2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
    "02-fractions": `<circle cx="8" cy="8" r="2.2" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="16" r="2.2" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7"/><path d="M17.5 6.5l-11 11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
    "03-algebra": `<rect x="3.5" y="5" width="17" height="14" rx="3" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 14.5l3-5m0 5l-3-5M13.5 10.5h3.5M13.5 13.5h3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    "04-equations": `<path d="M4 17h16M12 5v12M6 8.5h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4.5 12.5L6 8.5l1.5 4h-3zm12 0L18 8.5l1.5 4h-3z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
    "05-functions": `<path d="M3.5 19.5h17M4.5 4.5v15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path class="anim-line" d="M5.5 16c2.5-6.5 4.5-8 6.5-4s4 3 6.5-5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    "06-plane-geometry": `<rect x="4" y="5" width="10.5" height="10.5" rx="1.8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.7"/><circle cx="15" cy="14.5" r="4.8" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/>`,
    "07-triangles": `<polygon points="4.5,18.5 12,4.5 19.5,18.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 4.5v14M12 16h2.2v2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    "08-polygons": `<polygon points="12,3.5 19.5,8.5 17,18.5 7,18.5 4.5,8.5" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 18.5l12.5-10" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/>`,
    "09-circles": `<circle cx="12" cy="12" r="8.2" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><path class="anim-line" d="M12 12l6-5.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    "10-solid-geometry": `<path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7L12 3.5z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.5 7.7L12 12l7.5-4.3M12 12v8.5" stroke="currentColor" stroke-width="1.6"/>`,
    "11-trigonometry": `<circle cx="9.5" cy="13" r="5.5" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.7"/><path d="M3 13h18M9.5 6v14" stroke="currentColor" stroke-width="1.3"/><path class="anim-line" d="M9.5 13l4-3.8v3.8" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
    "12-calculus": `<path class="anim-line" d="M15.5 5.5c-2 0-2.5 2-3.2 6.5-.7 4.5-1.2 6.5-3.2 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5 17.5h14M17 8.5l2 2-2 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    "13-statistics-probability": `<rect x="4" y="4" width="16" height="16" rx="3.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><circle cx="8.8" cy="8.8" r="1.2" fill="currentColor"/><circle cx="15.2" cy="8.8" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="8.8" cy="15.2" r="1.2" fill="currentColor"/><circle cx="15.2" cy="15.2" r="1.2" fill="currentColor"/>`,
    "14-analytic-geometry": `<path d="M12 3.5v17M3.5 12h17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path class="anim-line" d="M7.5 16.5l9-9m0 0h-3.8m3.8 0v3.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
    "15-creative-math": `<path class="anim-spin" d="M12 3.5l2.3 4.8 5.2.8-3.8 3.7.9 5.2-4.6-2.4L7.4 18l.9-5.2L4.5 9.1l5.2-.8L12 3.5z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`
  };

  const LAB_ICON_SHAPES = {
    blocks: `<rect class="anim-block" x="4" y="13" width="6.5" height="6.5" rx="1.2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="13" width="6.5" height="6.5" rx="1.2" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.6"/><rect class="anim-lift" x="8.8" y="4.5" width="6.5" height="6.5" rx="1.2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.6"/>`,
    "number-line": `<path d="M3 13h18M6 10.5v5M12 9.5v7M18 10.5v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle class="anim-dot" cx="15.5" cy="13" r="2" fill="currentColor"/>`,
    arithmetic: `<path d="M5 7.5h4M7 5.5v4M15 7.5h4M5 17h4m5.5-2l4 4m0-4l-4 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
    "fraction-circle": `<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.8"/><path class="anim-liquid" d="M12 12V4a8 8 0 0 1 8 8z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.6"/><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="1.3"/>`,
    "percent-ratio": `<circle cx="7.5" cy="7.5" r="2.4" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7"/><circle cx="16.5" cy="16.5" r="2.4" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7"/><path class="anim-line" d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    algebra: `<rect x="3.5" y="5" width="17" height="14" rx="3" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.7"/><path d="M7.5 14.5l3-5m0 5l-3-5M14 9.5v5m2.5-2.5h-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    balance: `<path d="M4 18h16M12 4.5V18M5.5 8h13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="anim-lift" d="M4 12.5L5.5 8l1.5 4.5H4zm13 0L18.5 8l1.5 4.5H17z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
    "linear-graph": `<path d="M4 4v16h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="anim-line" d="M5.5 17.5L18.5 6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="currentColor"/>`,
    parabola: `<path d="M4 19h16M12 4v16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path class="anim-line" d="M5.5 6.5Q12 22 18.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    "function-curve": `<path d="M4 4v16h16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path class="anim-line" d="M5 18c4-1 5.5-10 14-12.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    "plane-geo": `<path d="M4 16h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="anim-line" d="M6 16l9-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10.2 16a4.2 4.2 0 0 0-1.3-3" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
    triangle: `<polygon class="anim-lift" points="4.5,18.5 12,4.5 19.5,18.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 4.5v14" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/>`,
    pythagoras: `<polygon points="6,17 17,17 6,7" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="6" y="14.5" width="2.5" height="2.5" stroke="currentColor" stroke-width="1.4"/><rect class="anim-block" x="17" y="12.5" width="4" height="4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.3"/>`,
    polygon: `<polygon class="anim-lift" points="6.5,18 19.5,18 17,6.5 4.5,6.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
    "circle-radius": `<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path class="anim-line" d="M4 12h16M12 12l5.6-5.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    "cube-3d": `<path class="anim-lift" d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7L12 3.5z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.5 7.7L12 12l7.5-4.3M12 12v8.5" stroke="currentColor" stroke-width="1.5"/>`,
    "trig-circle": `<circle cx="12" cy="12" r="7.5" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.7"/><path d="M3 12h18M12 3v18" stroke="currentColor" stroke-width="1.2"/><path class="anim-line" d="M12 12l5.2-5.2v5.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
    "trig-wave": `<path d="M3 12h18" stroke="currentColor" stroke-width="1.3"/><path class="anim-line" d="M3.5 12c2.2-7 4.2-7 6.5 0s4.3 7 6.5 0 3.2-4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    derivative: `<path d="M4 19h16M4 4v15" stroke="currentColor" stroke-width="1.4"/><path d="M6 17Q12 15 17 5" fill="none" stroke="currentColor" stroke-width="1.9"/><path class="anim-line" d="M8 16.5L18.5 7.5" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="13" cy="12.2" r="2" fill="currentColor"/>`,
    integral: `<path d="M4 19h16M4 4v15" stroke="currentColor" stroke-width="1.5"/><path class="anim-liquid" d="M6.5 19V13c2.5-5 7.5-5 11 0v6z" fill="currentColor" fill-opacity="0.28"/><path d="M5.5 14c3-6 8.5-6 13-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    sequence: `<rect x="4.5" y="14" width="3.5" height="5" rx="1" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5"/><rect x="10.2" y="10" width="3.5" height="9" rx="1" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/><rect class="anim-lift" x="16" y="5" width="3.5" height="14" rx="1" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5"/>`,
    "chart-bars": `<path d="M4 19.5h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect class="anim-bar1" x="5.5" y="12" width="3" height="7.5" rx="1" fill="currentColor" fill-opacity="0.4"/><rect class="anim-bar2" x="10.5" y="7" width="3" height="12.5" rx="1" fill="currentColor" fill-opacity="0.7"/><rect class="anim-bar1" x="15.5" y="9.5" width="3" height="10" rx="1" fill="currentColor" fill-opacity="0.55"/>`,
    dice: `<rect class="anim-block" x="4" y="4" width="16" height="16" rx="3.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/>`,
    vectors: `<path d="M12 3.5v17M3.5 12h17" stroke="currentColor" stroke-width="1.3"/><path class="anim-line" d="M6.5 16.5l10-9m0 0h-4m4 0v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    fractal: `<polygon points="12,3.5 19.5,17.5 4.5,17.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><polygon class="anim-spin" points="12,17.5 15.8,10.5 8.2,10.5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
    clock: `<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v4.8l3.2 1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
  };

  const BOARD_PATHS = {
    undo: "M4 10h9a6 6 0 0 1 0 12M4 10l5-5M4 10l5 5",
    redo: "M20 10h-9a6 6 0 0 0 0 12m9-12-5-5m5 5-5 5",
    lab: "M9 3h6m-5 0v7L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3m-7 12h10",
    toolbox: "M3 8h18v12H3zm5 0V5h8v3M3 13h18m-11-2v4h4v-4",
    image: "M3 5h18v14H3zm0 12 5-5 4 4 4-5 5 6M9 9h.01",
    fullscreen: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
    exitFullscreen: "M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3",
    collapse: "m14 6-6 6 6 6m5-12-6 6 6 6", expand: "m5 6 6 6-6 6m5-12 6 6-6 6",
    geometry: "M3 19 9 6l6 13Zm11-1a5 5 0 1 1 4 2",
    sliders: "M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6",
    keyboard: "M2 6h20v12H2zM5 10h1m3 0h1m3 0h1m3 0h1M7 14h10",
    folder: "M3 6h7l2 2h9v11H3z", page: "M5 3h14v18H5z",
    pdf: "M5 3h10l4 4v14H5zm10 0v5h4M8 13h8m-8 4h6",
    save: "M4 3h13l3 3v15H4zm4 0v6h8V3m-8 18v-7h8v7",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
    external: "M13 4h7v7m0-7-9 9m7 0v7H4V6h7",
    up: "m5 15 7-7 7 7", down: "m5 9 7 7 7-7", check: "m4 12 5 5L20 6", close: "m6 6 12 12M18 6 6 18",
    grid: "M3 3h18v18H3zm6 0v18m6-18v18M3 9h18M3 15h18", axes: "M3 12h18m-4-4 4 4-4 4M12 21V3m-4 4 4-4 4 4",
    sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
    calculate: "M5 3h14v18H5zm3 4h8m-8 4h.01m4 0h.01m4 0h.01M8 15h.01m4 0h.01m4 0h.01M8 18h.01m4 0h4",
    trace: "M3 17 17 3l4 4L7 21zm5-5 2 2m1-5 2 2m1-5 2 2",
    edit: "M4 20h4L20 8l-4-4L4 16zm9-13 4 4",
    eye: "M2 12c5-8 15-8 20 0-5 8-15 8-20 0Zm13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z",
    eyeOff: "m3 3 18 18M3 12c1-2 2-3 4-4m3-2c5-1 9 2 12 6a18 18 0 0 1-4 4M3 12c3 5 8 7 12 6",
    laser: "m3 17 9-9 4 4-9 9zM16 5l3-3m-1 6h4m-7-6v3",
    curtain: "M3 4h18M5 4v16l6-4V4m2 0v12l6 4V4",
    play: "M8 4l13 8-13 8Z", pause: "M7 4h3v16H7zm7 0h3v16h-3z", stop: "M6 6h12v12H6z",
    record: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-4 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
    mic: "M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0zm-4 5v1a7 7 0 0 0 14 0v-1m-7 8v4m-4 0h8",
    micOff: "m3 3 18 18M9 8v4a3 3 0 0 0 5 2m1-4V5a3 3 0 0 0-5-2m-5 7v1a7 7 0 0 0 11 6m3-7v1l-.2 2m-6.8 5v4m-4 0h8",
    reset: "M5 9a8 8 0 1 1-1 7M4 4v6h6",
    ruler: "M3 16 16 3l5 5L8 21zm6-6 2 2m1-5 2 2m1-5 2 2",
    compass: "M12 3v3m-2 4L5 21m9-11 5 11m-11-6h8m-1-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    angleGuide: "M3 19h18M5 19 17 5m-8 14a4 4 0 0 0-1-3", squareGuide: "M4 3v17h17zM8 12v4h4z",
    point: "M12 9a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z", ray: "M4 20 20 4m-6 0h6v6M4 20h.01",
    parallel: "m3 15 12-12m-6 18L21 9", perpendicular: "M4 17h16M12 4v13m0-4h4v4",
    angle: "M4 18h16M4 18 16 5m-8 13a4 4 0 0 0-1-3",
    pentagon: "m12 3 9 7-4 11H7L3 10z", hexagon: "M7 4h10l5 8-5 8H7l-5-8z",
    ellipse: "M21 12a9 6 0 1 1-18 0 9 6 0 1 1 18 0Z", sector: "M5 19V5a14 14 0 0 1 14 14z",
    cube: "m12 3 9 5v8l-9 5-9-5V8zm0 18v-8m-9-5 9 5 9-5",
    pyramid: "m12 3 9 15-9 3-9-3zm0 0v18", cylinder: "M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6Zm0 0v12a8 3 0 1 0 16 0V6",
    formula: "M5 7h14M6 17l4-5m-4 0 4 5m6-5h3m-1.5-1.5v3",
    library: "M4 5h5v15H4zM9 7h5v13H9zM15 6l4-1 3 14-4 1z",
    present: "M3 4h18v12H3zM8 21l4-5 4 5m-9-9 3-3 3 2 4-4",
    select: "M5 3l14 10-7 1-3 6z", pan: "M12 22c-4 0-6-2-7-5l-2-4c-.7-2 1-3 2-2l3 3V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v5-2a1.5 1.5 0 0 1 3 0v6c0 4-2 7-8 7Z",
    pen: "M4 20l1-5L17 3l4 4L9 19zM14 6l4 4", marker: "M6 13l9-9 5 5-9 9-5-5Zm1 1-3 4 2 2 4-3M3 22h11",
    eraser: "M3 13l9-9a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-8 8H9zM8 8l9 9M10 20h12",
    text: "M5 6V4h14v2M12 4v16m-4 0h8", line: "M4 20L20 4", vector: "M4 20L20 4m-7 0h7v7",
    circle: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z", rect: "M3 6h18v12H3z", triangle: "M12 4l9 16H3z",
    polygon: "M12 3l9 7-4 11H7L3 10z", graph: "M3 3v18h18M6 15c5 5 6-10 11-10 2 0 3 2 4 4",
    protractor: "M3 18a9 9 0 1 1 18 0H3Zm5-6 2 3m6-3-2 3m-2-6v3", add: "M5 12h14m-7-7v14",
    minus: "M5 12h14", previous: "m15 5-7 7 7 7", next: "m9 5 7 7-7 7",
    menu: "M4 6h16M4 12h16M4 18h16", duplicate: "M8 8h12v12H8zM16 4H4v12",
    delete: "M3 6h18m-13 0V3h8v3m-11 0 1 15h12l1-15M10 10v7m4-7v7",
    lock: "M6 10h12v11H6zm2 0V7a4 4 0 1 1 8 0v3m-4 5v2",
    unlock: "M6 10h12v11H6zm2 0V7a4 4 0 0 1 7-2m-3 10v2"
  };
  for (const [id, d] of Object.entries(BOARD_PATHS)) {
    ICON_SHAPES["board-" + id] = `<path d="${d}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  function render(id) {
    const inner = ICON_SHAPES[id] || ICON_SHAPES.home;
    return `<svg class="mk-svg mk-svg-${id}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${inner}</svg>`;
  }

  function renderCategory(catId) {
    const inner = CATEGORY_ICON_SHAPES[catId] || CATEGORY_ICON_SHAPES[catId && catId.replace(/^cat-\d+-/, "")] || ICON_SHAPES.visuals;
    return `<svg class="mk-svg mk-svg-cat" viewBox="0 0 24 24" fill="none" aria-hidden="true">${inner}</svg>`;
  }

  function renderLabIcon(iconKey) {
    const inner = LAB_ICON_SHAPES[iconKey] || CATEGORY_ICON_SHAPES[iconKey] || ICON_SHAPES.visuals;
    return `<svg class="mk-svg mk-svg-lab" viewBox="0 0 24 24" fill="none" aria-hidden="true">${inner}</svg>`;
  }

  window.MathKAAIcons = {
    ICON_SHAPES,
    CATEGORY_ICON_SHAPES,
    LAB_ICON_SHAPES,
    render,
    renderCategory,
    renderLabIcon
  };
})();
