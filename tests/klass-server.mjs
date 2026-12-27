// The KAAKlass server's rules, checked over real HTTP against a database in memory.
import assert from "node:assert/strict";
import { createSign, generateKeyPairSync } from "node:crypto";
import { startLocalServer } from "../klass-server/dev.mjs";
import worker from "../klass-server/worker.mjs";

const PEPPER = "test-only-pepper-0123456789abcdef0123";
const CLIENT = "test-client";
const server = await startLocalServer({ port: 0, database: ":memory:", settings: { PEPPER, GOOGLE_CLIENT_ID: CLIENT } });
const { DB } = server.env;
const key = digit => String(digit).repeat(64);

async function call(method, path, body, token, headers = {}) {
  const response = await fetch(`${server.url}/api/${path}`, {
    method, headers: { ...(method === "GET" ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    ...(method === "GET" ? {} : { body: typeof body === "string" ? body : JSON.stringify(body ?? {}) })
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, text, ...(text.startsWith("{") ? { data: JSON.parse(text) } : {}) };
}
const ok = async (...args) => {
  const answer = await call(...args);
  assert.equal(answer.status, 200, `${args[0]} ${args[1]}: ${answer.text}`);
  return answer.data;
};
const fails = async (status, error, ...args) => {
  const answer = await call(...args);
  assert.deepEqual([answer.status, answer.data?.error], [status, error], `${args[0]} ${args[1]}`);
};
const dev = async (account, role, name) => (await ok("POST", "auth/dev", { account, profile: { role, name, icon: "cube" } })).token;
async function pupil(name, digit = 1) {
  const { login } = await ok("POST", "auth/suggest", { name });
  return { login, ...await ok("POST", "auth/signup", { login, name, icon: "star", key: key(digit), hint: "mıshıǵım" }) };
}
const checks = [];
const check = (name, run) => checks.push([name, run]);

const test = {
  version: 1, id: "t1", title: "Bólshek", grade: 6, subject: "math", topic: "bólshek", mode: "practice", shuffle: true, timeLimitSeconds: null,
  questions: [
    { version: 1, id: "q1", type: "single-choice", prompt: "1/2 + 1/2", points: 1, options: ["o1", "o2"], labels: { o1: "2", o2: "1" }, answer: "o2", explanation: "SIR-1" },
    { version: 1, id: "q2", type: "numeric", prompt: "2 + 3", points: 3, answer: 5, tolerance: 0.25 },
    { version: 1, id: "q3", type: "fill-blank", prompt: "PI", points: 1, answer: ["SIR-2"] }
  ]
};
const lab = { type: "lab", ref: "LAB-001", title: { kaa: "a", uz: "b", ru: "c" }, day: null, attempts: 0, files: [] };
const testTask = { type: "test", title: "Bólshek", day: 300, attempts: 2, files: [], test };

const teacherA = await dev("a", "teacher", "Aygúl");
const teacherB = await dev("b", "teacher", "Berdaq");
const { id: classA } = await ok("POST", "classes", { name: "6-A", grade: 6 }, teacherA);
const { class: roomA } = await ok("GET", `classes/${classA}`, null, teacherA);
const { code: labCode } = await ok("POST", `classes/${classA}/tasks`, lab, teacherA);
const { code: testCode } = await ok("POST", `classes/${classA}/tasks`, testTask, teacherA);
const aybek = await pupil("Aybek");
// A student the teacher has already accepted.
async function member(name, room = roomA, by = teacherA) {
  const student = await pupil(name);
  await ok("POST", "my/classes", { code: room.code }, student.token);
  await ok("PUT", `classes/${room.id}/members/${student.user.id}`, {}, by);
  return student;
}

check("A login is made from the name, and only the right password opens it", async () => {
  assert.match(aybek.login, /^Aybek\d{2,}$/);
  assert.match((await ok("POST", "auth/suggest", { name: "Гүлнара Қ" })).login, /^Gulnara\d+$/);
  assert.match((await ok("POST", "auth/suggest", { name: "Ígilik" })).login, /^Igilik\d+$/);
  await fails(401, "badLogin", "POST", "auth/login", { login: aybek.login, key: key(2) });
  await fails(401, "badLogin", "POST", "auth/login", { login: "Joqadam55", key: key(1) });
  const { user } = await ok("POST", "auth/login", { login: aybek.login.toUpperCase(), key: key(1) });
  assert.equal(user.name, "Aybek");
  await fails(409, "loginTaken", "POST", "auth/signup", { login: aybek.login.toLowerCase(), name: "Basqa", icon: "pi", key: key(3), hint: "sóz" });
});

check("Neither passwords, keys nor tokens are stored as sent", async () => {
  const dump = [];
  for (const table of ["users", "sessions", "results", "hits"]) dump.push(JSON.stringify((await DB.prepare(`SELECT * FROM ${table}`).all()).results));
  for (const secret of [key(1), aybek.token, teacherA, "127.0.0.1"]) assert.ok(!dump.join().includes(secret), secret.slice(0, 8));
});

check("Wrong passwords lock the login for a while, in one place only", async () => {
  const { login } = await pupil("Qulıplı");
  for (let i = 0; i < 10; i++) await fails(401, "badLogin", "POST", "auth/login", { login, key: key(9) });
  await fails(429, "tooMany", "POST", "auth/login", { login, key: key(1) });
  const other = await worker.fetch(new Request("https://example.test/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json", "CF-Connecting-IP": "2001:db8:1::5" }, body: JSON.stringify({ login, key: key(1) })
  }), server.env);
  assert.equal(other.status, 200);
  // Addresses from one /64 count together.
  const from = async ip => (await worker.fetch(new Request("https://example.test/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip }, body: JSON.stringify({ login, key: key(9) })
  }), server.env)).status;
  for (let i = 0; i < 10; i++) assert.equal(await from(`2001:0db8:2:0:1::${i + 1}`), 401);
  assert.equal(await from("2001:db8:2::77"), 429);
});

