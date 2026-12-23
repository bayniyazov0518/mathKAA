# Localization Guide (`KAA | UZ | RU`)

- **Default Language:** `kaa` (Karakalpak).
- **Supported Codes:** `kaa` (Qaraqalpaqsha), `uz` (O‘zbekcha), `ru` (Русский).
- **Storage Key:** `localStorage["vm_lang"]`.
- **Files:** Edit `locales/{kaa,uz,ru}.json`, then run `node scripts/build-content.mjs`. It checks that the three languages have the same keys and generates `translations.js`, the dictionary the platform loads (also from `file://`).

## Brand & Orthography Rules

1. **Brand names are invariant:** `MathKAA`, `KAAOray`, `KAASabaq`, `KAALab`, `KAADoska`, `KAABaha`, `KAASınaw` keep their exact `KAA*` prefix across all 3 languages.
2. **Karakalpak alphabet integrity:** Always use proper Unicode letters:
   - `Á` (`\u00C1`), `á` (`\u00E1`)
   - `Ó` (`\u00D3`), `ó` (`\u00F3`)
   - `Ú` (`\u00DA`), `ú` (`\u00FA`)
   - `Ǵ` (`\u01F4`), `ǵ` (`\u01F5`)
   - `Ń` (`\u0143`), `ń` (`\u0144`)
   - `Í` (`\u00CD`), `ı` (`\u0131`)
3. **Iframe Lesson/Game Language Sync:** Opening any external HTML lesson or game appends `?lang=${state.lang}` and sends `postMessage({ type: "setLang", lang: state.lang }, "*")` on `onload` and whenever `setLanguage()` is called.
4. **State Preservation:** Switching `KAA | UZ | RU` must never reset `VisualLabs.state.params`, `EBoard` drawings, or `KAAOray` graph showcase controls.
