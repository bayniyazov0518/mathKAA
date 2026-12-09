# KAADoska 3.3.0 integration

Antigravity should keep the route and module ID `eboard`, the `#section-eboard`
mount, and the `window.EBoard` API. Load the deferred scripts in order
`math.js`, `constructions.js`, `formulas.js`, `board-data.js`, `geometry.js`,
`workspace-ui.js`, `advanced-ui.js`, then `eboard.js`.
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
- Drafting guides are editable board objects. Select a guide to trace it onto
  the board. Teal handles edit vertices. Parallel and perpendicular lines
  follow the selected reference line, or the last line if none is selected.
- Measurements use graph units. Ellipse perimeter is approximate. Solids use
  a rotatable wireframe projection.
- Graph analysis samples the requested interval in source-equation coordinates.
  It checks candidate roots against a residual tolerance, including tangent
  roots and finite domain endpoints. Very close roots can fall between samples.
- The formula editor stores structured templates and renders notation on the
  board, in its preview, and in PNG exports. Matrices use a 2 × 2 template.
- Maintain messages in `translations.js` and the KAA, UZ and RU JSON exports.

Run `node --test tests/kaadoska.mjs`, `node tests/static.mjs`, and
`node tests/browser.mjs` with Playwright and Chromium installed.
