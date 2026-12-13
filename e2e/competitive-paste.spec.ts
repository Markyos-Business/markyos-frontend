import { call, djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * Strategy → Competitive analysis → Paste a table writes into the language
 * being edited, headers included (audit, 13 Dec 2026): an Arabic paste on
 * the Arabic interface lands in the Arabic copy, not the English one.
 */
test("an Arabic paste fills the Arabic cells and headers", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Wadi Rum Coffee");
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang="ar")`);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/competitive`);
  await page.getByRole("button", { name: "لصق جدول" }).click();
  await page.getByRole("dialog").locator("textarea").fill("المنافس\tالسعر\tالدعم\nدوال\t$$\tلا يوجد\nكوفي\t$\tجزئي");
  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await page.getByRole("button", { name: "بناء الجدول" }).click();
  await saved;
  await expect.poll(async () => {
    const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
    const { competitors, competitorColumns } = stored.data.strategy;
    return {
      names: competitors.map((c: { nameAr?: string }) => c.nameAr),
      labels: (competitorColumns ?? []).map((c: { labelAr?: string }) => c.labelAr),
      english: competitors.map((c: { name: string }) => c.name),
    };
  }).toEqual({ names: ["دوال", "كوفي"], labels: ["السعر", "الدعم"], english: ["", ""] });
  // The Arabic table shows what was pasted.
  await expect(page.getByRole("columnheader", { name: "السعر" })).toBeVisible();
});
