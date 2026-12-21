# KAATurmıs

- **ID:** `life`
- **Status:** `active`
- **Group:** `core`
- **Component:** `section-life`
- **Entry:** `modules/kaa-turmis/app/index.html`
- **KAA:** Turmıslıq matematika — PISA tiykarındaǵı kúndelikli ámeliy keyslar
- **UZ:** Hayotiy matematika — PISA asosidagi kundalik amaliy keyslar
- **RU:** Математика в жизни — Практические жизненные кейсы формата PISA

## Architecture
Static React + TypeScript + Vite + Tailwind CSS v4 bundle built from `https://github.com/bayniyazov0518/KAATurm-s` with relative paths (`--base=./`) and embedded into MathKAA via `section-life` / `kaaturmisFrame` with full `KAA | UZ | RU` language and `Light | Dark` theme synchronization (`?lang=...&theme=...&embed=1` + `postMessage`) and clickable MathKAA theory links (`navigateModule`).
