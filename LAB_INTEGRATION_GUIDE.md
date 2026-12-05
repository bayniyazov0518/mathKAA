# Virtual Laboratory Integration Guide (`KAALab`)

`KAALab` uses `window.VisualLabs` + `window.CentralLabRegistry` (`core/lab-registry.js`) to support 15 mathematical branches and scale to 150+ interactive laboratories without rewriting platform code.

## Anatomy of a Laboratory Definition

```js
{
  id: "my-lab",
  icon: "📐",
  platforms: ["geogebra", "desmos"], // filter tabs: geogebra | scratch | blockly | desmos
  presets: [
    { tool: "geogebra", label: "GeoGebra Geometry", url: "https://www.geogebra.org/geometry?embed" }
  ],
  defaults: { a: 6, b: 8 }
}
```

## Steps to Add a New Laboratory

1. Add `visuals.labs.items.<id>` translations (`title`, `desc`, `badge`, parameter labels, `insight`) to `translations.js` (and `locales/{kaa,uz,ru}.json`).
2. Register the lab descriptor in `visual_labs.js` (`LAB_DEFS`) or dynamically via `window.CentralLabRegistry.registerLab(descriptor)`.
3. Implement parameter controls using synced `paramFieldHtml(key, label, value, min, max, step)` (number input + slider) and Canvas visualization inside `drawCanvas()`.
4. Call `window.CentralLabRegistry.mountLabSafe(renderFn, container)` so any runtime exception is isolated inside the lab workspace.
5. Verify Light/Dark mode contrast, `KAA`/`UZ`/`RU` language switching, Reset (`#btnResetVisual`), Fullscreen (`#btnLabFullscreen`), and E-board snapshot transfer (`#btnSendVisualToEboard`).
