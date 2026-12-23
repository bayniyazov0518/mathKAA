# KAAOyın games

Each game has its own folder: `index.html` (page), `game.js` (interface), `math.js` (pure maths, also used by the tests) and a JSON file with all texts, levels and answers.

| Folder | Game | Grades | Content | Test |
|---|---|---|---|---|
| `grafik/` | Juldızlı grafik | 7–11 | `levels.json` | `node tests/oyin-grafik.mjs` |

## Editing `grafik/levels.json`

- `stars`: `[x, y]`; `obstacles`: `[x, y, radius]`. In the sine chapter `x` is in units of π (`0.5` means π/2).
- `solution` must win the level. Run the test after every change: it also checks that all three languages are filled in.
- Keep level `id` values: students' progress is saved under them.
