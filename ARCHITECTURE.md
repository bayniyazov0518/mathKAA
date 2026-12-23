# MathKAA Architecture

## Overview

MathKAA uses a progressive modular vanilla ES6+ client-side architecture designed to run seamlessly both over static HTTP (`GitHub Pages` / `Vercel`) and offline via `file://` without build tooling.

## Directory Layout

- `index.html` — Responsive shell (collapsible sidebar, sticky global header, search bar, views, modals, overlays).
- `styles/` — Modular design layers (`tokens.css`, `layout.css`, `components.css`, `animations.css`, `responsive.css`) layered cleanly atop `styles.css`.
- `core/` — Core platform engines:
  - `icons.js` (`window.MathKAAIcons`) — Unified 17-module animated SVG icon renderer.
  - `module-registry.js` (`window.ModuleRegistry`) — Single source of truth for Sidebar, Dashboard Cards, Search & Routing.
  - `lab-registry.js` (`window.CentralLabRegistry`) — Scalable 15-branch laboratory catalog & `mountLabSafe` error boundary.
  - `dashboard.js` (`window.MathKAADashboard`) — `KAAOray` Hero, exact `y = kx + b` showcase, live KPI counters & `localStorage` Recent Activity.
- `locales/` — Interface text (`kaa.json`, `uz.json`, `ru.json`), the source of the generated `translations.js` (`window.TRANSLATIONS`).
- `content/` — Puzzles, lab catalog and tool catalog as JSON. `scripts/build-content.mjs` checks `locales/` and `content/` and writes them into the scripts, because a page opened from disk (`file://`) cannot fetch JSON.
- `modules/` — Dedicated per-module folders (`kaa-oray/`, `kaa-sabaq/`, `kaa-lab/` + `labs/`, `kaa-doska/`, `kaa-baha/`, `kaa-sinaw/`, plus planned `kaa-*` expansion folders), each containing `module.json`, `README.md`, and module-specific code/assets (`modules/kaa-sabaq/{generator.js,exporter.js,lessons/}`, `modules/kaa-lab/visual_labs.js`, `modules/kaa-doska/eboard.js`, `modules/kaa-sinaw/games/`).
- `assets/` — Static assets (`logos/MathKAA-logo.svg`, `icons/`, `images/`, `audio/`).
- Core shared data & orchestrator: `data.js`, `math.js`, `translations.js`, `app.js`, `design-reference/`.

## State & Persistence

All user preferences and custom content persist locally in browser `localStorage`:
- `vm_lang`, `vm_theme`, `vm_curriculum_v1`, `vm_practice_games_v1`, `vm_lab_embeds_v1`, `vm_custom_lessons`, `vm_diag_history`, `mk_recent_activity_v1`.
- Switching `KAA | UZ | RU` or `Light | Dark` preserves active laboratory parameters, E-board canvas strokes, and current route.
