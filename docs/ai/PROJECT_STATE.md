# MathKAA Project State (`docs/ai/PROJECT_STATE.md`)

**Workspace Version:** Unified AI Workspace v1.0  
**Last Verified:** 2026-12-21 (Release candidate `antigravity/sab-release-002-public-content` merged with `origin/main` `4273eb9`)

## 1. Platform Overview & Tech Stack

- **Platform:** `MathKAA` (`Kór. Analizle. Anıqla.`) by Bayniyazov Abdikadir — Grades 5–11 multilingual mathematics platform (`kaa` default, `uz`, `ru`).
- **Runtime:** Pure client-side HTML5, CSS3, and modular ES6+ vanilla JavaScript. Works over static HTTP (`GitHub Pages` / `Vercel` / `Netlify` / `Cloudflare`) and offline via `file://` with **zero runtime bundler/npm dependencies**.
- **CI / QA:** `.github/workflows/quality.yml` runs `tests/static.mjs`, `tests/lab-001.mjs`, `tests/lab-002.mjs`, `tests/labs-003-005.mjs`, and `tests/browser.mjs` (Playwright). Repository deterministic tools live in `scripts/{validate-workspace,export-lab-registry,sync-locales}.mjs`.
- **Brand Palette:** Blue `#2563EB`, Teal `#0D9488`, Amber `#F59E0B`, Navy `#0F172A`. Official logo: `assets/logos/MathKAA-logo.svg`. No Admin mode: catalog changes go through the repository.

## 2. Core Entrypoints & File Map

| Layer | Exact Paths | Purpose / Global Exports |
|---|---|---|
| Shell & Routes | `index.html`, `app.js`, `styles.css`, `styles/{tokens,layout,components,animations,responsive}.css` | SPA views, overlays, global `Ctrl+K` search, `#visuals` hash support, theme & language switchers |
| Curriculum & Quiz Data | `data.js`, `math.js` | `window.APP_DATA` (`questions`: diagnostics quiz, `games`: KAAOyın catalog, now empty), math parser |
| Localization | `translations.js`, `locales/{kaa,uz,ru}.json` | The JSON files are the source; `scripts/build-content.mjs` generates `window.TRANSLATIONS`. It also generates the puzzle, lab and tool catalogs from `content/*.json` |
| Core Engines | `core/icons.js`, `core/module-registry.js`, `core/lab-registry.js`, `core/dashboard.js` | `MathKAAIcons`, `ModuleRegistry`, `CentralLabRegistry`, `MathKAADashboard` |
| KAASabaq (Lessons) | `modules/kaa-sabaq/{sabaq-v040.{mjs,css},host-adapter.mjs,engine/*.mjs,models/*.mjs,data/*.json,generator.js,exporter.js}` | KAASabaq `v0.5.9` Universal Lesson Engine (`13` chapters / `65` lessons / `1,073` slides public MathKAA catalog), `MathKAALessonHostV1` bridge (`KAADoska`/`KAAQural`/`KAALab`), focused Part 2 player, `46` model specs |
| KAALab (Labs) | `modules/kaa-lab/{catalog-150.js,catalog-ui.js,universal-lab-engine.js}`, `modules/kaa-lab/shared/{lab-common.css,lab-common.js,lab-studio.js}`, `modules/kaa-lab/01-arithmetic/*`..`15-creative-math/` | 15-category × 150-lab registry (`50` active: `LAB-001`–`005` 6-tab studios, `LAB-006`–`030`, `LAB-061`–`080`), `#kaalabHtmlViewerBackdrop`, `KAALabShared` |
| KAAQural (Tools) | `modules/kaa-qural/{tool-registry.js,catalog-host.js,index.html}`, `modules/kaa-qural/shared/{engine,upgrade,catalog,catalog-search,host-bridge}.js`, `modules/kaa-qural/01..06/QR-*.html` | `window.KAA_TOOLS` (40 entries, all active), draggable/resizable `KAAQuralHost` |
| KAADoska (Board) | `modules/kaa-doska/` | Multipage canvas, classroom tools, KAASabaq/KAALab/KAAQural library, recording and project files |
| KAAOyın (Games) | `modules/kaa-oyin/app/`, `#section-play` | Seven games from a separate source repository; games saved by a teacher (`vm_practice_games_v1`) are listed below them |
| KAASat (SAT Math) | `modules/kaa-sat/app/`, `#section-sat` | Built from a separate source repository; results and the error log stay in `mathkaa.kaasat.v1` |
| QA & AI Workspace | `AGENTS.md`, `HANDOVER.md`, `TASKS.md`, `docs/ai/*`, `prompts/*`, `scripts/*`, `tests/*`, `imports/` | Shared Codex/Antigravity/Gemini workflow, CI tests, batch import & validation scripts |

> KAAQural Bridge v1 accepts QR-009–025 and QR-030–033 over same-origin HTTP(S) and inserts one undoable image on the active board page. PED-001 preserves tool IDs across registry gaps and retains historical storage keys. See [PED-001 review notes](PEDAGOGICAL_PACK_01.md), [GEO-002 release and QA](GEOMETRY_PACK_02.md), and [KAADoska integration](../../modules/kaa-doska/INTEGRATION.md).

> CRE-004A keeps QR-044 and QR-048 active under new registry paths. Historical URLs and bare catalog links remain compatible. Original puzzle data and favorite keys stay separate from the Professional tools. [CRE-004A compatibility and QA](CREATIVE_PACK_04A.md).

> CRE-004BCD routes QR-042 and QR-043 into one probability page with separate initial modes. QR-041, QR-042, QR-043 and QR-045 retain historical routes and favorites alongside the Professional entries. The KAASabaq dock signals animation activity to the wheel and probability frames. [Integration and compatibility](CREATIVE_PACK_04BCD.md).

