# CRE-004A Abacus & Trigonometry Professional

Pull request review · 2026-12-15 · branch `codex/cre-004a-abacus-trigon`

Live `origin/main` matched the approved VIS-003 merge `8cab20e63e7cd3c834cf6865881a8c28459a472b`. Before commit, the branch fast-forwarded to 6185ec25f72528bce4a15b00e83d9f44de4bf3d0, which adds KAALab LAB-071–080. The upstream patch did not overlap CRE-004A. The 24 root checksums and 19 nested candidate checksums matched before integration. The archive’s candidate reports describe its own Chromium runs. The evidence below comes from the integrated routes.

## Release and lesson integration

- **QR-044 KAAAbak v3.1.0 Professional** is a decimal Soroban with 7, 9 or 13 rods, keyboard and pointer bead control, undo, and number, addition and subtraction practice. The maximum is 13 digits. Learners perform carry and borrow manually. KAAAbak has no export.
- **QR-048 KAATrigon v3.1.0 Professional** combines the unit circle, exact standard-angle values, decimal values, an angle slider, fractional degree entry, animation, and four graphs. Tangent and cotangent display undefined at their singularities and graph paths break at the poles. Radians are derived from degrees. SVG and PNG export the circle, and graph values are clipped to ±3.
- The active registry supplies the new KAA/UZ/RU names and titles, SVG icons, and file paths to both catalogs, global search, and the KAASabaq dock. There is no separate per-tool lesson metadata to migrate. KAATrigon pauses when its dock frame becomes inactive. Import its downloaded PNG through KAADoska’s File menu. Bridge v1 validation and its allowlist are unchanged.

## Legacy compatibility

| Reference or data | Decision |
| --- | --- |
| Historical direct file URLs | Keep `06/QR-044.html` and `06/QR-048.html` running their original tools and labels. Saved lesson URLs and links in authored lesson HTML continue to resolve to those pages. The repository contained no shipped lesson referring to either old tool and no saved lesson schema field for tool IDs. |
| Legacy bare catalog links | `?tool=QR-044` and `?tool=QR-048` still open the historical tools. Current catalog cards, the lesson dock, and explicit `?edition=professional` links resolve through the active registry to `06/QR-044-abacus.html` and `06/QR-048-trigon.html`. |
| Machine state and puzzle data | The original function machine did not persist state. The original puzzle still uses `kaaqural-v2-48-{kaa,uz,ru}`. The new tools neither read nor overwrite these keys. No migration is required. |
| Favorites | Keep `kaaqural-favorites` and the original ID entries intact. Show old entries under historical favorites. Store new favorites under `QR-044@KAAAbak` and `QR-048@KAATrigon`. Other tools keep their existing favorite keys. |
| Active inventory | 40 active tools in six categories and 17 navigation modules. Legacy pages are compatibility routes outside the active catalog. The other 38 registry entries and their implementations were preserved. |

## QA

| Result | Verification |
| --- | --- |
| PASS | All four supplied browser runs passed. Both original archive tests ran unchanged apart from the Chrome executable path. Integrated runs loaded the new HTTP routes and allowed the initial document request in the otherwise network-free assertion. |
| PASS | Workspace validation, 33 static and math tests, and eight focused Chrome groups. KAAAbak covered all digits, three rod counts, 13-digit bounds, mouse drag, clicks, keyboard, undo, addition, nonnegative subtraction, and score handling. KAATrigon covered 361 integer angles and fractional samples, exact and decimal values, singularities, discontinuous graphs, and SVG/PNG export. |
| PASS | Both catalogs preserve VIS-003 multilingual matching, icons and favorites. Three seeded historical puzzle records retained their original data and remained usable. Locale and theme changes, five viewport widths, fullscreen, offline file launch, KAASabaq return, dock animation pause and manual PNG import all passed. |
| PASS | On the approved VIS-003 baseline, all 105 full-platform checks passed along with KAAQural, Pedagogical Pack, Geometry Pack, Visual & Search Pack, QR-030 and QR-031 regressions. All 105 full-platform checks also passed on the updated base. |
| FAIL — pre-existing QA-001 | The assessment-browser fixture reproduced the documented `storage.mjs` import failure. The transitive `media.mjs` request is outside the fixture allowlist. The fixture was left intact. |
| NOT TESTED | Physical touch or pen, audible output, and browsers other than Chromium. |

## Chrome evidence

- [KAAAbak arithmetic practice](creative-pack-04a-evidence/abacus-practice.png)
- [KAAAbak offline dark mobile](creative-pack-04a-evidence/abacus-offline-mobile-dark.png)
- [KAATrigon unit circle and graphs](creative-pack-04a-evidence/trigon-desktop.png)
- [KAATrigon offline dark mobile](creative-pack-04a-evidence/trig-offline-mobile-dark.png)
- [Platform historical and current favorites](creative-pack-04a-evidence/platform-historical-favorites.png)
- [Standalone historical and current favorites](creative-pack-04a-evidence/standalone-historical-favorites.png)
- [KAADoska manual KAATrigon PNG import](creative-pack-04a-evidence/manual-trigon-png.png)

## Changed files

- `docs/ai/CREATIVE_PACK_04A.md`
- `docs/ai/creative-pack-04a-evidence/abacus-offline-mobile-dark.png`
- `docs/ai/creative-pack-04a-evidence/abacus-practice.png`
- `docs/ai/creative-pack-04a-evidence/manual-trigon-png.png`
- `docs/ai/creative-pack-04a-evidence/platform-historical-favorites.png`
- `docs/ai/creative-pack-04a-evidence/standalone-historical-favorites.png`
- `docs/ai/creative-pack-04a-evidence/trig-offline-mobile-dark.png`
- `docs/ai/creative-pack-04a-evidence/trigon-desktop.png`
- `docs/ai/HANDOFF.md`
- `docs/ai/PROJECT_STATE.md`
- `HANDOVER.md`
- `modules/kaa-qural/06/QR-044-abacus.html`
- `modules/kaa-qural/06/QR-048-trigon.html`
- `modules/kaa-qural/catalog-host.js`
- `modules/kaa-qural/shared/catalog-search.js`
- `modules/kaa-qural/shared/catalog.js`
- `modules/kaa-qural/shared/engine.js`
- `modules/kaa-qural/shared/host-bridge.js`
- `modules/kaa-qural/tool-registry.js`
- `TASKS.md`
- `tests/creative-pack-04a-browser.mjs`
- `tests/creative-pack-04a-math.mjs`
