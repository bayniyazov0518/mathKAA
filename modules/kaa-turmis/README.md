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

## Source build

| Field | Value |
|---|---|
| Source repository | https://github.com/bayniyazov0518/KAATurm-s |
| Source commit | `377df6118e445bfac90cbfce612a9471f914a017` (2026-12-22) |
| Updated in MathKAA | `928de61` (2026-12-22) |
| Verification | Rebuilt on 2026-12-22: files in `app/` are identical |

`app/` is build output. Do not edit it here. To update it, run in the source repository:

```bash
npm ci
npx vite build --base=./
```

Replace the whole `app/` folder with `dist/`, leaving out `dist/src/`, then update this table and run `node tests/static.mjs` in MathKAA.

## Source build

| Source repository | Commit | Command | Built |
| --- | --- | --- | --- |
| https://github.com/bayniyazov0518/KAATurm-s | 6e0544c | npm run build -- --base=./ (dist/ without dist/src/) | 2026-12-23 |
