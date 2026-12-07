import { expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * Custom domains for guideline sites (4 Dec 2026). The review backend has no
 * Vercel token, so these cover what an owner sees before connecting: a free
 * brand is pointed to the plans, a paid one is told the feature is being
 * set up. Connecting, DNS records and verifying are covered by the backend's
 * tests with Vercel stood in for (apps/brands/test_domains.py).
 */

test("a free brand's owner is told custom domains come with Studio and Company", async ({ page }) => {
  const studio = await newStudio("Nour Haddad");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  const section = page.locator("[data-custom-domain]");
  await expect(section).toContainText("Custom domains come with the Studio and Company plans.");
  await expect(section.getByRole("link", { name: "See plans" })).toHaveAttribute("href", `/w/${brand.slug}/settings?tab=billing`);
  await expect(section.getByRole("textbox", { name: "Domain" })).toHaveCount(0);
});

test("a paid brand's owner is told custom domains are being set up until Vercel is", async ({ page }) => {
  const studio = await newStudio("Nour Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  const section = page.locator("[data-custom-domain]");
  await expect(section).toContainText("Custom domains are being set up.");
  await expect(section.getByRole("textbox", { name: "Domain" })).toHaveCount(0);
});