check("The reminder word is shown, an unknown login says nothing", async () => {
  assert.deepEqual(await ok("POST", "auth/hint", { login: aybek.login }), { hint: "mıshıǵım" });
  assert.deepEqual(await ok("POST", "auth/hint", { login: "Joqadam55" }), { hint: "" });
});

check("Only a Google account can be a teacher, and nobody can ask to be an administrator", async () => {
  const { login } = await ok("POST", "auth/suggest", { name: "Hiyleker" });
  const { token, user } = await ok("POST", "auth/signup", { login, name: "Hiyleker", icon: "pi", key: key(4), hint: "sóz", role: "teacher", admin: true });
  assert.deepEqual([user.role, user.admin], ["student", false]);
  await fails(403, "wrongRole", "POST", "classes", { name: "x" }, token);
  await fails(404, "notFound", "POST", "admin/reset", { login: aybek.login, key: key(5) }, teacherA);
  await fails(404, "notFound", "POST", "admin/reset", { login: aybek.login, key: key(5) }, token);
  assert.deepEqual(await ok("POST", "auth/dev", { account: "newone" }), { needProfile: true });
  assert.equal((await call("POST", "auth/dev", { account: "newone", profile: { role: "admin", name: "Admin", icon: "pi" } })).status, 400);
});

check("The practice sign-in does not exist anywhere but on this computer", async () => {
  const ask = (address, env) => worker.fetch(new Request(`${address}/api/auth/dev`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: '{"account":"a"}'
  }), env);
  assert.equal((await ask("https://mathkaa-klass.example.workers.dev", server.env)).status, 404);
  assert.equal((await ask("http://localhost", { ...server.env, DEV_LOGIN: undefined })).status, 404);
});

check("A temporary password opens nothing until a new one is set", async () => {
  const admin = await dev("admin", "teacher", "Admin");
  const { login, token } = await pupil("Umıtshaq");
  assert.equal((await ok("POST", "admin/reset", { login, key: key(6) }, admin)).name, "Umıtshaq");
  await fails(401, "signIn", "GET", "my", null, token);
  await fails(401, "badLogin", "POST", "auth/login", { login, key: key(1) });
  const next = await ok("POST", "auth/login", { login, key: key(6) });
  assert.equal(next.user.mustChange, true);
  await fails(403, "changePassword", "GET", "my", null, next.token);
  await fails(403, "badPassword", "POST", "me/password", { oldKey: key(1), newKey: key(7), hint: "jańa" }, next.token);
  await ok("POST", "me/password", { oldKey: key(6), newKey: key(7), hint: "jańa" }, next.token);
  await ok("GET", "my", null, next.token);
});

