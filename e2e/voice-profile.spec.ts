import { djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * The voice drafted with AI (the backend's local stand-in answers): from
 * Personality & tone to Drafts, and back into the brand once accepted.
 */
test("the voice is drafted, reviewed in Drafts and accepted into Personality & tone", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  // The brand needs some strategy to draft from.
  djangoShell(
    `from apps.brands.models import Workspace; w = Workspace.objects.get(pk=${JSON.stringify(brand.id)}); w.data.setdefault("strategy", {})["purpose"] = "Make specialty coffee a daily ritual for students."; w.save()`
  );
  await signIn(page, studio);

  await page.goto(`/w/${brand.slug}/strategy/tone`);
  await expect(page.getByRole("heading", { name: "Voice per channel" })).toBeVisible();
  await expect(page.getByText(/left of \d+ this month/)).toBeVisible();
  await page.getByRole("button", { name: "Draft the voice" }).click();
  await expect(page.getByText("The voice draft is in Drafts.")).toBeVisible();

  await page.getByRole("link", { name: "Open Drafts" }).click();
  const card = page.locator("article").filter({ hasText: "Voice profile" });
  await expect(card.getByText("Warm, not casual").first()).toBeVisible();
  await expect(card.getByText("Instagram")).toBeVisible();

  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await card.getByRole("button", { name: /draft actions/ }).click();
  await page.getByRole("menuitem", { name: "Accept" }).click();
  await saved;

  await page.goto(`/w/${brand.slug}/strategy/tone`);
  await expect(page.getByText("Warm, not casual").first()).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Channel" }).first()).toHaveValue("Instagram");
  // Key terms land in the term base, its own section since 12 Dec 2026.
  await page.goto(`/w/${brand.slug}/strategy/terms`);
  await expect(page.getByRole("textbox", { name: "Say" }).first()).toHaveValue("specialty coffee");
});
