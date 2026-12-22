# KAATapsırma

- **ID:** `task`
- **Status:** `active`
- **Group:** `core`
- **Component:** `section-task`
- **Entry:** `modules/kaa-tapsirma/app/index.html`
- **KAA:** Tapsırmalar konstruktorı — 28 tema boyınsha oflayn hám AI járdeminde A4 jumıs betleri hám variantlar dúziw
- **UZ:** Topshiriqlar konstruktori — 28 mavzu bo‘yicha oflayn va AI yordamida A4 ish varaqlari hamda variantlar tuzish
- **RU:** Конструктор заданий — Офлайн и AI-генератор рабочих листов A4 и вариантов по 28 темам

## Architecture
Static React + TypeScript + Vite + Tailwind CSS + KaTeX bundle embedded into MathKAA via `section-task` / `kaatapsirmaFrame`, with `KAA | UZ | RU` language and `Light | Dark` theme synchronization (`?lang=...&theme=...&embed=1` + `postMessage`). AI generation goes through the shared Cloudflare Worker (`cloudflare-worker/`); the API key never reaches the browser.

## Source build

| Field | Value |
|---|---|
| Source repository | https://github.com/bayniyazov0518/KAATaps-rma |
| Source commit | `8715aed2349ade4f64a2b77a1b5016a8b8b89ba4` (2026-12-22) |
| Updated in MathKAA | `928de61` (2026-12-22) |
| Verification | Rebuilt on 2026-12-22: files in `app/` are identical |

`app/` is build output. Do not edit it here. To update it, run in the source repository:

```bash
bun install
npx vite build --base=./
```

Replace the whole `app/` folder with `dist/`, leaving out `dist/src/`, then update this table and run `node tests/static.mjs` in MathKAA.

Leave `VITE_AI_PROXY_URL` unset to use the default shared Worker address from the source code.
