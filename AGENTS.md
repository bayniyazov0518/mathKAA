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
- Update `translations.js` and regenerate `locales/{kaa,uz,ru}.json`.
- Use proper Karakalpak Unicode glyphs: `Á á Ó ó Ú ú Ǵ ǵ Ń ń Í ı`.
- Language switches must **never** wipe active lab parameters, E-board strokes, or open lesson/game state.

## 3. Module & SVG Standards
- Register every module in `core/module-registry.js` — never hardcode duplicate navigation labels in HTML.
- Planned modules not yet implemented must use `status: "soon"` and display `Tez arada` / `Tez orada` / `Скоро`.
- All icons belong in `core/icons.js` with `viewBox="0 0 24 24"`, duotone subtle fills, hover (`180–250ms`) & click micro-animations, and full `prefers-reduced-motion: reduce` support.

## 4. Mathematical Accuracy & UniversalLabLayout
- Every mathematical visualization (`KAAOray` showcase, `KAALab` models, `KAADoska` function plotter) must respect edge cases cleanly (e.g., `k = 0` horizontal line with `OX: ∅` when `b ≠ 0`).
- New virtual labs use `LAB-XXX` IDs across the 15 categories and register via `core/lab-registry.js` (`CentralLabRegistry.registerLab`). Use [LAB_REGISTRY.md](LAB_REGISTRY.md) for the current record schema and [LAB_INTEGRATION_GUIDE.md](LAB_INTEGRATION_GUIDE.md) for standalone HTML labs. Apply the mathematical, pedagogical, and QA requirements from [LAB_DEVELOPMENT_STANDARD.md](LAB_DEVELOPMENT_STANDARD.md). Its older JS authoring example references removed files. For in-app simulation mounting, use `CentralLabRegistry.mountLabSafe` / `UniversalLabEngine.ErrorHandler`.
- Planned labs use the canonical lab status `coming-soon` (`Tez arada` / `Tez orada` / `Скоро`). Publish active status only when the simulation works through its normal launch path.

## 5. Preservation & Regression QA
- Preserve all existing curriculum lessons (`KAASabaq`), labs (`KAALab`), board tools (`KAADoska`), quizzes (`KAABaha`), `.html` games (`KAASınaw`), and PIN-protected Admin controls.
- Keep `localStorage` schemas backward-compatible (`vm_curriculum_v1`, `vm_practice_games_v1`, `vm_admin_pin`, etc.).
- After every change, run headless browser QA across `360px`–`1920px` viewports, `KAA`/`UZ`/`RU`, Light/Dark modes, and verify `0` runtime/console errors before reporting completion.

## 6. Security & Git Workflow
- Never store secrets, API keys, `.env` files, or credentials in the repository (`.gitignore` enforced).
- Sanitize or validate user-provided external embed URLs (`http://` / `https://` only).
- Never push or deploy externally without explicit user permission.