check("A student gets into a class only after the teacher agrees", async () => {
  const opened = await ok("GET", `codes/${roomA.code}`);
  assert.deepEqual([opened.kind, opened.class.name, opened.class.teacher], ["class", "6-A", "Aygúl"]);
  await fails(401, "signIn", "POST", "my/classes", { code: roomA.code });
  assert.deepEqual(await ok("POST", "my/classes", { code: roomA.code }, aybek.token), { approved: false });
  let mine = (await ok("GET", "my", null, aybek.token)).classes[0];
  assert.deepEqual([mine.approved, mine.tasks], [false, []]);
  // A task has no code of its own, and asking to join is not enough to open it.
  await fails(404, "badCode", "GET", `codes/${labCode}`);
  for (const [method, path, body] of [["GET", `tasks/${labCode}`], ["POST", `tasks/${labCode}/results`, { attemptId: "attempt-0001" }]]) {
    await fails(401, "signIn", method, path, body);
    await fails(404, "notFound", method, path, body, aybek.token);
  }
  await fails(404, "notFound", "GET", `tasks/${labCode}`, null, teacherB);
  await fails(404, "notFound", "PUT", `classes/${classA}/members/${aybek.user.id}`, {}, teacherB);
  await fails(403, "wrongRole", "PUT", `classes/${classA}/members/${aybek.user.id}`, {}, aybek.token);
  await ok("PUT", `classes/${classA}/members/${aybek.user.id}`, {}, teacherA);
  assert.deepEqual((await ok("GET", `classes/${classA}/members`, null, teacherA)).members.map(item => [item.name, item.approved]), [["Aybek", true]]);
  mine = (await ok("GET", "my", null, aybek.token)).classes[0];
  assert.deepEqual([mine.approved, mine.tasks.length], [true, 2]);
  for (const token of [aybek.token, teacherA]) assert.equal((await ok("GET", `tasks/${labCode}`, null, token)).task.ref, "LAB-001");
});

check("Two equal profile names do not fit in one class, also after renaming", async () => {
  const same = await pupil("AYBEK");
  await fails(409, "nameTaken", "POST", "my/classes", { code: roomA.code }, same.token);
  await ok("PATCH", "me", { name: "Aybek B", icon: "pi" }, same.token);
  await ok("POST", "my/classes", { code: roomA.code }, same.token);
  await fails(409, "nameTaken", "PATCH", "me", { name: " aybek ", icon: "pi" }, same.token);
  assert.equal((await ok("GET", "me", null, same.token)).user.name, "Aybek B");
  for (const name of ["<b>x</b>", "a", "x".repeat(31), "a\u202eb"]) await fails(400, "badProfileName", "PATCH", "me", { name, icon: "pi" }, same.token);
});

check("A teacher cannot see or change another teacher's class", async () => {
  const student = aybek.user.id;
  for (const [method, path, body] of [
    ["GET", `classes/${classA}`], ["GET", `classes/${classA}/members`], ["PATCH", `classes/${classA}`, { name: "x" }], ["DELETE", `classes/${classA}`],
    ["POST", `classes/${classA}/tasks`, lab], ["DELETE", `classes/${classA}/members/${student}`], ["DELETE", `tasks/${testCode}`],
    ["GET", `tasks/${testCode}/results`], ["PUT", `tasks/${testCode}/marks`, { who: `u:${student}`, score: 5 }],
    ["DELETE", `tasks/${testCode}/results`, { who: `u:${student}` }]
  ]) {
    await fails(404, "notFound", method, path, body, teacherB);
    await fails(403, "wrongRole", method, path, body, aybek.token);
    await fails(401, "signIn", method, path, body);
  }
  assert.deepEqual((await ok("GET", "classes", null, teacherB)).classes, []);
});

