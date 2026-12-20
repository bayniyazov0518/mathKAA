# KAAAqıl — Offline Step-by-Step Math Solver & Visual Analyzer

Integrated into **MathKAA** (`modules/kaa-aqil/app/`) from [`bayniyazov0518/KAAAq-l`](https://github.com/bayniyazov0518/KAAAq-l) (`1402d4a06ee53e804ee7b21f06765e74bf522716`).

## Capabilities
- **100% Offline Symbolic & Step-by-Step Solvers** (Grades 5–11): Fractions, Linear Equations, Polynomials, Quadratics, Inequalities, Systems of Equations, Geometry, Trigonometry, Calculus, and Combinatorics.
- **Pedagogical Modes:** Explain, Guided, and Check modes with interactive SVG/Canvas visualization (`MathVisualizer`), KaTeX typesetting, Practice generator, Printable Variants, Formula Sheet, and persistent History.
- **Platform Integration:**
  - Registered as active core module `id: "ai"` (`section-ai`) in `core/module-registry.js` and `modules/kaa-aqil/module.json`.
  - Syncs language (`KAA` / `UZ` / `RU`) and `Light` / `Dark` theme with the MathKAA shell via `vm_lang`/`vm_theme` storage keys, URL query parameters, and same-origin `postMessage`.
  - Runs both embedded inside `#section-ai` (`?embed=1`) and standalone via `modules/kaa-aqil/app/index.html`.
