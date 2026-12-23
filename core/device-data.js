// "Clear this device's data" for shared computers. Loaded before every other script:
// open modules save on pagehide, so the deletion runs at the start of the next page load.
(() => {
  "use strict";

  const REQUEST_KEY = "mathkaa.clear-request";
  // Other sites can share this origin's storage, so only MathKAA key prefixes are touched.
  const OWNED = /^(vm_|mk_|mathkaa|kaa(?:qural|formula|lab|sinaw|baha|oyin|doska|sabaq)[-_.])/i;
  // Language, theme and similar choices say nothing about a person.
  const PREFERENCES = new Set([
    "vm_lang", "vm_theme", "vm_snow", "mathkaa_theme", "mathkaa-theme", "mathkaa_lab026_theme",
    "kaaqural-lang", "kaaqural-dark", "kaaqural-favorites", "kaaformula_theme_v1",
    "mathkaa_kaaturmis_theme_v1", "mathkaa_kaaturmis_lang_v1", "mathkaa_tapsirma_prefs_v1"
  ]);
  const ASSESSMENT_KEY = "mathkaa.assessment.v1";
  // A teacher's own work, deleted only when the checkbox is ticked.
  const TEACHER_WORK = new Set([
    "vm_custom_lessons", "vm_curriculum_v1", "vm_practice_games_v1", "vm_kaalab_registry_overrides_v1",
    "mathkaa.kaadoska", "mathkaa_tapsirma_saved_v1", ASSESSMENT_KEY
  ]);

  function removeAttempts() {
    const raw = window.localStorage.getItem(ASSESSMENT_KEY);
    if (raw === null) return;
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved.data.attempts)) throw new TypeError("invalid-data");
    saved.data.attempts = [];
    window.localStorage.setItem(ASSESSMENT_KEY, JSON.stringify(saved));
  }

  function clearData(includeWork) {
    let complete = true;
    for (const key of Object.keys(window.localStorage)) {
      if (!OWNED.test(key) || PREFERENCES.has(key)) continue;
      if (!includeWork && TEACHER_WORK.has(key)) continue;
      try { window.localStorage.removeItem(key); } catch { complete = false; }
    }
    if (!includeWork) {
      // Unreadable tests are left alone, and the person is told that something stayed.
      try { removeAttempts(); } catch { complete = false; }
    }
    return complete;
  }

  let outcome = null;
  try {
    const request = window.sessionStorage.getItem(REQUEST_KEY);
    if (request !== null) {
      window.sessionStorage.removeItem(REQUEST_KEY);
      outcome = clearData(request === "all") ? "done" : "failed";
    }
  } catch { /* Storage is blocked, so nothing is saved in this browser. */ }

  document.addEventListener("DOMContentLoaded", () => {
    const dialog = document.getElementById("deviceDataDialog");
    const includeWork = document.getElementById("deviceDataWork");
    const show = result => {
      for (const part of dialog.querySelectorAll("[data-device-data]")) part.hidden = part.dataset.deviceData !== result;
      dialog.showModal();
    };
    document.getElementById("btnDeviceData").addEventListener("click", () => {
      includeWork.checked = false;
      show("ask");
    });
    document.getElementById("deviceDataConfirm").addEventListener("click", () => {
      try {
        window.sessionStorage.setItem(REQUEST_KEY, includeWork.checked ? "all" : "personal");
      } catch {
        dialog.close();
        show("failed");
        return;
      }
      window.location.reload();
    });
    if (outcome) show(outcome);
  });
})();
