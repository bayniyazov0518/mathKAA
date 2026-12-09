# KAADoska integration

Antigravity should keep the route and module ID `eboard`, the `#section-eboard`
mount, and the `window.EBoard` API. Load the deferred scripts in order
`math.js`, `board-data.js`, then `eboard.js`. The KAALab snapshot handoff
continues to use `EBoard.loadSnapshot(dataUrl, title)`.

- World coordinates use the stage center as the origin and 32 CSS pixels per
  graph unit. Canvas resolution follows device pixel ratio independently.
- The board composites ordered drawing and erase operations on a transparent
  ink layer. Grid, axes and lab snapshots render underneath.
- `localStorage["mathkaa.kaadoska"]` stores schema version 1, the background mode,
  ordered board objects and the optional snapshot. Command history and
  transient tools start fresh on reload. Unavailable or full storage leaves the
  live board usable. Keep the loader compatible when updating the schema.
- Maintain messages in `translations.js` and the KAA, UZ and RU JSON exports.

Run `node --test tests/kaadoska.mjs`, `node tests/static.mjs`, and
`node tests/browser.mjs` with Playwright and Chromium installed.
