# KAAKlass

- **ID:** `live`
- **Status:** `active`
- **Component:** `section-live`

The teacher's workplace: classes, giving tasks, who did what. Stage 1 works without a server.

| File | What it does |
|---|---|
| `task-code.js` | Task codes, test links and deadlines. No page access |
| `klass.js` | All views, saved data, opening a task |
| `klass.css` | Styles, built on `styles/tokens.css` |

Texts are in `locales/*.json` under `klass`.

## Links and codes

- `#klass=XXXX-XXXX`: a lesson, lab or game. The 8 characters hold a 22-bit hash of the material (`type:id`), the deadline (days from 2026-01-01) and a check for typing mistakes. **Changing a material's ID breaks codes already given out.** `tests/static.mjs` checks that no two materials share a hash.
- `#klass-test=…`: a whole KAASınaw test, compressed. At most 3800 characters, because messengers cut longer messages. Pictures rarely fit.
- `#klass-task=…`: a lesson, lab or game with files (`type`, `ref`, `day`, `files`), compressed.
- `#kod`: the page where a student enters a code.

Files are links, at most five, and only to the hosts in `FILE_HOSTS` (`task-code.js`): anyone can write a task link, so it must not send pupils to an arbitrary site.

Everything in a link is untrusted. A code can only name a material from the platform's own lists, and a test must pass the KAASınaw model.

## Saved data

- `mathkaa.kaaklass.v1`: classes, student names, tasks, marks (the teacher's own work).
- `mathkaa.kaaklass.student.v1`: profile name and the last 20 tasks opened in this browser.

Both are validated when read, because a backup file can put anything there.

## Limits of stage 1

Results do not arrive by themselves, attempts are counted in one browser only, and answers can be decoded from a test link. A server (stage 2) is needed for all three.