check("A test goes out without its answers and is graded on the server", async () => {
  const { task, test: sealed } = await ok("GET", `tasks/${testCode}`, null, aybek.token);
  assert.deepEqual([task.type, task.attempts, task.day], ["test", 2, 300]);
  const text = JSON.stringify(sealed);
  assert.ok(!/SIR|tolerance|explanation/.test(text) && sealed.questions[0].answer === "o1" && sealed.questions[1].answer === 0);
  const send = (attemptId, responses, token = aybek.token) => call("POST", `tasks/${testCode}/results`, { attemptId, responses }, token);
  const first = (await send("attempt-aaaa", { q1: "o2", q2: "4,9" })).data;
  assert.deepEqual([first.score, first.items, first.sent], [80, [1, 1, 0], 1]);
  // Sent twice after a lost connection: still one attempt.
  assert.deepEqual((await send("attempt-aaaa", { q1: "o1" })).data, first);
  assert.equal((await send("attempt-bbbb", {})).data.score, 0);
  assert.deepEqual((await send("attempt-cccc", {})).data, { error: "noAttemptsLeft" });
  for (const wrong of [{ q9: "x" }, { q1: "o7" }, [], null, { __proto__: null, constructor: "x" }]) assert.equal((await send("attempt-dddd", wrong)).status, 400);
  assert.equal((await send("attempt-eeee", {}, teacherA)).data.error, "teacherResult");
  assert.equal((await send("attempt-eeee", {}, "0".repeat(64))).status, 401);
});

check("Only the teacher sees results and answers, and can delete them", async () => {
  const dana = await member("Dana");
  await ok("POST", `tasks/${testCode}/results`, { attemptId: "attempt-gggg", responses: { q2: 5 } }, dana.token);
  await ok("POST", `tasks/${labCode}/results`, { attemptId: "attempt-0001" }, dana.token);
  const { results, marks } = await ok("GET", `tasks/${testCode}/results`, null, teacherA);
  assert.deepEqual(marks, {});
  assert.deepEqual(results.map(row => [row.name, Math.round(row.score)]), [["Aybek", 80], ["Aybek", 0], ["Dana", 60]]);
  assert.equal(new Set(results.map(row => row.who)).size, 2);
  const answers = await ok("GET", `tasks/${testCode}/results/${results[0].id}`, null, teacherA);
  assert.deepEqual([answers.responses.q2, answers.questions[1].answer], ["4,9", 5]);
  await fails(404, "notFound", "GET", `tasks/${testCode}/results/${results[0].id}`, null, teacherB);
  await ok("DELETE", `tasks/${testCode}/results`, { who: results[2].who }, teacherA);
  assert.equal((await ok("GET", `tasks/${testCode}/results`, null, teacherA)).results.length, 2);
});

check("A teacher's mark counts for the student, strangers cannot get one", async () => {
  const who = `u:${aybek.user.id}`;
  await ok("PUT", `tasks/${labCode}/marks`, { who, score: 90 }, teacherA);
  const entry = (await ok("GET", "my", null, aybek.token)).classes[0].tasks.find(item => item.code === labCode);
  assert.equal(entry.score, 90);
  const { tasks } = await ok("GET", `classes/${classA}`, null, teacherA);
  assert.deepEqual(tasks.map(item => [item.done, item.others]), [[2, 0], [1, 0]]);
  await fails(404, "notFound", "PUT", `tasks/${labCode}/marks`, { who: `u:${"0".repeat(24)}`, score: 90 }, teacherA);
  await fails(400, "badScore", "PUT", `tasks/${labCode}/marks`, { who, score: 101 }, teacherA);
  await ok("PUT", `tasks/${labCode}/marks`, { who, score: null }, teacherA);
});

check("Wrong tasks and files are refused", async () => {
  const give = body => call("POST", `classes/${classA}/tasks`, body, teacherA);
  for (const bad of [{ ...lab, type: "video" }, { ...lab, ref: "<x>" }, { ...lab, day: 0 }, { ...lab, title: { kaa: "x" } }, { ...lab, files: [{ name: "x", url: "javascript:alert(1)" }] },
    { ...lab, files: [{ name: "x", url: "https://evil.example/x" }] }, { ...testTask, test: { ...test, questions: [] } }, { ...testTask, test: null }]) {
    assert.equal((await give(bad)).status, 400, JSON.stringify(bad).slice(0, 80));
  }
  assert.equal((await give({ ...testTask, junk: "x".repeat(420000) })).status, 413);
  const files = [{ name: "Jumıs beti", url: "https://drive.google.com/file/d/1", extra: "x" }];
  const { code } = await ok("POST", `classes/${classA}/tasks`, { ...lab, files }, teacherA);
  assert.deepEqual((await ok("GET", `tasks/${code}`, null, aybek.token)).task.files, [{ name: "Jumıs beti", url: "https://drive.google.com/file/d/1" }]);
  await ok("DELETE", `tasks/${code}`, {}, teacherA);
  await fails(404, "notFound", "GET", `tasks/${code}`, null, aybek.token);
});

