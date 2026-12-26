# KAAOyın — Maths and Classic Games

Integrated into **MathKAA** (`modules/kaa-oyin/app/`) from a separate source repository. See [Source build](#source-build).

## Capabilities
- **Maths and puzzles:** Tez Esap (four modes against the clock), Kakuro (5×5, 6×6, 7×7), Sudoku 9×9 and 2048 (4×4, 5×5). Every Kakuro and Sudoku puzzle has exactly one solution.
- **Board games:** chess, checkers (Russian draughts) and dominoes against a computer with three levels. Chess and checkers also work for two people on one screen.
- **Results:** statistics, a top 10 for each mode and 16 achievements, kept in this browser. Nothing is sent to a server.
- **Platform integration:**
  - Active core module `id: "play"` (`section-play`) in `core/module-registry.js` and `modules/kaa-oyin/module.json`.
  - Language and theme come from the MathKAA shell through URL parameters and same-origin `postMessage`. With `embed=1` the app hides its own menu.
  - `?game=` opens one game: `sudoku`, `tez-esap`, `shashka`, `domino`, `shaxmat`, `game-2048`, `kakuro`.
- **Class games:** `APP_DATA.games` in `data.js` (Maydan iyelew, Juldızlı grafik; source in [`games/`](games/README.md), edited here) and games a teacher saved earlier (`vm_practice_games_v1`) are listed above the frame by `app.js` and open in the full-screen viewer. KAAKlass offers the bundled ones as tasks, so do not change their ids.

## Browser storage

| Key | Holds |
|---|---|
| `kaaoyin_stats_v1` | Statistics, history and achievements |
| `kaaoyin_leaderboard_v1`, `kaaoyin_last_player_v1` | Top 10 and the last profile name |
| `kaaoyin_sudoku_active_v1` | The unfinished Sudoku |
| `mathkaa_oyin_grafik_v1`, `mathkaa_oyin_maydan_v1` | Stars and the last level; the chosen mode |
| `kaaoyin_lang_v1`, `kaaoyin_theme_v1`, `kaaoyin_sound_enabled_v1` | Language, theme and sound |

## Source build

| Field | Value |
|---|---|
| Source repository | https://github.com/bayniyazov0518/KAAOy-n |
| Source commit | `dce0ca9f752756b96663b90c3ad7300b1e0115f2` (2026-12-27) |
| Verification | Built from that commit on 2026-12-27 |

`app/` is build output. Do not edit it here. To update it, run in the source repository:

```bash
bun install --frozen-lockfile --ignore-scripts
bun run test
bun run build:mathkaa
```

Replace the whole `app/` folder with `dist/`, then update this table and run `node tests/static.mjs` in MathKAA.
