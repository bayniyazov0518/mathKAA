# CRE-004EF — Balance, Ornament & KAAQural Final Audit

Owner review · `codex/cre-004ef-final-qural-audit` · baseline `5abb071963230767193667d24778c0ba45171547`

Verified 26 outer and 20 nested SHA-256 records before integration. The package reports describe its archive runs. This release includes independent checks on the integrated localhost and offline file routes.

## Release

- **QR-046 KAATárezı v3.1.0 Professional** applies equivalent operations to a linear equation using bounded rational arithmetic. The balance shows evaluated left and right sides symbolically. Negative values are algebra terms. Controls include a trial value, undo, operation history and solution reveal. Search still accepts `KAATarazı`.
- **QR-047 KAAOrnament v3.1.0 Professional** has four original geometric motifs, 3–30 sectors, rotation and reflection settings, animated phase, optional guides, and SVG/PNG downloads. The artwork is original and has no traditional-pattern authentication. There is no direct Bridge v1 export. The exported PNG can be manually imported into KAADoska.
- Both catalogs show display numbers **01–40** alongside the unchanged canonical QR IDs. `#26` selects display item 26, QR-029. `QR-029` and `qr029` still select the canonical tool. Numbering is stable under filters, locale and theme. The [individual audit](QURAL_FINAL_AUDIT.md#individual-audit) is the full inventory and numbering map.
- Original QR-046 and QR-047 file URLs and bare standalone deep links retain the legacy editions. `edition=professional`, catalog cards and the KAASabaq dock launch the new tools. Favorite keys are `QR-046@KAATárezı` and `QR-047@KAAOrnament`. Legacy favorite keys and user records stay intact. The new tools do not migrate or persist project data.
- KAADoska adds only the two exact packaged paths to its sandbox library. The Bridge v1 validator, sanitizer and allowlist are unchanged. Ornament animation stops when the lesson dock becomes inactive.

## Verification

| Result | Evidence |
|---|---|
| PASS | Four supplied Chrome runs, two on the archive and two over integrated HTTP. Balance passed 78,732 equivalence cases. Ornament passed 56 sector/mode cases. The integrated suite also checked exact rational and invalid input, bounds and undo, all four motifs, transformed geometry and guides, SVG/PNG pixel agreement, and manual PNG import with undo. |
| PASS | Eight focused Chrome groups plus 40 direct-route observations. All 40 entries opened from both catalogs and KAASabaq. The two new tools also passed actual offline fullscreen and keyboard tests, and both loaded through the KAADoska sandbox. |
| PASS | Strict workspace validation, current static and mathematical suites, 105 full-platform Chrome checks, 42 KAAQural checks, 28 KAADoska Stage B checks, and browser regressions for the prior packages and related modules. |
| FAIL — pre-existing | Assessment fixture QA-001 reproduced on the approved baseline and feature. See the [audit findings](QURAL_FINAL_AUDIT.md#findings-and-limitations). |
| NOT TESTED | Physical touch/pen, audible quality, external SVG viewers, non-Chrome browsers and a full accessibility or linguistic review. |

Local browser reruns used the original assertions and timeouts. The initial parallel runs reported intermittent timeouts. Successful reruns are reported above.

## Actual Chrome screenshots

- [Balance trial and extreme supported solution](creative-pack-04ef-evidence/balance-rational-and-bounds.png)
- [Balance on mobile in dark mode, launched from disk](creative-pack-04ef-evidence/balance-offline-dark-mobile.png)
- [Ellipse motif used in the SVG/PNG pixel comparison](creative-pack-04ef-evidence/ornament-ellipse-export.png)
- [Ornament on mobile in dark mode, launched from disk](creative-pack-04ef-evidence/ornament-offline-dark-mobile.png)
- [Ornament PNG imported into KAADoska](creative-pack-04ef-evidence/ornament-manual-board-import.png)
- [Ornament running in the KAASabaq dock](creative-pack-04ef-evidence/kaasabaq-ornament-dock.png)
- [Platform catalog with the new display numbers](creative-pack-04ef-evidence/platform-catalog-01-40.png)
- [Standalone catalog with the same display numbers](creative-pack-04ef-evidence/standalone-catalog-01-40.png)

## Exact changed-file inventory

- `HANDOVER.md`
- `TASKS.md`
- `docs/ai/CREATIVE_PACK_04EF.md`
- `docs/ai/HANDOFF.md`
- `docs/ai/PROJECT_STATE.md`
- `docs/ai/QURAL_FINAL_AUDIT.md`
- `docs/ai/creative-pack-04ef-evidence/balance-offline-dark-mobile.png`
- `docs/ai/creative-pack-04ef-evidence/balance-rational-and-bounds.png`
- `docs/ai/creative-pack-04ef-evidence/kaasabaq-ornament-dock.png`
- `docs/ai/creative-pack-04ef-evidence/ornament-ellipse-export.png`
- `docs/ai/creative-pack-04ef-evidence/ornament-manual-board-import.png`
- `docs/ai/creative-pack-04ef-evidence/ornament-offline-dark-mobile.png`
- `docs/ai/creative-pack-04ef-evidence/platform-catalog-01-40.png`
- `docs/ai/creative-pack-04ef-evidence/standalone-catalog-01-40.png`
- `modules/kaa-doska/library.js`
- `modules/kaa-qural/06/QR-046-balance.html`
- `modules/kaa-qural/06/QR-047-ornament.html`
- `modules/kaa-qural/catalog-host.js`
- `modules/kaa-qural/shared/catalog-search.css`
- `modules/kaa-qural/shared/catalog-search.js`
- `modules/kaa-qural/shared/catalog.js`
- `modules/kaa-qural/shared/host-bridge.js`
- `modules/kaa-qural/tool-registry.js`
- `tests/qural-final-browser.mjs`