check("An archived class and an old class code stop working", async () => {
  const { id } = await ok("POST", "classes", { name: "7-B" }, teacherB);
  const { class: { code } } = await ok("GET", `classes/${id}`, null, teacherB);
  await ok("PATCH", `classes/${id}`, { newCode: true }, teacherB);
  await fails(404, "badCode", "GET", `codes/${code}`);
  const { class: next } = await ok("GET", `classes/${id}`, null, teacherB);
  const { code: task } = await ok("POST", `classes/${id}/tasks`, lab, teacherB);
  const { token } = await member("Gúlnar", next, teacherB);
  await ok("PATCH", `classes/${id}`, { archived: true }, teacherB);
  await fails(404, "badCode", "GET", `codes/${next.code}`);
  await fails(404, "notFound", "GET", `tasks/${task}`, null, token);
  await fails(404, "notFound", "POST", `tasks/${task}/results`, { attemptId: "attempt-0001" }, token);
});

check("Other websites cannot use the server from a visitor's browser", async () => {
  const answer = await call("GET", "classes", null, teacherA, { Origin: "https://evil.example" });
  assert.deepEqual([answer.status, answer.headers.get("Access-Control-Allow-Origin")], [403, null]);
  assert.equal((await call("POST", "auth/hint", '{"login":"Aybek11"}', null, { "Content-Type": "text/plain" })).status, 400);
  const site = await worker.fetch(new Request("https://api.example/api/health", { headers: { Origin: "https://bayniyazov0518.github.io" } }),
    { ...server.env, ALLOWED_ORIGINS: "https://bayniyazov0518.github.io" });
  assert.equal(site.headers.get("Access-Control-Allow-Origin"), "https://bayniyazov0518.github.io");
});

check("The local server gives out the site, but not hidden or outside files", async () => {
  assert.equal((await fetch(`${server.url}/`)).status, 200);
  for (const path of [".git/config", "klass-server/.local/pepper", "..%2f..%2fetc%2fpasswd", "%2e%2e/%2e%2e/etc/passwd", ".gitignore"]) {
    assert.equal((await fetch(`${server.url}/${path}`)).status, 404, path);
  }
});

check("A Google sign-in is accepted only with Google's signature, for this site, in time", async () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const other = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (address, options) => (String(address).startsWith("https://www.googleapis.com/")
    ? Response.json({ keys: [{ ...publicKey.export({ format: "jwk" }), kid: "k1" }] }) : realFetch(address, options));
  const part = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const token = (claims = {}, header = {}, signer = privateKey) => {
    const text = `${part({ alg: "RS256", kid: "k1", ...header })}.${part({ iss: "https://accounts.google.com", aud: CLIENT, sub: "1234567", email: "x@example.com", iat: now, exp: now + 3600, ...claims })}`;
    return `${text}.${createSign("RSA-SHA256").update(text).sign(signer).toString("base64url")}`;
  };
  const send = credential => call("POST", "auth/google", { credential, profile: { role: "teacher", name: "Gúlnaz", icon: "pi" } });
  try {
    for (const bad of [token({ aud: "other" }), token({ iss: "https://evil.example" }), token({ exp: now - 1 }), token({}, {}, other),
      token({}, { alg: "none" }), token({}, { kid: "k2" }), token({ sub: "dev-admin" }), "a.b.c", "", null]) assert.equal((await send(bad)).data.error, "googleFailed");
    const { user } = (await send(token())).data;
    assert.deepEqual([user.role, user.google, user.admin], ["teacher", true, false]);
    assert.ok(!JSON.stringify((await DB.prepare("SELECT * FROM users").all()).results).includes("example.com"));
  } finally { globalThis.fetch = realFetch; }
});

