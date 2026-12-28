# MathKAA Brand Guidelines

- **Platform Name:** `MathKAA`
- **Slogan:** `Kór. Analizle. Anıqla.`
- **Official Logo:** `assets/logos/MathKAA-logo.svg` (selected variant: `MathKAA-logo-2.svg` — do not alter or redraw programmatically).

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--mk-blue` | `#2563EB` | Primary interactive brand, **`K`** letter, active nav highlights |
| `--mk-teal` | `#0D9488` | Secondary accent, first **`A`** letter, KAALab actions |
| `--mk-amber` | `#F59E0B` | Accent highlight, second **`A`** letter, KAADoska / KAASabaq highlights |
| `--mk-navy` | `#0F172A` | Primary headings & dark mode base background |
| `--bg-page` | `#F8FAFC` | Light mode page canvas |
| `--bg-surface` | `#FFFFFF` | Card and panel surfaces |
| `--accent-fill`, `--teal-fill`, `--amber-fill` | `#2563EB`, `#0F766E`, `#B45309` | Button fills that carry white text (contrast 4.5:1 or more) |
| `--accent-ink`, `--teal-ink`, `--amber-ink` | see `styles/tokens.css` | Coloured text on a surface, light and dark |
| `--mk-success` | `#16A34A` | Correct answers, completion states |
| `--mk-error` | `#DC2626` | Validation errors, destructive confirmations |

## `KAA` Typography Rule

Every module brand prefix renders identically across `KAA`, `UZ`, and `RU`:
- `K` -> `--mk-blue` (`#2563EB` light / `#60A5FA` dark)
- `A` -> `--mk-teal` (`#0D9488` light / `#2DD4BF` dark)
- `A` -> `--mk-amber-ink` (`#D97706` light / `#FBBF24` dark)

Body font stack: `Inter`, `Manrope`, `Plus Jakarta Sans`, `Segoe UI`, `system-ui, sans-serif` (full support for Karakalpak `Á á Ó ó Ú ú Ǵ ǵ Ń ń Í ı`, Uzbek `O‘ G‘`, and Cyrillic glyphs).

## SVG Icon System (`core/icons.js`)

- Unified `viewBox="0 0 24 24"`, rounded caps/joins (`stroke-width: 1.7–2`), duotone soft fills (`fill-opacity: 0.12–0.35`).
- Hover transition: `180–250ms`, slight lift/scale + individual semantic micro-animation (disabled under `prefers-reduced-motion: reduce`).
