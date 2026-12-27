import { djangoShell, expect, newBrand, newStudio, payAccount, signIn, test } from "./fixtures";

/**
 * Packs (pricing v5.2): extra AI uses bought once through PayPal, in brand
 * Settings. PayPal itself can't run here, so the two payment calls are
 * answered in the browser; the server's own checks are covered by the
 * backend's test_packs.py.
 */

const PACK_ID = "3f2b8c1e-9a4d-4e6b-8f1a-2c3d4e5f6a7b";

test("a paid Studio buys a pack and comes back from PayPal", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  await signIn(page, studio);
  await page.route("**/billing/packs/start/", (route) =>
    route.fulfill({ json: { packId: PACK_ID, approvalUrl: `/w/${brand.slug}/settings?pack=${PACK_ID}` } }),
  );
  await page.route("**/billing/packs/capture/", (route) =>
    route.fulfill({ json: { status: "paid", packs: { offered: [], owned: [], canBuy: true } } }),
  );
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  const packs = page.locator("[data-packs]");
  await expect(packs).toContainText("Nabeeh pack");
  await expect(packs).toContainText("100 section drafts · 60 Nabeeh messages, for 12 months");
  await expect(packs).toContainText("Mockup pack");
  await packs.getByRole("button", { name: "Buy the Nabeeh pack" }).click();
  const dialog = page.getByRole("dialog", { name: "Buy the Nabeeh pack?" });
  await expect(dialog).toContainText("paid once through PayPal");
  await dialog.getByRole("button", { name: "Continue to PayPal" }).click();
  await expect(page.getByText("Pack added. Its uses start after this month's limit.")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/w/${brand.slug}/settings\\?tab=billing$`));
});

test("a pack's uses left show in Settings", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Nile Bakery");
  payAccount(brand.id);
  djangoShell(
    `from datetime import timedelta; from django.utils import timezone; from apps.brands.models import PackPurchase, Workspace; w=Workspace.objects.get(pk=${JSON.stringify(brand.id)}); now=timezone.now(); PackPurchase.objects.create(workspace=w, buyer=w.owner, kind="brand_brain", scope=f"account:{w.owner_id}", tier="studio", adds={"section_copy": 100, "expert": 60}, amount=1200, status="paid", paid_at=now, expires_at=now+timedelta(days=365))`,
  );
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await expect(page.locator("[data-packs]")).toContainText("Left: 100 section drafts · 60 Nabeeh messages");
});

test("a trial can't buy packs", async ({ page }) => {
  const studio = await newStudio("Nour Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  const packs = page.locator("[data-packs]");
  await expect(packs).toContainText("Packs come once a plan is paid, after the trial.");
  await expect(packs.getByRole("button", { name: /^Buy/ })).toHaveCount(0);
});

test("a cancelled payment says nothing was charged", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings?pack=cancelled`);
  await expect(page.getByText("Payment cancelled. Nothing was charged.")).toBeVisible();
});

test("a declined payment says nothing was charged", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  await signIn(page, studio);
  await page.route("**/billing/packs/capture/", (route) =>
    route.fulfill({ json: { status: "failed", packs: { offered: [], owned: [], canBuy: true } } }),
  );
  await page.goto(`/w/${brand.slug}/settings?pack=${PACK_ID}`);
  await expect(page.getByText("The payment didn't go through. Nothing was charged.")).toBeVisible();
});

test("the buy request carries its fields as JSON, not as a string", async ({ page }) => {
  // 15 Dec 2026: the body was encoded twice and the server refused it.
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Sahara Tea");
  payAccount(brand.id);
  await signIn(page, studio);
  let sent: unknown = null;
  await page.route("**/billing/packs/start/", (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ json: { packId: PACK_ID, approvalUrl: `/w/${brand.slug}/settings?pack=cancelled` } });
  });
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  await page.locator("[data-packs]").getByRole("button", { name: "Buy the Nabeeh pack" }).click();
  await page.getByRole("dialog", { name: "Buy the Nabeeh pack?" }).getByRole("button", { name: "Continue to PayPal" }).click();
  await expect(page.getByText("Payment cancelled. Nothing was charged.")).toBeVisible();
  expect(sent).toEqual({ brandId: brand.id, kind: "brand_brain" });
});
