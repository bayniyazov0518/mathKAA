// "My data": save this device's work to a file, open it again, or delete it on a shared computer.
// Loaded before every other script: open modules save on pagehide, so the deletion runs at the
// start of the next page load.
(() => {
  "use strict";

  const REQUEST_KEY = "mathkaa.clear-request";
  // Other sites can share this origin's storage, so only MathKAA key prefixes are touched.
  const OWNED = /^(vm_|mk_|mathkaa|kaa(?:qural|formula|lab|sinaw|baha|oyin|doska|sabaq|jarat)[-_.])/i;
  // Language, theme and similar choices say nothing about a person.
  const PREFERENCES = new Set([
    "vm_lang", "vm_theme", "vm_snow", "mathkaa_theme", "mathkaa-theme", "mathkaa_lab026_theme",
    "kaaqural-lang", "kaaqural-dark", "kaaqural-favorites", "kaaformula_theme_v1",
    "mathkaa_kaaturmis_theme_v1", "mathkaa_kaaturmis_lang_v1", "mathkaa_tapsirma_prefs_v1",
    "kaajarat.lang", "kaajarat.theme",
    "kaaoyin_lang_v1", "kaaoyin_theme_v1", "kaaoyin_sound_enabled_v1"
  ]);
  const ASSESSMENT_KEY = "mathkaa.assessment.v1";
  // A teacher's own work, deleted only when the checkbox is ticked.
  const TEACHER_WORK = new Set([
    "vm_custom_lessons", "vm_curriculum_v1", "vm_practice_games_v1", "vm_kaalab_registry_overrides_v1",
    "mathkaa.kaadoska", "mathkaa_tapsirma_saved_v1", "mathkaa.kaaklass.v1", "mathkaa.kaaklass.names.v1",
    "mathkaa.kaaklass.sheets.v1", "mathkaa.kaajarat.decks.v2", "mathkaa.kaajarat.activeDeck.v2",
    "mathkaa.kaajarat.customTopics.v1", ASSESSMENT_KEY
  ]);

  const BACKUP_KIND = "mathkaa-backup";
  const MAX_BACKUP_CHARS = 12 * 1024 * 1024;
  // A sign-in opens an account, so it never goes into a file that people pass on.
  const NOT_IN_FILE = new Set(["vm_admin_pin", "mathkaa.session.v1"]);

  // Files come from outside, so they pass the same key rules as saving does.
  const isPortable = key => OWNED.test(key) && !PREFERENCES.has(key) && !NOT_IN_FILE.has(key);

  function readBackup(raw) {
    const file = JSON.parse(raw);
    if (file?.kind !== BACKUP_KIND || file.version !== 1 || !file.data || Array.isArray(file.data)) {
      throw new TypeError("invalid-backup");
    }
    const entries = Object.entries(file.data);
    if (!entries.length || !entries.every(([key, value]) => isPortable(key) && typeof value === "string")) {
      throw new TypeError("invalid-backup");
    }
    return entries;
  }

  function saveBackup() {
    const data = {};
    for (const key of Object.keys(window.localStorage)) {
      if (isPortable(key)) data[key] = window.localStorage.getItem(key);
    }
    if (!Object.keys(data).length) return false;
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
    const file = JSON.stringify({ kind: BACKUP_KIND, version: 1, savedAt: now.toISOString(), data });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([file], { type: "application/json" }));
    link.download = `mathkaa-${day}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    return true;
  }

  // Everything is written, or nothing is.
  function restoreBackup(entries) {
    // Removing the frames makes their pages save now, not after the file is written.
    for (const frame of document.querySelectorAll("iframe")) frame.remove();
    const storage = window.localStorage;
    const previous = entries.map(([key]) => [key, storage.getItem(key)]);
    try {
      for (const [key] of entries) storage.removeItem(key);
      for (const [key, value] of entries) storage.setItem(key, value);
      window.sessionStorage.setItem(REQUEST_KEY, "restored");
    } catch {
      for (const [key] of previous) storage.removeItem(key);
      for (const [key, value] of previous) if (value !== null) storage.setItem(key, value);
      window.sessionStorage.setItem(REQUEST_KEY, "full");
    }
    // This page still holds the old data and must not save it over the file's.
    Storage.prototype.setItem = () => {};
    Storage.prototype.removeItem = () => {};
    window.location.reload();
  }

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
      outcome = ["restored", "full"].includes(request) ? request
        : clearData(request === "all") ? "done" : "failed";
    }
  } catch { /* Storage is blocked, so nothing is saved in this browser. */ }

  document.addEventListener("DOMContentLoaded", () => {
    const dialog = document.getElementById("deviceDataDialog");
    const includeWork = document.getElementById("deviceDataWork");
    const show = result => {
      for (const part of dialog.querySelectorAll("[data-device-data]")) part.hidden = part.dataset.deviceData !== result;
      if (!dialog.open) dialog.showModal();
    };
    const fileInput = document.getElementById("deviceDataFile");
    let chosen = null;
    document.getElementById("btnDeviceData").addEventListener("click", () => show("menu"));
    document.getElementById("deviceDataSave").addEventListener("click", () => {
      let saved = false;
      try { saved = saveBackup(); } catch { /* Storage is blocked, so there is nothing to save. */ }
      show(saved ? "saved" : "empty");
    });
    document.getElementById("deviceDataOpen").addEventListener("click", () => {
      fileInput.value = "";
      fileInput.click();
    });
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files[0];
      if (!file) return;
      try {
        if (file.size > MAX_BACKUP_CHARS * 3) throw new RangeError("invalid-backup");
        const raw = await file.text();
        if (raw.length > MAX_BACKUP_CHARS) throw new RangeError("invalid-backup");
        chosen = readBackup(raw);
        document.getElementById("deviceDataFileName").textContent = file.name;
        show("restore");
      } catch {
        chosen = null;
        show("invalid");
      }
    });
    document.getElementById("deviceDataRestore").addEventListener("click", () => {
      if (chosen) restoreBackup(chosen);
    });
    document.getElementById("deviceDataDelete").addEventListener("click", () => {
      includeWork.checked = false;
      show("ask");
    });
    document.getElementById("deviceDataConfirm").addEventListener("click", () => {
      try {
        window.sessionStorage.setItem(REQUEST_KEY, includeWork.checked ? "all" : "personal");
      } catch {
        show("failed");
        return;
      }
      window.location.reload();
    });
    if (outcome) show(outcome);
  });
})();
