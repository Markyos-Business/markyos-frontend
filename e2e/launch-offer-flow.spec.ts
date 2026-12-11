import type { Browser, Page } from "@playwright/test";
import { call, djangoShell, expect, newBrand, newStudio, signIn, signInWithCode, test, type Studio } from "./fixtures";

/*
 * The launch offer end to end, on the real backend (no mocks): an admin sets
 * its days, the plans endpoint and the website follow, an owner's upgrade
 * dialog shows the offer price, checkout is started on the launch plan, then
 * "End now" stops it: the pending launch checkout is marked never to bill, a
 * new checkout is full price, and both changes are in the audit log.
 *
 * Checkout is started the way PayPal's button starts it (POST
 * /billing/paypal/start/, which names the plan PayPal is asked to create).
 * Approving in PayPal's own window needs a sandbox buyer and is out of reach
 * here; the backend tests cover what approval does with each plan.
 *
 * The website follows within its 5-minute plans refresh, so this test can
 * take several minutes when E2E_SITE is set.
 *
 * Needs the backend's PAYPAL_PLAN_*_LAUNCH set (any id; nothing calls PayPal
 * before approval). E2E_SITE (the website, reading the same backend) adds the
 * banner check.
 */

const SITE = process.env.E2E_SITE;
const LAUNCH_PLAN = djangoShell("from django.conf import settings; print(settings.PAYPAL_PLANS_LAUNCH['studio'])").trim();
const MONTHLY_PLAN = djangoShell("from django.conf import settings; print(settings.PAYPAL_PLANS['studio'])").trim();

