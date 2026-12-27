# KAAKlass

- **ID:** `live`
- **Status:** `active`
- **Component:** `section-live`

The teacher's workplace: classes, giving tasks, who did what. It works without a server (stage 1). When `core/klass-server-config.js` has an address, a signed-in teacher's classes live on the server (stage 2, `klass-server/`).

| File | What it does |
|---|---|
| `task-code.js` | Task codes, test links and deadlines. No page access |
| `klass.js` | All views, saved data, opening a task. Server classes are given the same shape as local ones (`toClass`) and marked `remote` |
| `server.js` | Requests, session, password key, results waiting for the internet. `window.KAAKlassServer` is `null` without a server |
| `account.js` | Sign-in, sign-up, profile and password pages |
| `sheets.js` | Worksheets: writing one, a student's copy with autosave, the teacher's review |
| `avatars.js` | The 12 profile icons |
| `klass.css` | Styles, built on `styles/tokens.css` |

Texts are in `locales/*.json` under `klass`.

## Links and codes

- `#klass=XXXX-XXXX`: a lesson, lab or game. The 8 characters hold a 22-bit hash of the material (`type:id`), the deadline (days from 2026-01-01) and a check for typing mistakes. **Changing a material's ID breaks codes already given out.** `tests/static.mjs` checks that no two materials share a hash.
- `#klass-test=…`: a whole KAASınaw test, compressed. At most 3800 characters, because messengers cut longer messages. Pictures rarely fit.
- `#klass-test=…` with KAASat questions holds only their IDs (`sat`: `id`, `set`, `ids`). The student's page takes the questions from `modules/kaa-sat/app/questions.json`, so the link stays short enough for a QR code. **Changing a question's ID or a set's `ref` breaks links already given out.**
- `#klass-result=…`: what a student sends back from a class without a server: `ref` of the test, name, time, attempt number and the answers. It carries no score. The teacher's page scores the answers with its own copy of the test, shows them, and writes the mark only when the teacher saves it. A student can still type another name or copy a classmate's answers.
- `#klass-task=…`: a lesson, lab or game with files (`type`, `ref`, `day`, `files`), compressed.
- `#klass=XXXXXX`: a class on the server. Tasks there have no code or link: accepted members find them on their own page, and the server gives them to nobody else. Six characters, so the length tells it from the code above.
- `#kod`: the page where a student enters a code.

Files are links, at most five, and only to the hosts in `FILE_HOSTS` (`task-code.js`): anyone can write a task link, so it must not send pupils to an arbitrary site.

Everything in a link is untrusted. A code can only name a material from the platform's own lists, and a test must pass the KAASınaw model.

## Saved data

- `mathkaa.kaaklass.v1`: classes, student names, tasks, marks (the teacher's own work).
- `mathkaa.kaaklass.student.v1`: profile name and the last 20 tasks opened in this browser.

- `mathkaa.kaaklass.names.v1`: real names a teacher wrote next to profile names; never sent.
- `mathkaa.kaaklass.outbox.v1`: results not sent yet.
- `mathkaa.kaaklass.sheets.v1`: worksheets the teacher has written (the teacher's own work).
- `mathkaa.kaaklass.drafts.v1`: worksheet answers the server does not have yet, by student and task.
- `mathkaa.session.v1`: the sign-in. In `sessionStorage` unless the person asks to stay signed in; never in a backup file.

All are validated when read, because a backup file can put anything there.

## Server tests

The student gets a sealed copy (`klass-server-CODE` as its ID) with placeholder answers. KAASınaw must not score it: `finish()` passes the attempt to `KAAKlass.submitTest`.

## KAASat questions

`sat` is a choice in the wizard only. `modules/kaa-sat/tasks.mjs` turns the chosen questions into a KAASınaw test, and the task is saved as a `test` in both kinds of class, so attempts, scoring and results need nothing new.

## Worksheets

A worksheet (type `sheet`, server classes only) is up to 30 exercises with typed answers. `task-code.js` holds the rules both the page and the server check. Each student has one row in `copies`: `draft`, `sent`, or `back`. Handing in goes through the outbox like a test, so it survives a lost connection. A `sent` copy is closed and has a row in `results`; giving it back deletes that row and the mark. Typing is saved in the browser at once and on the server every 10 seconds, because the free plan counts writes.

## Without a server

Results do not arrive by themselves: after a test the student sends a result link. Attempts are counted in one browser only, and answers can be decoded from a test link. The server solves all three.
