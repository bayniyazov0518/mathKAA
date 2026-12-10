# Test Report — MathKAA V3.3 (KAAQural Integrated & Full QA)

## ASM-001 Stage E final QA

See the [release candidate QA report](docs/ai/ASM-001_FINAL_QA.md) for both professional modules, final regression results, storage and locale verification, screenshots and the FND-003 baseline failure.

## KAAQural v3 Professional — Package 03

Candidate branch: `feature/kaaqural-v3-pilot-001-005`. Verified base: `2625c6c`. All browser checks use the real MathKAA platform over local HTTP unless explicitly exercising offline direct-file launch.

| Command | Result | Coverage |
| --- | --- | --- |
| `node scripts/validate-workspace.mjs` | PASS | 48 registry entries, 41 active tools, 30 active labs, 749 matching KAA/UZ/RU localization keys. |
| `node tests/static.mjs` | PASS | Syntax, reference integrity, module registration and localization. |
| `node tests/lab-001.mjs`, `node tests/lab-002.mjs`, `node tests/labs-003-005.mjs` | PASS | LAB-001–005 mathematical regressions. |
| `node tests/kaadoska.mjs` | PASS | 15 board cases covering math, undo, data, exports and recording lifecycle. |
| `node tests/kaaqural-browser.mjs` | PASS | 42 Chromium groups. Offline QR-001–020, 58 calculator cases, 26 formula cases, twelve sender transfers, rejection/ACK lifecycle, transforms and project reopening. |
| `node tests/browser.mjs` | PASS | 105 Chromium cases across 360, 768, 1024, 1440 and 1920 px. KAADoska v4 and LAB-001–005 browser workflows passed. |

On the first Ubuntu CI run, the platform suite passed and the focused suite flagged synthetic microphone capture, QR-007 confirmation timing, and a download timeout. The follow-up scopes microphone permission to the loopback origin, uses the fake-device prompt, waits for the QR-007 roster to apply, and checks each export in a fresh browser page with tool-specific error output.

Physical microphone and touch hardware, Firefox/Safari, and deployed microphone permissions were not tested. Chrome uses a synthetic microphone and emulated touch. Bridge transfer requires an initialized board and a supported same-origin tool frame. Graph root finding samples a finite interval.

## LAB-001 verification — 2026-12-08

- Focused math tests: PASS. Verified 1, 9, 10, 99, 100, 109, 909, 999, invalid values, regrouping and reverse regrouping.
- Static checks: PASS, 9 checks. 20 JavaScript files, 22 JSON files, 25 local HTML references, 26 static resources, 17 modules, 150 registry entries, unique IDs/statuses, and three-language parity.
- Browser smoke: PASS, 45 checks across 360, 768, 1024, 1440, and 1920 px. Includes normal LAB-001 viewer launch and place-value update to 109, language/theme switching, KAALab search, lessons, diagnostics, games, board undo/redo, and zero console/HTTP errors.
- Browser CI was not rerun. The existing PR workflow now runs `node tests/lab-001.mjs` with static checks.

## Browser smoke — 2026-12-08

PR #2 merged at `bac8a65`. The browser suite on `test/browser-smoke` reuses the saved draft.

```sh
npm install --no-save --no-package-lock --ignore-scripts playwright@1.58.2
npx --no-install playwright install chromium
node tests/browser.mjs
node tests/static.mjs
```

An installed Chromium browser can be used via `QA_BROWSER_EXECUTABLE`. An existing Playwright package can be selected via `QA_PLAYWRIGHT_PATH`. Set `QA_REQUIRE_BROWSER=1` to treat missing browser prerequisites as failures. The browser checks serve the site on loopback, exercise offline fallback, and close the browser and server after the run.

