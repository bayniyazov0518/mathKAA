# MathKAA Project State (`docs/ai/PROJECT_STATE.md`)

**Workspace Version:** Unified AI Workspace v1.0  
**Last Verified:** 2026-12-09 (verified directly against repository files)

## 1. Platform Overview & Tech Stack

- **Platform:** `MathKAA` (`Kór. Analizle. Anıqla.`) by Bayniyazov Abdikadir — Grades 5–11 multilingual mathematics platform (`kaa` default, `uz`, `ru`).
- **Runtime:** Pure client-side HTML5, CSS3, and modular ES6+ vanilla JavaScript (IIFE globals on `window`). Works both over static HTTP (`GitHub Pages` / `Vercel` / `Netlify` / `Cloudflare`) and offline via `file://` with **zero bundler or npm runtime dependencies**.
- **Brand Palette:** Blue `#2563EB`, Teal `#0D9488`, Amber `#F59E0B`, Navy `#0F172A`. Official logo: `assets/logos/MathKAA-logo.svg`.
- **Admin Access:** PIN-protected CRUD / registry overrides (`localStorage["vm_admin_pin"]`, default `"2026"`).

## 2. Core Entrypoints & File Map

| Layer | Exact Paths | Purpose / Global Exports |
|---|---|---|
| Shell & Routes | `index.html`, `app.js`, `styles.css`, `styles/{tokens,layout,components,animations,responsive}.css` | SPA views, overlays, global `Ctrl+K` search, theme & language switchers |
| Curriculum & Quiz Data | `data.js`, `math.js`, `curriculum.json` | `window.APP_DATA` (lessons, diagnostics quiz questions, math parser) |
| Localization | `translations.js`, `locales/{kaa,uz,ru}.json` | Synchronous `window.TRANSLATIONS` + mirrored JSON files |
| Core Engines | `core/icons.js`, `core/module-registry.js`, `core/lab-registry.js`, `core/dashboard.js` | `MathKAAIcons`, `ModuleRegistry`, `CentralLabRegistry`, `MathKAADashboard` |
| KAASabaq (Lessons) | `modules/kaa-sabaq/{generator.js,exporter.js,lessons/*.html}` | 28 lessons, 7 interactive slide HTML decks, 45-min classroom board, Word export |
| KAALab (Labs) | `modules/kaa-lab/{catalog-150.js,catalog-ui.js,universal-lab-engine.js}`, `modules/kaa-lab/shared/lab-common.{css,js}`, `modules/kaa-lab/01-arithmetic/`..`15-creative-math/` | 15-category × 150-lab registry, `#kaalabHtmlViewerBackdrop`, `KAALabShared` |
| KAAQural (Tools) | `modules/kaa-qural/{tool-registry.js,catalog-host.js,index.html}`, `modules/kaa-qural/shared/{engine,upgrade,catalog,host-bridge}.js`, `modules/kaa-qural/01..06/QR-*.html` | `window.KAA_TOOLS` (48 entries: 41 active standalone tools, 7 `coming-soon`), floating draggable/resizable `KAAQuralHost` |
| KAADoska (Board) | `modules/kaa-doska/eboard.js` | Canvas drawing, geometry shapes, `f(x)` plotter, rotatable protractor, PNG export |
| KAASınaw (Games) | `modules/kaa-sinaw/games/*.html` | 5 standalone HTML math games (`turmisliq_matematika_ekspediciyasi.html`, `fraction_speed_game.html`, `equation_balance_quest.html`, `triangle_area_hunter.html`, `gemini-code-1796388606647.html`) |
| AI Workspace | `AGENTS.md`, `docs/ai/*`, `prompts/*`, `scripts/*`, `imports/` | Shared Codex/Antigravity/Gemini workflow, batch import & validation scripts |

## 3. Module Registry (`core/module-registry.js`)

Total modules: **17** (**7** `active` in `group: "core"`, **10** `soon` in `group: "future"`):

- **Active (`status: "active"`):**
  1. `home` (`KAAOray`) -> `#section-home`
  2. `lessons` (`KAASabaq`) -> `#section-lessons`
  3. `visuals` (`KAALab`) -> `#section-visuals`
  4. `tools` (`KAAQural`) -> `#section-tools` + floating `#kaaquralHostPane`
  5. `eboard` (`KAADoska`) -> `#section-eboard`
  6. `diagnostics` (`KAABaha`) -> `#section-diagnostics`
  7. `constructor` (`KAASınaw`) -> `#section-constructor`
