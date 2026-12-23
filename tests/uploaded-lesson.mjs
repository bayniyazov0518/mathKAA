// The lesson viewer now opens only lessons saved in this browser. Save one and open it.
export async function openUploadedLesson(page) {
  await page.evaluate(() => {
    const text = { title: "Uploaded lesson", objective: "" };
    localStorage.setItem("vm_curriculum_v1", JSON.stringify({ version: 1, grades: [], lessons: [
      { id: "archive", grade: "5", lessonUrl: "./modules/kaa-sabaq/lessons/removed.html", i18n: { kaa: text, uz: text, ru: text } },
      { id: "uploaded", grade: "5", branch: "algebra", i18n: { kaa: text, uz: text, ru: text },
        htmlContent: '<!DOCTYPE html><html><body><p id="uploaded">OK</p></body></html>' }
    ] }));
  });
  await page.reload();
  const menu = page.locator("#btnMobileMenu");
  if (await menu.isVisible()) await menu.click();
  await page.locator('[data-mod-nav="lessons"]').click();
  await page.locator('[data-cview="all"]').click();
  await page.locator('button[data-open-iframe="uploaded"]').click();
}
