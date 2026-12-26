# KAAJarat — Printable Handout and Card Studio

Integrated into **MathKAA** (`modules/kaa-jarat/app/`) from a separate source repository. See [Source build](#source-build).

## Capabilities
- **Six formats:** matching cards, dominoes, exit tickets, notebook reference cards, "find the error" cards and A/B/C levels.
- **40 topics for grades 5–11** made without the internet, plus the teacher's own topics and cards.
- **Output:** A4 print or PDF with the answer key on its own page, Word (`.doc`), and a JSON file that can be opened again.
- **Platform integration:**
  - Active core module `id: "studio"` (`section-studio`) in `core/module-registry.js` and `modules/kaa-jarat/module.json`.
  - Language and theme come from the MathKAA shell through URL parameters and same-origin `postMessage`. With `embed=1` the app hides its own switches.
- **AI cards** for any topic come from the shared AI proxy (`POST /api/jarat/generate-cards`, Worker 2.8 or later). `bun run build:mathkaa` sets its address; it cannot come from a link. With an older Worker the button says that AI is not ready yet, and the 40 offline topics keep working.

## Browser storage

| Key | Holds |
|---|---|
| `mathkaa.kaajarat.decks.v2` | Saved sets |
| `mathkaa.kaajarat.activeDeck.v2` | The set that is open |
| `mathkaa.kaajarat.customTopics.v1` | The teacher's own topics |
| `kaajarat.lang`, `kaajarat.theme` | Language and theme |

## Source build

| Field | Value |
|---|---|
| Source repository | https://github.com/bayniyazov0518/KAAJarat |
| Source commit | `cc74cbf3c2ba578602a40ce44a7b4b91a7cca56d` (2026-12-26) |
| Verification | Built from that commit on 2026-12-26 |

`app/` is build output. Do not edit it here. To update it, run in the source repository:

```bash
bun install --frozen-lockfile
bun run test
bun run build:mathkaa
```

Replace the whole `app/` folder with `dist/`, leaving out `dist/src/`, then update this table and run `node tests/static.mjs` in MathKAA.