- Browser smoke: 40 PASS, 0 FAIL across 360, 768, 1024, 1440, and 1920 px using installed Edge and bundled Playwright 1.62.1. No JavaScript, console, or local HTTP errors were reported.
- Static checks: 9 PASS, 0 FAIL. Both local commands exited with code 0.
- Hosted browser CI: skipped locally. The PR job installs pinned Playwright and Chromium, requires browser prerequisites, and has a 10-minute timeout.

## Automated QA baseline — 2026-12-08

Branch `test/automated-quality-checks` is based on `21dfeca`. Application source and content were preserved.

### Run locally

Use Node.js 24. The static checks use only Node's standard library, and the pull request workflow runs the same command.

```sh
node tests/static.mjs
```

### Results

| Suite | Result | Evidence |
|---|---|---|
| JavaScript syntax | PASS | 16 files and 26 inline scripts |
| JSON syntax | PASS | 22 JSON files |
| HTML links and curriculum targets | PASS | 24 local references |
| Main entry points and static resource links | PASS | 21 local resource references |
| Module registry and manifests | PASS | 17 modules with 6 active views |
| KAALab count and coverage | PASS | 150 entries and 15 categories with 10 entries each |
| Laboratory IDs | PASS | Unique IDs from `LAB-001` to `LAB-150` |
| Laboratory statuses and active targets | PASS | Statuses match the registry schema |
| KAA, UZ and RU translation parity | PASS | Locale JSON matches canonical runtime text across all languages. |
| Browser automation | SKIPPED | Deferred to a separate task as requested. |
| Pull request workflow configuration | PASS | Workflow runs `node tests/static.mjs` for pull requests. Hosted execution is pending publication. |

The prior 20 mismatches were HTML entities in literal locale text. [LOCALIZATION.md](LOCALIZATION.md) identifies `translations.js` as the synchronous runtime dictionary and locale JSON files as exports. The affected JSON values now match the runtime. The strict parity test remains enabled.

## Historical results

**Environment:** Headless Microsoft Edge (`--headless=new`), local HTTP server  
**KAAQural + Unified Regression Suite (`task-2144`):** `48 / 48` **PASS**, `0` failures, `0` JS errors (`LOCALES_UPDATED: kaa, uz, ru`).  
**Historical catalog baseline (`task-1945`):** `39 / 39` **PASS**, `0` failures, `0` JS errors (`LOCALES_REGENERATED=OK`, `CATALOG_MD_GENERATED=OK`).

## 1. KAAQural Verification (`48` Tools: `41` Active + `7` Coming Soon)

| # | Verification Check | Status | Observed Evidence |
|---|---|---|---|
| 1 | `KAAQural` Registry & Module Activation | PASS | `total=48, active=41, soon=7, mod=active` |
| 2 | Native `#section-tools` Catalog UI, Search & Modal | PASS | `sec=true, cards=48, ready=41, soon=7, searchOne=true, modal=true` |
| 3 | 3-Language & Dark/Light Sync | PASS | `kaa`: `◷ Tez arada`, `uz`: `◷ Tez orada`, `ru`: `◷ Скоро`, `dark=true` |
| 4 | Persistent `KAAQuralHost` Timer Across Switches | PASS | `#kaaquralHostPane` keeps live timer running (`before=05:00`, switch `QR-004` -> `QR-001`, `afterSwitch=04:58`) |
| 5 | Math & Converter Edge-Case Fixes (`QR-009`, `QR-014`) | PASS | `cos90=[0]`, `div0=[Mánislerdi tekseriń (÷ 0)]`, `conv=[0.003 m]` |
| 6 | Wheel Reflow & Step Reveal (`QR-002`, `QR-035`) | PASS | `spin1=rotate(1845deg)`, `rev0=1 -> rev1=2` |
| 7 | All `41` Active Tool HTML Pages Load | PASS | `checked=41, errs=[]` |
| 8 | Mobile `360px`, Drag & Cross-Nav (`KAADoska` → `KAAQural`) | PASS | `toolsW360=true, standaloneW360=true, bar=true, moved=true (dx=-140, dy=-90), txt=[◫ Kóshpeli KAAQural páneli]` |

