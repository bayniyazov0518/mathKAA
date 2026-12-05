# MathKAA — Kór. Analizle. Anıqla.

Interactive multilingual mathematics education platform for Grades 5–11 (**Qaraqalpaqsha / O‘zbekcha / Русский**), combining ready-to-teach interactive HTML lessons, virtual laboratories (GeoGebra, Scratch, Blockly, Desmos), an HTML5 electronic school board, formative diagnostics, and practical interactive math games.

## Core Modules (`KAA*`)

- **KAAOray** — Interactive dashboard, real-time `y = kx + b` showcase, live KPI counters, module directory, and recent activity.
- **KAASabaq** — Hierarchical curriculum catalog (Grades 5–9, sections, chapters, 28 lessons, 20 interactive HTML slide decks), 45-minute classroom mode, and Word (`.doc`) export.
- **KAALab** — 5 interactive laboratories (`numbers`, `geometry`, `space3d`, `functions`, `probability`) with GeoGebra/Scratch/Blockly/Desmos filters, synced number + slider controls, live code/command preview, and embed URL support.
- **KAADoska** — Fullscreen HTML5 Canvas electronic board with drawing pens, geometric shapes, `f(x)` plotter, rotatable protractor, Undo/Redo, and PNG export.
- **KAABaha** — Visual diagnostics quiz engine with Bloom cognitive breakdown and score history.
- **KAASınaw** — Standalone external `.html` interactive math games (`games/`) with language synchronization (`?lang=` + `postMessage`) and Admin CRUD management.

## Quick Local Preview

Open [index.html](index.html) directly in any modern browser or serve the folder over HTTP:

```powershell
# PowerShell / VS Code Live Server / any static file server
# Example with Node/npx or Python:
npx serve .
```

Default Admin PIN: `2026` (stored in `localStorage` under `vm_admin_pin`).

## Static Hosting Compatibility

MathKAA is a pure client-side static web application with no build step required. It can be deployed directly to **GitHub Pages**, **Vercel**, **Netlify**, or **Cloudflare Pages** (publish root `.`).
