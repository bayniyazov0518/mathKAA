# ORAY-001 — Compact Interactive Hero Integrated QA Report

- **Status:** RECONCILED WITH ASM-003 — READY FOR MERGE GATE
- **Module / Version:** `KAAOray` `v3.1.0`
- **Branch:** `antigravity/oray-001-integrated` (PR #15)
- **Integrated Baseline SHA:** `1a99c2d5be8a86b1a71cc76abb6157a195377703` (`origin/main`, PR #14 ASM-003 merge commit)
- **Local Backup Preserved:** `stash@{0}` (`oray-001-pre-reconcile-backup`) and scratch archive `oray-001-backup/`
- **Verified:** 2026-12-11 (Asia/Tashkent), Node v24.21.0, Playwright 1.58.2, Chrome headless

## Scope & Reconciliation Summary

Modified **only** the existing right-side interactive showcase card (`#mkShowcaseCard`) inside `KAAOray` (`#section-home .mk-hero`) to provide two compact, keyboard-accessible tabs — **Math Explorer** (default) and **Math Challenge** (user-selected) — without adding separate homepage sections, modifying left-side hero copy/buttons, or increasing desktop hero height.

- **Reconciliation against `1a99c2d` (ASM-003) & `b60f06c` (ASM-002):**
  - Merged `origin/main` (`1a99c2d`) into `antigravity/oray-001-integrated` without force-push; preserved 100% of ASM-003 (`KAAOyın` owns all 4 legacy games + Admin controls, `KAASınaw` assessment-only, 8 active modules / 17 routes) and ASM-002 functionality alongside ORAY-001 (`KAAOray v3.1.0`) and the owner's Karakalpak edits in `modules/kaa-oray/challenge-bank.js`.
  - Resolved `HANDOVER.md` and `TASKS.md` conflicts semantically, regenerated `locales/{kaa,uz,ru}.json` via `scripts/sync-locales.mjs` (`1028` keys per language in strict KAA/UZ/RU parity), and passed **255** fresh integrated automated checks (`105` platform Chrome, `42` KAAQural Chrome, `20` KAASınaw Chrome, `3` ASM-003 KAAOyın smoke, `14` KAABaha Chrome, `9` ORAY-001 Chrome, `5` ORAY-001 unit / 100-puzzle audit, `36` unit, `5` KAALab math, `10` static, `5` workspace, `git diff --check`). `tests/assessment-browser.mjs` remains documented separately as pre-existing upstream fixture defect `QA-001`.
- **Math Explorer:** Dynamically verifies **10 active models** from `CentralLabRegistry` (`LAB-068`, `LAB-062`, `LAB-011`, `LAB-027`, `LAB-070`, `LAB-018`) and `KAA_TOOLS` (`QR-011`, `QR-023`, `QR-022`, `QR-047`) across SVG, Canvas, and 3D projections, with daily featured selection, 20s auto-carousel, lazy instantiation, strict pause/cleanup rules, original-model launch (`↗`), and built-in `y = kx + b` fallback.
- **Math Challenge:** **100** mathematically validated distinct creative puzzles (`CH-001`..`CH-100`) across 9 categories (`patterns`: 12, `matchsticks`: 11, `cubes`: 11, `scales`: 12, `symmetry`: 11, `tangram`: 11, `water`: 11, `spatial`: 11, `logic`: 10) and 3 grade bands (`5-7`: 34, `8-9`: 33, `10-11`: 33), interactive SVG/3D visuals with animated solutions, accurate 60s timer after explicit `Start`, optional untimed practice (`∞`), muted-by-default sound, duplicate-score prevention (`+0`), safe `MathKAAStorage` persistence (`mk_oray_challenge_v1`), and strict KAABaha isolation.

## Five-Viewport Layout Stability & Mobile Tab-Height Improvement

| Viewport | Baseline `heroH` | ORAY-001 Explorer `heroH` | ORAY-001 Challenge `heroH` | Baseline `cardH` | ORAY-001 `cardH` (Exp → Ch) | Tab Height Delta | Horizontal Overflow | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `360px` | `921px` | `829px` | `819px` | `488px` | `396px → 386px` | **`10px`** *(improved from `105px`)* | `0px` | **PASS** |
| `768px` | `670px` | `652px` | `652px` | `373px` | `356px → 356px` | `0px` | `0px` | **PASS** |
| `1024px` | `672px` | `655px` | `655px` | `373px` | `356px → 356px` | `0px` | `0px` | **PASS** |
| `1440px` | `455px` | `423px` | `423px` | `400px` | `368px → 368px` | `0px` | `0px` | **PASS** |
| `1920px` | `428px` | `423px` | `423px` | `373px` | `368px → 368px` | `0px` | `0px` | **PASS** |

- Desktop hero height is tighter than baseline (`-32px` at `1440px`, `-5px` at `1920px`) with **0px vertical shift** between tabs across `768–1920px`.
- Mobile `360px` tab-height transition was reduced from **`105px`** (`465px → 360px`) down to **`10px`** (`396px → 386px`) by keeping compact 2-column sliders and locking `min-height: 386px` on `<= 420px`.

## Integrated Verification Matrix (PASS / FAIL / NOT TESTED)

All suites below were executed **fresh** against reconciled `b60f06c651712df1f2fc2949836daf43ae65392f`:

| Suite / Check | Passed | Failed | Skipped | Status | Evidence |
| --- | ---: | ---: | ---: | --- | --- |
| `tests/browser.mjs` (Full platform Chrome regressions) | **105** | **0** | **0** | **PASS** | 21 scenarios × 5 viewports (`360/768/1024/1440/1920px`), `0` JS/console/local HTTP errors. |
| `tests/kaasinaw-browser.mjs` (ASM-002 + FND-003 Chrome) | **20** | **0** | **0** | **PASS** | All ASM-002 multi-question editing, visual math, image upload/removal, package round-trip, weighted review, 17 routes, and 5 storage-fault scenarios passed. |
| `tests/kaabaha-browser.mjs` (KAABaha Chrome) | **14** | **0** | **0** | **PASS** | Rubric/written grading, KAASınaw shared score, stale-tab rejection, 17 routes, 5 viewports, storage denial passed. |
| `tests/oray-001-browser.mjs` (ORAY-001 Chrome QA) | **9** | **0** | **0** | **PASS** | 5 viewports, 360px `10px` tab delta, 0 desktop shift, 17 routes, KAALab + KAAQural launch, pause/cleanup, 60s timer, untimed `∞`, duplicate `+0`, persistence, KAABaha isolation, KAA/UZ/RU, Light/Dark, reduced motion. |
| `tests/oray-001.mjs` (ORAY-001 unit + 100-puzzle audit) | **5** | **0** | **0** | **PASS** | 10 active registry models, linear `k=0` fallback, **100 / 100** mathematical assertions verified, `34 / 33 / 33` grade balance, 9 categories. |
| `node --test tests/assessment.mjs tests/kaabaha.mjs tests/kaadoska.mjs` | **36** | **0** | **0** | **PASS** | Includes ASM-002 image/scoring unit test (`21` assessment/KAABaha + `15` KAADoska tests). |
| `tests/lab-001.mjs`, `lab-002.mjs`, `labs-003-005.mjs` | **5** | **0** | **0** | **PASS** | All KAALab arithmetic math suites passed. |
| `tests/static.mjs` | **10** | **0** | **0** | **PASS** | Storage adapter parity (21 HTML files), JS syntax (85 files + 137 inline), JSON syntax (23 files), module/manifest parity (`KAAOray v3.1.0`), 150 labs, KAA/UZ/RU parity. |
| `scripts/validate-workspace.mjs` | **5** | **0** | **0** | **PASS** | 17 modules, 150 labs (40 active), 48 tools (41 active), **1028** locale keys parity (`keyParity=true, jsonParity=true`). |
| `git diff --check` | **1** | **0** | **0** | **PASS** | Clean diff and whitespace. |
| `tests/assessment-browser.mjs` | **0** | **1** | **0** | **FAIL** *(confirmed pre-existing upstream)* | Fails identically on pristine `b60f06c` (see below). Left unmodified in ORAY-001; tracked as `QA-001`. |
| **Aggregate Automated Checks** | **210** | **1** | **0** | — | **210/210** ORAY-001, platform, KAASınaw, KAABaha, KAADoska, KAALab, unit, and static checks passed; `1` confirmed pre-existing upstream fixture failure. |
| Firefox, Safari, physical touch hardware, live speaker acoustics, independent native-speaker editorial review, hosted CI | — | — | — | **NOT TESTED** | Local verification ran in headless Chrome on Windows. |

## Confirmed Pre-Existing Upstream QA Issue (`QA-001`)

- **Failing suite:** `tests/assessment-browser.mjs` (**FAIL**)
- **Exact error (both integrated worktree and pristine `b60f06c`):**
  ```text
  page.evaluate: TypeError: Failed to fetch dynamically imported module: http://127.0.0.1:<port>/storage.mjs
      at tests/assessment-browser.mjs:42:28
  ```
- **Independent pristine reproduction:** Extracted pristine `tests/assessment-browser.mjs` and `modules/shared/assessment/` directly from commit `b60f06c651712df1f2fc2949836daf43ae65392f` via `git archive` into an isolated scratch folder and executed it with Chrome/Playwright; it failed at the exact same line (`42:28`) with the exact same `TypeError`.
- **Root cause:** Upstream commit `83beddc` (PR #13 ASM-002, merged at `b60f06c`) added `import { imageChars, maxTestImageChars, validImageSource } from "./media.mjs";` to `modules/shared/assessment/model.mjs` (line 1). However, `tests/assessment-browser.mjs` (line 15) restricts its local HTTP server allowlist to `/^\/(answers|attempt|grading|model|storage)\.mjs$/`, returning HTTP `404` for `/media.mjs` when `/storage.mjs` loads its dependency graph.
- **Disposition:** Not modified inside ORAY-001 (scope freeze). Recorded as separate proposed follow-up task **`QA-001 — Assessment Browser Fixture Compatibility`** in `TASKS.md`.

## Final Light & Dark Screenshots (`docs/ai/oray-001-screenshots/`)

| Surface & Mode | Light Theme | Dark Theme |
| --- | --- | --- |
| Desktop (`1440px`) — Math Explorer | [oray-explorer-desktop-light.png](oray-explorer-desktop-light.png) | [oray-explorer-desktop-dark.png](oray-explorer-desktop-dark.png) |
| Desktop (`1440px`) — Math Challenge | [oray-challenge-desktop-light.png](oray-challenge-desktop-light.png) | [oray-challenge-desktop-dark.png](oray-challenge-desktop-dark.png) |
| Mobile (`360px`) — Math Explorer | [oray-explorer-mobile.png](oray-explorer-mobile.png) | [oray-explorer-mobile-dark.png](oray-explorer-mobile-dark.png) |
| Mobile (`360px`) — Math Challenge | [oray-challenge-mobile-light.png](oray-challenge-mobile-light.png) | [oray-challenge-mobile.png](oray-challenge-mobile.png) |

## Known Limitations & Blockers

- **ORAY-001 Blockers:** None.
- **Upstream QA Issue:** `tests/assessment-browser.mjs` fails on pristine `b60f06c` due to missing `media.mjs` allowlist entry (`QA-001`).
- **Limitations:** Challenge progress (`mk_oray_challenge_v1`) is stored per browser origin via `MathKAAStorage` (with FND-003 memory fallback); Firefox/Safari, physical touch devices, live speaker acoustics, hosted GitHub Actions CI, and independent native-speaker sign-off were not tested locally.

See [modules/kaa-oray/INTEGRATION.md](../../modules/kaa-oray/INTEGRATION.md) for architecture and contracts.