> CRE-004EF adds separate Professional routes for QR-046 and QR-047 and a shared 01–40 display-order mapping. Canonical IDs, legacy routes and the 40-tool inventory remain stable. [Final inventory and audit](QURAL_FINAL_AUDIT.md).

> SAB-009 through SAB-020 + SAB-RELEASE-002 provide the `KAASabaq v0.5.9` Universal Lesson Engine (`#kaasabaqV040Catalog`, `#kaasabaqPlayerOverlay` flex-column viewport shell with non-overlapping `.dock`, focused Part 2 player, `window.MathKAALessonHostV1`, `core/storage.js` multi-item `slideId:itemId` persistence, Ch 07–13 accessible SVG models, classic `file://` HTTP-launch notice, `LESSON_SCHEMA.json` `C01–C19` & `28`-slide support) and the audited public Grade 5 curriculum (`13` chapters / `65` lessons / `1,073` slides, `rightsStatus: "original_mathkaa_public_verified"`). The 20 legacy HTML lessons were removed on 2026-12-23. `LAB-RESTORE-001` (merged PR #26 at `77602b7`) restored the original 6-tab studios for `LAB-001`–`LAB-005`.

## 3. Module Registry (`core/module-registry.js`)

Total modules: **17** (**14** `active`, **3** `soon`):

- **Active (`status: "active"`), each in `#section-<id>`:** `home` (`KAAOray`), `lessons` (`KAASabaq`), `visuals` (`KAALab`), `constructor` (`KAASınaw`), `sat` (`KAASat`), `play` (`KAAOyın`), `task` (`KAATapsırma`), `tools` (`KAAQural`), `eboard` (`KAADoska`), `studio` (`KAAJarat`), `formula` (`KAAFormula`), `life` (`KAATurmıs`), `live` (`KAAKlass`), `ai` (`KAAAqıl`).
- **Planned (`status: "soon"`):** `library` (`KAAKitap`), `analytics` (`KAATallaw`), `community` (`KAAJámaat`).

## 4. KAALab Catalog & Integration Contract

- **Professional Geometry Studio (LAB-FACTORY-004A, release review):** The existing LAB-061–070 routes use `labs/geometry-professional-pilot.{css,js}` for workspace and player controls and `labs/geometry-professional-models.js` for the extended SVG renderers. The original lab state supplies the geometry and animation step. Registry entries and host contracts remain the same.
- **Current Readiness (`modules/kaa-lab/catalog-150.js`):** **15** categories × **10** labs = **150** entries (`LAB-001`..`LAB-150`). Currently **50 `active`** (`LAB-001`..`LAB-005` 6-tab studios in `modules/kaa-lab/01-arithmetic/`, `LAB-006`..`LAB-030` & `LAB-061`..`LAB-080` in `labs/`), **100 `coming-soon`**.
- **Adaptive Studio pilot (owner review):** Existing routes `./labs/lab_006.html` and `./labs/lab_011.html` add object grouping and fraction representations, respectively. LAB-011 handles up to six wholes while retaining the number-line hops and unit-whole reference. Both retain the current viewer and host contracts.
- **Approved Reference Labs:** `modules/kaa-lab/01-arithmetic/LAB-001-natural-numbers.html` and `LAB-002-butun-sanlar.html` (plus shared studio helpers `modules/kaa-lab/shared/lab-studio.js` and `lab-common.{css,js}`). Note: for Gemini offline single-file generation, inline `lab-common.{css,js}` equivalents when delivering 1-file HTML, or integrate cleanly against `shared/` during import.
- **Viewer Contract (`modules/kaa-lab/catalog-ui.js` <-> `modules/kaa-lab/shared/lab-common.js`):**
  - Launches iframe at `<lab.file>?lang=kaa|uz|ru&theme=light|dark`.
  - Parent sends origin-verified `postMessage`: `{ type: "setLang", lang }` and `{ type: "setTheme", theme }`.
  - Lab return button triggers verified return back to `#section-visuals` & restores catalog focus.
- **KAAQural Integration Contract:** Uses `{ type: "KAAQURAL_SET_LANG", lang }` and `{ type: "KAAQURAL_THEME", theme }`.

## 5. Localization & Persistence Contracts

- **Localization:** Default `kaa` (`Á á Ó ó Ú ú Ǵ ǵ Ń ń Í ı`). Runtime `translations.js` (**1030** keys per language) + mirrored `locales/{kaa,uz,ru}.json` synced via `node scripts/build-content.mjs`.
- The FND-003 candidate routes shell and packaged storage through `core/storage.js`. A fault isolates that key in page memory and surfaces a localized warning. The assessment modules share the fallback while retaining revision checks. Board recovery remains owned by its versioned adapter.
- **`localStorage` Keys:** `vm_lang`, `vm_theme`, `vm_curriculum_v1`, `vm_practice_games_v1`, `vm_lab_embeds_v1`, `vm_custom_lessons`, `vm_diag_history`, `vm_kaalab_registry_overrides_v1`, `mk_recent_activity_v1`, `kaaqural-favorites`.
- **KAADoska persistence:** `mathkaa.kaadoska` uses schema version 4 for pages, viewports, embedded images, resource IDs and prepared answers. It accepts versions 1–3. See [KAADoska integration](../../modules/kaa-doska/INTEGRATION.md).

## 6. Do-Not-Scan / Heavy Directories

Exclude from general reads unless explicitly editing them: `.git/`, `Sabaqlıq/`, `assets/images/`, `design-reference/*.png`, `locales/*.json`, `exports/`, and full 150-row catalog tables.
