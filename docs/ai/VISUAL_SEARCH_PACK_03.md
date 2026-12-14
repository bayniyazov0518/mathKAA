# VIS-003 Visual & Search Professional Pack 03

Pull request review · 2026-12-14 · branch `codex/visual-search-pack-03`

The worktree starts at `bca37d2559e75961ff1804cc464102272d2a9347`, the verified GEO-002 merge on `origin/main`. All 26 archive checksums and both candidate manifest hashes matched before integration. The archive supplied two standalone pages and a search specification. The search implementation and integrated test evidence are in this worktree.

## Release notes

- **QR-038 KAAKadr v3.1.0** opens local PNG, JPEG and WebP images. The approved two-panel workspace supports crop, pen, arrow and rectangle annotations, rotation, zoom, eight undo snapshots, and PNG/JPEG export. Images over 2,400 pixels on the longest edge are downscaled. The file limit is 20 MiB.
- **QR-039 KAASalıstır v3.1.0** compares triangle, rectangle and circle models by area and scale, or two independently fitted raster images by side-by-side view, overlay, and keyboard or pointer wipe. Raster images report pixel dimensions. The archive's PNG/JPEG export was extended to WebP. Exports include the visible comparison mode.
- **KAAQural search** shares one matcher across the in-platform catalog and the standalone catalog. It accepts canonical and compact IDs, searches every language title and category label, and normalizes accents, apostrophes, dotless i, and whitespace. Category, status, favorites and query filters combine. Clearing a query preserves filters. Reset preserves favorites. The search input stays in place during typing.
- Both tools use the existing KAASabaq dock and return path. Export PNG and import it through KAADoska’s File menu. Bridge v1’s allowlist and sanitization are unchanged. The two raster tools do not persist their working images automatically.
- Activation reuses the two reserved entries in category 5 (registry index 4). There are 40 tools, 40 active, six categories and 17 platform navigation modules. All other tool implementations and original IDs remain unchanged.

## QA

| Result | Verification |
| --- | --- |
| PASS | Verified 26 root archive checksums and 11 nested QR-039 checksums. Both supplied Python/Playwright suites passed against the archive and again on the integrated HTTP routes. |
| PASS | Workspace validation confirmed 40 registry entries, 40 active tools, six categories, 17 navigation modules, localized key parity, and valid launch targets. Static and local mathematical checks passed. Four VIS-003 math and search groups exercised crop bounds, the three shape formulas and scale ratios, and normalized cross-language matching and filters. |
| PASS | All seven focused Chrome groups passed. The suites covered both catalogs, both themes, KAA/UZ/RU, 360/768/1024/1440/1920 px, clipboard-event handling, image rejection, local-file offline launches, manual PNG imports and KAASabaq return. |
| PASS | Platform Chrome 105 checks, KAAQural Chrome 42 checks, Pedagogical Pack 11 groups, Geometry Pack 15 groups, QR-030 eight groups, and QR-031 nine groups. Static and the CI-equivalent lab tests also passed. |
| FIXTURE CORRECTED | The first integrated search test queried cards before deferred host initialization and requested the standalone directory without its index document from the local test server. The corrected test waits for the host and opens the canonical index. Both surfaces passed on rerun. |
| FAIL — pre-existing QA-001 | `tests/assessment-browser.mjs:42` reproduced the documented `storage.mjs` import failure on this worktree. The transitive `media.mjs` request is outside the fixture allowlist. The fixture remains unchanged. |
| NOT TESTED | Physical touch or pen, OS clipboard permission prompts, and browsers other than Chromium. |

The archive scripts run with the local Windows Chrome executable. The integrated runs navigate the canonical HTTP routes. The additional test suite checks annotation pixels, crop math at three zoom levels, a dispatched image paste event, independent raster fitting, visible export pixels, the two search surfaces, offline file launch, and manual Board imports. Physical clipboard permission and device interaction are outside that coverage.

## Chrome evidence

- [KAAKadr desktop annotation](visual-search-pack-03-evidence/qr-038-desktop.png)
- [KAAKadr dark mobile workspace](visual-search-pack-03-evidence/qr-038-mobile-dark.png)
- [KAASalıstır desktop overlay](visual-search-pack-03-evidence/qr-039-overlay.png)
- [KAASalıstır dark mobile workspace](visual-search-pack-03-evidence/qr-039-mobile-dark.png)
- [Platform search with combined filters](visual-search-pack-03-evidence/platform-search-filtered.png)
- [Platform empty state](visual-search-pack-03-evidence/platform-search-empty.png)
- [Platform dark mobile search](visual-search-pack-03-evidence/platform-search-mobile-dark.png)
- [Standalone search with combined filters](visual-search-pack-03-evidence/standalone-search-filtered.png)
- [Standalone empty state](visual-search-pack-03-evidence/standalone-search-empty.png)
- [Standalone dark mobile search](visual-search-pack-03-evidence/standalone-search-mobile-dark.png)
- [Both PNG exports imported through KAADoska](visual-search-pack-03-evidence/kaadoska-manual-png.png)

## Changed files

- `docs/ai/HANDOFF.md`
- `docs/ai/PROJECT_STATE.md`
- `docs/ai/VISUAL_SEARCH_PACK_03.md`
- `docs/ai/visual-search-pack-03-evidence/kaadoska-manual-png.png`
- `docs/ai/visual-search-pack-03-evidence/platform-search-empty.png`
- `docs/ai/visual-search-pack-03-evidence/platform-search-filtered.png`
- `docs/ai/visual-search-pack-03-evidence/platform-search-mobile-dark.png`
- `docs/ai/visual-search-pack-03-evidence/qr-038-desktop.png`
- `docs/ai/visual-search-pack-03-evidence/qr-038-mobile-dark.png`
- `docs/ai/visual-search-pack-03-evidence/qr-039-mobile-dark.png`
- `docs/ai/visual-search-pack-03-evidence/qr-039-overlay.png`
- `docs/ai/visual-search-pack-03-evidence/standalone-search-empty.png`
- `docs/ai/visual-search-pack-03-evidence/standalone-search-filtered.png`
- `docs/ai/visual-search-pack-03-evidence/standalone-search-mobile-dark.png`
- `HANDOVER.md`
- `index.html`
- `modules/kaa-qural/05/QR-038.html`
- `modules/kaa-qural/05/QR-039.html`
- `modules/kaa-qural/catalog-host.js`
- `modules/kaa-qural/index.html`
- `modules/kaa-qural/shared/catalog-search.css`
- `modules/kaa-qural/shared/catalog-search.js`
- `modules/kaa-qural/shared/catalog.js`
- `modules/kaa-qural/tool-registry.js`
- `scripts/validate-workspace.mjs`
- `TASKS.md`
- `tests/geometry-pack-browser.mjs`
- `tests/pedagogical-pack-browser.mjs`
- `tests/visual-pack-browser.mjs`
- `tests/visual-pack-math.mjs`
