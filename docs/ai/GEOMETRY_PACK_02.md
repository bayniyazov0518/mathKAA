# GEO-002 Mathematics & Geometry Professional Pack 02

Pull request review · 2026-12-14 · branch `codex/geometry-pack-02`

Baseline `7f3bee05fc9cdb0c9b61a0587839478cf074bb36` matches origin/main at final verification and is the PED-001 merge ([PR #18](https://github.com/bayniyazov0518/mathKAA/pull/18)). The isolated worktree is `C:\Users\user\.codex\worktrees\geometry-pack-02\mathKAA`. The five candidate hashes matched the supplied manifest before integration. The v3.1.1 QR-021 reference and its historical QA stayed out of the runtime.

## Release notes

| Tool | Version | Classroom workflow and integration |
| --- | --- | --- |
| [QR-021 KAATor](../../modules/kaa-qural/03/QR-021.html) | 3.1.2 | Blank dot lattice, colored chained segments and shapes, polygon metrics, coordinate transforms, undo and redo. Points track mouse and touch through SVG coordinates and pointer capture. Local project save and load plus JSON, SVG and PNG. |
| [QR-022 KAAVektor](../../modules/kaa-qural/03/QR-022.html) | 3.1.0 | Two editable vectors with addition, subtraction, scaling, dot product, length, angle, construction guides and result animation. Coincident endpoints remain individually draggable. JSON, SVG and PNG. |
| [QR-023 KAA3D](../../modules/kaa-qural/03/QR-023.html) | 3.1.0 | Seven solids with volume and surface area, transparency, spin and pointer or arrow-key rotation. Six static nets. The cone's exact SVG sector arc matches the tangent base circumference. The sphere view explains why there is no exact planar net. JSON, SVG and PNG. |
| [QR-024 KAAÓlshe](../../modules/kaa-qural/03/QR-024.html) | 3.1.0 | Rectangle, square, isosceles triangle, circle, isosceles trapezoid and cuboid with direct handles, numeric fields and displayed units. JSON, SVG and PNG. |
| [QR-029 KAASáykes](../../modules/kaa-qural/04/QR-029.html) | 3.1.1 | One-to-one matching with editable question and answer cards, optional raster images and duplicate answers. Validates raster decoding on import and supports JSON v1/v2, keyboard, touch, a local draft and explicit import of compatible legacy lists. |

The standalone HTML files contain their CSS and JavaScript. Open each directly from disk in Chrome for offline use. Open an active copy inside MathKAA on the same HTTP(S) origin for KAADoska Bridge v1. QR-021–024 send one undoable rasterized image to the active page. QR-029 returns to the active lesson through the same KAAQural dock and has no Board export. Each tool retains its original registry ID and canonical URL.

## Integration handoff

- Keep the approved two-panel KAATransportir layout. Runtime scope is the five standalone pages and the Bridge v1 tool allowlist.
- Original QR-029 keys `kaaqural-v2-29-{kaa,uz,ru}` remain readable through the legacy action and are never rewritten by the new tool. `mathkaa-qr029-v311` stores the explicitly saved editor draft. Compatible legacy lists have 2–12 pairs and up to 120 characters per field. Original values outside that range remain in storage.
- QR-021 uses `mathkaa.qr021.v1` for explicit save and load. QR-022–024 use JSON files for project persistence. Browser storage is tied to its origin.
- The six categories retain 40 entries and 38 active tools. Platform navigation retains 17 modules. PED-001 retirements remain in place. QR-001–020, QR-025, QR-030–033 and all other unrelated tools stay byte-identical.
- Review the worktree and run `node --test tests/geometry-pack-math.mjs`, `node tests/geometry-pack-browser.mjs`, `node scripts/validate-workspace.mjs`, and the [platform QA commands](#qa). The browser suites accept QA_PLAYWRIGHT_PATH and QA_BROWSER_EXECUTABLE. Set `QA_GEOMETRY_SCREENSHOTS` to save fresh evidence.
- QA-001 remains tracked separately in [TASKS.md](../../TASKS.md).

## QA

| Result | Check |
| --- | --- |
| PASS | Five focused math groups. QR-023 fixtures cover all seven solids and verify six nets by area, side lengths, fit at extremes and the exact cone arc and tangent base. QR-024 covers six formulas and limits. |
| PASS | 15 Chrome groups. Five standalone files ran offline with zero network requests. Covered KAA/UZ/RU, light and dark themes, 360/768/1024/1440/1920 px, keyboard, fullscreen, persistence and exports. |
| PASS | The integrated browser suite verified the QR-021 centered desktop drag and emulated touch. At 360 px, starting an emulated touch 12 px off the vertex center left the archive point at x = −4. The identical gesture moved the integrated point to x = −3 and ended capture. |
| PASS | QR-022 animation and both coincident handles. QR-023 rotation, spin and transparency. QR-024 all 12 handles. QR-029 image matching, duplicate text answers, v1/v2 import, invalid image rejection, touch, and local storage denial/quota recovery. |
| PASS | Actual KAADoska Bridge v1 for four geometry tools and unchanged KAASabaq lesson return for all five. The original Bridge regression suite also passed. |
| PASS | Full platform Chrome 105 checks, KAAQural Chrome 42 cases, PED-001 Chrome 11 groups, QR-030 Chrome 8 and QR-031 Chrome 9. The Node suite reported 43 passing tests, including five GEO-002 math groups and all static checks. Workspace validation confirmed registry and locale parity. |
| FAIL (pre-existing QA-001) | On clean baseline and feature, `node --test tests/assessment-browser.mjs` stops at line 42 because the fixture cannot fetch the dynamic `storage.mjs` import. Its transitive `media.mjs` import is outside the fixture allowlist. |
| PASS | Five supplied Python Playwright scripts passed against both the archive and integrated HTTP pages: QR-022, QR-023, QR-024, and both QR-029 scripts. The QR-029 editor also exercised persisted data on the integrated HTTP origin. |
| FAIL (supplied QR-021 test fixture) | The unadjusted script failed against both the archive and the integrated page after using the lower analysis controls. On the integrated page the vertex was roughly 241 px above the viewport. The same script passed against both versions after scrolling the SVG targets into view and mapping pointer positions through the SVG transform. Its assertions stayed intact. |
| NOT TESTED | Physical touch and pen, non-Chrome browsers, audible sound quality, and full linguistic review. |

Commands for regression: `node tests/browser.mjs`, `node tests/kaaqural-browser.mjs`, `node tests/pedagogical-pack-browser.mjs`, `node tests/qr-030-browser.mjs`, `node tests/qr-031-browser.mjs`, `node --test tests/static.mjs`, and `node scripts/validate-workspace.mjs`.

KAA3D shows static nets and uses polygonal projections for curved solids. KAAÓlshe restricts triangles and trapezoids to isosceles shapes. QR-029 compares image answers by their stored raster identity alongside the answer text.

## Chrome evidence

- [KAATor colored chains](geometry-pack-02-evidence/qr-021-desktop.png)
- [KAATor emulated touch at 360 px](geometry-pack-02-evidence/qr-021-touch-dark.png)
- [KAAVektor construction](geometry-pack-02-evidence/qr-022-vector-construction.png)
- [KAA3D cone net](geometry-pack-02-evidence/qr-023-cone-net.png)
- [KAAÓlshe measurement](geometry-pack-02-evidence/qr-024-measurement.png)
- [KAASáykes image matching](geometry-pack-02-evidence/qr-029-image-match.png)
- [KAASáykes editor](geometry-pack-02-evidence/qr-029-editor.png)
- [KAADoska imported cone net](geometry-pack-02-evidence/kaadoska-cone-import.png)
- [KAASabaq after return](geometry-pack-02-evidence/kaasabaq-return.png)

## Changed files

- `docs/ai/GEOMETRY_PACK_02.md`
- `docs/ai/geometry-pack-02-evidence/kaadoska-cone-import.png`
- `docs/ai/geometry-pack-02-evidence/kaasabaq-return.png`
- `docs/ai/geometry-pack-02-evidence/qr-021-desktop.png`
- `docs/ai/geometry-pack-02-evidence/qr-021-touch-dark.png`
- `docs/ai/geometry-pack-02-evidence/qr-022-vector-construction.png`
- `docs/ai/geometry-pack-02-evidence/qr-023-cone-net.png`
- `docs/ai/geometry-pack-02-evidence/qr-024-measurement.png`
- `docs/ai/geometry-pack-02-evidence/qr-029-editor.png`
- `docs/ai/geometry-pack-02-evidence/qr-029-image-match.png`
- `docs/ai/HANDOFF.md`
- `docs/ai/PROJECT_STATE.md`
- `HANDOVER.md`
- `modules/kaa-doska/INTEGRATION.md`
- `modules/kaa-doska/qural-bridge.js`
- `modules/kaa-qural/03/QR-021.html`
- `modules/kaa-qural/03/QR-022.html`
- `modules/kaa-qural/03/QR-023.html`
- `modules/kaa-qural/03/QR-024.html`
- `modules/kaa-qural/04/QR-029.html`
- `TASKS.md`
- `tests/geometry-pack-browser.mjs`
- `tests/geometry-pack-math.mjs`
- `tests/pedagogical-pack-browser.mjs`