check("Signing out, leaving and deleting the account remove what they say", async () => {
  const { token, user } = await member("Ketiwshi");
  await ok("POST", `tasks/${labCode}/results`, { attemptId: "attempt-0001" }, token);
  await ok("DELETE", `my/classes/${classA}`, {}, token);
  assert.deepEqual((await ok("GET", "my", null, token)).classes, []);
  await fails(404, "notFound", "GET", `tasks/${labCode}`, null, token);
  assert.equal((await ok("GET", `classes/${classA}`, null, teacherA)).tasks[0].others, 1);
  await ok("DELETE", "me", {}, token);
  for (const table of ["sessions", "members", "results"]) {
    assert.equal((await DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE user_id = ?`).bind(user.id).first()).n, 0, table);
  }
  const { token: second } = await ok("POST", "auth/login", { login: aybek.login, key: key(1) });
  await ok("POST", "auth/logout", {}, second);
  await fails(401, "signIn", "GET", "me", null, second);
  await ok("DELETE", `classes/${classA}/members/${aybek.user.id}`, {}, teacherA);
  assert.equal((await ok("GET", `tasks/${testCode}/results`, null, teacherA)).results.length, 0);
});

check("Results of the past school year are removed by the daily job", async () => {
  for (const name of ["Eski", "Jańa"]) await ok("POST", `tasks/${testCode}/results`, { attemptId: "attempt-0001", responses: {} }, (await member(name)).token);
  await DB.prepare("UPDATE results SET created_at = ? WHERE name = 'Eski'").bind(Date.now() - 400 * 86400000).run();
  await worker.scheduled(null, server.env);
  assert.deepEqual((await ok("GET", `tasks/${testCode}/results`, null, teacherA)).results.map(row => row.name), ["Jańa"]);
});

check("Every student has an own copy of a worksheet, and only the teacher sees them all", async () => {
  const sheet = { intro: "Esapla", items: [{ id: "a", prompt: "$2+3$", long: false, extra: 1 }, { id: "b", prompt: "x^2 = 9", long: true }] };
  const give = { ...lab, type: "sheet", ref: "sheet-1", title: "Jumıs beti", sheet };
  const { id } = await ok("POST", "classes", { name: "8-A" }, teacherA);
  const { class: room } = await ok("GET", `classes/${id}`, null, teacherA);
  for (const bad of [null, { intro: "", items: [] }, { ...sheet, items: [sheet.items[0], sheet.items[0]] }, { ...sheet, items: [{ id: "a", prompt: " ", long: true }] }]) {
    await fails(400, "badSheet", "POST", `classes/${id}/tasks`, { ...give, sheet: bad }, teacherA);
  }
  const { code } = await ok("POST", `classes/${id}/tasks`, give, teacherA);
  const [one, two] = [await member("Birinshi", room), await member("Ekinshi", room)];
  const outside = await pupil("Sırttan");
  const mine = student => ok("GET", `tasks/${code}/copy`, null, student.token);
  const theirs = student => `tasks/${code}/copies/${student.user.id}`;
  assert.deepEqual(await mine(one), { sheet: { intro: "Esapla", items: sheet.items.map(({ extra, ...item }) => item) }, answers: {}, rest: { state: "draft", comment: "", mark: null, at: null } });

  await ok("PUT", `tasks/${code}/copy`, { answers: { a: "5", b: " " } }, one.token);
  assert.deepEqual([(await mine(one)).answers, (await mine(two)).answers], [{ a: "5", b: " " }, {}]);
  for (const answers of [{ z: "1" }, { a: 5 }, { a: "x".repeat(4001) }, null, []]) await fails(400, "badRequest", "PUT", `tasks/${code}/copy`, { answers }, one.token);
  await fails(404, "notFound", "GET", `tasks/${code}/copy`, null, outside.token);
  await fails(404, "notFound", "PUT", `tasks/${labCode}/copy`, { answers: {} }, aybek.token);
  await fails(403, "wrongRole", "GET", theirs(one), null, two.token);
  await fails(404, "notFound", "GET", theirs(one), null, teacherB);
  await fails(404, "notFound", "GET", theirs(two), null, teacherA);
  const sheetOf = async () => ok("GET", `tasks/${code}/results`, null, teacherA);
  assert.deepEqual(Object.values((await sheetOf()).copies).map(copy => [copy.state, copy.filled]), [["draft", 1]]);
  assert.equal((await ok("GET", theirs(one), null, teacherA)).answers.a, "5");
  await fails(409, "notSentCopy", "PUT", theirs(one), { comment: "", back: true }, teacherA);

  // Sent work is closed until the teacher gives it back.
  const send = answers => ok("POST", `tasks/${code}/results`, { attemptId: "attempt-ssss", responses: answers }, one.token);
  await fails(400, "badRequest", "POST", `tasks/${code}/results`, { attemptId: "attempt-ssss", responses: { z: "1" } }, one.token);
  assert.equal((await send({ a: "5", b: "3" })).sent, 1);
  await send({ a: "late change" });
  assert.deepEqual((await mine(one)).answers, { a: "5", b: "3" });
  await fails(409, "alreadySent", "PUT", `tasks/${code}/copy`, { answers: {} }, one.token);
  assert.equal((await ok("GET", `classes/${id}`, null, teacherA)).tasks[0].done, 1);

  await ok("PUT", `tasks/${code}/marks`, { who: `u:${one.user.id}`, score: 50 }, teacherA);
  await ok("PUT", theirs(one), { comment: " x = -3 te bar ", back: true }, teacherA);
  assert.deepEqual({ ...(await mine(one)).rest, at: 0 }, { state: "back", comment: "x = -3 te bar", mark: null, at: 0 });
  assert.equal((await ok("GET", "my", null, one.token)).classes[0].tasks[0].state, "back");
  assert.equal((await sheetOf()).results.length, 0);
  await ok("PUT", `tasks/${code}/copy`, { answers: { a: "5", b: "3; -3" } }, one.token);
  assert.equal((await mine(one)).rest.state, "back");
  await send({ a: "5", b: "3; -3" });
  await ok("PUT", `tasks/${code}/marks`, { who: `u:${one.user.id}`, score: 100 }, teacherA);
  await ok("PUT", theirs(one), { comment: "Jaqsı!", back: false }, teacherA);
  assert.deepEqual({ ...(await mine(one)).rest, at: 0 }, { state: "sent", comment: "Jaqsı!", mark: 100, at: 0 });
  await ok("DELETE", `classes/${id}/members/${one.user.id}`, {}, teacherA);
  assert.deepEqual((await sheetOf()).copies, {});
});

check("Anyone can set the circle record, and the server measures the line itself", async () => {
  // rough: how far the radius goes from a true circle
  const line = (rough, part = 1) => Array.from({ length: 120 }, (_, i) => {
    const angle = 2 * Math.PI * part * i / 120;
    const radius = 150 + rough * Math.sin(3 * angle);
    return [370 + radius * Math.cos(angle), 220 + radius * Math.sin(angle)];
  });
  const post = (name, points, extra) => ["POST", "records/circle", { name, points, ...extra }];
  assert.deepEqual(await ok("GET", "records/circle"), { record: null });
  const { record: first } = await ok(...post(" Aybek ", line(10), { score: 100 }));
  assert.equal(first.name, "Aybek");
  assert.ok(first.score > 70 && first.score < 90, `the score comes from the line: ${first.score}`);
  await fails(409, "notRecord", ...post("Berdaq", line(10)));
  await fails(409, "notRecord", ...post("Berdaq", line(20)));
  const { record: second } = await ok(...post("Berdaq", line(3)));
  assert.ok(second.score > first.score);
  assert.deepEqual(await ok("GET", "records/circle"), { record: second });

  for (const name of ["", "A", "<b>x</b>", "x".repeat(21), null]) await fails(400, "badProfileName", ...post(name, line(0)));
  for (const points of [null, [], line(0, 0.6), line(0, 2), Array(2001).fill([1, 1]), [["1", 2]], [[1, 2, 3]], [[1e9, 0]], [[null, 0]]]) {
    await fails(400, "badRequest", ...post("Aygúl", points));
  }

  // Only an administrator deletes a record, and the one before comes back.
  const admin = await dev("admin", "teacher", "Admin");
  await fails(401, "signIn", "DELETE", `records/circle/${second.id}`);
  await fails(404, "notFound", "DELETE", `records/circle/${second.id}`, {}, teacherA);
  await ok("DELETE", `records/circle/${second.id}`, {}, admin);
  assert.deepEqual(await ok("GET", "records/circle"), { record: first });

  const send = () => worker.fetch(new Request("https://example.test/api/records/circle", {
    method: "POST", headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.9" }, body: JSON.stringify({ name: "Kóp", points: [] })
  }), server.env);
  for (let i = 0; i < 60; i++) assert.equal((await send()).status, 400);
  assert.equal((await send()).status, 429);
});

let failed = 0;
for (const [name, run] of checks) {
  try {
    await run();
    console.log(`PASS ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL ${name}\n${error.stack}`);
  }
}
await server.close();
console.log(`${checks.length - failed}/${checks.length} server checks passed`);
process.exit(failed ? 1 : 0);
