import type { Page } from "@playwright/test";
import { djangoShell, expect, newStudio, test, type Studio, signInWithCode } from "./fixtures";
import { day } from "./billing-mocks";

/*
 * The launch offer in /admin/billing, against the real backend: an admin sets
 * its days, the public plans endpoint follows, and ending it asks for a
 * reason in a red confirm. Both changes land in the billing audit log.
 */

async function newAdmin(): Promise<Studio> {
  const admin = await newStudio("Omar Aziz");
  djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.save()`);
  return admin;
}

async function signInAdmin(page: Page, admin: Studio) {
  await signInWithCode(page, admin, /\/(admin|brands)/);
}

const API = process.env.E2E_API ?? "http://localhost:8020/api/v1";

test.afterEach(() => {
  // The window is one row for the whole backend: leave it as other tests expect.
  djangoShell("from apps.brands.models import LaunchOfferWindow; LaunchOfferWindow.objects.all().delete()");
});

test("an admin sets the launch offer's days, the plans follow, and ending it asks why", async ({ page, request }) => {
  djangoShell("from apps.brands.models import LaunchOfferWindow; LaunchOfferWindow.objects.all().delete()");
  const admin = await newAdmin();
  await signInAdmin(page, admin);
  await page.goto("/admin/billing");
  await page.getByRole("tab", { name: "Launch offer" }).click();
  await expect(page).toHaveURL(/tab=offer/);
  await expect(page.getByText("30% off for 3 months · monthly plans · first purchase only")).toBeVisible();

  await page.getByRole("button", { name: /^(Set dates|Change dates)$/ }).click();
  const dialog = page.getByRole("dialog", { name: "Launch offer dates" });
  await dialog.getByRole("button", { name: "Save dates" }).click();
  await expect(dialog.getByText("Pick the last day.")).toBeVisible();
  await expect(dialog.getByText("Say why.")).toBeVisible();

  const last = new Date();
  last.setDate(last.getDate() + 20);
  const date = dialog.getByRole("textbox", { name: /Last day/ });
  await date.fill(day(last.getTime()));
  await date.press("Tab");
  await dialog.getByRole("textbox", { name: /Why/ }).fill("Ramadan launch push");
  await dialog.getByRole("button", { name: "Save dates" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Launch offer dates saved.")).toBeVisible();
  await expect(page.getByText("Live", { exact: true })).toBeVisible();
  await expect(page.getByText(/Omar Aziz, /)).toBeVisible();

  // The public plans endpoint sells it now.
  const plans = await (await request.get(`${API}/billing/plans/`, { headers: { "Cache-Control": "no-cache" } })).json();
  expect(plans.launchOffer?.percentOff).toBe(30);

  await page.getByRole("button", { name: "End offer now" }).click();
  const confirm = page.getByRole("dialog", { name: "End the launch offer now?" });
  const end = confirm.getByRole("button", { name: "End offer" });
  await expect(end).toBeDisabled();
  await confirm.getByRole("textbox").fill("Campaign over");
  await end.click();
  await expect(page.getByText("The launch offer has ended.")).toBeVisible();
  await expect(page.getByText("Ended", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "End offer now" })).toHaveCount(0);

  await page.getByRole("tab", { name: "Audit log" }).click();
  const audit = page.getByRole("table", { name: "Audit log" });
  // Newest first, and other runs share this backend's log.
  const rows = audit.locator("tbody tr");
  await expect(rows.nth(0)).toContainText("Launch offer ended");
  await expect(rows.nth(0)).toContainText("Campaign over");
  await expect(rows.nth(1)).toContainText("Launch offer dates set");
  await expect(rows.nth(1)).toContainText("Ramadan launch push");
});

test("the launch offer tab reads in Arabic, right to left", async ({ page }) => {
  const admin = await newAdmin();
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(admin.email)}).update(admin_lang="ar")`);
  await signInAdmin(page, admin);
  await page.goto("/admin/billing?tab=offer");
  await expect(page.getByRole("tab", { name: "عرض الإطلاق" })).toBeVisible();
  await expect(page.getByText("الأيام بتوقيت UTC", { exact: false })).toBeVisible();
  await expect(page.locator("[dir=rtl]").first()).toBeVisible();
});
