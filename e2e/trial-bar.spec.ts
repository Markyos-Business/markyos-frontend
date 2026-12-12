import { expect, newBrand, newStudio, payBrand, signIn, test } from "./fixtures";

/*
 * The 14-day trial starts by itself at sign-up. Every account on it sees a
 * bar with the days left; a Company's plan card says until when; and the
 * bar goes once a plan pays or the trial ends.
 */

test("a studio on its trial sees the days left, and the bar says it started by itself", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  await signIn(page, studio);
  await page.goto("/brands");
  const bar = page.locator("[data-trial-bar]");
  await expect(bar).toContainText(/Free trial: 1[34] days left, until /);
  await expect(bar).toContainText("It started when you signed up");
  await expect(bar.getByRole("link", { name: "Choose a plan" })).toHaveAttribute("href", "/account?tab=billing");
});

test("a company's plan card shows its trial date, and paying ends the bar", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { trial: true, type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto("/account?tab=billing");
  await expect(page.getByText(/Trial until .+, 1[34] days left\./)).toBeVisible();
  await expect(page.getByText(/^No active plan/)).toHaveCount(0);
  await expect(page.locator("[data-trial-bar]")).toBeVisible();

  payBrand(brand.id);
  await page.reload();
  await expect(page.locator("[data-trial-bar]")).toHaveCount(0);
});

test("no bar once the trial is over", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  await signIn(page, studio);
  await page.goto("/brands");
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.locator("[data-trial-bar]")).toHaveCount(0);
});
