# KAASat — Preparation for SAT Math

Integrated into **MathKAA** (`modules/kaa-sat/app/`) from a separate source repository. See [Source build](#source-build).

## Capabilities
- **Three adaptive tests** in the Digital SAT format. Module 1 decides whether Module 2 is the easier or the harder one. They are shorter than the real exam (6 or 12 questions in a module; the exam has 22), and the score from 200 to 800 is an estimate.
- **106 questions** in four areas. The questions are in English, as in the exam; explanations are in Karakalpak, Uzbek and Russian.
- **Graphing calculator** of our own (`src/lib/graphMath.ts` in the source repository): functions, inequalities, circles, sliders, points and regression. It parses formulas and never runs them as code. No script from another site is loaded.
- **Glossary** of 50 terms with cards and a quiz, and an **error log** with causes and notes.
- **AI tutor** through the shared AI proxy (`POST /api/aqil/solve`). The checked answer is sent with the question. `src/lib/platformTutor.ts` holds the address; it cannot come from a link.
- **Platform integration:**
  - Active core module `id: "sat"` (`section-sat`) in `core/module-registry.js` and `modules/kaa-sat/module.json`.
  - Language and theme come from the MathKAA shell through URL parameters and same-origin `postMessage`.
  - `bun run build:mathkaa` leaves out Firebase, sign-in and the admin panel. They exist only in the source app.

Write original questions only. SAT is a trademark of the College Board, whose own questions must not be copied here.

## Browser storage

| Key | Holds |
|---|---|
| `mathkaa.kaasat.v1` | Test results and the error log. Checked record by record when read |

## Source build

| Field | Value |
|---|---|
| Source repository | https://github.com/bayniyazov0518/KAASat |
| Source commit | `7eafaf47fc8c50019fe9e645a59b3b948c5d6a51` (2026-12-27) |
| Verification | Built from that commit on 2026-12-27 |

`app/` is build output. Do not edit it here. To update it, run in the source repository:

```bash
bun install --frozen-lockfile --ignore-scripts
bun run test
bun run build:mathkaa
```

Replace the whole `app/` folder with `dist/`, then update this table and run `node tests/static.mjs` in MathKAA.
