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
    diagnostics: `<path d="M3.5 20h17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect class="anim-bar1" x="6" y="13" width="3" height="7" rx="1" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.6"/><rect class="anim-bar2" x="10.8" y="8" width="3" height="12" rx="1" fill="currentColor" fill-opacity="0.65" stroke="currentColor" stroke-width="1.6"/><rect class="anim-bar1" x="15.6" y="5" width="3" height="15" rx="1" fill="currentColor" stroke="currentColor" stroke-width="1.6"/>`,
    constructor: `<rect x="4" y="4.5" width="16" height="16.5" rx="3" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path d="M9 4.5V3h6v1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="anim-check" d="M8.2 13l2.6 2.7 5.2-5.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    task: `<path d="M5.5 3.5h9l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-11.5A1.5 1.5 0 0 1 4 20.5v-15.5A1.5 1.5 0 0 1 5.5 3.5z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><path class="anim-shift" d="M8.5 10.5h7M8.5 14h7M8.5 17.5h4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    play: `<rect x="2.5" y="6.5" width="19" height="11" rx="4.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><path d="M6.5 12h4M8.5 10v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle class="anim-btn" cx="15.3" cy="10.8" r="1.1" fill="currentColor"/><circle class="anim-btn" cx="17.5" cy="13.2" r="1.1" fill="currentColor"/>`,
    tools: `<path class="anim-open" d="M12 4.2l5.8 14.5M12 4.2L6.2 18.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="4.2" r="1.6" fill="currentColor"/><path d="M7.5 14.5h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    studio: `<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8"/><rect class="anim-block" x="13" y="13" width="7.5" height="7.5" rx="2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.8"/>`,
    motion: `<rect x="3" y="4.5" width="18" height="15" rx="3" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><polygon class="anim-play" points="10,8.5 16.2,12 10,15.5" fill="currentColor"/>`,
    life: `<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><g class="anim-spin"><ellipse cx="12" cy="12" rx="4" ry="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 12h17" stroke="currentColor" stroke-width="1.5"/></g>`,
    live: `<circle class="anim-dot" cx="9" cy="8.5" r="3" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/><path d="M3.2 19.5c0-3 2.6-4.8 5.8-4.8s5.8 1.8 5.8 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle class="anim-dot" cx="16.8" cy="9.5" r="2.2" stroke="currentColor" stroke-width="1.7"/><path d="M16.5 14.8c2.4.2 4.3 1.7 4.3 4.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    library: `<path class="anim-stack" d="M3.5 7l8.5-3.2L20.5 7 12 10.2z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M3.5 12l8.5 3.2 8.5-3.2M3.5 16.8L12 20l8.5-3.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    ai: `<path d="M12 4.5c-4.5 0-7.5 3.1-7.5 7.2 0 2.5 1.2 4.6 3.2 5.8V20h8.6v-2.5c2-1.2 3.2-3.3 3.2-5.8 0-4.1-3-7.2-7.5-7.2z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/><circle class="anim-spark" cx="9.2" cy="10.8" r="1.2" fill="currentColor"/><circle class="anim-spark" cx="14.8" cy="10.8" r="1.2" fill="currentColor"/><circle class="anim-spark" cx="12" cy="14.5" r="1.2" fill="currentColor"/><path d="M9.2 10.8h5.6l-2.8 3.7z" fill="none" stroke="currentColor" stroke-width="1.3"/>`,
    analytics: `<path d="M3.5 4.5v15h17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="anim-trend" d="M6.5 15.5l4.2-4.4 3.5 2.6 5.3-6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle class="anim-trend" cx="19.5" cy="7.5" r="1.4" fill="currentColor"/>`,
    community: `<circle class="anim-node" cx="6" cy="7" r="2.3" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><circle class="anim-node" cx="18" cy="7" r="2.3" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><circle class="anim-node" cx="12" cy="17.5" r="2.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><path d="M8.1 8.1l7.8 0M7.3 9.1l3.6 6.2M16.7 9.1l-3.6 6.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`
  };

  function render(id) {
    const inner = ICON_SHAPES[id] || ICON_SHAPES.home;
    return `<svg class="mk-svg mk-svg-${id}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${inner}</svg>`;
  }

  window.MathKAAIcons = {
    ICON_SHAPES,
    render
  };
})();
