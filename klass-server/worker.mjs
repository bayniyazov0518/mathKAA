/**
 * KAAKlass server: accounts, classes, tasks and results. Runs unchanged on Cloudflare Workers
 * with D1 and on a teacher's own computer (dev.mjs).
 *
 * Rules every route keeps:
 *   - a teacher reaches only their own classes, a student only their own results;
 *   - no email, surname, phone or real pupil name is accepted or stored;
 *   - everything in a request is untrusted, and SQL always gets values as parameters.
 */
import "./window.mjs";
import "../modules/kaa-klass/task-code.js";
import "../modules/kaa-oray/circle-board.js";
import { ApiError } from "./errors.mjs";
import { googleSub, hmac, randomHex, sameText, sha256 } from "./identity.mjs";
import { answerKey, grade, sealTest, usableTest } from "./tests-on-server.mjs";

const { fileUrl, validDay, validFiles, validSheet, plainSheet, validSheetAnswers, filledIn } = globalThis.window.KAAKlassCode;

const MAX_BODY = 400 * 1024;
const MINUTE = 60000;
const DAY = 86400000;
const LIMITS = { classes: 100, members: 100, tasks: 500, memberships: 30, attempts: 50, results: 3000 };
const ICONS = ["circle", "triangle", "square", "pentagon", "hexagon", "star", "cube", "pi", "plus", "percent", "infinity", "root"];
// No I, L, O or U: they are easy to mix up when read from a board.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE = /^[0-9A-HJKMNP-TV-Z]{6}$/;

/* ---------- Checking input ---------- */
const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const need = (condition, key = "badRequest", status = 400) => { if (!condition) throw new ApiError(status, key); };

