# KAAPikir 3.0.0 Professional

**QURAL-MOD-004 / QR-030 · MathKAA · Bayniyazov Abdikadir**

KAAPikir lets teachers create a classroom survey and use the results to teach statistics in grades 5–11.

- Edit the title, question and 2–12 color-coded answers. Create a survey from scratch or from an editable example, enter votes directly or with step buttons, and save, duplicate or reopen a survey.
- Use vertical bars, horizontal bars, pie, doughnut or frequency table. The display includes total, minimum, maximum, tied modes, selected-category difference and formulas. Chart controls include grid lines and count and percentage labels.
- In multiple-answer mode, the chart uses selection shares. Enter the respondent count explicitly to see percentages of respondents, which can add up to more than 100%.
- Save comparison snapshots. Renaming or reordering an option retains its identity. A missing option is shown separately from a recorded zero.
- Download SVG, PNG, Unicode CSV or versioned JSON. Import validated survey JSON or print results. The tool supports KAA, UZ and RU, light and dark themes, fullscreen and offline use from a local checkout.
- In supported hosted contexts, send one chart image to the active KAADoska page through Bridge v1. One board undo removes it.

Valid v2 editor text is copied into the new library and the original keys are retained. The old tool only persisted question and option text, so legacy vote counts were unavailable. Legacy drafts with fewer than two or more than twelve answers or with labels exceeding the new limits remain in their original storage keys.

Counts are limited to 0–1,000,000 per option. The local library supports up to 50 surveys and 24 snapshots per survey. Use JSON to transfer or back up results. For offline use, open the HTML from a local checkout. Keep its four JavaScript files and stylesheet next to it and preserve the relative path to `core/storage.js`.

[Local QA](QR-030_QA_REPORT.md) · [Antigravity handoff](QR-030_ANTIGRAVITY_HANDOFF.md)