- **Planned (`status: "soon"`, `route: "soon:<id>"`):** `task` (`KAATapsırma`), `play` (`KAAOyın`), `studio` (`KAAJarat`), `motion` (`KAAHáreket`), `life` (`KAATurmıs`), `live` (`KAAKlass`), `library` (`KAAKitap`), `ai` (`KAAAqıl`), `analytics` (`KAATallaw`), `community` (`KAAJámaat`).

## 4. KAALab Catalog & Integration Contract

- **Current Readiness (`modules/kaa-lab/catalog-150.js`):** **15** categories × **10** labs = **150** entries (`LAB-001`..`LAB-150`). Currently **0 `active`**, **150 `coming-soon`** (`file: null`). Directories `modules/kaa-lab/01-arithmetic/`..`15-creative-math/` contain `.gitkeep` only after legacy lab cleanup.
- **Registry Schema:** `[id, categoryId, kaaTitle, uzTitle, ruTitle, kaaDesc, uzDesc, ruDesc, gradeLevels, icon, visualizationType, tags, engineKey]`. Active standalone HTML labs set `status: "active"` and `file: "modules/kaa-lab/<categoryId>/LAB-XXX-<slug>.html"`.
- **Viewer Contract (`modules/kaa-lab/catalog-ui.js` <-> `modules/kaa-lab/shared/lab-common.js`):**
  - Launches iframe at `<lab.file>?lang=kaa|uz|ru&theme=light|dark`.
  - Parent sends origin-verified `postMessage`:
    - `{ type: "setLang", lang: "kaa" | "uz" | "ru" }`
    - `{ type: "setTheme", theme: "light" | "dark" }`
  - Standalone HTML labs call `window.KAALabShared.init(({ lang, theme }) => ...)` (or handle `?lang=`/`?theme=` + `setLang`/`setTheme` `postMessage` directly with origin check when offline/self-contained) and preserve mathematical parameters on switch.
- **KAAQural Integration Contract (distinct namespace):** `KAAQuralHost` & `#kaaquralToolModalBackdrop` listen for `{ type: "KAAQURAL_SET_LANG", lang }` and `{ type: "KAAQURAL_THEME", theme }`. Do not mix with `KAALab`'s `setLang`/`setTheme` keys.

## 5. Localization & Persistence Contracts

- **Localization:** Default `kaa` (`Á á Ó ó Ú ú Ǵ ǵ Ń ń Í ı`). Runtime reads `window.TRANSLATIONS` (`translations.js`). Keep `locales/{kaa,uz,ru}.json` synced via `node scripts/sync-locales.mjs`.
- **`localStorage` Keys (preserve schema):** `vm_lang`, `vm_theme`, `vm_curriculum_v1`, `vm_admin_pin`, `vm_practice_games_v1`, `vm_lab_embeds_v1`, `vm_custom_lessons`, `vm_diag_history`, `vm_kaalab_registry_overrides_v1`, `mk_recent_activity_v1`, `kaaqural-favorites`.

## 6. Gemini Reference Candidate & Current Testing

- **Reference Lab Audit (`docs/ai/REFERENCE_AUDIT.md`):** Because `modules/kaa-lab/` currently has **0** active `.html` labs, no pre-approved `LAB-XXX` reference exists yet. Best existing interactive standalone HTML candidates in repo are `modules/kaa-sinaw/games/turmisliq_matematika_ekspediciyasi.html` (offline `0` external URLs, 3-language + `setLang` `postMessage`, responsive canvas) and `modules/kaa-sabaq/lessons/g5_b1_t1_1million.html`; neither implements `KAALabShared` (`setTheme`) yet. Implementing pilot `LAB-001` cleanly establishes the canonical `REFERENCE_LAB.html`.
- **Testing:** Full browser QA suite passes `48 / 48` (`TEST_REPORT.md` — headless Microsoft Edge via external scratch harness) and deterministic Node repository checks live in `scripts/validate-workspace.mjs`.

## 7. Do-Not-Scan / Heavy Directories

Exclude from general reads unless explicitly requested: `.git/`, `Sabaqlıq/` (>50 MB PDFs per `.gitignore`), `assets/images/`, `design-reference/*.png`, `locales/*.json` (generated from `translations.js`), `exports/`, and raw 150-row data tables when `scripts/export-lab-registry.mjs` suffices.
