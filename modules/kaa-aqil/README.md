# KAAAqıl — Offline Step-by-Step Math Solver & Visual Analyzer

Integrated into **MathKAA** (`modules/kaa-aqil/app/`) from a separate source repository. See [Source build](#source-build).

## Capabilities
- **100% Offline Symbolic & Step-by-Step Solvers** (Grades 5–11): Fractions, Linear Equations, Polynomials, Quadratics, Inequalities, Systems of Equations, Geometry, Trigonometry, Calculus, and Combinatorics.
- **Pedagogical Modes:** Explain, Guided, and Check modes with interactive SVG/Canvas visualization (`MathVisualizer`), KaTeX typesetting, Practice generator, Printable Variants, Formula Sheet, and persistent History.
- **Platform Integration:**
  - Registered as active core module `id: "ai"` (`section-ai`) in `core/module-registry.js` and `modules/kaa-aqil/module.json`.
  - Syncs language (`KAA` / `UZ` / `RU`) and `Light` / `Dark` theme with the MathKAA shell via `vm_lang`/`vm_theme` storage keys, URL query parameters, and same-origin `postMessage`.
  - Runs both embedded inside `#section-ai` (`?embed=1`) and standalone via `modules/kaa-aqil/app/index.html`.

## Source build

| Field | Value |
|---|---|
| Source repository | https://github.com/bayniyazov0518/KAAAq-l |
| Source commit | `005f4f8e05ade590fd74129890ad04e0d1190023` (2026-12-22) |
| Updated in MathKAA | `928de61` (2026-12-22) |
| Verification | Rebuilt on 2026-12-22: files in `app/` are identical |

`app/` is build output. Do not edit it here. To update it, run in the source repository:

```bash
bun install
npx vite build --base=./
```

Replace the whole `app/` folder with `dist/`, leaving out `dist/src/`, then update this table and run `node tests/static.mjs` in MathKAA.
