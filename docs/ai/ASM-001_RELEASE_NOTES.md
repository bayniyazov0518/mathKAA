# ASM-001 release notes

Open MathKAA over HTTP and choose KAASınaw or KAABaha from the existing navigation. These notes cover the ASM-001 release pull request and its two professional workspaces.

## KAASınaw

- Build assessments for grades 5–11, edit the question bank, and use practice or timed exam mode. Eight question types cover single and multiple choice, true/false, numbers, fractions, fill-in, ordered coordinates and open responses.
- Save and resume attempts and get automatic scores for supported answers. Open responses wait for teacher review. Returning to the saved result can show a teacher's update without reloading the whole page.
- Export and import versioned test packages. Repeating an identical import keeps one definition. If an imported revision uses the ID of a different saved test, the revision receives its own ID.
- The legacy four-game launcher retains its original entry points and all five game files.

## KAABaha

- Calculate quick grades, create and select grading scales, score weighted rubrics, evaluate written work and review open KAASınaw answers. Example thresholds are editable and are provided for illustration.
- Save a gradebook with the evaluated points, feedback and grading settings. Pending answers display the automatic subtotal and withhold the final percentage and grade.
- Export and restore gradebook JSON. Restore adds new records and keeps existing IDs and grades for the same attempt revision. The original quiz, Bloom breakdown and history remain available via Diagnostics.

## Compatibility and review

Both workspaces use the existing browser origin and require HTTP to load their JavaScript modules. Direct-file preview keeps the legacy activities available. The [final QA and known limitations](ASM-001_FINAL_QA.md) cover browser verification, storage recovery, FND-003 and scope boundaries. [Antigravity handoff](ANTIGRAVITY_HANDOFF.md) records the release-review procedure.
