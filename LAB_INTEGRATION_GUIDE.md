# Virtual Laboratory Integration Guide (`KAALab`)

`KAALab` scales to 150+ interactive HTML or canvas laboratories without modifying `index.html`.

## 1. Directory Convention (`modules/kaa-lab/`)

- `modules/kaa-lab/shared/lab-common.css` — Light/Dark variables (`[data-theme="dark"]`) + `prefers-reduced-motion` support
- `modules/kaa-lab/shared/lab-common.js` — `window.KAALabShared.init(onSync)` for `?lang=kaa|uz|ru` + origin-checked `postMessage` (`setLang`, `setTheme`)
- `modules/kaa-lab/01-arithmetic/` .. `15-creative-math/` — Category directories for standalone `.html` labs

## 2. Step-by-Step Example: Integrating a New HTML Lab (`LAB-002`)

### Step 1: Create the standalone HTML file
Save the tested simulation to:
`modules/kaa-lab/01-arithmetic/LAB-002-butun-sonlar.html`

Include the shared runtime:
```html
<link rel="stylesheet" href="../shared/lab-common.css" />
<script src="../shared/lab-common.js"></script>
<script>
  window.KAALabShared.init(({ lang, theme }) => {
    // Re-render UI text in lang ("kaa" | "uz" | "ru") and colors for theme ("light" | "dark")
    // without resetting active mathematical parameters
  });
</script>
```

### Step 2: Register or Update Metadata in Registry
Update `LAB-002` in `modules/kaa-lab/catalog-150.js` OR call at runtime / Admin Mode:
```js
window.CentralLabRegistry.registerLab({
  id: "LAB-002",
  categoryId: "01-arithmetic",
  status: "active",
  file: "modules/kaa-lab/01-arithmetic/LAB-002-butun-sonlar.html",
  version: "1.0.0"
});
```

### Step 3: Automatic Platform Updates
Once `status` becomes `"active"` with a valid `.html` `file`:
1. The **Tez arada / Tez orada / Скоро** badge disappears automatically.
2. The **Ashıw / Ochish / Открыть** button activates and opens the lab in `#kaalabHtmlViewerBackdrop` (with fullscreen, new tab, `KAA/UZ/RU`, and Light/Dark sync).
3. Category `01-arithmetic` progress (`1/10` -> `2/10` = `20%`) and overall KAALab progress (`3.3%` -> `4.0%`) recalculate automatically.

## 3. Cross-Module Links (`KAASabaq` ↔ `KAALab` ↔ `KAADoska`)

- Opening a lab from `KAASabaq` (`[data-open-visual]`, modal `#modalGoVisualBtn`, or lesson overlay `#btnIframeOpenLab`) sets `originContext` so `#btnLabReturnToOrigin` returns directly to that lesson slide or modal.
- Opening from `KAADoska` (`#eboardOpenLabBtn`) lets the teacher return to the board in 1 click.
