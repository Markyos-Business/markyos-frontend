import { expect, newBrand, newStudio, payBrand, signIn, test } from "./fixtures";

/*
 * The one upgrade modal (billing epic 2.4), from each place a Free rule
 * stops someone. The price is the server's; the PayPal button itself is
 * PayPal's and isn't clicked here (sandbox click-through checklist).
 */

test("a second brand needs the first one subscribed", async ({ page }) => {
  const studio = await newStudio();
  await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto("/brands");
  await page.getByRole("button", { name: "New brand" }).first().click();
  const modal = page.getByRole("dialog", { name: "Choose a plan" });
  await expect(modal).toBeVisible();
  await expect(modal.getByText("Your account has one brand without a plan: Sahara Tea. A plan covers up to 10 brands.")).toBeVisible();
  await expect(modal.getByText(/USD\s*29 a month, for your account/)).toBeVisible();
});

test("with its brand subscribed, the account adds another without the modal", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  payBrand(brand.id);
  await signIn(page, studio);
  await page.goto("/brands");
  await page.getByRole("button", { name: "New brand" }).first().click();
  await expect(page).toHaveURL(/\/brands\/new$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("editors on a brand without a plan point to subscribing it", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/team`);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  // Studio buys one plan for the account, so the words are the account's (QA M4).
  await expect(page.getByText("Your account has no plan, and its editor room is used. Choose a plan to add editors across your brands, or add them as viewers.")).toBeVisible();
  await page.getByRole("button", { name: "Choose a plan", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "More editors need a plan" })).toBeVisible();
});

test("a Studio trial has its plan's editor seats (QA 12 Dec 2026)", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/team`);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Email" })).toBeVisible();
  await expect(page.getByText(/editor room is used|seats are full|editor seats filled/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Choose a plan", exact: true })).toHaveCount(0);
});

test("hiding the badge on a brand without a plan offers the subscription", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  await page.getByRole("button", { name: "Choose a plan", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Removing the badge needs a plan" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("With a plan, your brands can hide the Made with Markyos badge. Choose one to switch it off on Sahara Tea.")).toBeVisible();
});

test("a Studio trial hides the badge with the paid switch (ticket 14 Dec 2026)", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.getByText("Your public pages don't show the “Made with Markyos” badge during the trial.", { exact: false })).toBeVisible();
  const badge = page.getByRole("switch", { name: "Hide the “Made with Markyos” badge" });
  await expect(badge).toBeEnabled();
  await expect(badge).toBeChecked();
});

test("the Studio plan lists its AI limits, the password and the custom domain (ticket 14 Dec 2026)", async ({ page }) => {
  const other = await newStudio("Omar Aziz");
  const first = await newBrand(other, "Nile Bakery");
  await signIn(page, other);
  await page.goto(`/w/${first.slug}/settings`);
  await page.getByRole("button", { name: "Choose a plan", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Nabeeh: 150 answers a month")).toBeVisible();
  await expect(dialog.getByText("AI mockups: 40 a month")).toBeVisible();
  await expect(dialog.getByText("A password on the guideline site")).toBeVisible();
  await expect(dialog.getByText("A custom domain for each brand, until handoff")).toBeVisible();
});

test("the new-brand form asks for a plan before creating a second free brand", async ({ page }) => {
  const studio = await newStudio();
  await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto("/brands/new");
  await page.getByRole("textbox").first().fill("Nile Bakery");
  await page.getByRole("button", { name: /Create|Continue/ }).first().click();
  await expect(page.getByRole("dialog", { name: "Choose a plan" })).toBeVisible();
});
