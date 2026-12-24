// KAAKlass account pages: role, sign-in, sign-up, profile, password. klass.js shows them and
// passes in its helpers; `done` is called when somebody has signed in.
window.createKAAKlassAccount = ({ server, tx, t, esc, lang, button, heading, show, notify, render, done }) => {
  const avatars = window.KAAKlassAvatars;
  const FIELDS = ["name", "login", "password", "newPassword", "hint", "account", "resetLogin"];
  const blank = () => ({ mode: "in", role: null, icon: "circle", remember: false, proof: null, shownHint: null, temporary: null,
    busy: false, fields: Object.fromEntries(FIELDS.map(name => [name, ""])) });
  let state = blank();

  const avatar = (icon, size = 40) => `<svg class="klass-avatar" viewBox="0 0 96 96" width="${size}" height="${size}" aria-hidden="true">${(avatars[icon] ?? avatars.circle).svg}</svg>`;
  const input = (name, label, extra = "") => `<label><span>${tx(label)}</span><input name="acc-${name}" value="${esc(state.fields[name])}" autocomplete="off" ${extra}></label>`;
  const password = (name, label, autocomplete) => input(name, label, `type="password" required minlength="${autocomplete === "new-password" ? 8 : 1}" maxlength="100" autocomplete="${autocomplete}"`);
  const submit = label => `<button type="submit" class="btn btn-primary"${state.busy ? " disabled" : ""}>${tx(state.busy ? "waiting" : label)}</button>`;
  const link = (label, act, id) => `<button type="button" class="klass-link" data-act="${act}"${id ? ` data-id="${id}"` : ""}>${tx(label)}</button>`;
  const nameField = () => input("name", "profileName", 'required minlength="2" maxlength="30"');
  const hintField = () => `${input("hint", "hintWord", 'required minlength="2" maxlength="60"')}<p class="klass-hint">${tx("hintWordNote")}</p>`;
  const icons = () => `<fieldset class="klass-fieldset"><legend>${tx("chooseIcon")}</legend><div class="klass-icons">${Object.entries(avatars).map(([id, item]) =>
    `<label title="${esc(item[lang()])}"><input type="radio" name="acc-icon" value="${id}"${id === state.icon ? " checked" : ""}>${avatar(id, 56)}<span class="klass-sr">${esc(item[lang()])}</span></label>`).join("")}</div></fieldset>`;
  const remember = () => `<label class="klass-inline"><input type="checkbox" name="acc-remember"${state.remember ? " checked" : ""}><span>${tx("remember")}</span></label>`;
  const contact = () => (server.contact
    ? `<a class="btn btn-outline" href="${esc(server.contact)}" target="_blank" rel="noopener noreferrer">${tx("writeAdmin")}</a>` : "");

  function outsideButtons() {
    const own = server.devLogin ? `<form class="klass-form klass-dev" data-form="acc-dev"><p class="klass-hint">${tx("devNote")}</p>
      ${input("account", "devAccount", 'required pattern="[a-z0-9]{1,20}"')}
      <button type="submit" class="btn btn-outline"${state.busy ? " disabled" : ""}>${tx("devEnter")}</button></form>` : "";
    return `${server.google ? '<div data-google-button></div>' : ""}${own}${server.google || own ? "" : `<p class="klass-warning">${tx("error_googleOff")}</p>`}`;
  }

  function signedOutView() {
    const { role, mode } = state;
    if (mode === "profile") {
      return `<form class="klass-card klass-form klass-account" data-form="acc-profile">${heading(tx("yourProfile"), 1)}<p>${tx("profileOnly")}</p>
        ${nameField()}${icons()}<div class="klass-actions">${submit("save")}${button(tx("cancel"), "acc-mode", { id: "in" })}</div></form>`;
    }
    const roles = `<div class="klass-types" role="group" aria-label="${tx("whoAreYou")}">${["teacher", "student"].map(item =>
      `<button type="button" class="klass-pill" data-act="acc-role" data-id="${item}" aria-pressed="${item === role}">${tx(`role_${item}`)}</button>`).join("")}</div>`;
    const head = `${heading(tx("signIn"), 1)}<p>${tx("signInWhy")}</p><p class="klass-label">${tx("whoAreYou")}</p>${roles}`;
    if (!role) return `<section class="klass-card klass-account">${head}</section>`;
    if (role === "teacher") return `<section class="klass-card klass-account">${head}<p>${tx("teacherGoogle")}</p>${remember()}${outsideButtons()}</section>`;
    if (mode === "up") {
      return `<section class="klass-card klass-account">${head}<form class="klass-form" data-form="acc-up"><h2>${tx("signUp")}</h2>${nameField()}<p class="klass-hint">${tx("nameNote")}</p>${icons()}
        ${password("password", "newPassword", "new-password")}<p class="klass-hint">${tx("passwordNote")}</p>${hintField()}${remember()}
        ${submit("signUp")}</form>${link("haveLogin", "acc-mode", "in")}</section>`;
    }
    if (mode === "forgot") {
      const shown = state.shownHint === null ? "" : `<div class="klass-result" role="status">${state.shownHint
        ? `<span class="klass-label">${tx("yourHint")}</span><strong>${esc(state.shownHint)}</strong>` : `<p>${tx("noHint")}</p>`}</div>`;
      return `<section class="klass-card klass-account">${head}<form class="klass-form" data-form="acc-hint"><h2>${tx("forgot")}</h2>${input("login", "login", 'required maxlength="20" autocapitalize="none" spellcheck="false"')}
        ${submit("showHint")}</form>${shown}<p>${tx("askAdmin")}</p>${contact()}${link("back", "acc-mode", "in")}</section>`;
    }
    return `<section class="klass-card klass-account">${head}<form class="klass-form" data-form="acc-in"><h2>${tx("enterLogin")}</h2>
      ${input("login", "login", 'required maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Aybek27"')}
      ${password("password", "password", "current-password")}${remember()}${submit("signIn")}</form>
      <div class="klass-actions">${link("signUp", "acc-mode", "up")}${link("forgot", "acc-mode", "forgot")}</div>
      ${server.google || server.devLogin ? `<p class="klass-label">${tx("orGoogle")}</p>${outsideButtons()}` : ""}</section>`;
  }

  function passwordForm(user) {
    return `<form class="klass-card klass-form" data-form="acc-password"><h2>${tx("changePassword")}</h2>${user.mustChange ? `<p class="klass-warning">${tx("mustChange")}</p>` : ""}
      ${password("password", user.mustChange ? "temporaryPassword" : "oldPassword", "current-password")}
      ${password("newPassword", "newPassword", "new-password")}<p class="klass-hint">${tx("passwordNote")}</p>${hintField()}${submit("save")}</form>`;
  }

  function accountView(user) {
    const card = `<div class="klass-me">${avatar(user.icon, 72)}<div>${heading(esc(user.name), 1)}<p class="klass-meta">${tx(`role_${user.role}`)}${user.google ? " · Google" : ""}</p></div></div>
      ${user.login ? `<p class="klass-label">${tx("yourLogin")}</p><p class="klass-login">${esc(user.login)}</p>` : ""}`;
    if (user.mustChange) return `<section class="klass-card klass-account">${card}${button(tx("signOut"), "acc-out")}</section>${passwordForm(user)}`;
    if (state.mode === "welcome") {
      return `<section class="klass-card klass-account">${card}<p class="klass-warning">${tx("writeLogin")}</p>${button(tx("continue"), "acc-done", { kind: "btn-primary" })}</section>`;
    }
    const reset = user.admin ? `<form class="klass-card klass-form" data-form="acc-reset"><h2>${tx("resetTitle")}</h2><p class="klass-hint">${tx("resetNote")}</p>
      ${input("resetLogin", "login", 'required maxlength="20" autocapitalize="none" spellcheck="false"')}${submit("giveTemporary")}
      ${state.temporary ? `<div class="klass-result" role="status"><span class="klass-label">${tx("temporaryPassword")}: ${esc(state.temporary.name)}</span><strong class="klass-login">${esc(state.temporary.password)}</strong></div>` : ""}</form>` : "";
    return `<div class="klass-columns"><section class="klass-card">${card}<div class="klass-actions">${button(tx("signOut"), "acc-out", { kind: "btn-primary" })}</div></section>
      <form class="klass-card klass-form" data-form="acc-edit"><h2>${tx("yourProfile")}</h2>${nameField()}${icons()}${submit("save")}</form>
      ${user.login ? passwordForm(user) : ""}${reset}
      <section class="klass-card"><h2>${tx("deleteAccount")}</h2><p>${tx(user.role === "teacher" ? "deleteTeacherText" : "deleteStudentText")}</p>
      <div class="klass-actions">${button(tx("deleteAccount"), "acc-delete", { kind: "btn-danger-ghost" })}</div></section></div>`;
  }

  /* ---------- Google's button. Its script loads only here, so nobody else's visit reaches Google. ---------- */
  let googleReady = null;
  const loadGoogle = () => googleReady ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = () => {
      window.google.accounts.id.initialize({ client_id: server.google, callback: ({ credential }) => void withProof({ credential }) });
      resolve();
    };
    script.onerror = () => {
      googleReady = null;
      reject(new server.ServerError("offline", 0));
    };
    document.head.append(script);
  });
  async function mounted(root) {
    const place = root.querySelector("[data-google-button]");
    if (!place) return;
    try {
      await loadGoogle();
      if (place.isConnected) window.google.accounts.id.renderButton(place, { theme: "outline", size: "large", text: "continue_with", locale: lang() === "ru" ? "ru" : "uz" });
    } catch (error) { failed(error); }
  }

  /* ---------- What the buttons do ---------- */
  const failed = error => {
    if (!(error instanceof server.ServerError)) throw error;
    notify(`error_${error.key}`, "error");
  };
  async function work(run) {
    if (state.busy) return;
    state.busy = true;
    render();
    let problem = null;
    try { await run(); } catch (error) { problem = error; }
    state.busy = false;
    render();
    if (problem) failed(problem);
  }
  // The reminder is shown to anyone who types the login, so it must not give the password away.
  function hintProblem(text, secret) {
    const [hint, value] = [text, secret].map(item => item.toLowerCase().replace(/\s/g, ""));
    for (let i = 0; i + 4 <= value.length; i++) if (hint.includes(value.slice(i, i + 4))) return true;
    return false;
  }
  function finish(mode = null) {
    state = { ...blank(), mode: mode ?? "in" };
    if (mode) show("account");
    else done();
  }
  async function withProof(proof) {
    await work(async () => {
      const user = await server.signInWith(proof, { remember: state.remember });
      if (user) finish();
      else Object.assign(state, { mode: "profile", proof });
    });
  }

  const forms = {
    "acc-in": () => work(async () => {
      const { login, password: secret } = state.fields;
      const user = await server.logIn({ login: login.trim(), password: secret, remember: state.remember });
      if (user.mustChange) {
        state.fields.password = "";
        show("account");
      } else finish();
    }),
    "acc-up": () => {
      const { name, password: secret, hint } = state.fields;
      if (hintProblem(hint, secret)) return notify("hintTooClose", "error");
      return work(async () => {
        await server.signUp({ name, icon: state.icon, password: secret, hint, remember: state.remember });
        finish("welcome");
      });
    },
    "acc-hint": () => work(async () => { state.shownHint = await server.hint(state.fields.login.trim()); }),
    "acc-dev": () => withProof({ account: state.fields.account }),
    "acc-profile": () => work(async () => {
      const { proof, role, icon, remember: keep, fields } = state;
      if (await server.signInWith(proof, { remember: keep, profile: { role, name: fields.name, icon } })) finish();
    }),
    "acc-edit": () => work(async () => {
      await server.editProfile({ name: state.fields.name, icon: state.icon });
      window.MathKAAShell.toast(t("saved"));
    }),
    "acc-password": () => {
      const { password: oldPassword, newPassword, hint } = state.fields;
      if (hintProblem(hint, newPassword)) return notify("hintTooClose", "error");
      return work(async () => {
        const forced = server.user().mustChange;
        await server.changePassword({ oldPassword, newPassword, hint });
        window.MathKAAShell.toast(t("saved"));
        if (forced) finish();
        else open();
      });
    },
    "acc-reset": () => work(async () => {
      state.temporary = null;
      const login = state.fields.resetLogin.trim();
      const letters = "abcdefghjkmnpqrstuvwxyz23456789";
      const secret = Array.from(crypto.getRandomValues(new Uint32Array(10)), value => letters[value % letters.length]).join("");
      const { name } = await server.resetPassword(login, secret);
      state.temporary = { name, password: secret };
    })
  };
  const actions = {
    "acc-role": id => {
      Object.assign(state, { role: id, mode: "in", shownHint: null });
      setTestAccount();
      show("account");
    },
    "acc-mode": id => {
      Object.assign(state, { mode: id, proof: null, shownHint: null });
      show("account");
    },
    "acc-done": () => finish(),
    "acc-out": () => work(async () => {
      await server.logOut();
      state = blank();
    }),
    "acc-delete": () => {
      if (!window.confirm(t("deleteAccountConfirm"))) return;
      return work(async () => {
        await server.deleteAccount();
        state = blank();
      });
    }
  };
  function onInput({ name, value, checked }) {
    if (name === "acc-icon") state.icon = value;
    else if (name === "acc-remember") state.remember = checked;
    else if (FIELDS.includes(name.slice(4))) state.fields[name.slice(4)] = value;
  }
  // On a teacher's own computer the test account is ready, so one press is enough.
  function setTestAccount() {
    if (server.devLogin) state.fields.account = state.role === "teacher" ? "ustaz1" : "oqiwshi1";
  }
  // Opening the page fills the profile form with what is saved.
  function open(role = null) {
    const user = server.user();
    state = { ...blank(), role };
    setTestAccount();
    if (user) {
      state.icon = user.icon;
      state.fields.name = user.name;
    }
    show("account");
  }

  return {
    view: () => { const user = server.user(); return user ? accountView(user) : signedOutView(); },
    avatar, mounted, actions, forms, onInput, open
  };
};
