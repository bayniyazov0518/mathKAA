/**
 * Shared shell of the KAAOyın games: content file, language, theme and saved values.
 * Language: ?lang= and the platform's "setLang" message.
 */
(function () {
  "use strict";

  const LANGS = ["kaa", "uz", "ru"];
  const LOAD_ERROR = {
    kaa: "Oyın maǵlıwmatı júklenbedi. Betti internet arqalı ashıp kóriń.",
    uz: "O‘yin ma’lumotlari yuklanmadi. Sahifani internet orqali ochib ko‘ring.",
    ru: "Данные игры не загрузились. Откройте страницу через интернет."
  };
  const query = new URLSearchParams(location.search);
  const store = {
    read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Saving is optional. */ } }
  };
  const root = document.documentElement;
  const isTheme = v => v === "light" || v === "dark";

  function platformTheme() {
    try { return localStorage.getItem("vm_theme"); } catch { return null; }
  }

  const escape = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const fill = (text, vars = {}) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  /** Loads the content. Calls onTexts after every language change, not on load. */
  async function load(url, onTexts) {
    if (!root.dataset.theme) {
      root.dataset.theme = [query.get("theme"), platformTheme()].find(isTheme)
        || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    }
    let lang = LANGS.includes(query.get("lang")) ? query.get("lang") : "kaa";
    let data;
    try {
      const inline = document.getElementById("game-data");
      data = inline ? JSON.parse(inline.textContent) : await (await fetch(url)).json();
    } catch {
      document.getElementById("feedback").textContent = LOAD_ERROR[lang];
      return null;
    }

    const shell = {
      data, store, escape,
      get lang() { return lang; },
      /** Text for textContent and attributes. */
      raw: (key, vars) => fill(data.ui[lang][key] ?? "", vars),
      /** The same text, escaped for innerHTML. */
      t: (key, vars) => fill(escape(data.ui[lang][key] ?? ""), vars),
      /** A {kaa, uz, ru} text, escaped for innerHTML. */
      pick: (texts, vars) => fill(escape(texts[lang] ?? ""), vars)
    };

    const langs = document.getElementById("langs");
    function drawTexts() {
      root.lang = lang;
      document.title = shell.raw("title");
      document.querySelectorAll("[data-ui]").forEach(el => { el.textContent = shell.raw(el.dataset.ui); });
      langs.setAttribute("aria-label", shell.raw("language"));
      langs.innerHTML = LANGS.map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}">${{ kaa: "KAA", uz: "O‘Z", ru: "RU" }[l]}</button>`).join("");
    }
    function setLang(next) {
      if (!LANGS.includes(next) || next === lang) return;
      lang = next;
      drawTexts();
      onTexts();
    }
    langs.addEventListener("click", e => setLang(e.target.closest("[data-lang]")?.dataset.lang));
    addEventListener("message", e => {
      if (location.origin !== "null" && e.origin !== location.origin) return;
      if (e.data?.type === "setLang") setLang(e.data.lang);
      if (e.data?.type === "setTheme" && isTheme(e.data.theme)) root.dataset.theme = e.data.theme;
    });
    // The platform has its own language switch; show ours only when opened on its own.
    langs.hidden = query.has("lang");
    drawTexts();
    return shell;
  }

  window.GameShell = { load };
})();
