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

