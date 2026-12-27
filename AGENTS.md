# AGENTS.md — MathKAA Engineering & Quality Standards

These standards apply to MathKAA contributors and AI agents, including Gemini in Antigravity and ChatGPT in Codex, in every checkout of this repository.

## ECO MODE

- Read only task-relevant files and project instructions. Avoid full repository scans.
- Preserve uncommitted changes. Reuse existing tools and utilities, and keep edits targeted.
- Run relevant checks first, then required regression checks. Use deterministic scripts for repetitive checks.
- Report existing failures without changing unrelated application behavior. Do not fabricate passing results.
- Avoid unrelated refactoring, dependencies, and verbose handover notes. Commit, push, merge, and deploy only with explicit authorization.

## Shared Antigravity and Codex workflow

1. Read this file, [HANDOVER.md](HANDOVER.md), [TASKS.md](TASKS.md), and any instructions relevant to the files being changed. Check Git status before editing. Preserve existing work, and use a separate checkout or worktree if another agent is editing the current one.
2. Fetch `origin` and compare `main` with `origin/main`. Start from the verified base on a dedicated branch. If the branch histories diverge, record the difference and preserve both histories while the owner decides how to reconcile them.
3. Coordinate active work in `TASKS.md`. Record the task, assigned agent, branch, scope, and acceptance checks. Hand off the same task explicitly before another agent takes it over.
4. Record the base commit, files changed, checks run, failures, and pending work in `HANDOVER.md`. Verify the final diff and show it to the owner. Commit, push, and deploy only with explicit authorization for the respective action. GitHub is the shared code source. Uncommitted changes and browser `localStorage` stay local.

## 1. Brand Standards
- **Platform:** `MathKAA` | **Slogan:** `Kór. Analizle. Anıqla.`
- **Logo:** `assets/logos/MathKAA-logo.svg` — never modify, trace, or replace the official SVG logo without explicit approval.
- **Tri-color `KAA` prefix:** `K` (`#2563EB`), `A` (`#0D9488`), `A` (`#F59E0B`) rendered via `ModuleRegistry.formatBrandHtml(mod)`.
- **No `KAA metodikası` block** on the bottom of `KAAOray` (Home).

## 2. Three-Language Localization (`KAA | UZ | RU`)
- Default language is `kaa` (Karakalpak). Never fall back silently to hardcoded Uzbek-only UI.
- Edit interface text in `locales/{kaa,uz,ru}.json`, and puzzles, labs and tools in `content/*.json`. Then run `node scripts/build-content.mjs`, which checks them and regenerates `translations.js` and the catalog scripts. Never edit the generated parts by hand.
- Use proper Karakalpak Unicode glyphs: `Á á Ó ó Ú ú Ǵ ǵ Ń ń Í ı`.
- Language switches must **never** wipe active lab parameters, E-board strokes, or open lesson/game state.

## 3. Module & SVG Standards
- Register every module in `core/module-registry.js` — never hardcode duplicate navigation labels in HTML.
- KAAQural tool numbers and IDs are stable and can have gaps. Resolve launches by ID or number, derive display counts from the registry, and retain historical storage when a tool retires.
- **Separately built modules:** `modules/kaa-{aqil,tapsirma,formula,turmis,jarat,oyin,sat}/app/` is build output from separate source repositories. Never edit it by hand, and exclude `modules/*/app/**` from searches and reads unless verifying a build. Make changes in the source repository, rebuild, then replace the whole `app/` folder with `dist/`, leaving out `dist/src/`. Update the `Source build` table in the module's `README.md` in the same change.
- Planned modules not yet implemented must use `status: "soon"` and display `Tez arada` / `Tez orada` / `Скоро`.
- All icons belong in `core/icons.js` with `viewBox="0 0 24 24"`, duotone subtle fills, hover (`180–250ms`) & click micro-animations, and full `prefers-reduced-motion: reduce` support.