## 2. Clean Catalog State & Regression (`task-1945` / `task-2112`)

| # | Verification Check | Status | Observed Evidence |
|---|---|---|---|
| 1 | Legacy 5 labs removed cleanly | PASS | `oldRemoved=true` (`#labCardsGrid`, `#labFilterBar`, `#visualLabShell`, `visual_labs.js`, `lab-data.js` removed) |
| 2 | 15 Categories preserved & rendered | PASS | `cats=15`, all category SVGs `viewBox="0 0 24 24"` |
| 3 | 150 Unique Labs (`10` per category, 3 langs) | PASS | `total=150`, `unique=150`, `perCatOk=true`, `trOk=true` |
| 4 | Honest `0 / 150` initial readiness & progress | PASS | `active=0, soon=150, pct=0` (and KAAOray stats `["28","0","6","4"]`) |
| 5 | Coming-Soon Cards & Modal (`Tez arada`) | PASS | Category 01 opens `10` coming-soon items; `#labSoonModalBackdrop` opens (`modal=true`) |
| 6 | Real-time Search & Filters | PASS | Query `"LAB-068"` -> `pifagor=true`; `status="coming-soon"` -> `30` per page |
| 7 | Invalid HTML path guard | PASS | Broken URL blocked (`viewerOpen=false`) |
| 8 | Dynamic stats auto-update via `registerLab()` | PASS | `beforePct=0, afterPct=0.7` |
| 9 | `UniversalLabEngine` & `shared/` preserved | PASS | `engineReady=true` |
| 10 | Responsive `360px`–`1920px` & KAALab mobile | PASS | `360..1920` OK; KAALab mobile `w360=345` |
| 11 | Cross-module nav (`KAADoska` → `KAALab`) | PASS | `openedFromBoard=true` |
| 12 | All other modules intact & `0` JS errors | PASS | `28` lessons, interactive slide, E-board, quiz, 4 games, PIN `2026` Admin, `KAA`/`UZ`/`RU`, Dark/Light, `errs=[]` |

## LAB-002 verification (2026-12-09)

- PASS: all 3,362 input and operation combinations, invalid operands and integer facts.
- PASS: LAB-001 math regression and 9 static checks.
- PASS: 50 browser checks across 360, 768, 1024, 1440 and 1920 px, including the LAB-002 viewer, stepped operations, cancellation, undo/redo, assessment state and return to catalog.
- PASS: focused 360 px touch emulation, Uzbek and dark theme state, PNG/CSV downloads and standalone return. Physical touch hardware was not tested.
## LAB-003–005 verification (2026-12-09)

- PASS: focused math checks for sign and zero, 1,681 absolute comparisons, integer/natural comparisons and both sorting directions. LAB-001 and LAB-002 math regressions and all 9 static checks passed.
- Browser: ran one full regression across 360, 768, 1024, 1440 and 1920 px. LAB-005 initially failed on some widths because dragging from the tile body could begin over its controls. Moved the drag handle to the number and reran the LAB-005 scenario at all five widths. All five passed, with no JavaScript or local HTTP errors. The other 60 scenarios passed in the full run.
- Verified the normal viewer, return and focus restoration, three languages and theme state, plus mouse dragging and keyboard/button reorder. Physical touch was not tested.
## PR #7 initialization fix (2026-12-09)

- CI run 48142919300 passed static and math checks and reported 62 browser PASS, 3 FAIL. The operand fields were editable before the deferred studio script ran; the first render could overwrite early input with the initial operands.
- The form stays inert until the first render completes. Smoke tests wait for that ready state and the exact expected output.
- Focused local retest on Windows with Playwright 1.58.2 and matching Chromium headless shell 145.0.7632.6: 15 lab scenarios and 5 error checks passed at 360, 768, 1024, 1440 and 1920 px. The retest held the deferred script until the initial inert form was observed.