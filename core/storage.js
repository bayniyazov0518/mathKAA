// Page-lifetime fallback. Never copy temporary edits over an unreadable original.
(() => {
  const values = new Map();
  const faults = new Map();
  const messages = {
    kaa: "Saqlawda mashqala bar. Ózgerisler tek usı bette saqlanıwı múmkin. Betti jabıwdan aldın kerekli maǵlıwmattı kóshirip alıń.",
    uz: "Saqlashda muammo bor. O‘zgarishlar faqat shu sahifada qolishi mumkin. Sahifani yopishdan oldin kerakli ma’lumotni nusxalang.",
    ru: "Возникла проблема с сохранением. Изменения могут остаться только на этой странице. Скопируйте нужные данные до закрытия страницы."
  };
  const reasons = {
    quota: { kaa: "Saqlaw ornı tolı.", uz: "Saqlash joyi to‘lgan.", ru: "Хранилище заполнено." },
    invalid: { kaa: "Burınǵı jazba oqılmadı.", uz: "Oldingi yozuvni o‘qib bo‘lmadi.", ru: "Не удалось прочитать прежнюю запись." },
    conflict: { kaa: "Saqlanǵan jazba ózgergen.", uz: "Saqlangan yozuv o‘zgargan.", ru: "Сохранённая запись изменилась." }
  };
  function warn() {
    if (!document.body) return;
    let notice = document.getElementById("storage-warning");
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "storage-warning";
      notice.setAttribute("role", "status");
      notice.style.cssText = "padding:.5rem 1rem;background:#fff3cd;color:#442f00;font:500 14px/1.4 system-ui";
      (document.querySelector(".mk-main-area") || document.body).prepend(notice);
      new MutationObserver(warn).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
    const lang = Object.hasOwn(messages, document.documentElement.lang) ? document.documentElement.lang : "kaa";
    const details = [...new Set(faults.values())].map(reason => reasons[reason]?.[lang]).filter(Boolean);
    notice.textContent = [...details, messages[lang]].join(" ");
  }
  function fallback(key, reason) {
    if (!faults.has(key)) {
      faults.set(key, reason);
      if (document.body) warn();
      else document.addEventListener("DOMContentLoaded", warn, { once: true });
    }
  }
  function getItem(key, validate) {
    if (!faults.has(key)) {
      try {
        const value = window.localStorage.getItem(key);
        values.set(key, value);
      } catch { fallback(key, "unavailable"); }
    }
    const value = values.get(key) ?? null;
    if (value !== null && validate && !validate(value)) {
      fallback(key, "invalid");
      values.delete(key);
      return null;
    }
    return value;
  }
  function update(key, value) {
    if (!faults.has(key)) {
      try {
        const storage = window.localStorage;
        if (values.has(key) && storage.getItem(key) !== values.get(key)) fallback(key, "conflict");
        else if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
      } catch (error) {
        fallback(key, error?.name === "QuotaExceededError" ? "quota" : "unavailable");
      }
    }
    values.set(key, value);
    return !faults.has(key);
  }
  function readJSON(key, validate = () => true) {
    const raw = getItem(key);
    if (raw === null) return null;
    try {
      const value = JSON.parse(raw);
      if (validate(value)) return value;
    } catch { /* Preserve the persistent bytes for recovery. */ }
    fallback(key, "invalid");
    values.delete(key);
    return null;
  }
  function readObject(key) {
    return readJSON(key, value => value !== null && typeof value === "object" && !Array.isArray(value));
  }
  window.MathKAAStorage = { getItem, readJSON, readObject, setItem: (key, value) => update(key, String(value)),
    removeItem: key => update(key, null), status: key => faults.get(key) || "persistent" };
})();