const tidy = value => (typeof value === "string" ? value.normalize("NFC").trim().replace(/\s+/g, " ") : "");
function profileName(value) {
  const name = tidy(value);
  need(name.length >= 2 && name.length <= 30 && /^[\p{L}\p{M}\p{N} .'’ʻʼ_-]+$/u.test(name), "badProfileName");
  return name;
}
const nameKey = name => name.toLowerCase();
const profileIcon = value => { need(ICONS.includes(value), "badIcon"); return value; };
function className(value) {
  const name = tidy(value);
  need(name.length >= 1 && name.length <= 60 && !/\p{C}/u.test(name), "badName");
  return name;
}
const classGrade = value => { need(value === null || (Number.isInteger(value) && value >= 5 && value <= 11)); return value; };
const passwordKey = value => { need(typeof value === "string" && /^[0-9a-f]{64}$/.test(value)); return value; };
const loginText = value => { need(typeof value === "string" && /^[A-Za-z]{2,12}\d{2,6}$/.test(value), "badLogin", 401); return value.toLowerCase(); };
const reminder = value => { const text = tidy(value); need(text.length >= 2 && text.length <= 60 && !/\p{C}/u.test(text), "badHint"); return text; };
const isTitle = value => (typeof value === "string" && value !== "" && value.length <= 200) ||
  (isRecord(value) && Object.keys(value).length === 3 &&
    ["kaa", "uz", "ru"].every(key => typeof value[key] === "string" && value[key].length <= 200));

/* ---------- Limits on repeated requests ---------- */
async function hit(env, key, limit, period) {
  const now = Date.now();
  const id = await hmac(env, `hit:${key}`);
  const { count } = await env.DB.prepare(`INSERT INTO hits (key, count, expires_at) VALUES (?1, 1, ?2)
    ON CONFLICT (key) DO UPDATE SET count = CASE WHEN expires_at <= ?3 THEN 1 ELSE count + 1 END,
    expires_at = CASE WHEN expires_at <= ?3 THEN ?2 ELSE expires_at END RETURNING count`).bind(id, now + period, now).first();
  need(count <= limit, "tooMany", 429);
}
const forget = async (env, key) => env.DB.prepare("DELETE FROM hits WHERE key = ?").bind(await hmac(env, `hit:${key}`)).run();

// One home or phone gets a whole /64, so counting full IPv6 addresses would not limit anything.
function network(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const all = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return all.slice(0, 4).map(part => part.toLowerCase().replace(/^0+(?=.)/, "")).join(":");
}

/* ---------- Accounts ---------- */
const publicUser = (env, user) => ({
  id: user.id, role: user.role, name: user.name, icon: user.icon, login: user.login,
  google: user.google_sub !== null, mustChange: user.must_change === 1, admin: isAdmin(env, user)
});
// The list lives in the server settings. Nobody becomes an administrator by choosing a role.
const isAdmin = (env, user) => user.google_sub !== null &&
  String(env.ADMIN_SUBS ?? "").split(",").map(item => item.trim()).filter(Boolean).includes(user.google_sub);

async function openSession(env, user, remember) {
  const token = randomHex(32);
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256(token), user.id, Date.now() + (remember === true ? 60 * DAY : DAY / 2)).run();
  return { token, user: publicUser(env, user) };
}
async function sessionUser(ctx) {
  const match = /^Bearer ([0-9a-f]{64})$/.exec(ctx.request.headers.get("Authorization") ?? "");
  if (!match) return null;
  ctx.tokenHash = await sha256(match[1]);
  return ctx.env.DB.prepare(`SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?`).bind(ctx.tokenHash, Date.now()).first();
}
async function signedIn(ctx, role) {
  const user = await sessionUser(ctx);
  need(user, "signIn", 401);
  // After a temporary password nothing else opens until a new one is set.
  need(user.must_change === 0, "changePassword", 403);
  need(!role || user.role === role, "wrongRole", 403);
  return user;
}
const userById = (env, id) => env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
const keyHash = (env, login, key) => hmac(env, `password:${login}:${key}`);
const isTaken = error => /UNIQUE constraint failed/i.test(String(error?.message) + String(error?.cause?.message ?? ""));

const CYRILLIC = Object.fromEntries(Object.entries({
  а: "a", ә: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "q",
  л: "l", м: "m", н: "n", ң: "n", о: "o", ө: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ү: "u", ў: "w", ф: "f", х: "x",
  ҳ: "h", ц: "c", ч: "ch", ш: "sh", щ: "sh", ы: "i", э: "e", ю: "yu", я: "ya"
}));
function loginBase(name) {
  const latin = Array.from(name.toLowerCase(), char => CYRILLIC[char] ?? char).join("")
    .replace(/ı/g, "i").normalize("NFD").split(" ")[0].replace(/[^a-z]/g, "").slice(0, 12);
  return latin.length >= 2 ? latin[0].toUpperCase() + latin.slice(1) : "Oqiwshi";
}

async function suggestLogin({ env, request, body }) {
  await hit(env, `suggest:${network(request)}`, 120, 60 * MINUTE);
  const base = loginBase(profileName(body.name));
  for (let digits = 2; digits <= 6; digits++) {
    const tries = Array.from(crypto.getRandomValues(new Uint32Array(6)), value => base + String(value % 10 ** digits).padStart(digits, "0"));
    const { results } = await env.DB.prepare(`SELECT login FROM users WHERE login IN (${tries.map(() => "?").join(", ")})`).bind(...tries).all();
    const used = new Set(results.map(row => row.login.toLowerCase()));
    const free = tries.find(login => !used.has(login.toLowerCase()));
    if (free) return { login: free };
  }
  throw new ApiError(503, "failed");
}

async function signUp({ env, request, body }) {
  const [name, icon, hint] = [profileName(body.name), profileIcon(body.icon), reminder(body.hint)];
  const [login, key] = [loginText(body.login), passwordKey(body.key)];
  // A whole class may sign up from one school address.
  await hit(env, `signup:${network(request)}`, 60, 60 * MINUTE);
  const user = {
    id: randomHex(12), role: "student", name, icon, google_sub: null, login: body.login,
    key_hash: await keyHash(env, login, key), hint, must_change: 0
  };
  await addUser(env, user, "loginTaken");
  return openSession(env, user, body.remember);
}
async function addUser(env, user, takenKey) {
  try {
    await env.DB.prepare(`INSERT INTO users (id, role, name, icon, google_sub, login, key_hash, hint, must_change, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(user.id, user.role, user.name, user.icon, user.google_sub, user.login, user.key_hash, user.hint, user.must_change, Date.now()).run();
  } catch (error) {
    if (isTaken(error)) throw new ApiError(409, takenKey);
    throw error;
  }
}

async function logIn({ env, request, body }) {
  const [login, key] = [loginText(body.login), passwordKey(body.key)];
  const ip = network(request);
  await hit(env, `login-ip:${ip}`, 300, 15 * MINUTE);
  await hit(env, `login:${login}`, 50, 15 * MINUTE);
  await hit(env, `login:${login}:${ip}`, 10, 15 * MINUTE);
  const user = await env.DB.prepare("SELECT * FROM users WHERE login = ?").bind(login).first();
  const given = await keyHash(env, login, key);
  need(user?.key_hash && sameText(user.key_hash, given), "badLogin", 401);
  await forget(env, `login:${login}:${ip}`);
  return openSession(env, user, body.remember);
}

async function readHint({ env, request, body }) {
  const login = loginText(body.login);
  await hit(env, `hint:${network(request)}`, 30, 15 * MINUTE);
  const user = await env.DB.prepare("SELECT hint FROM users WHERE login = ?").bind(login).first();
  return { hint: user?.hint ?? "" };
}

async function googleSignIn(ctx) {
  await hit(ctx.env, `google:${network(ctx.request)}`, 120, 15 * MINUTE);
  return signInAs(ctx, await googleSub(ctx.env, ctx.body.credential));
}
// Only for trying things out on one's own computer: both the setting and the address are checked.
async function devSignIn(ctx) {
  const { hostname } = new URL(ctx.request.url);
  need(ctx.env.DEV_LOGIN === "1" && ["localhost", "127.0.0.1"].includes(hostname), "notFound", 404);
  need(typeof ctx.body.account === "string" && /^[a-z0-9]{1,20}$/.test(ctx.body.account));
  return signInAs(ctx, `dev-${ctx.body.account}`);
}
async function signInAs({ env, body }, sub) {
  let user = await env.DB.prepare("SELECT * FROM users WHERE google_sub = ?").bind(sub).first();
  if (!user) {
    if (body.profile === undefined) return { needProfile: true };
    need(isRecord(body.profile) && ["teacher", "student"].includes(body.profile.role));
    user = {
      id: randomHex(12), role: body.profile.role, name: profileName(body.profile.name), icon: profileIcon(body.profile.icon),
      google_sub: sub, login: null, key_hash: null, hint: "", must_change: 0
    };
    await addUser(env, user, "failed");
  }
  return openSession(env, user, body.remember);
}

async function me(ctx) {
  const user = await sessionUser(ctx);
  need(user, "signIn", 401);
  return { user: publicUser(ctx.env, user) };
}
async function editProfile(ctx) {
  const { env, body } = ctx;
  const user = await signedIn(ctx);
  const [name, icon] = [profileName(body.name), profileIcon(body.icon)];
  try {
    await env.DB.batch([
      env.DB.prepare("UPDATE members SET name_key = ? WHERE user_id = ?").bind(nameKey(name), user.id),
      env.DB.prepare("UPDATE users SET name = ?, icon = ? WHERE id = ?").bind(name, icon, user.id)
    ]);
  } catch (error) {
    if (isTaken(error)) throw new ApiError(409, "nameTaken");
    throw error;
  }
  return { user: publicUser(env, await userById(env, user.id)) };
}
async function changePassword(ctx) {
  const { env, body } = ctx;
  const user = await sessionUser(ctx);
  need(user, "signIn", 401);
  need(user.login, "badRequest");
  const login = user.login.toLowerCase();
  await hit(env, `password:${user.id}`, 10, 15 * MINUTE);
  need(sameText(user.key_hash, await keyHash(env, login, passwordKey(body.oldKey))), "badPassword", 403);
  const next = await keyHash(env, login, passwordKey(body.newKey));
  need(next !== user.key_hash, "samePassword");
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET key_hash = ?, hint = ?, must_change = 0 WHERE id = ?").bind(next, reminder(body.hint), user.id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?").bind(user.id, ctx.tokenHash)
  ]);
  return { user: publicUser(env, await userById(env, user.id)) };
}
async function logOut(ctx) {
  const user = await sessionUser(ctx);
  if (user) await ctx.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(ctx.tokenHash).run();
  return {};
}
// Classes, tasks, memberships and results go with the account.
async function deleteAccount(ctx) {
  const user = await sessionUser(ctx);
  need(user, "signIn", 401);
  await ctx.env.DB.prepare("DELETE FROM users WHERE id = ?").bind(user.id).run();
  return {};
}
async function resetPassword(ctx) {
  const { env, body } = ctx;
  const admin = await signedIn(ctx);
  need(isAdmin(env, admin), "notFound", 404);
  const login = loginText(body.login);
  const user = await env.DB.prepare("SELECT id, name, icon, role FROM users WHERE login = ?").bind(login).first();
  need(user, "noSuchLogin", 404);
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET key_hash = ?, must_change = 1 WHERE id = ?").bind(await keyHash(env, login, passwordKey(body.key)), user.id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id)
  ]);
  return { name: user.name, icon: user.icon };
}

/* ---------- Codes ---------- */
function randomCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), byte => ALPHABET[byte % 32]).join("");
}
async function freeCode(env) {
  for (let i = 0; i < 10; i++) {
    const code = randomCode();
    const used = await env.DB.prepare("SELECT 1 AS used FROM classes WHERE code = ?1 UNION ALL SELECT 1 FROM tasks WHERE code = ?1").bind(code).first();
    if (!used) return code;
  }
  throw new ApiError(503, "failed");
}
const publicTask = row => ({
  code: row.code, type: row.type, ref: row.ref, title: JSON.parse(row.title), day: row.day,
  attempts: row.attempts, files: JSON.parse(row.files), createdAt: row.created_at
});

// Only a class has a code people type or open by link. Its tasks appear to its members.
async function openCode({ env, request, params: [code] }) {
  await hit(env, `code:${network(request)}`, 300, 10 * MINUTE);
  const item = await env.DB.prepare(`SELECT classes.name, classes.grade, users.name AS teacher, users.icon AS icon FROM classes
    JOIN users ON users.id = classes.teacher_id WHERE classes.code = ? AND classes.archived = 0`).bind(code).first();
  need(item, "badCode", 404);
  return { kind: "class", class: { code, ...item } };
}

/* ---------- Teacher: classes ---------- */
const ACTIVE_FROM = () => Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / DAY); // A day of slack for time zones.
const classRow = row => ({
  id: row.id, name: row.name, grade: row.grade, archived: row.archived === 1, code: row.code, createdAt: row.created_at,
  members: row.members, waiting: row.waiting, activeTasks: row.active_tasks
});
const CLASS_QUERY = `SELECT classes.*,
  (SELECT COUNT(*) FROM members WHERE class_id = classes.id AND approved = 1) AS members,
  (SELECT COUNT(*) FROM members WHERE class_id = classes.id AND approved = 0) AS waiting,
  (SELECT COUNT(*) FROM tasks WHERE class_id = classes.id AND (day IS NULL OR day >= ?1)) AS active_tasks
  FROM classes WHERE teacher_id = ?2`;

// Password accounts cannot see other people's results: a teacher signs in with Google.
async function teacher(ctx) {
  const user = await signedIn(ctx, "teacher");
  need(user.google_sub !== null, "wrongRole", 403);
  return user;
}
async function ownClass(ctx, id = ctx.params[0]) {
  const user = await teacher(ctx);
  const item = await ctx.env.DB.prepare(`${CLASS_QUERY} AND id = ?3`).bind(ACTIVE_FROM(), user.id, id).first();
  need(item, "notFound", 404);
  return item;
}
async function ownTask(ctx) {
  const user = await teacher(ctx);
  const task = await ctx.env.DB.prepare(`SELECT tasks.* FROM tasks JOIN classes ON classes.id = tasks.class_id
    WHERE tasks.code = ? AND classes.teacher_id = ?`).bind(ctx.params[0], user.id).first();
  need(task, "notFound", 404);
  return task;
}

// A task opens for the class's teacher and for students the teacher has accepted.
async function memberTask(ctx, user) {
  const task = await ctx.env.DB.prepare(`SELECT tasks.* FROM tasks JOIN classes ON classes.id = tasks.class_id
    JOIN members ON members.class_id = tasks.class_id AND members.user_id = ? AND members.approved = 1
    WHERE tasks.code = ? AND classes.archived = 0`).bind(user.id, ctx.params[0]).first();
  need(task, "notFound", 404);
  return task;
}
async function readTask(ctx) {
  const user = await signedIn(ctx);
  const task = await (user.role === "teacher" ? ownTask(ctx) : memberTask(ctx, user));
  // The sealed test goes out as stored text: parsing a test with pictures would cost time for nothing.
  return new RawJson(`{"task":${JSON.stringify(publicTask(task))},"test":${task.sealed ?? "null"}}`);
}

async function listClasses(ctx) {
  const user = await teacher(ctx);
  const { results } = await ctx.env.DB.prepare(`${CLASS_QUERY} ORDER BY created_at DESC`).bind(ACTIVE_FROM(), user.id).all();
  return { classes: results.map(classRow) };
}
async function createClass(ctx) {
  const { env, body } = ctx;
  const user = await teacher(ctx);
  const [id, name, level] = [randomHex(12), className(body.name), classGrade(body.grade ?? null)];
  const { meta } = await env.DB.prepare(`INSERT INTO classes (id, teacher_id, name, grade, archived, code, created_at)
    SELECT ?1, ?2, ?3, ?4, 0, ?5, ?6 WHERE (SELECT COUNT(*) FROM classes WHERE teacher_id = ?2) < ?7`)
    .bind(id, user.id, name, level, await freeCode(env), Date.now(), LIMITS.classes).run();
  need(meta.changes === 1, "limitReached", 409);
  return { id };
}
const membersQuery = (env, id) => env.DB.prepare(`SELECT users.id, users.name, users.icon, members.approved FROM members
  JOIN users ON users.id = members.user_id WHERE members.class_id = ? ORDER BY members.name_key`).bind(id);
const memberRow = row => ({ id: row.id, name: row.name, icon: row.icon, approved: row.approved === 1 });
// An open page asks this again and again, so it reads much less than the whole class.
async function readMembers(ctx) {
  const user = await teacher(ctx);
  const item = await ctx.env.DB.prepare("SELECT id FROM classes WHERE id = ? AND teacher_id = ?").bind(ctx.params[0], user.id).first();
  need(item, "notFound", 404);
  return { members: (await membersQuery(ctx.env, item.id).all()).results.map(memberRow) };
}
async function readClass(ctx) {
  const item = await ownClass(ctx);
  const [members, tasks] = await ctx.env.DB.batch([
    membersQuery(ctx.env, item.id),
    ctx.env.DB.prepare(`SELECT code, type, ref, title, day, attempts, files, tasks.created_at,
      (SELECT COUNT(*) FROM members WHERE class_id = tasks.class_id AND approved = 1 AND (
        EXISTS (SELECT 1 FROM results WHERE task_code = tasks.code AND user_id = members.user_id) OR
        EXISTS (SELECT 1 FROM marks WHERE task_code = tasks.code AND user_id = members.user_id))) AS done,
      (SELECT COUNT(DISTINCT who) FROM results WHERE task_code = tasks.code AND NOT EXISTS (
        SELECT 1 FROM members WHERE class_id = tasks.class_id AND approved = 1 AND user_id = results.user_id)) AS others
      FROM tasks WHERE class_id = ? ORDER BY tasks.created_at`).bind(item.id)
  ]);
  return {
    class: classRow(item),
    members: members.results.map(memberRow),
    tasks: tasks.results.map(row => ({ ...publicTask(row), done: row.done, others: row.others }))
  };
}
async function editClass(ctx) {
  const { env, body } = ctx;
  const item = await ownClass(ctx);
  const name = body.name === undefined ? item.name : className(body.name);
  const level = body.grade === undefined ? item.grade : classGrade(body.grade);
  need(body.archived === undefined || typeof body.archived === "boolean");
  await env.DB.prepare("UPDATE classes SET name = ?, grade = ?, archived = ?, code = ? WHERE id = ?")
    .bind(name, level, body.archived === undefined ? item.archived : Number(body.archived),
      body.newCode === true ? await freeCode(env) : item.code, item.id).run();
  return {};
}
async function deleteClass(ctx) {
  const item = await ownClass(ctx);
  await ctx.env.DB.prepare("DELETE FROM classes WHERE id = ?").bind(item.id).run();
  return {};
}
async function approveMember(ctx) {
  const item = await ownClass(ctx);
  const { meta } = await ctx.env.DB.prepare(`UPDATE members SET approved = 1 WHERE class_id = ?1 AND user_id = ?2
    AND (SELECT COUNT(*) FROM members WHERE class_id = ?1 AND approved = 1) < ?3`).bind(item.id, ctx.params[1], LIMITS.members).run();
  need(meta.changes === 1, "limitReached", 409);
  return {};
}
// The student's results in this class go too, as the page tells the teacher.
async function removeMember(ctx) {
  const { env, params } = ctx;
  const item = await ownClass(ctx);
  const inClass = "user_id = ? AND task_code IN (SELECT code FROM tasks WHERE class_id = ?)";
  await env.DB.batch([
    env.DB.prepare("DELETE FROM members WHERE class_id = ? AND user_id = ?").bind(item.id, params[1]),
    env.DB.prepare(`DELETE FROM results WHERE ${inClass}`).bind(params[1], item.id),
    env.DB.prepare(`DELETE FROM marks WHERE ${inClass}`).bind(params[1], item.id),
    env.DB.prepare(`DELETE FROM copies WHERE ${inClass}`).bind(params[1], item.id)
  ]);
  return {};
}

/* ---------- Teacher: tasks and results ---------- */
async function createTask(ctx) {
  const { env, body } = ctx;
  const item = await ownClass(ctx);
  need(["lesson", "lab", "game", "test", "sheet"].includes(body.type) && isTitle(body.title) && validDay(body.day) &&
    Number.isInteger(body.attempts) && body.attempts >= 0 && body.attempts <= 10);
  need(validFiles(body.files) && body.files.every(file => file.name.length <= 80 && fileUrl(file.url)), "badFile");
  const code = await freeCode(env);
  let [ref, sealed, key] = [body.ref, null, null];
  if (body.type === "test") {
    need(usableTest(body.test), "badTest");
    ref = `klass-server-${code}`;
    sealed = JSON.stringify(sealTest(body.test, ref));
    key = JSON.stringify(answerKey(body.test));
  } else need(typeof ref === "string" && /^[\w.-]{1,80}$/.test(ref) && body.attempts === 0);
  if (body.type === "sheet") {
    need(validSheet(body.sheet), "badSheet");
    sealed = JSON.stringify(plainSheet(body.sheet));
  }
  const files = body.files.map(({ name, url }) => ({ name, url }));
  const { meta } = await env.DB.prepare(`INSERT INTO tasks (code, class_id, type, ref, title, day, attempts, files, sealed, answer_key, created_at)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11 WHERE (SELECT COUNT(*) FROM tasks WHERE class_id = ?2) < ?12`)
    .bind(code, item.id, body.type, ref, JSON.stringify(body.title), body.day, body.attempts, JSON.stringify(files), sealed, key, Date.now(), LIMITS.tasks).run();
  need(meta.changes === 1, "limitReached", 409);
  return { code };
}
async function deleteTask(ctx) {
  const task = await ownTask(ctx);
  await ctx.env.DB.prepare("DELETE FROM tasks WHERE code = ?").bind(task.code).run();
  return {};
}
async function readResults(ctx) {
  const { env } = ctx;
  const task = await ownTask(ctx);
  const [results, marks, copies] = await env.DB.batch([
    env.DB.prepare(`SELECT id, who, user_id, name, icon, score, items, created_at FROM results WHERE task_code = ? ORDER BY created_at LIMIT ${LIMITS.results}`).bind(task.code),
    env.DB.prepare("SELECT who, score FROM marks WHERE task_code = ?").bind(task.code),
    env.DB.prepare("SELECT user_id, filled, state, updated_at FROM copies WHERE task_code = ?").bind(task.code)
  ]);
  return {
    results: results.results.map(row => ({
      id: row.id, who: row.who, userId: row.user_id, name: row.name, icon: row.icon, score: row.score,
      items: row.items === null ? null : JSON.parse(row.items), at: row.created_at
    })),
    marks: Object.fromEntries(marks.results.map(row => [row.who, row.score])),
    copies: Object.fromEntries(copies.results.map(row => [`u:${row.user_id}`, { filled: row.filled, state: row.state, at: row.updated_at }]))
  };
}
async function readAnswers(ctx) {
  const task = await ownTask(ctx);
  const result = await ctx.env.DB.prepare("SELECT responses, items FROM results WHERE id = ? AND task_code = ?").bind(ctx.params[1], task.code).first();
  need(result?.responses && task.answer_key, "notFound", 404);
  return new RawJson(`{"questions":${task.answer_key},"responses":${result.responses},"items":${result.items}}`);
}
const isWho = value => typeof value === "string" && /^u:[0-9a-f]{24}$/.test(value);
async function setMark(ctx) {
  const { env, body } = ctx;
  const task = await ownTask(ctx);
  need(isWho(body.who) && (body.score === null || (Number.isInteger(body.score) && body.score >= 0 && body.score <= 100)), "badScore");
  if (body.score === null) {
    await env.DB.prepare("DELETE FROM marks WHERE task_code = ? AND who = ?").bind(task.code, body.who).run();
    return {};
  }
  // Only somebody in this class or somebody who has sent a result can get a mark.
  const userId = body.who.slice(2);
  const known = await env.DB.prepare(`SELECT 1 AS yes FROM results WHERE task_code = ?1 AND who = ?2
    UNION ALL SELECT 1 FROM members WHERE class_id = ?3 AND user_id = ?4 AND approved = 1`).bind(task.code, body.who, task.class_id, userId).first();
  need(known, "notFound", 404);
  await env.DB.prepare(`INSERT INTO marks (task_code, who, user_id, score, created_at) VALUES (?1, ?2, ?3, ?4, ?5)
    ON CONFLICT (task_code, who) DO UPDATE SET score = ?4, created_at = ?5`).bind(task.code, body.who, userId, body.score, Date.now()).run();
  return {};
}
async function deleteResults(ctx) {
  const { env, body } = ctx;
  const task = await ownTask(ctx);
  need(isWho(body.who));
  await env.DB.batch([
    ...["results", "marks"].map(table => env.DB.prepare(`DELETE FROM ${table} WHERE task_code = ? AND who = ?`).bind(task.code, body.who)),
    env.DB.prepare("DELETE FROM copies WHERE task_code = ? AND user_id = ?").bind(task.code, body.who.slice(2))
  ]);
  return {};
}

/* ---------- Worksheets: each student's own copy ---------- */
const copyOf = (env, code, userId) => env.DB.prepare(`SELECT copies.*,
  (SELECT score FROM marks WHERE task_code = copies.task_code AND user_id = copies.user_id) AS mark
  FROM copies WHERE task_code = ? AND user_id = ?`).bind(code, userId).first();
const copyJson = (task, copy) => new RawJson(`{"sheet":${task.sealed},"answers":${copy?.answers ?? "{}"},"rest":${JSON.stringify({
  state: copy?.state ?? "draft", comment: copy?.comment ?? "", mark: copy?.mark ?? null, at: copy?.updated_at ?? null })}}`);
const isSheet = task => need(task.type === "sheet", "notFound", 404);
async function studentSheet(ctx) {
  const user = await signedIn(ctx, "student");
  const task = await memberTask(ctx, user);
  isSheet(task);
  return { user, task };
}
async function readCopy(ctx) {
  const { user, task } = await studentSheet(ctx);
  return copyJson(task, await copyOf(ctx.env, task.code, user.id));
}
// A copy the teacher already has stays as it was sent.
const keepCopy = (env, task, user, answers, state) => env.DB.prepare(`INSERT INTO copies (task_code, user_id, answers, filled, state, updated_at)
  VALUES (?1, ?2, ?3, ?4, COALESCE(?5, 'draft'), ?6) ON CONFLICT (task_code, user_id) DO UPDATE
  SET answers = ?3, filled = ?4, state = COALESCE(?5, state), updated_at = ?6 WHERE state <> 'sent'`)
  .bind(task.code, user.id, JSON.stringify(answers), filledIn(answers), state, Date.now());
async function saveCopy(ctx) {
  const { user, task } = await studentSheet(ctx);
  await hit(ctx.env, `copy:${user.id}`, 120, 10 * MINUTE);
  const { answers } = ctx.body;
  need(validSheetAnswers(answers, JSON.parse(task.sealed)), "badRequest");
  const { meta } = await keepCopy(ctx.env, task, user, answers, null).run();
  need(meta.changes === 1, "alreadySent", 409);
  return {};
}
async function studentCopy(ctx) {
  const task = await ownTask(ctx);
  isSheet(task);
  const copy = await copyOf(ctx.env, task.code, ctx.params[1]);
  need(copy, "notFound", 404);
  return { task, copy };
}
async function openCopy(ctx) {
  const { task, copy } = await studentCopy(ctx);
  return copyJson(task, copy);
}
async function reviewCopy(ctx) {
  const { env, body } = ctx;
  const { task, copy } = await studentCopy(ctx);
  need(typeof body.comment === "string" && body.comment.length <= 1000 && typeof body.back === "boolean");
  need(!body.back || copy.state === "sent", "notSentCopy", 409);
  const key = [task.code, copy.user_id];
  await env.DB.batch([
    env.DB.prepare("UPDATE copies SET comment = ?3, state = CASE WHEN ?4 = 1 THEN 'back' ELSE state END WHERE task_code = ?1 AND user_id = ?2")
      .bind(...key, body.comment.trim(), body.back ? 1 : 0),
    // Work that goes back is unfinished again.
    ...(body.back ? ["results", "marks"].map(table => env.DB.prepare(`DELETE FROM ${table} WHERE task_code = ? AND user_id = ?`).bind(...key)) : [])
  ]);
  return {};
}

/* ---------- Student ---------- */
async function joinClass(ctx) {
  const { env, body } = ctx;
  const user = await signedIn(ctx, "student");
  need(typeof body.code === "string" && CODE.test(body.code), "badCode", 404);
  await hit(env, `join:${user.id}`, 30, 60 * MINUTE);
  const item = await env.DB.prepare("SELECT id FROM classes WHERE code = ? AND archived = 0").bind(body.code).first();
  need(item, "badCode", 404);
  const known = await env.DB.prepare("SELECT approved FROM members WHERE class_id = ? AND user_id = ?").bind(item.id, user.id).first();
  if (known) return { approved: known.approved === 1 };
  try {
    const { meta } = await env.DB.prepare(`INSERT INTO members (class_id, user_id, name_key, approved, created_at)
      SELECT ?1, ?2, ?3, 0, ?4 WHERE (SELECT COUNT(*) FROM members WHERE class_id = ?1) < ?5
      AND (SELECT COUNT(*) FROM members WHERE user_id = ?2) < ?6`)
      .bind(item.id, user.id, nameKey(user.name), Date.now(), LIMITS.members * 2, LIMITS.memberships).run();
    need(meta.changes === 1, "limitReached", 409);
  } catch (error) {
    if (isTaken(error)) throw new ApiError(409, "nameTaken");
    throw error;
  }
  return { approved: false };
}
async function leaveClass(ctx) {
  const user = await signedIn(ctx, "student");
  await ctx.env.DB.prepare("DELETE FROM members WHERE class_id = ? AND user_id = ?").bind(ctx.params[0], user.id).run();
  return {};
}
async function myClasses(ctx) {
  const { env } = ctx;
  const user = await signedIn(ctx, "student");
  const [classes, tasks] = await env.DB.batch([
    env.DB.prepare(`SELECT classes.id, classes.name, users.name AS teacher, users.icon, members.approved FROM members
      JOIN classes ON classes.id = members.class_id JOIN users ON users.id = classes.teacher_id
      WHERE members.user_id = ? AND classes.archived = 0 ORDER BY members.created_at DESC`).bind(user.id),
    env.DB.prepare(`SELECT tasks.code, tasks.class_id, tasks.type, tasks.ref, tasks.title, tasks.day, tasks.attempts, tasks.files, tasks.created_at,
      COUNT(results.id) AS sent, MAX(results.score) AS best, MAX(results.created_at) AS last,
      (SELECT score FROM marks WHERE task_code = tasks.code AND user_id = ?1) AS mark,
      (SELECT state FROM copies WHERE task_code = tasks.code AND user_id = ?1) AS state
      FROM members JOIN tasks ON tasks.class_id = members.class_id
      LEFT JOIN results ON results.task_code = tasks.code AND results.user_id = ?1
      WHERE members.user_id = ?1 AND members.approved = 1 GROUP BY tasks.code ORDER BY tasks.created_at DESC LIMIT 1000`).bind(user.id)
  ]);
  return {
    classes: classes.results.map(item => ({
      id: item.id, name: item.name, teacher: item.teacher, icon: item.icon, approved: item.approved === 1,
      tasks: tasks.results.filter(row => row.class_id === item.id).map(row => ({
        ...publicTask(row), sent: row.sent, score: row.mark ?? row.best, last: row.last, state: row.state
      }))
    }))
  };
}

// Sent again after a lost connection, the same attempt is stored once.
async function sendResult(ctx) {
  const { env, request, body, params: [code] } = ctx;
  await hit(env, `result:${network(request)}`, 300, 10 * MINUTE);
  const user = await signedIn(ctx);
  need(user.role === "student", "teacherResult", 403);
  need(typeof body.attemptId === "string" && /^[\w-]{8,80}$/.test(body.attemptId));
  const task = await memberTask(ctx, user);
  const who = `u:${user.id}`;
  const isTest = task.type === "test";
  const answers = task.type === "sheet" ? body.responses : null;
  need(answers === null || validSheetAnswers(answers, JSON.parse(task.sealed)));
  const graded = isTest ? grade(JSON.parse(task.answer_key), body.responses) : { items: null, score: null };
  need(graded, "badRequest");
  const allowed = isTest ? task.attempts || LIMITS.attempts : 1;
  const attemptId = isTest ? body.attemptId : "done";
  const insert = env.DB.prepare(`INSERT INTO results (id, task_code, who, user_id, name, icon, attempt_id, score, items, responses, created_at)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11
    WHERE (SELECT COUNT(*) FROM results WHERE task_code = ?2 AND who = ?3) < ?12
    AND (SELECT COUNT(*) FROM results WHERE task_code = ?2) < ?13 ON CONFLICT (task_code, who, attempt_id) DO NOTHING`)
    .bind(randomHex(12), code, who, user.id, user.name, user.icon, attemptId, graded.score,
      graded.items && JSON.stringify(graded.items), isTest ? JSON.stringify(body.responses) : null, Date.now(), allowed, LIMITS.results);
  const { meta } = (await env.DB.batch([insert, ...(answers === null ? [] : [keepCopy(env, task, user, answers, "sent")])]))[0];
  const { results } = await env.DB.prepare("SELECT attempt_id, score, items, created_at FROM results WHERE task_code = ? AND who = ? ORDER BY created_at").bind(code, who).all();
  const saved = results.find(row => row.attempt_id === attemptId);
  need(meta.changes === 1 || saved, "noAttemptsLeft", 409);
  return { score: saved.score, items: saved.items && JSON.parse(saved.items), at: saved.created_at, sent: results.length };
}

/* ---------- The Circle Board on the home page: open to everyone, without an account ---------- */
const { measure } = globalThis.window.KAAOrayCircle;
const bestCircle = env => env.DB.prepare("SELECT id, name, score FROM circle_records ORDER BY score DESC LIMIT 1").first();
const isPoint = value => Array.isArray(value) && value.length === 2 && value.every(part => Number.isFinite(part) && Math.abs(part) <= 5000);

const readCircleRecord = async ({ env }) => ({ record: await bestCircle(env) });
// The page sends the line, never the score: the score is measured here.
async function setCircleRecord({ env, request, body }) {
  await hit(env, `circle:${network(request)}`, 60, 10 * MINUTE);
  const name = profileName(body.name);
  need(name.length <= 20, "badProfileName");
  need(Array.isArray(body.points) && body.points.length <= 2000 && body.points.every(isPoint));
  const result = measure(body.points);
  need(result?.closed);
  const { meta } = await env.DB.prepare(`INSERT INTO circle_records (id, name, score, created_at) SELECT ?1, ?2, ?3, ?4
    WHERE NOT EXISTS (SELECT 1 FROM circle_records WHERE score >= ?3)`).bind(randomHex(12), name, result.precise, Date.now()).run();
  need(meta.changes === 1, "notRecord", 409);
  return { record: await bestCircle(env) };
}
// The record before it comes back.
async function deleteCircleRecord(ctx) {
  need(isAdmin(ctx.env, await signedIn(ctx)), "notFound", 404);
  await ctx.env.DB.prepare("DELETE FROM circle_records WHERE id = ?").bind(ctx.params[0]).run();
  return {};
}

/* ---------- Routing ---------- */
class RawJson { constructor(text) { this.text = text; } }

const ID = "([0-9a-f]{24})";
const TASK = "([0-9A-HJKMNP-TV-Z]{6})";
const ROUTES = [
  ["GET", "health", () => ({ ok: true })],
  ["POST", "auth/suggest", suggestLogin],
  ["POST", "auth/signup", signUp],
  ["POST", "auth/login", logIn],
  ["POST", "auth/hint", readHint],
  ["POST", "auth/google", googleSignIn],
  ["POST", "auth/dev", devSignIn],
  ["POST", "auth/logout", logOut],
  ["GET", "me", me],
  ["PATCH", "me", editProfile],
  ["DELETE", "me", deleteAccount],
  ["POST", "me/password", changePassword],
  ["POST", "admin/reset", resetPassword],
  ["GET", "records/circle", readCircleRecord],
  ["POST", "records/circle", setCircleRecord],
  ["DELETE", `records/circle/${ID}`, deleteCircleRecord],
  ["GET", `codes/${TASK}`, openCode],
  ["GET", "classes", listClasses],
  ["POST", "classes", createClass],
  ["GET", `classes/${ID}`, readClass],
  ["PATCH", `classes/${ID}`, editClass],
  ["DELETE", `classes/${ID}`, deleteClass],
  ["POST", `classes/${ID}/tasks`, createTask],
  ["GET", `classes/${ID}/members`, readMembers],
  ["PUT", `classes/${ID}/members/${ID}`, approveMember],
  ["DELETE", `classes/${ID}/members/${ID}`, removeMember],
  ["GET", `tasks/${TASK}`, readTask],
  ["DELETE", `tasks/${TASK}`, deleteTask],
  ["GET", `tasks/${TASK}/results`, readResults],
  ["POST", `tasks/${TASK}/results`, sendResult],
  ["DELETE", `tasks/${TASK}/results`, deleteResults],
  ["GET", `tasks/${TASK}/results/${ID}`, readAnswers],
  ["PUT", `tasks/${TASK}/marks`, setMark],
  ["GET", `tasks/${TASK}/copy`, readCopy],
  ["PUT", `tasks/${TASK}/copy`, saveCopy],
  ["GET", `tasks/${TASK}/copies/${ID}`, openCopy],
  ["PUT", `tasks/${TASK}/copies/${ID}`, reviewCopy],
  ["GET", "my", myClasses],
  ["POST", "my/classes", joinClass],
  ["DELETE", `my/classes/${ID}`, leaveClass]
].map(([method, path, run]) => ({ method, path: new RegExp(`^/api/${path}$`), run }));

async function readBody(request) {
  const wrong = new ApiError(400, "badRequest");
  // A plain form or script tag on another site cannot send this content type without a CORS check.
  if (!/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) throw wrong;
  const tooLarge = new ApiError(413, "tooLarge");
  if (Number(request.headers.get("Content-Length")) > MAX_BODY) throw tooLarge;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.length;
    if (size > MAX_BODY) throw tooLarge;
    chunks.push(chunk);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  let value;
  try { value = JSON.parse(new TextDecoder().decode(bytes)); } catch { throw wrong; }
  if (!isRecord(value)) throw wrong;
  return value;
}

async function handle(request, env) {
  const url = new URL(request.url);
  const here = ROUTES.filter(route => route.path.test(url.pathname));
  need(here.length, "notFound", 404);
  const route = here.find(item => item.method === request.method);
  need(route, "notFound", 405);
  const params = route.path.exec(url.pathname).slice(1);
  const body = ["GET", "HEAD"].includes(request.method) ? {} : await readBody(request);
  return route.run({ request, env, params, body });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowed = origin !== null && (origin === new URL(request.url).origin ||
      String(env.ALLOWED_ORIGINS ?? "").split(",").map(item => item.trim()).filter(Boolean).includes(origin));
    const headers = {
      "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", Vary: "Origin",
      ...(allowed ? { "Access-Control-Allow-Origin": origin } : {})
    };
    const answer = (status, text) => new Response(text, { status, headers });
    if (origin !== null && !allowed) return answer(403, '{"error":"origin"}');
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        ...headers, "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE",
        "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Max-Age": "86400"
      } });
    }
    try {
      const result = await handle(request, env);
      return answer(200, result instanceof RawJson ? result.text : JSON.stringify(result));
    } catch (error) {
      if (error instanceof ApiError) return answer(error.status, JSON.stringify({ error: error.key }));
      console.error(error);
      return answer(500, '{"error":"failed"}');
    }
  },

  // Once a day: results are kept until the school year ends, that is until 1 August.
  async scheduled(_event, env) {
    const now = Date.now();
    const year = new Date(now).getUTCFullYear();
    const august = Date.UTC(year, 7, 1);
    const from = now >= august ? august : Date.UTC(year - 1, 7, 1);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM results WHERE created_at < ?").bind(from),
      env.DB.prepare("DELETE FROM marks WHERE created_at < ?").bind(from),
      env.DB.prepare("DELETE FROM copies WHERE updated_at < ?").bind(from),
      env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now),
      env.DB.prepare("DELETE FROM hits WHERE expires_at < ?").bind(now)
    ]);
  }
};
