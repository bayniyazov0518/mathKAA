# MathKAA — Kór. Analizle. Anıqla.

Interactive multilingual mathematics education platform for Grades 5–11 (**Qaraqalpaqsha / O‘zbekcha / Русский**), combining ready-to-teach interactive HTML lessons, virtual laboratories (GeoGebra, Scratch, Blockly, Desmos), an HTML5 electronic school board, formative diagnostics, and practical interactive math games.

## Core Modules (`KAA*`)

- **KAAOray** — Interactive dashboard, real-time `y = kx + b` showcase, live KPI counters, module directory, and recent activity.
- **KAASabaq** — Hierarchical curriculum catalog (Grades 5–9, sections, chapters, 28 lessons, 20 interactive HTML slide decks), 45-minute classroom mode, and Word (`.doc`) export.
- **KAALab** — Searchable catalog of 150 planned laboratories in 15 categories. The default catalog currently has 0 active simulations.
- **KAADoska** — Fullscreen HTML5 Canvas electronic board with drawing pens, geometric shapes, `f(x)` plotter, rotatable protractor, Undo/Redo, and PNG export.
- **KAASat** — SAT mathematics preparation: adaptive tests, a personal study plan, 188 questions, a graphing calculator, a glossary and an AI tutor.
- **KAASınaw** — Test authoring, question bank and results.
- **KAAOyın** — Seven maths and classic games: Tez Esap, Kakuro, Sudoku, 2048, chess, checkers and dominoes.

## Quick Local Preview

Open [index.html](index.html) directly in a modern browser for a quick preview. Use local HTTP when testing embedded content or browser storage.

From the repository directory containing `index.html`, start Python 3's built-in HTTP server:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. Press Ctrl+C in the terminal to stop the server. On Windows, `py -3 -m http.server 8000 --bind 127.0.0.1` also works when the launcher can find Python 3. If `python` resolves to a Microsoft Store alias or `py` cannot find the installation, run the same arguments with the full path to the installed interpreter:

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" -m http.server 8000 --bind 127.0.0.1
```

Use your actual installation path if it differs. VS Code Live Server is another option. Use the same host and port for repeat tests because browser data is stored per origin. KaTeX and Google Fonts use external CDNs.

For collaboration, see [AGENTS.md](AGENTS.md), [HANDOVER.md](HANDOVER.md), and [TASKS.md](TASKS.md).

## Static Hosting Compatibility

MathKAA is a pure client-side static web application with no build step required. It can be deployed directly to **GitHub Pages**, **Vercel**, **Netlify**, or **Cloudflare Pages** (publish root `.`).

## License

© 2026 Bayniyazov Abdikadir Muratovich. All rights reserved. The website is free to use for learning and teaching; copying the code or content requires permission. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
