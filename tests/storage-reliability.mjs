import assert from "node:assert/strict";

export async function checkStorageReliability({ browser, prepare, go, origin }) {
  for (const mode of ["unavailable", "read-denied", "quota", "malformed", "stale"]) {
    const context = await browser.newContext();
    try {
      await context.addInitScript(mode => {
        if (window.top !== window) return;
        if (mode === "unavailable") {
          Object.defineProperty(window, "localStorage", { value: undefined });
        } else if (mode === "read-denied") {
          Storage.prototype.getItem = () => { throw new DOMException("Denied", "SecurityError"); };
        } else if (mode === "quota") {
          localStorage.setItem("vm_theme", "light");
          const original = Storage.prototype.setItem;
          Storage.prototype.setItem = function (key, value) {
            if (key === "vm_theme") throw new DOMException("Full", "QuotaExceededError");
            return original.call(this, key, value);
          };
        } else if (mode === "malformed") {
          localStorage.setItem("vm_lang", "constructor");
          localStorage.setItem("vm_curriculum_v1", "{broken");
          localStorage.setItem("vm_practice_games_v1", "[null]");
        }
      }, mode);
      const page = await prepare(context);
      const warning = page.locator("#storage-warning");
      if (mode === "stale") await page.evaluate(() => localStorage.setItem("vm_theme", "external-edit"));
      await page.locator("#btnToggleTheme").click();
      assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
      await warning.waitFor();
      for (const [lang, text] of [["ru", "Скопируйте"], ["uz", "nusxalang"], ["kaa", "kóshirip"]]) {
        await page.locator('.lang-btn[data-lang="' + lang + '"]').click();
        await warning.filter({ hasText: text }).waitFor();
      }
      if (mode === "unavailable") {
        const routes = await page.evaluate(() => ModuleRegistry.getAll().map(({ id, status }) => ({ id, status })));
        assert.equal(routes.length, 17);
        for (const { id, status } of routes) await go(page, id, status === "soon" ? "soon" : id);
        await page.locator("#btnToggleAdmin").click();
        await page.locator("#adminPinInput").fill("2026");
        await page.locator("#adminPinInput").press("Enter");
        assert(await page.locator("#adminPinError").isVisible());
        for (const name of ["turmisliq_matematika_ekspediciyasi", "gemini-code-1796388606647"]) {
          await page.goto(origin + "/modules/kaa-sinaw/games/" + name + ".html");
          await page.locator("#nextBtn").click();
          assert.match(await page.locator("#questIndexLabel").textContent(), /2/);
          await page.locator('.lang-btn[data-lang="ru"]').click();
          await warning.filter({ hasText: "Скопируйте" }).waitFor();
        }
      }
      if (mode === "quota" || mode === "stale") {
        const [raw, current, status] = await page.evaluate(() => [localStorage.getItem("vm_theme"),
          MathKAAStorage.getItem("vm_theme"), MathKAAStorage.status("vm_theme")]);
        assert.equal(raw, mode === "quota" ? "light" : "external-edit");
        assert.equal(current, "dark");
        assert.equal(status, mode === "quota" ? "quota" : "conflict");
      }
      if (mode === "malformed") {
        await go(page, "constructor");
        assert.equal(await page.locator("#practiceGamesGrid [data-play-game]").count(), 4);
        assert.deepEqual(await page.evaluate(() => {
          MathKAAStorage.setItem("vm_practice_games_v1", "[]");
          return [localStorage.getItem("vm_lang"), localStorage.getItem("vm_curriculum_v1"),
            localStorage.getItem("vm_practice_games_v1"), MathKAAStorage.getItem("vm_practice_games_v1")];
        }), ["constructor", "{broken", "[null]", "[]"]);
      }
      console.log("PASS storage reliability — " + mode);
    } finally { await context.close(); }
  }
}
