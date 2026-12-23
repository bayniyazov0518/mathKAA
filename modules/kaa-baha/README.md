# KAABaha

- **ID:** `diagnostics`
- **Status:** `active`
- **Group:** `core`
- **Component:** `section-diagnostics`
- **KAA:** Diagnostika hám bahalaw — Qátelik sebebin kórsetetuǵın diagnostika hám bahalaw quralları
- **UZ:** Diagnostika va baholash — Xato sababini ko‘rsatadigan diagnostika va baholash vositalari
- **RU:** Диагностика и оценивание — Диагностика с разбором ошибок и инструменты оценивания

## Architecture
`#section-diagnostics` has two tabs:

- **Diagnostika:** `diagnostics.js` asks the questions of `content/diagnostics.json` (generated into `diagnostics-bank.js`), names the cause of each wrong answer, draws both answers and sums the result up by skill. Results are kept in `mathkaa.diagnostics.v1`. The older `vm_diag_history` is shown and never rewritten.
- **Bahalaw:** `professional.mjs` is the teacher's grading workspace (`mathkaa.kaabaha.v1`).
