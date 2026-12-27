import type { Page } from "@playwright/test";
import { call, djangoShell, expect, newBrand, newStudio, payAccount, payBrand, signIn, test, type Studio } from "./fixtures";
import { freeAnswer, mockBrandBilling } from "./billing-mocks";

/*
 * Pricing v5.2 in the app: account plans, yearly billing, the launch offer
 * and the trial. Accounts, brands and plans are the real backend's; what the
 * server sells (yearly plans, an offer) is switched on with page.route.
 */
const money = (text: string) => new RegExp(text.replace(/[.$]/g, "\\$&").replace(/ /g, "\\s"));

const inArabic = (studio: Studio) =>
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang="ar")`);

/** The server's own plans, with yearly billing and (when asked) the launch offer on sale. */
async function sell(page: Page, { offer = false } = {}) {
  await page.route("**/api/v1/billing/plans/", async (route) => {
    const response = await route.fetch();
    const plans = await response.json();
    for (const type of Object.values<{ yearlyOnSale: boolean }>(plans.types)) type.yearlyOnSale = true;
    plans.launchOffer = offer ? { until: "2099-01-01T00:00:00Z", percentOff: 30, months: 3, firstPurchaseOnly: true, monthly: { studio: 2030 } } : null;
    await route.fulfill({ response, json: plans });
  });
}

/** Two brands on one account, the first carrying its plan. */
async function coveredPair() {
  const studio = await newStudio();
  const home = await newBrand(studio, "Sahara Tea");
  payAccount(home.id);
  const other = await newBrand(studio, "Nile Bakery");
  return { studio, home, other };
}

test("a brand the account's plan covers says which brand carries it, and offers no second plan", async ({ page }) => {
  const { studio, home, other } = await coveredPair();
  await signIn(page, studio);
  await page.goto(`/w/${other.slug}/settings?tab=billing`);
  await expect(page.getByText("Your account's plan covers Nile Bakery. It is managed from Sahara Tea.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Subscribe", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cancel plan" })).toHaveCount(0);
  await page.getByRole("link", { name: "Manage the plan" }).click();
  await page.waitForURL(new RegExp(`/w/${home.slug}/settings\\?tab=billing`));
  await expect(page.getByRole("button", { name: "Cancel plan" })).toBeVisible();
});

test("the account's billing page shows one plan, not a price per brand", async ({ page }) => {
  const { studio } = await coveredPair();
  await signIn(page, studio);
  await page.goto("/account?tab=billing");
  await expect(page.getByText("Covers 2 of 2 brands")).toBeVisible();
  await expect(page.getByText(money("USD 58"))).toHaveCount(0);
  await expect(page.getByText("Paid plans apply per brand", { exact: false })).toHaveCount(0);
});

test("cancelling an account plan says every brand it covers moves to Free", async ({ page }) => {
  const { studio, home } = await coveredPair();
  await signIn(page, studio);
  await page.goto(`/w/${home.slug}/settings?tab=billing`);
  await page.getByRole("button", { name: "Cancel plan" }).click();
  await page.getByRole("radio", { name: "It costs too much" }).check();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByText("every brand it covers moves to Free after that", { exact: false })).toBeVisible();
});

test("yearly shows the year's price and sends the choice; codes are monthly", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  await sell(page);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await page.getByRole("button", { name: "Subscribe", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Choose a plan" });
  await expect(modal.getByText(money("USD 29 a month, for your account"))).toBeVisible();
  await expect(modal.getByText("5 people: you and 4 editors across your brands")).toBeVisible();
  await modal.getByRole("radio", { name: "Yearly" }).click();
  await expect(modal.getByText(money("USD 290 a year, for your account"))).toBeVisible();
  await expect(modal.getByRole("button", { name: "Have a code?" })).toHaveCount(0);
  await expect(modal.getByText("Promo codes apply to monthly billing.")).toBeVisible();
});

test("the launch offer shows this owner's price, monthly only", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  await sell(page, { offer: true });
  await mockBrandBilling(page, () => ({ ...freeAnswer, offer: { amount: 2030, months: 3, regularAmount: 2900 } }));
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await page.getByRole("button", { name: "Subscribe", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Choose a plan" });
  await expect(modal.getByText("Launch offer: 30% off")).toBeVisible();
  await expect(modal.getByText(money("USD 20.30 a month for 3 months, then USD 29 a month"))).toBeVisible();
  await modal.getByRole("radio", { name: "Yearly" }).click();
  await expect(modal.getByText("Launch offer: 30% off")).toHaveCount(0);
});

test("an owner who bought before sees the full price while the offer runs", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  await sell(page, { offer: true });
  await mockBrandBilling(page, () => ({ ...freeAnswer, offer: null }));
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await page.getByRole("button", { name: "Subscribe", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Choose a plan" });
  await expect(modal.getByText(money("USD 29 a month, for your account"))).toBeVisible();
  await expect(modal.getByText("Launch offer", { exact: false })).toHaveCount(0);
});

test("a yearly plan says a year on the Billing tab", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  payAccount(brand.id, "year");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.getByText(money("USD 290 a year"))).toBeVisible();
  // Only add-ons (monthly by design) may say "a month" now; the plan doesn't.
  const monthly = page.getByText("a month", { exact: false });
  await expect(monthly).toHaveCount(await page.locator("[data-addon]").getByText("a month", { exact: false }).count());
});

test("a trial says so, hides the badge, and still asks for a plan to add a brand", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.getByText("Your trial is running")).toBeVisible();
  await expect(page.getByText("Choose a plan to keep them and to add brands and editors.", { exact: false })).toBeVisible();
  await expect(page.getByText("Monthly plan")).toHaveCount(0);
  await page.goto(`/w/${brand.slug}/settings`);
  // The trial is the plan, badge included (Notion's reverse trial; ticket 14 Dec 2026).
  const badge = page.getByRole("switch", { name: /Made with Markyos/ });
  await expect(badge).toBeEnabled();
  await expect(badge).toBeChecked();
  await page.goto("/brands");
  await page.getByRole("button", { name: "New brand" }).first().click();
  await expect(page.getByRole("dialog", { name: "Choose a plan" })).toBeVisible();
});

test("a trial and its checkout in Arabic", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  inArabic(studio);
  await sell(page);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.getByText("تجربتك جارية")).toBeVisible();
  await page.getByRole("button", { name: "اشترك", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "اختر خطة" });
  await modal.getByRole("radio", { name: "سنوية" }).click();
  await expect(modal.getByText(/سنويًا، لحسابك/)).toBeVisible();
});

test("with every seat taken, someone who edits another brand can still be added as an editor", async ({ page }) => {
  const { studio, home, other } = await coveredPair();
  const stored = await call(`/brands/${home.id}/`, { token: studio.token });
  const people = [1, 2, 3, 4].map((n) => ({ id: `e${n}`, name: `Editor ${n}`, email: `editor${n}-${home.id}@example.com`, role: "editor" }));
  await call(`/brands/${home.id}/`, { method: "PUT", token: studio.token, body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, ...people] } } });
  await signIn(page, studio);
  await page.goto(`/w/${other.slug}/team`);
  await page.getByRole("button", { name: /^Invite a member/ }).click();
  // A new person: no seat left.
  await page.getByLabel("Email").fill(`new-${home.id}@example.com`);
  await expect(page.getByText("All your account's seats are taken.", { exact: false })).toBeVisible();
  // Someone who already has one.
  await page.getByLabel("Email").fill(people[0].email);
  await expect(page.getByText("All your account's seats are taken.", { exact: false })).toHaveCount(0);
  // Shown as viewer while the seats were full, it stays viewer until chosen (review AL2).
  await expect(page.getByRole("button", { name: "Viewer", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Editor", exact: true }).click();
  await page.getByLabel("Name", { exact: true }).fill("Editor 1");
  await page.getByRole("button", { name: "Add to team" }).click();
  await expect
    .poll(async () => (await call(`/brands/${other.id}/`, { token: studio.token })).data.team.find((m: { email: string }) => m.email === people[0].email)?.role)
    .toBe("editor");
});

test("a covered brand with an old plan of its own reads as covered, not cancelled", async ({ page }) => {
  const { studio, home, other } = await coveredPair();
  // Nile Bakery once had a monthly plan of its own, since cancelled.
  djangoShell(
    `from datetime import timedelta; from django.utils import timezone; from apps.brands.models import Checkout, Workspace; w=Workspace.objects.get(pk=${JSON.stringify(other.id)}); now=timezone.now(); Checkout.objects.create(workspace=w, buyer=w.owner, provider="paypal", plan="subscription", account_type="studio", plan_key="paypal_plan", amount=2900, status="cancelled", paid_at=now-timedelta(days=60), current_period_end=now-timedelta(days=30), session_id="pp_old_${other.id}", subscription_id="I-OLD-${other.id}")`,
  );
  await signIn(page, studio);
  await page.goto(`/w/${other.slug}/settings?tab=billing`);
  await expect(page.getByText("Your account's plan covers Nile Bakery. It is managed from Sahara Tea.")).toBeVisible();
  await expect(page.getByText("Cancelled", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Active", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Manage the plan" })).toHaveAttribute("href", new RegExp(home.slug));
});

test("a brand beyond the account plan's brands gets no checkout it would be refused", async ({ page }) => {
  const studio = await newStudio();
  await newBrand(studio, "Sahara Tea");
  // The server's word: the account has a plan and this brand is beyond it.
  await mockBrandBilling(page, () => ({ ...freeAnswer, overAllowance: true, actions: { ...freeAnswer.actions, subscribe: false } }));
  await signIn(page, studio);
  await page.goto("/brands");
  await page.getByRole("button", { name: "New brand" }).first().click();
  const modal = page.getByRole("dialog", { name: "Choose a plan" });
  await expect(modal.getByText("Your plan covers fewer brands than you own, and Sahara Tea is beyond them.")).toBeVisible();
  await expect(modal.locator("[data-upgrade-blocked]")).toBeVisible();
  await expect(modal.getByRole("button", { name: "Have a code?" })).toHaveCount(0);
});

test("the only brand carrying the account plan can't be handed over, and isn't sent to cancel", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  const editor = { id: "ed1", name: "Karim Saleh", email: `karim-${brand.id}@example.com`, role: "editor" };
  await call(`/brands/${brand.id}/`, { method: "PUT", token: studio.token, body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, editor] } } });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/team`);
  await page.getByRole("button", { name: "Karim Saleh actions" }).click();
  await page.getByRole("menuitem", { name: "Make owner" }).click();
  const dialog = page.getByRole("dialog", { name: "Add another brand first" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel at period end" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Add a brand" }).click();
  await page.waitForURL(/\/brands\/new/);
});

test("the account billing page shows the carrier's status and only the account plan as the plan", async ({ page }) => {
  const studio = await newStudio();
  const home = await newBrand(studio, "Sahara Tea");
  payAccount(home.id);
  // Cancelled with paid time left: the plan isn't "Active".
  djangoShell(`from apps.brands.models import Checkout; Checkout.objects.filter(subscription_id=${JSON.stringify(`I-${home.id}`)}).update(status="cancelled")`);
  await signIn(page, studio);
  await page.goto("/account?tab=billing");
  await expect(page.getByText("Covers 1 of 1 brand")).toBeVisible();
  await expect(page.getByRole("button", { name: "Choose a plan" })).toHaveCount(0);
});

test("a Studio plan bought before account plans shows as that brand's own plan, not no plan", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  payBrand(brand.id);
  await signIn(page, studio);
  await page.goto("/account?tab=billing");
  await expect(page.getByText("Brand plans from before")).toBeVisible();
  await expect(page.getByText("1 brand has a plan of its own, managed from its Plan and billing tab.")).toBeVisible();
  await expect(page.getByText("Own plan", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Choose a plan" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Manage billing" })).toHaveAttribute("href", new RegExp(brand.slug));
});
