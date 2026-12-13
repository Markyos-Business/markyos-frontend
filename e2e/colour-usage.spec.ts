import { call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * A colour says what it's for (13 Dec 2026): a role tag and a usage note in
 * each language, edited with the colour, shown on its card and on the
 * Overview, and saved for Ask your brand and Nabeeh to read.
 */
test("a colour's role and usage are saved and shown", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Wadi Rum Coffee", { publishable: true });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/visual-identity?tab=color`);
  await page.getByRole("button", { name: "Add colour" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name", { exact: true }).fill("Dune");
  await dialog.getByRole("combobox", { name: "Role" }).click();
  await page.getByRole("option", { name: "Background" }).click();
  await dialog.getByLabel("Usage (English)").fill("Social media backgrounds");
  await dialog.getByLabel("Usage (Arabic)").fill("خلفيات التواصل الاجتماعي");
  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await dialog.getByRole("button", { name: "Add colour" }).click();
  await saved;
  await expect(page.locator("[data-color-usage]").filter({ hasText: "Background · Social media backgrounds" })).toBeVisible();

  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  const dune = stored.data.colors.find((c: { name: string }) => c.name === "Dune");
  expect(dune).toMatchObject({ role: "background", usage: "Social media backgrounds", usageAr: "خلفيات التواصل الاجتماعي" });
});
