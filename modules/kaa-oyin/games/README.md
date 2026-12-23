# KAAOyın games

Each game has its own folder: `index.html` (page), `game.js` (interface), `math.js` (pure maths, also used by the tests) and a JSON file with all texts, levels and answers.

| Folder | Game | Grades | Content | Test |
|---|---|---|---|---|
| `grafik/` | Juldızlı grafik | 7–11 | `levels.json` | `node tests/oyin-grafik.mjs` |
| `maydan/` | Maydan iyelew | 5–6 | `content.json` | `node tests/oyin-maydan.mjs` |

`shared/` holds the common look (`base.css`) and the content, language and theme handling (`shell.js`).

## Editing `grafik/levels.json`

- `stars`: `[x, y]`; `obstacles`: `[x, y, radius]`. In the sine chapter `x` is in units of π (`0.5` means π/2).
- `solution` must win the level. Run the test after every change: it also checks that all three languages are filled in.
- Keep level `id` values: students' progress is saved under them.

## Editing `maydan/content.json`

- `board` is the size in cells, `rounds` the number of moves for each player.
- `modes[].values` are the areas or perimeters that can come up; `dice` is the range of the sides.
