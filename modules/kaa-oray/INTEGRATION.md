# ORAY-001 — Compact Interactive Hero Integration Guide

## Overview

`ORAY-001` upgrades only the right-side interactive showcase card (`#mkShowcaseCard`) inside `KAAOray` (`#section-home .mk-hero`) into a compact, fixed-height two-tab experience while preserving the existing hero layout, dimensions, typography, colors, left-side CTA buttons, stats strip, module grid, recent activity, and all existing MathKAA functionality.

## Module Architecture (`modules/kaa-oray/`)

| File | Responsibility | Global Export |
| --- | --- | --- |
| `modules/kaa-oray/hero-explorer.js` | Registry-backed **Math Explorer** carousel: verifies active models from `window.CentralLabRegistry` (`KAALab`) and `window.KAA_TOOLS` (`KAAQural`), renders live SVG / HiDPI Canvas / 3D projections, selects a daily featured model by local date, rotates every 20s with pause rules, lazy-loads model instances, and falls back to the `y = kx + b` linear model if registries are empty. | `window.KAAOrayExplorer` |
| `modules/kaa-oray/challenge-bank.js` | **100** mathematically validated, distinct creative visual/logical puzzles (`CH-001`..`CH-100`) across 9 categories (`patterns`, `matchsticks`, `cubes`, `scales`, `symmetry`, `tangram`, `water`, `spatial`, `logic`) and 3 grade bands (`5-7`: 34, `8-9`: 33, `10-11`: 33) with natural KAA/UZ/RU localization and visual specs. | `window.KAAOrayChallengeBank` |
| `modules/kaa-oray/challenge-engine.js` | Interactive **Math Challenge** engine: SVG/3D puzzle renderers, animated solution reveals, direct SVG manipulation (matchsticks, 3D X-ray cubes, mirror grid, water jugs), monotonic 60-second timer after explicit `Start`, optional untimed practice (`∞`), muted-by-default Web Audio feedback, motivational score with duplicate-solve prevention (`+0` on replay), and safe persistence. | `window.KAAOrayChallengeEngine` |
| `modules/kaa-oray/hero-controller.js` | Coordinates `#mkShowcaseCard` accessible `tablist` (`ArrowLeft`/`ArrowRight`/`Home`/`End`), lazy-initializes Math Challenge only when selected, manages native + CSS fallback fullscreen (`Escape` exit), theme `MutationObserver` re-render, `visibilitychange` pause, and route-leave cleanup. | `window.KAAOrayHero` |
| `modules/kaa-oray/hero.css` | Strictly scoped styles for `#mkShowcaseCard.mk-oray-card` preserving design tokens, Light/Dark themes, desktop height lock (`368px`, zero tab layout shift), responsive layouts (`360–1920px`), and `prefers-reduced-motion: reduce`. | — |

## Shell Integration Points

- **`index.html`**: Loads `modules/kaa-oray/hero.css` and the 4 deferred scripts before `core/dashboard.js`. Replaces only the interior of `#mkShowcaseCard` while retaining `#mkShowcaseSvg` and legacy showcase control IDs for backward compatibility.
- **`core/dashboard.js`**: `MathKAADashboard.render()` delegates hero showcase rendering to `window.KAAOrayHero.sync(...)` and `MathKAADashboard.stopAnimation()` delegates to `window.KAAOrayHero.stopAnimation()`. The legacy linear fallback remains intact if `KAAOrayHero` is absent.
- **`app.js`**: Supplies `openToolById` alongside `openLabById` so Math Explorer's original-model launch button (`↗`) opens verified `KAALab` labs in `#section-visuals` and `KAAQural` tools via `KAAQuralCatalog.openToolModal(id)`.
- **`translations.js` & `locales/{kaa,uz,ru}.json`**: Adds 22 `home.oray.*` keys synced via `node scripts/build-content.mjs` (reconciled onto `b60f06c` alongside ASM-002 for `1028` keys per language in strict KAA/UZ/RU parity).
- **`core/module-registry.js` & `modules/kaa-oray/module.json`**: Updated `KAAOray` version to `3.1.0` in lockstep.
- **Responsive Height Lock (`modules/kaa-oray/hero.css`)**: Desktop (`>= 1081px`) locks `#mkShowcaseCard` at `368px` (`0px` tab shift, tighter than baseline `373px`/`400px`); narrow mobile (`<= 420px`) keeps 2-column compact sliders and `min-height: 386px` so the `360px` tab-height transition stays within `10px` (`396px → 386px`) with `0px` horizontal overflow.

## Registry Verification & Model Coverage

Math Explorer queries live runtime registries and activates only entries whose `status === "active"`:
- **KAALab (6):** `LAB-068` (Pythagoras SVG), `LAB-062` (Triangle angles SVG), `LAB-011` (Fractions Canvas), `LAB-027` (`(a+b)²` geometry SVG), `LAB-070` (Heron area SVG), `LAB-018` (Inverse proportion Canvas).
- **KAAQural (4):** `QR-011` (Linear graph `y = kx + b` SVG), `QR-023` (3D polyhedron Canvas), `QR-022` (2D vectors Canvas), `QR-047` (Symmetry ornament SVG).
- **Fallback:** Built-in `y = kx + b` linear model (preserving `k = 0` edge cases `OX: ∅` and `OX: ∀x ∈ ℝ`).

## Storage & KAABaha Isolation Contract

- Persists exclusively through `window.MathKAAStorage` (`core/storage.js`, FND-003 fault-tolerant adapter) under the dedicated key **`mk_oray_challenge_v1`**.
- Schema: `{ version: 1, gradeBand, untimed, sound, score, streak, bestStreak, solvedIds }`.
- **Never** reads, writes, or modifies `vm_diag_history`, `mathkaa.assessment.*`, `mathkaa.kaabaha.*`, or any official KAABaha gradebook records.

## Lifecycle & Cleanup Guarantees

- Explorer auto-rotation (`20000 ms`) pauses immediately during slider/button interaction, explicit Pause, Fullscreen, `document.hidden`, leaving `#section-home`, or switching to Math Challenge.
- Math Challenge is lazy-initialized only when the user clicks/selects the Challenge tab, never auto-starts its 60-second timer until explicit `Start`, and pauses/clears its interval on tab switch, route exit, or page hide.

