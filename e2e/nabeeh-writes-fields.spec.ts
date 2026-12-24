import { call, djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * The Strategy assistant card is gone from every Strategy section (QA 20 Dec
 * 2026); Nabeeh's panel writes a field instead, into Drafts (decided 24 Dec).
 * The backend's stand-in (DISCOVERY_ANALYSIS_FAKE=1) writes the purpose when a
 * message asks it to write.
 */

const SECTIONS = ["purpose", "vision-mission", "objectives", "core-values", "audience", "competitive", "positioning-options", "positioning", "uvp", "tone", "terms"];

for (const lang of ["en", "ar"] as const) {
  for (const [width, label] of [[1280, "desktop"], [390, "phone"]] as const) {
    test(`no Strategy section has the assistant card (${lang}, ${label})`, async ({ page }) => {
      const studio = await newStudio("Omar Aziz");
      const brand = await newBrand(studio, "Sahara Tea");
      djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang=${JSON.stringify(lang)})`);
      await signIn(page, studio);
      await page.setViewportSize({ width, height: 900 });
      for (const section of SECTIONS) {
        await page.goto(`/w/${brand.slug}/strategy/${section}`);
        await expect(page.getByRole("navigation", { name: lang === "ar" ? "القسم السابق والتالي" : "Previous and next section" })).toBeVisible();
        await expect(page.locator("[data-strategy-assistant]")).toHaveCount(0);
        await expect(page.getByText(lang === "ar" ? "المساعد الاستراتيجي" : "Strategy assistant")).toHaveCount(0);
        await expect(page.getByRole("button", { name: lang === "ar" ? "ناقش القسم" : "Talk it through" })).toHaveCount(0);
      }
    });
  }
}

test("Nabeeh, opened from a Strategy section, writes a field to Drafts", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  await page.getByRole("button", { name: "Ask Nabeeh" }).click();
  const panel = page.getByRole("dialog", { name: "Nabeeh" });
  await panel.getByLabel("Message Nabeeh").fill("Write our purpose");
  await panel.getByRole("button", { name: "Send", exact: true }).click();

  const note = panel.locator("[data-nabeeh-wrote-field]");
  await expect(note).toContainText("Purpose is waiting in Drafts.");
  // The Strategy is unchanged until the draft is accepted.
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  expect(stored.data?.strategy?.purpose ?? "").toBe("");

  await note.getByRole("link", { name: "Open Drafts" }).click();
  await expect(page).toHaveURL(new RegExp(`/w/${brand.slug}/drafts`));
  const card = page.getByText("Stand-in purpose from Nabeeh.");
  await expect(card).toBeVisible();
  await expect(page.getByText(/Nabeeh — Purpose/)).toBeVisible();
});

test("a plain question writes nothing", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  await page.getByRole("button", { name: "Ask Nabeeh" }).click();
  const panel = page.getByRole("dialog", { name: "Nabeeh" });
  await panel.getByLabel("Message Nabeeh").fill("What is missing?");
  await panel.getByRole("button", { name: "Send", exact: true }).click();
  await expect(panel.locator('[data-turn="assistant"]')).toHaveCount(1);
  await expect(panel.locator("[data-nabeeh-wrote-field]")).toHaveCount(0);
});
