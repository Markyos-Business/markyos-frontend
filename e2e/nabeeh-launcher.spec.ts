import { djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * The floating Nabeeh button never covers the new questionnaire's own buttons
 * (30 Dec 2026: it sat on "Create questionnaire"). At the top of the page and
 * at its end, from a phone to a wide window, in English and Arabic.
 */
const covered = () => {
  const nabeeh = document.querySelector("[data-nabeeh-open]")!.getBoundingClientRect();
  const bar = [...document.querySelectorAll("main button")].filter((b) => /^(Cancel|Create questionnaire|إلغاء|إنشاء الاستبيان)$/.test((b.textContent || "").trim()));
  return {
    buttons: bar.length,
    hit: bar.filter((b) => {
      const r = b.getBoundingClientRect();
      return r.left < nabeeh.right && r.right > nabeeh.left && r.top < nabeeh.bottom && r.bottom > nabeeh.top;
    }).length,
    inView: bar.every((b) => b.getBoundingClientRect().bottom <= innerHeight),
  };
};

for (const lang of ["en", "ar"] as const) {
  test(`the Nabeeh button leaves the new questionnaire's buttons clear (${lang})`, async ({ page }) => {
    const studio = await newStudio();
    const brand = await newBrand(studio);
    djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang=${JSON.stringify(lang)})`);
    await signIn(page, studio);
    await page.goto(`/w/${brand.slug}/forms/new`);
    await expect(page.locator("[data-nabeeh-open]")).toBeVisible();
    await page.getByRole("radio").first().click();

    for (const width of [360, 768, 1280, 1600, 1680, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      for (const end of [false, true]) {
        await page.locator("main").first().evaluate((m, down) => m.scrollTo(0, down ? m.scrollHeight : 0), end);
        // The button rises into place as it appears.
        await expect.poll(() => page.evaluate(covered), { message: `${lang} at ${width}px, ${end ? "end" : "top"}` }).toEqual({ buttons: 2, hit: 0, inView: true });
      }
    }
  });
}
