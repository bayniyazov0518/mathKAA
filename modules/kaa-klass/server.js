// The page's side of the KAAKlass server: requests, the signed-in account, passwords and
// results that wait for the internet. window.KAAKlassServer is null when no server is set.
(() => {
  "use strict";

  const API = String(window.MATHKAA_KLASS_API ?? "").replace(/\/$/, "");
  window.KAAKlassServer = null;
  // A page opened from disk has no address the server could trust.
  if (!API || !/^https?:$/.test(location.protocol)) return;

  const SESSION_KEY = "mathkaa.session.v1";
  const OUTBOX_KEY = "mathkaa.kaaklass.outbox.v1";
  const MAX_WAITING = 50;

  class ServerError extends Error {
    constructor(key, status) {
      super(key);
      this.key = key;
      this.status = status;
    }
  }
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const isText = (value, limit) => typeof value === "string" && value.length <= limit;
  const store = () => window.MathKAAStorage;
  const randomHex = bytes => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), byte => byte.toString(16).padStart(2, "0")).join("");

  /* ---------- Session. Without "stay signed in" it ends with the tab, which suits a shared computer. ---------- */
  const isUser = user => isRecord(user) && /^[0-9a-f]{24}$/.test(user.id) && ["teacher", "student"].includes(user.role) &&
    isText(user.name, 60) && Object.hasOwn(window.KAAKlassAvatars, user.icon) && (user.login === null || isText(user.login, 40)) &&
    [user.google, user.mustChange, user.admin].every(flag => typeof flag === "boolean");
  const isSession = value => isRecord(value) && /^[0-9a-f]{64}$/.test(value.token) && isUser(value.user);
  const places = () => {
    const list = [];
    for (const name of ["sessionStorage", "localStorage"]) try { list.push(window[name]); } catch { /* Storage is blocked. */ }
    return list;
  };
  function readSession() {
    for (const place of places()) {
      try {
        const value = JSON.parse(place.getItem(SESSION_KEY));
        if (isSession(value)) return { ...value, place };
      } catch { /* Not ours or damaged: treated as signed out. */ }
    }
    return null;
  }
  let session = readSession();
  function writeSession(value, place) {
    session = value && { ...value, place };
    for (const other of places()) try { other.removeItem(SESSION_KEY); } catch { /* Nothing was kept. */ }
    if (value) try { place?.setItem(SESSION_KEY, JSON.stringify(value)); } catch { /* The session lives until the page closes. */ }
  }
  const listeners = [];
  const changed = () => { for (const listener of listeners) listener(); };

  async function request(method, path, body, { guest = false } = {}) {
    const token = guest ? null : session?.token;
    let response, data;
    try {
      response = await fetch(`${API}/${path}`, {
        method, signal: AbortSignal.timeout?.(20000), cache: "no-store", credentials: "omit",
        headers: { ...(method === "GET" ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        ...(method === "GET" ? {} : { body: JSON.stringify(body ?? {}) })
      });
      data = await response.json();
    } catch { throw new ServerError("offline", 0); }
    if (response.ok) return data;
    const key = isText(data?.error, 40) ? data.error : "failed";
    // The account signed out elsewhere, or its time ended. A newer sign-in is left alone.
    if (key === "signIn" && token && session?.token === token) {
      writeSession(null);
      changed();
    }
    throw new ServerError(key, response.status);
  }

  /* ---------- Accounts ---------- */
  // The password never leaves the page. This slow step makes guessing expensive, and the server
  // adds its own secret on top before storing.
  async function passwordKey(login, password) {
    if (!window.crypto?.subtle) throw new ServerError("oldBrowser", 0);
    const encode = text => new TextEncoder().encode(text);
    const base = await crypto.subtle.importKey("raw", encode(password.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({
      name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt: encode(`mathkaa-klass:${login.toLowerCase()}`)
    }, base, 256);
    return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, "0")).join("");
  }
  function enter({ token, user }, remember) {
    if (!isSession({ token, user })) throw new ServerError("failed", 0);
    writeSession({ token, user }, remember ? places()[1] : places()[0]);
    changed();
    void flush();
    return user;
  }
  function keepUser(user) {
    if (!session || !isUser(user)) return;
    writeSession({ token: session.token, user }, session.place);
    changed();
  }
  async function signUp({ name, icon, password, hint, remember }) {
    for (let tries = 0; ; tries++) {
      const { login } = await request("POST", "auth/suggest", { name });
      try {
        return enter(await request("POST", "auth/signup", { login, name, icon, hint, remember, key: await passwordKey(login, password) }), remember);
      } catch (error) {
        // Somebody took this login a moment earlier: the next one will do.
        if (error.key !== "loginTaken" || tries > 2) throw error;
      }
    }
  }
  const logIn = async ({ login, password, remember }) =>
    enter(await request("POST", "auth/login", { login, remember, key: await passwordKey(login, password) }), remember);
  // `proof` is { credential } from Google or { account } on a teacher's own computer.
  async function signInWith(proof, { remember, profile }) {
    const data = await request("POST", proof.credential ? "auth/google" : "auth/dev", { ...proof, remember, ...(profile ? { profile } : {}) });
    return data.needProfile ? null : enter(data, remember);
  }
  async function logOut() {
    try { await request("POST", "auth/logout"); } catch (error) { if (error.status !== 401 && error.key !== "offline") throw error; }
    writeSession(null);
    changed();
  }
  async function changePassword({ oldPassword, newPassword, hint }) {
    const { login } = session.user;
    keepUser((await request("POST", "me/password", {
      oldKey: await passwordKey(login, oldPassword), newKey: await passwordKey(login, newPassword), hint
    })).user);
  }
  const editProfile = async profile => keepUser((await request("PATCH", "me", profile)).user);
  async function deleteAccount() {
    await request("DELETE", "me");
    writeSession(null);
    changed();
  }
  const resetPassword = async (login, password) => request("POST", "admin/reset", { login, key: await passwordKey(login, password) });

  /* ---------- Results that wait for the internet ---------- */
  const isWaiting = item => isRecord(item) && /^[\w-]{8,80}$/.test(item.attemptId) && /^[0-9A-Z]{6}$/.test(item.code) &&
    (item.owner === null || /^[0-9a-f]{24}$/.test(item.owner)) && isText(item.name, 60) && (item.responses === null || isRecord(item.responses));
  const isOutbox = value => isRecord(value) && value.version === 1 && /^[0-9a-f]{32}$/.test(value.guest) &&
    Array.isArray(value.items) && value.items.length <= MAX_WAITING && value.items.every(isWaiting);
  // The guest number tells this browser's work apart when nobody has signed in.
  const outbox = () => store().readJSON(OUTBOX_KEY, isOutbox) ?? { version: 1, guest: randomHex(16), items: [] };
  function changeOutbox(edit) {
    const data = outbox();
    edit(data);
    store().setItem(OUTBOX_KEY, JSON.stringify(data));
    return data;
  }
  const waiting = code => outbox().items.filter(item => item.code === code);
  let handlers = { sent() {}, refused() {} };
  let flushing = null;
  function send(item) {
    changeOutbox(data => { data.items = [...data.items.filter(other => other.attemptId !== item.attemptId), item].slice(-MAX_WAITING); });
    return flush();
  }
  function flush() {
    flushing = (flushing ?? Promise.resolve()).then(sendWaiting).catch(error => console.error(error));
    return flushing;
  }
  async function sendWaiting() {
    const { guest, items } = changeOutbox(() => {});
    for (const item of items) {
      // Work done from an account waits until the same person signs in again.
      if (item.owner !== null && item.owner !== session?.user.id) continue;
      const { attemptId, code, name, responses } = item;
      const drop = () => changeOutbox(data => { data.items = data.items.filter(other => other.attemptId !== attemptId); });
      try {
        const result = await request("POST", `tasks/${code}/results`, {
          attemptId, ...(responses === null ? {} : { responses }), ...(item.owner === null ? { guest, name } : {})
        }, { guest: item.owner === null });
        drop();
        handlers.sent(item, result);
      } catch (error) {
        if (!(error instanceof ServerError)) throw error;
        if (error.status === 0 || error.status === 429 || error.status >= 500) return;
        if (error.status === 401 || error.key === "changePassword") continue;
        drop();
        handlers.refused(item, error.key);
      }
    }
  }
  window.addEventListener("online", () => void flush());

  window.KAAKlassServer = Object.freeze({
    request, ServerError, randomHex,
    user: () => session?.user ?? null, onChange: listener => { listeners.push(listener); },
    signUp, logIn, signInWith, logOut, changePassword, editProfile, deleteAccount, resetPassword,
    hint: async login => (await request("POST", "auth/hint", { login })).hint,
    // The saved copy shows at once; the server then says whether it still holds.
    async refresh() {
      if (session) keepUser((await request("GET", "me")).user);
    },
    send, flush, waiting, onResult: next => { handlers = next; },
    google: String(window.MATHKAA_GOOGLE_CLIENT_ID ?? ""), devLogin: window.MATHKAA_KLASS_DEV_LOGIN === true,
    contact: /^https:\/\//.test(window.MATHKAA_ADMIN_CONTACT ?? "") ? window.MATHKAA_ADMIN_CONTACT : ""
  });
})();
