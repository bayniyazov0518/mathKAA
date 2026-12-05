# PROJECT_AUDIT — MathKAA (Pre-Redesign Audit)

**Date:** 2026-12-05  
**Workspace:** `D:\Visual math\`  
**Entry Point:** `index.html`  
**External Backup:** `D:\Visual math_backup_pre_redesign` (plus `index.backup.html`, SHA-256 `E0092C398E7F`)  
**Git Status:** No `.git` repository or `git` CLI installed locally.

---

## 1. File & Folder Inventory

- Root files:
  - `index.html` (`42 577 B`) — Single-page application shell with 6 view sections, modals, lesson/game fullscreen `<iframe>` overlay, classroom board overlay, and Admin modals.
  - `styles.css` (`62 694 B`) — Light/Dark theme CSS variables (`:root`, `[data-theme="dark"]`), layout, cards, E-board, Visual Labs, Admin bar, and responsive breakpoints.
  - `translations.js` (`96 433 B`) — Centralized `window.TRANSLATIONS` dictionary for `kaa`, `uz`, `ru` (currently defaults `loadSavedLang()` in `app.js` to `"uz"` — redesign will switch default to `"kaa"`).
  - `data.js` (`323 156 B`) — `window.APP_DATA` containing `28` built-in lessons (`lessons`), `hierarchy` (Grades 5–9 textbooks & chapters), `methodMap`, `presets`, `questions` (`6` diagnostic items), and `games` (`4` practice games).
  - `math.js` (`6 593 B`) — `window.MathEngine` (`renderMathInText`, `renderFormulaHtml`) wrapping KaTeX `0.16.11` with an offline HTML/Unicode LaTeX fallback (`convertLatexFallback`).
  - `generator.js` (`40 260 B`) — `window.LessonGenerator` for generating 45-minute structured lesson plans.
  - `exporter.js` (`12 916 B`) — `window.DocExporter` for `.doc` Word document export from lessons and generated plans.
  - `eboard.js` (`27 613 B`) — `window.EBoard` full-featured HTML5 Canvas electronic school board (pen, marker, eraser, text/formula, line, vector, circle, rectangle, triangle, polygon, `f(x)` plotter, rotatable protractor, 4 board backgrounds, Undo/Redo, PNG export, Fullscreen API + CSS overlay fallback).
  - `visual_labs.js` (`52 731 B`) — `window.VisualLabs` implementing 5 core interactive laboratories (`numbers`, `geometry`, `space3d`, `functions`, `probability`) with GeoGebra/Scratch/Blockly/Desmos filter tabs, dual number+slider controls, dynamic block/command code preview, custom iframe/URL embeds, Reset, E-board snapshot transfer, and Fullscreen mode.
  - `app.js` (`207 884 B`) — Main orchestrator: state, navigation (`switchSection`), localization (`setLanguage`, `applyLanguage`), hierarchy catalog & Admin CRUD, iframe lesson/game viewer (`openIframeLesson`, `?lang=` + `postMessage`), classroom timer/board (`lessonBoardOverlay`), diagnostics quiz, practice games grid (`Ámeliy Sınaw`).
  - `curriculum.json` (`428 201 B`) — Exported curriculum backup in workspace root.
- Subfolders:
  - `lessons/` — `20` standalone interactive HTML lessons across Grade 5 chapters (Chapter 1–2 root files, `5-klass/ODDIY KASRLAR/` `k1`–`k11`, `5-klass/Úshmúyeshliktiń maydanı/` 2 files).
  - `games/` — `5` `.html` files (`turmisliq_matematika_ekspediciyasi.html`, `fraction_speed_game.html`, `triangle_area_hunter.html`, `equation_balance_quest.html`, plus `gemini-code-1796388606647.html` unused on disk).
  - `data/` — `g5_chapter1_summary.md`, `lessons_g5.json`.
  - `Sabaqlıq/` — `MATEMATICS SCHOOLBOOK G5 P1 UZB.pdf` (`61.3 MB`).
  - `design-reference/` — `MathKAA-dashboard-v2.html`, `MathKAA-dashboard.png`, `MathKAA-logo-1.svg`, `MathKAA-logo-2.svg`, `MathKAA-logo-3.svg`, `MathKAA-logo.svg`.
  - `assets/logos/` — `MathKAA-logo.svg` (copied from user-selected `MathKAA-logo-2.svg`).
  - Note: `MathKAA-preview-1.png`, `MathKAA-preview-2.png`, `MathKAA-preview-3.png` were not present in `Downloads`.

---

## 2. Routing, State & Data Persistence

- **Routing:** Client-side section toggling via `switchSection(sectionName)` (`.view-section.active` on `#section-home`, `#section-lessons`, `#section-visuals`, `#section-eboard`, `#section-diagnostics`, `#section-constructor`).
- **`localStorage` Keys:**
  - `vm_lang` — selected language (`kaa` | `uz` | `ru`).
  - `vm_theme` — theme (`light` | `dark`).
  - `vm_curriculum_v1` — hierarchical Grades/Sections/Chapters/Lessons JSON managed via Admin panel.
  - `vm_admin_pin` — Admin PIN (default `"2026"`).
  - `vm_practice_games_v1` — practice games catalog (`Ámeliy Sınaw`).
  - `vm_lab_embeds_v1` — per-lab custom embed URLs in `VisualLabs`.
  - `vm_custom_lessons`, `vm_diag_history` — custom lesson cards and recent diagnostic quiz results.
- **Admin Permissions:** Unlocked via `#adminPinModalBackdrop` PIN prompt (`getAdminPin()`), toggles `state.adminMode` to reveal `#adminControlBar`, hierarchy Add/Delete controls, JSON Import/Export/Reset, and Game Add/Delete controls.

---

## 3. Baseline Verification (Headless Microsoft Edge)

Executed prior to any redesign edits (`scratch/baseline_audit.html`):
- `SECTIONS_NAV`: `{"home":true,"lessons":true,"visuals":true,"eboard":true,"diagnostics":true,"constructor":true}` — **PASS**
- `LANGS`: `{"kaa":"kaa","uz":"uz","ru":"ru"}` — **PASS**
- `HOME_STATS`: `["28","0","5","6"]` (28 lessons, 0 custom cards, 5 visual labs, 6 diagnostic questions) — **PASS**
- `BASELINE_ERRORS`: `[]` (0 console/runtime errors) — **PASS**
