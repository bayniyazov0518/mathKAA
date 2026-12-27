# KAAOray

- **ID:** `home`
- **Status:** `active`
- **Group:** `core`
- **Component:** `section-home`
- **KAA:** Bas bet — Interaktiv dashboard, real statistika hám tez kiriw
- **UZ:** Bosh sahifa — Interaktiv dashboard, real statistika va tezkor kirish
- **RU:** Главная — Интерактивный дашборд, статистика и быстрый доступ

## Architecture
Implemented via `core/dashboard.js` and `#section-home` in `index.html`.

- `circle-board.js`: the Circle Board at the top. `measure()` does the mathematics, tested in `tests/circle-board.mjs`.
- `hero-explorer.js`, `challenge-engine.js`: the model and the question of the day at the bottom.
- `hero-controller.js`: starts all of them.