async function newAdmin(): Promise<Studio> {
  const admin = await newStudio("Omar Aziz");
  djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.save()`);
  return admin;
}

const clearWindow = () => djangoShell("from apps.brands.models import LaunchOfferWindow; LaunchOfferWindow.objects.all().delete()");

/** "18 Dec 2027": the DatePicker takes it typed, day first. */
function typedDay(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Whether a visitor sees the offer on the website's pricing page. Read from
 * the rendered page, not the HTML: the page's data carries the offer's words
 * even when nothing shows them.
 */
async function siteShowsOffer(browser: Browser): Promise<boolean> {
  const page = await browser.newPage();
  try {
    await page.goto(`${SITE}/en/pricing`, { waitUntil: "load" });
    return (await page.locator("body").innerText()).includes("Launch offer: 30%");
  } finally {
    await page.close();
  }
}

async function openUpgrade(page: Page, slug: string) {
  await page.goto(`/w/${slug}/settings?tab=billing`);
  await page.getByRole("button", { name: "Subscribe", exact: true }).click();
  return page.getByRole("dialog", { name: "Choose a plan" });
}

test.beforeEach(clearWindow);
test.afterEach(clearWindow);

test("the launch offer from the admin to checkout, and ending it", async ({ page, browser }) => {
  // The website re-reads /billing/plans/ every 5 minutes (revalidate 300).
  test.setTimeout(900_000);
  expect(LAUNCH_PLAN).not.toBe("");
  expect(LAUNCH_PLAN).not.toBe(MONTHLY_PLAN);

  // 1. Off to start with: the API sells no offer.
  expect((await call("/billing/plans/")).launchOffer).toBeNull();

  // 2. An admin sets the days.
  const admin = await newAdmin();
  await signInWithCode(page, admin, /\/(admin|brands)/);
  await page.goto("/admin/billing?tab=offer");
  await expect(page.getByText("Off", { exact: true })).toBeVisible();
  await expect(page.getByText("Launch plans missing")).toHaveCount(0);
  await page.getByRole("button", { name: "Set dates" }).click();
  const dates = page.getByRole("dialog", { name: "Launch offer dates" });
  const lastDay = dates.getByRole("textbox", { name: /Last day/ });
  await lastDay.fill(typedDay(20));
  await lastDay.press("Tab");
  await dates.getByRole("textbox", { name: /Why/ }).fill("End-to-end test");
  await dates.getByRole("button", { name: "Save dates" }).click();
  await expect(dates).toBeHidden();
  await expect(page.getByText("Live", { exact: true })).toBeVisible();

  // 3. The plans endpoint sells it, at 30% off for 3 months.
  const live = (await call("/billing/plans/")).launchOffer;
  expect(live).toMatchObject({ percentOff: 30, months: 3, firstPurchaseOnly: true });
  expect(live.monthly.studio).toBe(Math.round((await call("/billing/plans/")).types.studio.monthly * 0.7));

  // 4. The website shows the banner (it revalidates the plans on its own clock).
  if (SITE) {
    await expect
      .poll(async () => siteShowsOffer(browser), { timeout: 420_000, intervals: [10_000] })
      .toBe(true);
  }

  // 5. An owner who never bought sees the offer price in the upgrade dialog...
  const owner = await newStudio("Nour Haddad");
  const brand = await newBrand(owner);
  const ownerPage = await (await browser.newContext()).newPage();
  await signIn(ownerPage, owner);
  let dialog = await openUpgrade(ownerPage, brand.slug);
  await expect(dialog.getByText("Launch offer: 30% off")).toBeVisible();
  await expect(dialog.locator("[data-upgrade-price]")).toHaveText("USD 20.30 a month for 3 months, then USD 29 a month");

  // ...and checkout starts on the launch plan.
  const first = await call("/billing/paypal/start/", { method: "POST", body: { brandId: brand.id }, token: owner.token });
  expect(first.planId).toBe(LAUNCH_PLAN);

  // 6. The admin ends it now, with a reason, in a red confirm.
  await page.getByRole("button", { name: "End offer now" }).click();
  const confirm = page.getByRole("dialog", { name: "End the launch offer now?" });
  await confirm.getByRole("textbox").fill("End-to-end test over");
  await confirm.getByRole("button", { name: "End offer" }).click();
  await expect(page.getByText("The launch offer has ended.")).toBeVisible();
  await expect(page.getByText("Ended", { exact: true })).toBeVisible();
  expect((await call("/billing/plans/")).launchOffer).toBeNull();

  // The launch checkout still open at PayPal can no longer bill at the discount.
  const refusal = djangoShell(
    `from apps.brands.models import Checkout; c=Checkout.rows.get(pk=${JSON.stringify(first.customId)}); print(bool(c.refused_at), c.flag_reason)`,
  ).trim();
  expect(refusal).toBe("True The launch offer ended before approval: never to bill.");

  // 7. The owner now sees the full price, and checkout is the regular plan.
  await ownerPage.reload();
  dialog = await openUpgrade(ownerPage, brand.slug);
  await expect(dialog.getByText("Launch offer: 30% off")).toHaveCount(0);
  await expect(dialog.locator("[data-upgrade-price]")).toContainText("USD 29");
  await expect(dialog.locator("[data-upgrade-price]")).not.toContainText("20.30");
  const second = await call("/billing/paypal/start/", { method: "POST", body: { brandId: brand.id }, token: owner.token });
  expect(second.planId).toBe(MONTHLY_PLAN);
  expect(second.customId).not.toBe(first.customId);

  // 8. The website drops the banner.
  if (SITE) {
    await expect
      .poll(async () => siteShowsOffer(browser), { timeout: 420_000, intervals: [10_000] })
      .toBe(false);
  }

  // 9. Both changes are in the billing audit log, newest first, with their reasons.
  await page.getByRole("tab", { name: "Audit log" }).click();
  const rows = page.getByRole("table", { name: "Audit log" }).locator("tbody tr");
  await expect(rows.nth(0)).toContainText("Launch offer ended");
  await expect(rows.nth(0)).toContainText("End-to-end test over");
  await expect(rows.nth(1)).toContainText("Launch offer dates set");
  await expect(rows.nth(1)).toContainText("End-to-end test");
});

test("an offer scheduled for later sells full price until its first day", async ({ page }) => {
  const admin = await newAdmin();
  await signInWithCode(page, admin, /\/(admin|brands)/);
  await page.goto("/admin/billing?tab=offer");
  await page.getByRole("button", { name: "Set dates" }).click();
  const dates = page.getByRole("dialog", { name: "Launch offer dates" });
  const firstDay = dates.getByRole("textbox", { name: /First day/ });
  await firstDay.fill(typedDay(5));
  await firstDay.press("Tab");
  const lastDay = dates.getByRole("textbox", { name: /Last day/ });
  await lastDay.fill(typedDay(20));
  await lastDay.press("Tab");
  await dates.getByRole("textbox", { name: /Why/ }).fill("Scheduled test");
  await dates.getByRole("button", { name: "Save dates" }).click();
  await expect(page.getByText("Scheduled", { exact: true })).toBeVisible();
  expect((await call("/billing/plans/")).launchOffer).toBeNull();

  const owner = await newStudio("Sara Khalil");
  const brand = await newBrand(owner);
  const start = await call("/billing/paypal/start/", { method: "POST", body: { brandId: brand.id }, token: owner.token });
  expect(start.planId).toBe(MONTHLY_PLAN);
});
