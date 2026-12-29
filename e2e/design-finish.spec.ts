import { call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/* The last details of the designer's screens (Stitch c7, c19, c24, b4), 28 Dec 2026. */

test("moving a tone slider is saved once, shows as saved and survives a reload", async ({ page }) => {
  const studio = await newStudio("Nour Haddad");
  const brand = await newBrand(studio, "Sahara Tea", { client: false });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/tone`);
  const slider = page.getByRole("slider", { name: "Warm and friendly to Formal and neutral" });
  await expect(slider).toHaveValue("50");
  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await slider.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("30");
  await saved;
  await expect(page.locator('[data-sync="saved"]')).toHaveText("Saved");
  await expect.poll(async () => (await call(`/brands/${brand.id}/`, { token: studio.token })).data.strategy?.toneScale).toEqual({ formal: 30 });
  await page.reload();
  await expect(slider).toHaveValue("30");
});

test("a move made just before leaving the page is still saved", async ({ page }) => {
  const studio = await newStudio("Nour Haddad");
  const brand = await newBrand(studio, "Sahara Tea", { client: false });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/tone`);
  await page.getByRole("slider", { name: "Direct and short to Poetic and detailed" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.getByRole("link", { name: /Purpose/ }).first().click();
  await expect.poll(async () => (await call(`/brands/${brand.id}/`, { token: studio.token })).data.strategy?.toneScale).toEqual({ detailed: 55 });
});

test("a saved content check appears in the list", async ({ page }) => {
  const studio = await newStudio("Nour Haddad");
  const brand = await newBrand(studio, "Sahara Tea", { client: false });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/compliance`);
  await expect(page.getByText("No checks saved yet.", { exact: false })).toBeVisible();
  await call(`/brands/${brand.id}/tone-checks/`, { token: studio.token, method: "POST", body: { score: 41, topNote: "Too formal", topNoteAr: "رسمي أكثر", language: "en" } });
  await page.reload();
  const list = page.locator("[data-saved-checks]");
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await expect(list).toContainText("Too formal");
  await expect(list).toContainText("41");
});

test("People says who hasn't taken up their invitation", async ({ page }) => {
  const studio = await newStudio("Nour Haddad");
  await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto("/people");
  await expect(page.getByRole("columnheader", { name: "Status" })).toBeVisible();
  await expect(page.getByText("Invite pending").first()).toBeVisible();
});

test("the builder's switch hides a section and shows it again", async ({ page }) => {
  const studio = await newStudio("Nour Haddad");
  const brand = await newBrand(studio, "Sahara Tea", { client: false });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/builder`);
  await page.getByRole("treeitem").nth(1).click();
  await page.getByRole("radio", { name: "Layout" }).or(page.getByRole("tab", { name: "Layout" })).first().click();
  const shown = page.getByRole("switch", { name: "Show in the guideline" });
  await expect(shown).toBeChecked();
  await shown.click();
  await expect(shown).not.toBeChecked();
  await shown.click();
  await expect(shown).toBeChecked();
});
