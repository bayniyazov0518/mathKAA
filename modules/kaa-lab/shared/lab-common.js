/**
 * MathKAA — Shared Runtime for Standalone KAALab HTML Laboratories
 * Syncs ?lang=kaa|uz|ru, Light/Dark theme, and origin-checked postMessage events.
 */
(function () {
  "use strict";

  const ALLOWED_LANGS = new Set(["kaa", "uz", "ru"]);
  const ALLOWED_THEMES = new Set(["light", "dark"]);

  function parseQuery() {
    const params = new URLSearchParams(window.location.search || "");
    const lang = params.get("lang");
    const theme = params.get("theme");
    return {
      lang: ALLOWED_LANGS.has(lang) ? lang : "kaa",
      theme: ALLOWED_THEMES.has(theme) ? theme : "light"
    };
  }

  function applyState(nextLang, nextTheme, onSync) {
    if (ALLOWED_LANGS.has(nextLang)) {
      document.documentElement.lang = nextLang;
    }
    if (ALLOWED_THEMES.has(nextTheme)) {
      document.documentElement.setAttribute("data-theme", nextTheme);
    }
    if (typeof onSync === "function") {
      onSync({
        lang: document.documentElement.lang || "kaa",
        theme: document.documentElement.getAttribute("data-theme") || "light"
      });
    }
  }

  function init(onSync) {
    const initial = parseQuery();
    applyState(initial.lang, initial.theme, onSync);

    window.addEventListener("message", (event) => {
      if (event.origin && window.location.origin !== "null" && event.origin !== window.location.origin) {
        return;
      }
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "setLang" && ALLOWED_LANGS.has(data.lang)) {
        applyState(data.lang, document.documentElement.getAttribute("data-theme"), onSync);
      } else if (data.type === "setTheme" && ALLOWED_THEMES.has(data.theme)) {
        applyState(document.documentElement.lang, data.theme, onSync);
      }
    });
  }

  window.KAALabShared = { init, parseQuery };
})();
