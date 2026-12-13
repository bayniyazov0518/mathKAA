# QR-031 QA report

- **Candidate** KAABulıt 3.0.0 Professional, QURAL-MOD-004 / QR-031
- **Baseline** `d858d9d9561f4eb8ede8e555ea3175f2fa9c63e1`, confirmed against local and live GitHub `main`
- **Environment** Windows, Node 24.24.0, Playwright 1.58.2 and headless Chrome 158.0.8127.108

| Check | Status | Evidence |
| --- | --- | --- |
| Mathematics | PASS | 7 groups cover 5/3/2 shares, tied 4/4/2 modes and font sizes, empty and zero input, NFC and KAA/UZ/RU tokens, all five layout shapes, the placement cap, validation and interchange. |
| Geometry and export | PASS | Chrome measured actual SVG text bounds across all shapes. Visible words stayed inside the viewport with disjoint bounds. Matching input, dimensions, fonts and seed produced matching positions. Oversized words appeared in the omission list. SVG preserved positions and font sizes, and default PNG export measured 2280 × 1320. |
| Functional browser QA | PASS | 9 groups with zero runtime and console errors. Verified bulk and manual editing, filtering, merge, project persistence, exports, malformed JSON, denial, quota, keyboard, fullscreen and print layout. |
| Responsive and offline | PASS | 360, 768, 1024, 1440 and 1920 px, all locales and both themes, using Chrome. Offline `file://` launch, PNG export and local catalog return passed with assets in their repository paths. |
| KAADoska Bridge v1 | PASS | One successful ACK, one import on the active page, one undo, protection against duplicate pending clicks, mismatched ACK rejection and timeout recovery. |
| KAASabaq | PASS | The real lesson shortcut opened the canonical tool, propagated language and theme, and left the original lesson frame open on return. |
| Protected scope and regression | PASS | 48 tools, six categories, 17 navigation entries. QR-001–030 and QR-032–048 tool files are intact. Platform and KAAQural browser suites, QR-030 browser and math, KAADoska unit, workspace and static checks passed. |
| QA-001 | FAIL | Identical existing dynamic `storage.mjs` import error at `tests/assessment-browser.mjs:42` on baseline and feature checkout. The fixture remains tracked independently. |
| Other environments | NOT TESTED | Firefox, Safari, physical touch hardware, physical printing, and SVG rendering with different installed fonts. |

## Screenshot evidence

Nine headless Chrome captures show the word cloud and its classroom workflows.

- [Desktop ellipse](qr-031-evidence/desktop-ellipse.png), [dark theme](qr-031-evidence/desktop-dark.png), [π layout](qr-031-evidence/pi-layout.png)
- [Frequency table](qr-031-evidence/frequency-table.png), [frequency bars](qr-031-evidence/frequency-bars.png), [unplaced word](qr-031-evidence/unplaced-word.png)
- [Mobile 360 px](qr-031-evidence/mobile-360.png), [tablet 768 px](qr-031-evidence/tablet-768.png), [KAADoska import](qr-031-evidence/kaadoska-bridge.png)

## Reproduce

Run `node --test tests/qr-031-math.mjs` and `node tests/qr-031-browser.mjs`. The browser script supports `QA_PLAYWRIGHT_PATH`, `QA_BROWSER_EXECUTABLE` and `QA_QR031_SCREENSHOTS`.

Regressions used `node scripts/validate-workspace.mjs`, `node tests/static.mjs`, `node --test tests/qr-030-math.mjs tests/kaadoska.mjs`, and the `browser.mjs`, `kaaqural-browser.mjs`, `qr-030-browser.mjs` and `assessment-browser.mjs` suites in `tests/`.

The cloud attempts up to 150 positive-frequency words. Omitted words remain in the frequency table and CSV. The bar chart displays the first 15 by frequency. Project limits are 1,500 distinct source words, 256 UTF-16 code units per word and 30 saved projects. The deterministic search is bounded and can leave space between fitted words. Rendering reproducibility assumes the same available font and browser metrics.
