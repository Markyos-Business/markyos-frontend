import { djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * The designer's four guideline templates (Stitch, Dec 2026) render a brand's
 * guideline in both languages: Editorial, Bold bento, Minimal dark and
 * Presentation. Each shows its own chrome and the shared sections under it.
 */
const TEMPLATES: { id: string; en: RegExp; ar: RegExp }[] = [
  { id: "editorial", en: /Guide contents/, ar: /محتويات الدليل/ },
  { id: "bento", en: /Asset kit/, ar: /حقيبة الأصول/ },
  { id: "spec", en: /Brand spec/, ar: /مواصفات الهوية/ },
  { id: "slides", en: /Next slide/, ar: /الشريحة التالية/ },
];

test("the four designer templates render the guideline in English and Arabic", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Wadi Rum Coffee", { publishable: true });
  await signIn(page, studio);

  for (const t of TEMPLATES) {
    djangoShell(
      `from apps.brands.models import Workspace as W; w=W.objects.get(pk=${JSON.stringify(brand.id)}); w.data={**w.data, "guidelineTemplate": ${JSON.stringify(t.id)}}; w.save()`,
    );
    await page.goto(`/v/${brand.slug}?preview=1`);
    const lang = page.getByRole("radiogroup", { name: /Preview language|لغة المعاينة/ });

    await lang.getByRole("radio", { name: /English/ }).click();
    await expect(page.getByText(t.en).or(page.getByRole("button", { name: t.en })).first()).toBeVisible();
    await expect(page.locator("#color")).toHaveCount(1);
    await expect(page.locator("[dir=ltr][data-guideline-surface]")).toHaveCount(1);

    await lang.getByRole("radio", { name: /العربية/ }).click();
    await expect(page.getByText(t.ar).or(page.getByRole("button", { name: t.ar })).first()).toBeVisible();
    await expect(page.locator("[dir=rtl][data-guideline-surface]")).toHaveCount(1);
  }
});
