# KAAFormula

- **ID:** `formula`
- **Status:** `active`
- **Group:** `core`
- **Component:** `section-formula`
- **Entry:** `modules/kaa-formula/app/index.html`
- **KAA:** Formulalar enciklopediyası — Mektep hám olimpiada formulaları, ispatlawlar hám interaktiv esaplaǵısh
- **UZ:** Formulalar ensiklopediyasi — Maktab va olimpiada formulalari, isbotlar va interaktiv kalkulyator
- **RU:** Энциклопедия формул — Школьные и олимпиадные формулы, доказательства и интерактивный калькулятор

## Architecture
Static React + TypeScript + Vite + Tailwind CSS + KaTeX bundle built from `https://github.com/bayniyazov0518/KAAFormula` with relative paths (`--base=./`) and embedded into MathKAA via `section-formula` / `kaaformulaFrame` with full `KAA | UZ | RU` language and `Light | Dark` theme synchronization (`?lang=...&theme=...&embed=1` + `postMessage`).

## Source build

| Field | Value |
|---|---|
| Source repository | https://github.com/bayniyazov0518/KAAFormula |
| Source commit | `8349bed2b62149daf0a283885cee25db8f10c0e3` (2026-12-22, https://github.com/bayniyazov0518/KAAFormula/pull/1) |
| Updated in MathKAA | `5bf6bd0` (2026-12-21) |
| Verification | Rebuilt on 2026-12-22: JavaScript is identical; CSS differs only in colour rounding |

**Before the next rebuild:** make sure the pull request above is merged. Earlier commits lack the embedded header and the cheat-sheet changes.

`app/` is build output. Do not edit it here. To update it, run in the source repository:

```bash
bun install --frozen-lockfile
npx vite build --base=./
```

Replace the whole `app/` folder with `dist/`, leaving out `dist/src/`, then update this table and run `node tests/static.mjs` in MathKAA.
