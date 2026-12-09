# KAADoska 3.2.0 integration

Antigravity should keep the route and module ID `eboard`, the `#section-eboard`
mount, and the `window.EBoard` API. Load the deferred scripts in order
`math.js`, `board-data.js`, `geometry.js`, `workspace-ui.js`, then `eboard.js`.
Load the shared icon and translation registries before `EBoard.init(t)`.
KAALab continues to send snapshots through `EBoard.loadSnapshot(dataUrl, title)`.

- Each page owns its drawing, background, snapshot, and viewport. The viewport
  stores a world-space center and zoom. One graph unit is 32 world units, and
  canvas resolution follows device pixel ratio independently.
- Object poses store an offset, uniform scale, and rotation in radians.
  The ink layer composites ordered erase strokes, with locked objects protected
  from subsequent erasures. Pen points can carry pressure from 0 to 1.
- `localStorage["mathkaa.kaadoska"]` uses schema version 2 with `pages` and
  `activeId`. A valid v3.1.0 board migrates into one page through a single storage
  write. Invalid or unrecognized saves remain intact. The live board works if
  storage is unavailable or full.
- Undo and redo cover object and page edits across the workspace. Page
  navigation and viewport changes persist independently of command history.
  Command history and transient tool state start fresh on reload.
- Maintain messages in `translations.js` and the KAA, UZ and RU JSON exports.

Run `node --test tests/kaadoska.mjs`, `node tests/static.mjs`, and
`node tests/browser.mjs` with Playwright and Chromium installed.
