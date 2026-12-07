# AGENTS.md — MathKAA Engineering & Quality Standards

All future AI agents and contributors working in `D:\Visual math\` must adhere strictly to the following standards:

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
- New virtual labs must follow `LAB_DEVELOPMENT_STANDARD.md`, register via `core/lab-registry.js` (`CentralLabRegistry.registerLab`) with `LAB-XXX` IDs across the 15 categories, and wrap UI mounting with `CentralLabRegistry.mountLabSafe` / `UniversalLabEngine.ErrorHandler`.
- Planned/unimplemented labs must keep `status: "soon"` (`Tez arada` / `Tez orada` / `Скоро`) — never create empty placeholder files, fake stats, or active non-working buttons.

## 5. Preservation & Regression QA
- Preserve all existing curriculum lessons (`KAASabaq`), labs (`KAALab`), board tools (`KAADoska`), quizzes (`KAABaha`), `.html` games (`KAASınaw`), and PIN-protected Admin controls.
- Keep `localStorage` schemas backward-compatible (`vm_curriculum_v1`, `vm_practice_games_v1`, `vm_admin_pin`, etc.).
- After every change, run headless browser QA across `360px`–`1920px` viewports, `KAA`/`UZ`/`RU`, Light/Dark modes, and verify `0` runtime/console errors before reporting completion.

## 6. Security & Git Workflow
- Never store secrets, API keys, `.env` files, or credentials in the repository (`.gitignore` enforced).
- Sanitize or validate user-provided external embed URLs (`http://` / `https://` only).
- Never push or deploy externally without explicit user permission.
