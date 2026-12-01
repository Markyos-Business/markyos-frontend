import { call, djangoShell, expect, newBrand, newStudio, payAccount, signIn, test } from "./fixtures";
import { mockBrandBilling, paidAnswer } from "./billing-mocks";

/*
 * Add-ons (pricing v5.2): extra room on a paid plan, by the unit. The plan
 * and the add-on rows are the real backend's; PayPal itself is never called.
 */

/** A paid add-on of `kind` on the account plan the brand carries, as PayPal would leave it. */
function addOn(brandId: string, kind: "brands" | "seats", quantity: number) {
  djangoShell(
    `from datetime import timedelta; from django.utils import timezone; from apps.brands.models import Checkout, Workspace; w=Workspace.objects.get(pk=${JSON.stringify(brandId)}); now=timezone.now(); Checkout.rows.create(workspace=w, buyer=w.owner, provider="paypal", plan="addon", addon=${JSON.stringify(kind)}, quantity=${quantity}, paid_quantity=${quantity}, sent_quantities=[${quantity}], amount=${kind === "brands" ? 1000 : 800}, plan_id="P-ADDON-${kind}", account_type="studio", plan_key="addon_${kind}", status="active", paid_at=now, current_period_end=now+timedelta(days=30), scope="account", account_id=w.owner_id, session_id=${JSON.stringify(`pp_addon_${brandId}`)}, subscription_id=${JSON.stringify(`I-ADDON-${brandId}`)})`,
  );
}

const seatsAddOn = (over: Record<string, unknown> = {}) => ({
  kind: "seats",
  unitPrice: 800,
  adds: 1,
  limit: "editors",
  maxUnits: 20,
  units: 0,
  quantity: 0,
  pendingQuantity: null,
  status: "none",
  cancelledAt: null,
  nextChargeAt: null,
  onSale: true,
  actions: { buy: true, change: false, cancel: false },
  ...over,
});

test("the Billing tab shows the add-ons the plan carries and how many count", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  addOn(brand.id, "seats", 2);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  const seats = page.locator('[data-addon="seats"]');
  await expect(seats.getByText("Extra seats")).toBeVisible();
  await expect(seats.getByText("2 units: 2 more seats")).toBeVisible();
  await expect(seats.getByText(/USD\s8 a month a unit/)).toBeVisible();
  // Extra brands: not added. Whether it can be bought is the server's word.
  await expect(page.locator('[data-addon="brands"]').getByText("Not added")).toBeVisible();
});

test("bought seats let the team take more editors than the plan's", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  addOn(brand.id, "seats", 1);
  // Studio's 4 editors, plus the one bought: a fifth person may edit.
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  const people = [1, 2, 3, 4, 5].map((n) => ({ id: `e${n}`, name: `Editor ${n}`, email: `editor${n}-${brand.id}@example.com`, role: "editor" }));
  const saved = await call(`/brands/${brand.id}/`, { method: "PUT", token: studio.token, body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, ...people] } } });
  expect(saved.data.team.filter((m: { role: string }) => m.role === "editor")).toHaveLength(5);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/team`);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await page.getByLabel("Email").fill(`new-${brand.id}@example.com`);
  // Six would be over: the app says so before the server does.
  await expect(page.getByText("All your account's seats are taken.", { exact: false })).toBeVisible();
});

test("changing the units asks PayPal and leads to its approval", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  const live = seatsAddOn({ units: 1, quantity: 1, status: "active", actions: { buy: false, change: true, cancel: true } });
  await mockBrandBilling(page, () => ({ ...paidAnswer(), addons: [live] }));
  let asked: unknown = null;
  await page.route("**/api/v1/billing/addons/change/", async (route) => {
    asked = route.request().postDataJSON();
    await route.fulfill({ json: { approvalUrl: "https://www.sandbox.paypal.com/approve?ba=1", page: { ...paidAnswer(), addons: [{ ...live, pendingQuantity: 3 }] } } });
  });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await page.locator('[data-addon="seats"]').getByRole("button", { name: "Change" }).click();
  const dialog = page.getByRole("dialog", { name: "Change extra seats" });
  await dialog.getByRole("spinbutton", { name: "Units" }).fill("3");
  await expect(dialog.locator("[data-addon-total]")).toHaveText(/USD\s24/);
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByRole("link", { name: "Approve at PayPal" })).toHaveAttribute("href", /sandbox\.paypal\.com/);
  expect(asked).toEqual({ brandId: brand.id, kind: "seats", quantity: 3 });
});

test("cancelling an add-on asks first", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  const live = seatsAddOn({ units: 2, quantity: 2, status: "active", nextChargeAt: Date.now() + 20 * 86_400_000, actions: { buy: false, change: true, cancel: true } });
  await mockBrandBilling(page, () => ({ ...paidAnswer(), addons: [live] }));
  let cancelled = false;
  await page.route("**/api/v1/billing/addons/cancel/", async (route) => {
    cancelled = true;
    await route.fulfill({ json: { page: { ...paidAnswer(), addons: [{ ...live, cancelledAt: Date.now() }] } } });
  });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await page.locator('[data-addon="seats"]').getByRole("button", { name: "Cancel add-on" }).click();
  const dialog = page.getByRole("dialog", { name: "Cancel extra seats?" });
  await expect(dialog.getByText("then your limits go back to your plan's", { exact: false })).toBeVisible();
  // The dialog's own Keep button (its close control carries the same name).
  await dialog.getByRole("button", { name: "Keep add-on" }).last().click();
  expect(cancelled).toBe(false);
  await page.locator('[data-addon="seats"]').getByRole("button", { name: "Cancel add-on" }).click();
  await page.getByRole("dialog", { name: "Cancel extra seats?" }).getByRole("button", { name: "Cancel add-on" }).click();
  await expect(page.getByText("Add-on cancelled.")).toBeVisible();
  expect(cancelled).toBe(true);
});
