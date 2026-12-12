import { call, djangoShell, expect, newBrand, newStudio, payAccount, signIn, test } from "./fixtures";

/*
 * The gaps QA left on pricing v5.2 (2026-12-01): Freelancer and Company in
 * the app (M2), a trial that has ended (M3), account wording where one plan
 * covers the account (M4), and handing over the brand that carries the plan
 * while the account has others (L1). Real backend; nothing is charged.
 */
const money = (text: string) => new RegExp(text.replace(/[.$]/g, "\\$&").replace(/ /g, "\\s"));

test("Freelancer: one plan for the account, up to 3 brands and no editors", async ({ page }) => {
  const freelancer = await newStudio("Nour Haddad", { type: "freelancer" });
  const brand = await newBrand(freelancer, "Sahara Tea");
  await signIn(page, freelancer);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await page.getByRole("button", { name: "Subscribe", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Choose a plan" });
  await expect(modal.getByText(money("USD 12 a month, for your account"))).toBeVisible();
  await expect(modal.getByText("Up to 3 brands")).toBeVisible();
  // Freelancer works solo: no seats line.
  await expect(modal.getByText(/editors? across your brands/)).toHaveCount(0);
});

test("Company: the plan is the brand's own, priced for this brand", async ({ page }) => {
  // A Company account owns one brand (catalog limits), and pays per brand.
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.getByText("Your account's plan covers", { exact: false })).toHaveCount(0);
  await page.getByRole("button", { name: "Subscribe", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Subscribe this brand" });
  await expect(modal.getByText(money("USD 19 a month, for this brand"))).toBeVisible();
  await expect(modal.getByText("Editors on this brand")).toBeVisible();
});

test("Company: words stay per brand where Studio's are the account's", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/settings`);
  await page.getByRole("button", { name: "Subscribe this brand", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Removing the badge needs a plan" });
  await expect(dialog.getByText("Subscribe Sahara Tea to switch it off.", { exact: false })).toBeVisible();
});

test("a trial that has ended leaves the brand on Free, with the badge and a plan to choose", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  // Day 15: the trial's end passes, as reconcile_billing would find it.
  djangoShell(`from django.utils import timezone; from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(trial_ends_at=timezone.now(), trial_notices=2)`);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.getByRole("button", { name: "Subscribe", exact: true })).toBeVisible();
  await expect(page.getByText("Your trial is running")).toHaveCount(0);
  // Says why the plan's features went, with the day it ended.
  await expect(page.getByText("Your trial has ended")).toBeVisible();
  await expect(page.getByText(/^It ended on .+\. This account is on Free now/)).toBeVisible();
  await expect(page.getByText("Trial", { exact: true })).toHaveCount(0);
  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.getByRole("switch", { name: /Made with Markyos/ })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Choose a plan", exact: true })).toBeVisible();
  const answer = await call(`/billing/brands/${brand.id}/`, { token: studio.token });
  expect(answer.billing.plan).toBe("free");
});

test("handing over the brand that carries the plan moves the plan to the account's other brand", async ({ page }) => {
  const studio = await newStudio();
  const home = await newBrand(studio, "Sahara Tea");
  payAccount(home.id);
  const other = await newBrand(studio, "Nile Bakery");
  const stored = await call(`/brands/${home.id}/`, { token: studio.token });
  // The new owner needs a Markyos account of their own (the server refuses an invitee).
  const karim = await newStudio("Karim Saleh");
  const editor = { id: "ed1", name: "Karim Saleh", email: karim.email, role: "editor" };
  await call(`/brands/${home.id}/`, { method: "PUT", token: studio.token, body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, editor] } } });
  await signIn(page, studio);
  await page.goto(`/w/${home.slug}/team`);
  await page.getByRole("button", { name: "Karim Saleh actions" }).click();
  await page.getByRole("menuitem", { name: "Make owner" }).click();
  await expect(page.getByRole("dialog", { name: "Add another brand first" })).toHaveCount(0);
  const dialog = page.getByRole("dialog", { name: "Transfer Sahara Tea?" });
  await dialog.getByRole("textbox").fill("Sahara Tea");
  await dialog.getByRole("button", { name: "Transfer" }).click();
  await expect(page.getByText("Karim Saleh is now the owner.", { exact: false })).toBeVisible({ timeout: 15_000 });
  // The plan stays with the account: Nile Bakery carries it now.
  await expect.poll(async () => (await call(`/billing/brands/${other.id}/`, { token: studio.token })).billing.coveredBy ?? null).toBeNull();
  await page.goto(`/w/${other.slug}/settings?tab=billing`);
  await expect(page.getByRole("button", { name: "Cancel plan" })).toBeVisible();
});

test.describe("a hand-over the server refuses", () => {
  test.use({ expectedErrors: [[/status of 400/], { scope: "test" }] });

  test("is never reported as done, and the brand stays yours", async ({ page }) => {
    const studio = await newStudio();
    const brand = await newBrand(studio, "Sahara Tea");
    await signIn(page, studio);
    await page.goto(`/w/${brand.slug}/team`);
    // Omar Aziz is on the team but has no Markyos account: the server refuses.
    await page.getByRole("button", { name: "Omar Aziz actions" }).click();
    await page.getByRole("menuitem", { name: "Make owner" }).click();
    const dialog = page.getByRole("dialog", { name: "Transfer Sahara Tea?" });
    await dialog.getByRole("textbox").fill("Sahara Tea");
    await dialog.getByRole("button", { name: "Transfer" }).click();
    await expect(page.getByText("needs a Markyos account", { exact: false })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("is now the owner", { exact: false })).toHaveCount(0);
    const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
    // Nobody was made owner: Omar is still the client.
    expect(stored.data.team.find((m: { email: string }) => m.email === brand.clientEmail)?.role).toBe("client");
    expect(stored.data.team.some((m: { role: string }) => m.role === "owner")).toBe(false);
  });
});

test("an account that never had a trial is never told it ended", async ({ page }) => {
  // newStudio's default: marked used without a trial, as migration 0028 left older accounts.
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.getByRole("button", { name: "Subscribe", exact: true })).toBeVisible();
  await expect(page.getByText("Your trial has ended")).toHaveCount(0);
});

test("the ended trial in Arabic", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  djangoShell(`from django.utils import timezone; from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(trial_ends_at=timezone.now(), trial_notices=2, admin_lang="ar")`);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.getByText("انتهت تجربتك")).toBeVisible();
  await expect(page.getByText(/^انتهت في .+\. حسابك الآن على الخطة المجانية/)).toBeVisible();
});
