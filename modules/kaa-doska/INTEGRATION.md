# KAADoska 4.1.0 Professional integration

Antigravity should keep the route and module ID `eboard`, the `#section-eboard`
mount, and the `window.EBoard` API. Load the deferred scripts in order
`math.js`, `constructions.js`, `formulas.js`, `board-data.js`, `geometry.js`,
`workspace-ui.js`, `advanced-ui.js`, `board-files.js`, `vector-export.js`,
`recorder.js`, `media-ui.js`, `library.js`, `presenter.js`, then `eboard.js`.
Load the shared icon and translation registries before `EBoard.init(t)`.
KAALab continues to send snapshots through `EBoard.loadSnapshot(dataUrl, title)`.

- Each page owns its drawing, background, snapshot, and viewport. The viewport
  stores a world-space center and zoom. One graph unit is 32 world units, and
  canvas resolution follows device pixel ratio independently.
- Object poses store an offset, uniform scale, and rotation in radians.
  The ink layer composites ordered erase strokes, with locked objects protected
  from subsequent erasures. Pen points can carry pressure from 0 to 1.
- Schema version 4 adds library resource IDs and a prepared answer per page.
  Storage and project import accept versions 1–3. Opening a valid project is
  undoable. If storage fills, export the live project. The Files menu can
  download an unreadable local save and replace it only after confirmation.
- The board library reads KAASabaq notes through the app adapter and uses the
  packaged KAALab and KAAQural catalogs. Pin resources to a page or place a
  lesson excerpt as editable text. Local URLs load in an opaque-origin iframe
  on HTTP(S). On direct `file://` launches, open interactive material in a
  separate tab with no opener. Imported projects store IDs and cannot supply
  frame URLs.
- Laser, curtain, timer and answer reveal appear in board recordings. Library
  drawers and recording controls stay outside capture. The prepared answer
  persists per page. The timer and visibility controls reset after reload.
- Undo and redo cover object and page edits across the workspace. Page
  navigation and viewport changes persist independently of command history.
  Command history and transient tool state start fresh on reload.
- Clear removes drawing objects from the active page. Its background and view
  remain in place, and Undo restores the drawings. Board confirmations are
  mounted in the fullscreen shell.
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
- Recording composites the board, preview and overlay canvases at 720p or
  1080p. Browser codec support determines WebM and MP4 availability. Optional
  microphone access uses browser permission on a secure origin. The recorder
  finalizes automatically at 45 minutes or approximately 192 MiB. The latest
  video remains available for local preview and download until replaced or the
  document unloads. Leaving KAADoska stops capture.
  Board changes trigger a short burst of frames. Quiet scenes retain periodic
  frames. Wheel autosave is batched and flushed when the document hides.
- PNG and SVG export the current page. SVG preserves board vectors and embeds
  images. PDF exports one raster view per board page. PDF insertion renders a
  selected page locally with the bundled PDF.js worker over HTTP(S). Inserted
  PDF pages and imported images use the existing movable, resizable and
  lockable object controls. No file or recording is uploaded automatically.
- Maintain messages in `locales/{kaa,uz,ru}.json` and run `node scripts/build-content.mjs`.

## Creative Professional control layout

Load `workspace.css` after the platform stylesheet. Its board-scoped styles and `core/icons.js` SVG entries decorate the existing KAADoska controls. Keep Files in the top strip, canvas tools in the floating rail, and classroom controls in the bottom dock. The workspace controller owns panel exclusivity. The presenter owns visibility and the answer-card offset. Keep prepared text in the page record and transient reveal state in the presenter. See [Stage C QA](../../docs/ai/KAD-UI-001_STAGE_C_QA.md).

## KAAQural export to KAADoska

Bridge v1 accepts QR-009–025 and QR-030–033 over same-origin HTTP(S). GEO-002 adds the four geometry senders QR-021–024. See [GEO-002 release and QA](../../docs/ai/GEOMETRY_PACK_02.md).
Open KAADoska once to initialize its workspace. The active page is captured when the request begins.
The board accepts the visible floating frame, the site tool modal, or the active tool in the floating catalog.
Standalone files and sandboxed board-library previews retain their local controls. Send exports from the floating tool or tool modal.

The receiver validates the registered frame, origin, canonical URL and request ID. It limits and validates inert SVG, then embeds
a bounded PNG on the active page in a single undoable operation. The PNG survives autosave and project export/import.
Move, rotate and scale apply to the whole image. The individual SVG paths are rasterized.
Concurrent page navigation or closing the sending frame before insertion cancels the transaction.
Positive acknowledgments follow insertion. Repeated IDs from the same tool document replay the original acknowledgment.

Run `node tests/kaaqural-browser.mjs` using the browser QA environment. Set `QA_QURAL_PACKAGE_ONLY=1` for the Package 03 cases.

Run `node --test tests/kaadoska.mjs`, `node tests/static.mjs`, and
`node tests/browser.mjs` with Playwright and Chromium installed.