## 4. Mathematical Accuracy & UniversalLabLayout
- Every mathematical visualization (`KAAOray` showcase, `KAALab` models, `KAADoska` function plotter) must respect edge cases cleanly (e.g., `k = 0` horizontal line with `OX: ∅` when `b ≠ 0`).
- New virtual labs use `LAB-XXX` IDs across the 15 categories and register via `core/lab-registry.js` (`CentralLabRegistry.registerLab`). Use [LAB_REGISTRY.md](LAB_REGISTRY.md) for the current record schema and [LAB_INTEGRATION_GUIDE.md](LAB_INTEGRATION_GUIDE.md) for standalone HTML labs. Apply the mathematical, pedagogical, and QA requirements from [LAB_DEVELOPMENT_STANDARD.md](LAB_DEVELOPMENT_STANDARD.md). Its older JS authoring example references removed files. For in-app simulation mounting, use `CentralLabRegistry.mountLabSafe` / `UniversalLabEngine.ErrorHandler`.
- Planned labs use the canonical lab status `coming-soon` (`Tez arada` / `Tez orada` / `Скоро`). Publish active status only when the simulation works through its normal launch path.

## 5. Preservation & Regression QA
- Preserve all existing curriculum lessons (`KAASabaq`), labs (`KAALab`), board tools (`KAADoska`), grading tools (`modules/shared/grading/`, shown in `KAASınaw` and `KAAKlass`), and `.html` games (`KAASınaw`). The platform has no Admin mode: never add a PIN or password check to browser code, because visitors can read and bypass it.
- Keep `localStorage` schemas backward-compatible (`vm_curriculum_v1`, `vm_practice_games_v1`, etc.).
- After every change, run headless browser QA across `360px`–`1920px` viewports, `KAA`/`UZ`/`RU`, Light/Dark modes, and verify `0` runtime/console errors before reporting completion.

## 6. Security & Git Workflow
- Never store secrets, API keys, `.env` files, or credentials in the repository (`.gitignore` enforced).
- Sanitize or validate user-provided external embed URLs (`http://` / `https://` only).
- Never push or deploy externally without explicit user permission.

## 7. Unified AI Workspace & Collaboration Protocol (`v1.0`)
Shared engineering workflow across **ChatGPT**, **Gemini**, **Codex**, **Antigravity**, and **GitHub**:

- **Session Entry Order (Token Efficiency):** Read `AGENTS.md`, `docs/ai/PROJECT_STATE.md`, and `docs/ai/HANDOFF.md` first. Never run full-repo dumps or re-read large data/locale bundles (`data.js`, `locales/*.json`, `modules/kaa-lab/catalog-150.js`, `Sabaqlıq/`, `.git/`) unless directly editing them.
- **Role Separation:**
  - *ChatGPT / Architect:* Specs, pedagogical design, topic prioritization.
  - *Gemini Lab Factory:* Isolated single-lab HTML authoring using exported `LAB_REGISTRY.json` + approved `REFERENCE_LAB.html` (no access to main repo or core integration files).
  - *Codex / Antigravity:* Batch validation, core registry/runtime integration, localization sync, deterministic checks, and headless browser QA.
- **Deterministic Tooling First:** Run `node scripts/validate-workspace.mjs`, `node scripts/build-content.mjs`, and `node scripts/export-lab-registry.mjs` instead of ad-hoc manual scanning or manual `locales/*.json` edits.
- **Laboratory Import Boundary:** Stage external/Gemini labs in `imports/batch-XXX/`, validate with `--batch`, ensure `modules/kaa-lab/shared/lab-common.{css,js}` integration (`setLang` + `setTheme`), then promote to `modules/kaa-lab/<categoryId>/LAB-XXX-<slug>.html` and update `modules/kaa-lab/catalog-150.js`.
- **State Handoff Discipline:** Update `docs/ai/HANDOFF.md` concisely at task completion; update `docs/ai/PROJECT_STATE.md` only when architecture, routes, counts, or integration contracts change.
- **Git Discipline:** Never commit, push, merge, or revert unrelated local changes without explicit user approval.
