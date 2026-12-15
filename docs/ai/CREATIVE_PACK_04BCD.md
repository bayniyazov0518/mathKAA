# CRE-004BCD — Wheel, Probability & Blocks Professional

Pull request review · 2026-12-15 · `codex/cre-004bcd-wheel-probability-blocks`

Approved and verified live main baseline `a6f9dbde338174a1c8ffe5d3fa2ee621cb8b1f01`. The package passed 35 outer SHA-256 checks and 29 nested checks. The supplied QA reports describe the archive runs. The evidence below was captured on the integrated routes.

## Release

- **QR-041 KAARuletka v3.1.0 Professional** adds an editable text and image question wheel, answer reveal, repeat control, grading, scores, draw history, and JSON import/export.
- **QR-042 / QR-043 KAAItimallıq v3.1.0 Professional** shares one page with animated dice and coin modes. Both IDs stay active and select their own initial modes. The shared sampler uses unbiased integer draws. Each mode has independent history and counters, frequency calculations, and CSV export.
- **QR-045 KAABlok v3.1.0 Professional** models decimal place value from 0 to 9,999, with reversible exchanges, normalization, undo, practice and SVG export.
- The active entries appear in both catalogs, global search and the KAASabaq dock. Switching or minimizing the dock cancels pending wheel and probability animations without recording a draw. The KAADoska library opens the new tools in its existing sandbox through an exact list of packaged paths.

## Compatibility

| Reference | Behavior |
| --- | --- |
| Historical direct URLs and authored lesson links | The four original HTML files still run their legacy tools. Plain standalone `?tool=QR-xxx` links open the legacy editions. Current cards, the lesson dock and `edition=professional` open the Professional routes. The probability page accepts `mode=dice` or `mode=coin`. |
| Favorites | Old ID keys stay intact and appear under historical favorites. Professional keys are `QR-041@KAARuletka`, `QR-042@KAAItimalliq-dice`, `QR-043@KAAItimalliq-coin` and `QR-045@KAABlok`. |
| Wheel records | Explicit import reads `kaaqural-v2-41-{kaa,uz,ru}` in the selected language without rewriting it. The new deck uses `mathkaa-qr041-professional-v3`. Web Locks serializes storage checks on supported origins. The fallback compares the stored value before writing. Malformed and stale records are retained. |
| Dice, coin and blocks | The legacy implementations did not persist tool state. New counters and the current block model live in the session. |
| Protected scope | 40 active entries in six categories and 17 navigation modules. The other 36 active entries, QR-002 and QR-006 wheel code, QR-046 and QR-047, CRE-004A and KAALab updates were preserved. KAADoska Bridge v1 sanitizer, validation and allowlist are unchanged. |
| Standalone | The three new HTML files embed their runtime assets. Each worked directly from disk offline in Chrome, including both probability modes. Catalog and lesson integration use the platform files. |

## QA

| Result | Verification |
| --- | --- |
| PASS | Six supplied browser runs across the archive and integrated HTTP routes. The HTTP harness allowed the initial localhost document request, injected the supplied wheel storage fixture before page code, and waited for asynchronous saving before checking persistence. |
| PASS | 20,200 wheel pointer alignment cases, repeat control, answer reveal, grade and scoring lock, cancellation, editing, raster and JSON round-trip and rejection. Probability passed six 3D orientations, 10,000 dice trials, 1,001 coin trials, independent counts, CSV, rejected RNG upper-tail values and cancellation. Blocks passed 10,000 conversions, 270 exchange checks, reverse and normalized exchanges, undo, practice, bounds and rendered SVG. |
| PASS | 13 focused Chrome groups. Real localStorage reload, all three explicit legacy imports, stale-tab protection, both catalogs and global search, KAASabaq launch/return, sandboxed KAADoska library launch, offline files, keyboard and fullscreen. Quota and denied-write exceptions were injected against real stored records. Five widths from 360 to 1920 px, KAA/UZ/RU and light/dark were exercised. |
| PASS | Strict workspace validation, static checks, CI lab mathematics, 105 full-platform Chrome checks, 42 KAAQural checks, 28 KAADoska Stage B checks, plus browser and mathematical regressions for PED-001, GEO-002, VIS-003, CRE-004A, QR-030 and QR-031. |
| FAIL — pre-existing QA-001 | Baseline and feature both failed `tests/assessment-browser.mjs:42` on the dynamic `storage.mjs` import. The transitive `media.mjs` request is outside the fixture allowlist. |
| NOT TESTED | Audible output, physical touch and pen, browsers other than desktop Chrome, and concurrent saving without Web Locks. |

These tools have no direct export to Bridge v1. The KAADoska image picker accepts raster formats. KAABlok’s SVG was decoded and rendered in Chrome, outside the board. The supplied tools retain the package author’s attribution and introduce no external scripts or runtime network dependencies.

## Chrome evidence

- [Wheel editor after real storage and legacy import checks](creative-pack-04bcd-evidence/wheel-real-storage.png)
- [Platform Professional and historical favorites](creative-pack-04bcd-evidence/platform-catalog-favorites.png)
- [Standalone Professional and historical favorites](creative-pack-04bcd-evidence/standalone-catalog-favorites.png)
- [Russian dark coin mode over the active KAASabaq lesson](creative-pack-04bcd-evidence/kaasabaq-coin-mode.png)
- [KAABlok place-value model before SVG decoding](creative-pack-04bcd-evidence/blocks-export-model.png)
- [Offline dark mobile wheel](creative-pack-04bcd-evidence/qr-041-offline-dark.png)
- [Offline dark mobile dice](creative-pack-04bcd-evidence/qr-042-offline-dark.png)
- [Offline dark mobile coin](creative-pack-04bcd-evidence/qr-043-offline-dark.png)
- [Offline dark mobile blocks](creative-pack-04bcd-evidence/qr-045-offline-dark.png)

## Changed files

- `HANDOVER.md`
- `TASKS.md`
- `app.js`
- `docs/ai/CREATIVE_PACK_04BCD.md`
- `docs/ai/HANDOFF.md`
- `docs/ai/PROJECT_STATE.md`
- `docs/ai/creative-pack-04bcd-evidence/blocks-export-model.png`
- `docs/ai/creative-pack-04bcd-evidence/kaasabaq-coin-mode.png`
- `docs/ai/creative-pack-04bcd-evidence/platform-catalog-favorites.png`
- `docs/ai/creative-pack-04bcd-evidence/qr-041-offline-dark.png`
- `docs/ai/creative-pack-04bcd-evidence/qr-042-offline-dark.png`
- `docs/ai/creative-pack-04bcd-evidence/qr-043-offline-dark.png`
- `docs/ai/creative-pack-04bcd-evidence/qr-045-offline-dark.png`
- `docs/ai/creative-pack-04bcd-evidence/standalone-catalog-favorites.png`
- `docs/ai/creative-pack-04bcd-evidence/wheel-real-storage.png`
- `modules/kaa-doska/library.js`
- `modules/kaa-qural/06/QR-041-wheel.html`
- `modules/kaa-qural/06/QR-042-probability.html`
- `modules/kaa-qural/06/QR-045-blocks.html`
- `modules/kaa-qural/catalog-host.js`
- `modules/kaa-qural/shared/catalog-search.js`
- `modules/kaa-qural/shared/catalog.js`
- `modules/kaa-qural/shared/host-bridge.js`
- `modules/kaa-qural/tool-registry.js`
- `tests/creative-pack-04bcd-browser.mjs`
