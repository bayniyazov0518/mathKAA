# KAASabaq (`v0.4.0` Universal Lesson Engine + Legacy Archive)

- **ID:** `lessons`
- **Status:** `active`
- **Group:** `core`
- **Component:** `section-lessons` (`#kaasabaqV040Catalog`, `#kaasabaqPlayerOverlay`, legacy `#hierarchyCatalogView` / `#allCatalogView` + `#iframeLessonOverlay`)
- **KAA:** Interaktiv sabaqlar — 5–11-klass sabaqları, slaydlar hám 45 minutlıq scenariyler
- **UZ:** Interaktiv darslar — 5–11-sinf darslari, slaydlar va 45 daqiqalik ssenariylar
- **RU:** Интерактивные уроки — Уроки 5–11 классов, слайды и сценарии 45 минут

## Architecture (`SAB-009` Public Engine Release)

- **Universal Lesson Engine v0.4.0:** Powered by `sabaq-v040.mjs`, `sabaq-v040.css`, `engine/*.mjs`, `models/*.mjs`, `data/LESSON_SCHEMA.json`, and `data/MODEL_REGISTRY.json` (`24` registered model specifications, `7` runtime model modules, `KAA`/`UZ`/`RU` localization, native MathML stacked fractions/mixed numbers).
- **Publication Rights Gate:** Textbook-derived Grade 5 Part 1 lesson content (`6` chapters, `37` topics, `529` slides) remains excluded from this public repository until formal textbook reproduction/publication rights clearance is obtained (`manifest.json` -> `rightsStatus: "restricted_textbook_content_excluded_pending_clearance"`). When `manifest.lessons` is empty, the catalog displays zero HTTP 404 errors and shows the localized publication-rights notice.
- **Platform Storage & Security:** Uses `window.MathKAAStorage` (`core/storage.js`) for progress persistence (`mathkaa.sab003.preview.lastLesson`, `mathkaa.sab002.preview.v1.<topicId>`); `private-storage.js` is excluded and never loaded.
- **Trusted Module Bridge (`window.MathKAALessonHostV1`):** Implemented in `host-adapter.mjs` for `KAADoska`, `KAAQural`, and `KAALab` (validating active registry entries and resource IDs without spoofing QR IDs or bypassing `KAADoskaQuralBridge`), suspending `#kaasabaqPlayerOverlay` and restoring exact `lessonId`, `slideId`, `locale`, `theme`, `modelState`, and `reveal` via `#kaasabaqReturnBanner`.
- **Legacy Preservation:** Preserves `generator.js`, `exporter.js`, and all `20` legacy HTML lessons under `lessons/` via archive tabs and `#iframeLessonOverlay` (shared safely with `KAAOyın`).
