import type { Page } from "@playwright/test";
import { call, djangoShell, expect, newStudio, setupLink, PASSWORD, signInWithCode, test } from "./fixtures";
import { day } from "./billing-mocks";

/*
 * An invitation that comes with the Freelancer or Studio plan for free, on
 * the real backend: given in the invite dialog, waiting on the account, then
 * the plan of every brand they add.
 */

async function openInvite(page: Page) {
  const admin = await newStudio("Abdullah Admin");
  djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.save()`);
  await signInWithCode(page, admin, /\/(admin|brands)/);
  await page.goto("/admin/users");
  await page.getByRole("button", { name: "Invite user" }).first().click();
  return { admin, dialog: page.getByRole("dialog", { name: "Invite user" }) };
}

const inThreeMonths = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
};

async function choose(page: Page, label: string, option: string) {
  await page.getByRole("dialog").getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option }).click();
}

test("an admin invites a freelancer with the plan free, and it covers every brand", async ({ page }) => {
  const { dialog, admin } = await openInvite(page);
  const email = `e2e-gift-${Date.now()}@example.com`;
  const until = day(inThreeMonths().getTime());

  // Studio and Freelancer only.
  await choose(page, "Account type", "Company");
  await expect(dialog.getByRole("checkbox")).toHaveCount(0);
  await choose(page, "Account type", "Freelancer");
  await dialog.getByRole("checkbox", { name: /Free Freelancer plan/ }).check();

  await dialog.getByRole("textbox", { name: "Email" }).fill(email);
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog.getByText("Enter a reason.")).toBeVisible();
  await expect(dialog.getByText("Choose an end date.")).toBeVisible();

  const date = dialog.getByRole("textbox", { name: /Ends on/ });
  await date.fill(until);
  await date.press("Tab");
  await dialog.getByRole("textbox", { name: /Reason/ }).fill("Launch partner");
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(`Invite sent to ${email}, with the Freelancer plan free until ${until}.`)).toBeVisible();

  // Waiting on the account, until there is a brand.
  const id = djangoShell(`from apps.accounts.models import User; print(User.objects.get(email=${JSON.stringify(email)}).pk)`).trim().split("\n").at(-1);
  await page.goto(`/admin/users/${id}`);
  await expect(page.getByText(`The Freelancer plan is free until ${until}. It starts with the first brand they add.`)).toBeVisible();

  // They join and add two brands: a second one needs a plan.
  const token = new URLSearchParams(setupLink(email).split("?")[1]).get("token");
  const { access } = await call("/auth/password-reset/", { method: "POST", body: { token, password: PASSWORD } });
  for (const n of [1, 2]) {
    const brandId = `b-gift-${Date.now()}-${n}`;
    await call("/brands/", { method: "POST", token: access, body: { data: { id: brandId, slug: brandId, name: `Gift ${n}` } } });
  }

  await page.reload();
  const table = page.getByRole("table", { name: "Plan and brands" });
  await expect(table.getByText("Comped")).toHaveCount(2);
  await expect(page.getByText(/It starts with the first brand they add/)).toHaveCount(0);

  // The billing page's own End comp says so too, though its row names one brand.
  await page.goto(`/admin/billing?q=${encodeURIComponent(email)}`);
  await expect(page.getByRole("table").getByText("Comp", { exact: true })).toHaveCount(1);
  await page.getByRole("table").getByRole("button", { name: /actions$/ }).click();
  await page.getByRole("menuitem", { name: "End comp" }).click();
  await expect(page.getByText(/It covers all their brands/)).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).last().click();
  await page.goto(`/admin/users/${id}`);

  // Ending it says it is the account's, and takes it from both.
  await table.getByRole("button", { name: "Gift 1 actions" }).click();
  await page.getByRole("menuitem", { name: "End comp" }).click();
  const confirm = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  await expect(confirm.getByText(/It covers all their brands/)).toBeVisible();
  await confirm.getByRole("textbox").fill("Partnership over");
  await confirm.getByRole("button", { name: "End comp" }).click();
  await expect(table.getByText("Comped")).toHaveCount(0);
  expect(admin.email).not.toBe(email);
});

test("a free plan that hasn't started can be taken back, in Arabic too", async ({ page }) => {
  const { dialog } = await openInvite(page);
  const email = `e2e-gift-${Date.now()}@example.com`;
  await dialog.getByRole("textbox", { name: "Email" }).fill(email);
  await dialog.getByRole("checkbox", { name: /Free Studio plan/ }).check();
  const date = dialog.getByRole("textbox", { name: /Ends on/ });
  await date.fill(day(inThreeMonths().getTime()));
  await date.press("Tab");
  await dialog.getByRole("textbox", { name: /Reason/ }).fill("Mistake");
  await page.screenshot({ path: "test-results/free-invite-en.png" });
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog).toBeHidden();

  djangoShell(`from apps.accounts.models import User; User.objects.filter(role="admin", email__startswith="e2e-").update(admin_lang="ar")`);
  const id = djangoShell(`from apps.accounts.models import User; print(User.objects.get(email=${JSON.stringify(email)}).pk)`).trim().split("\n").at(-1);
  await page.goto(`/admin/users/${id}`);
  await expect(page.getByText(/خطة «استوديو» مجانية حتى/)).toBeVisible();
  await page.screenshot({ path: "test-results/free-invite-ar.png" });
  await page.getByRole("button", { name: "إنهاء الخطة المُهداة" }).click();
  const confirm = page.getByRole("alertdialog").or(page.getByRole("dialog"));
  await confirm.getByRole("textbox").fill("خطأ");
  await confirm.getByRole("button", { name: "إنهاء الخطة المُهداة" }).click();
  await expect(page.getByText(/خطة «استوديو» مجانية حتى/)).toHaveCount(0);
});

test("an existing studio account gets its plan free on every brand", async ({ page }) => {
  const admin = await newStudio("Abdullah Admin");
  djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.save()`);
  const owner = await newStudio("Sara Studio");
  const brandId = `b-existing-${Date.now()}`;
  await call("/brands/", { method: "POST", token: owner.token, body: { data: { id: brandId, slug: brandId, name: "Existing 1" } } });
  const id = djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(owner.email)}); u.account_type="studio"; u.save(); print(u.pk)`).trim().split("\n").at(-1);

  await signInWithCode(page, admin, /\/(admin|brands)/);
  await page.goto(`/admin/users/${id}`);
  const table = page.getByRole("table", { name: "Plan and brands" });
  await expect(table.getByText("Existing 1")).toBeVisible();
  await page.getByRole("button", { name: "Give free plan" }).click();
  const dialog = page.getByRole("dialog", { name: "Give the Studio plan free" });
  const until = day(inThreeMonths().getTime());
  const date = dialog.getByRole("textbox", { name: /Ends on/ });
  await date.fill(until);
  await date.press("Tab");
  await dialog.getByRole("textbox", { name: /Reason/ }).fill("Early customer");
  await dialog.getByRole("button", { name: "Give free plan" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(`The Studio plan is free until ${until}.`)).toBeVisible();
  await expect(table.getByText("Comped")).toHaveCount(1);
  // Given once: the button goes until it is ended.
  await expect(page.getByRole("button", { name: "Give free plan" })).toHaveCount(0);
});

test.describe("a refused free plan", () => {
  test.use({ expectedErrors: [[/status of 400/], { scope: "test" }] });

  test("a free plan for an existing account says why it is refused, in Arabic too", async ({ page }) => {
    const admin = await newStudio("Abdullah Admin");
    djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.admin_lang="ar"; u.save()`);
    const owner = await newStudio("Huda Studio");
    const id = djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(owner.email)}); u.account_type="studio"; u.save(); print(u.pk)`).trim().split("\n").at(-1);
    await signInWithCode(page, admin, /\/(admin|brands)/);
    await page.goto(`/admin/users/${id}`);
    await page.getByRole("button", { name: "إهداء الخطة مجانًا" }).click();
    const dialog = page.getByRole("dialog", { name: "إهداء خطة «استوديو» مجانًا" });
    // Given meanwhile from elsewhere: the server refuses, and says why.
    djangoShell(`from datetime import timedelta; from django.utils import timezone; from apps.brands.models import PlanGift; PlanGift.objects.create(account_id="${id}", until=timezone.now()+timedelta(days=30))`);
    const date = dialog.getByRole("textbox", { name: /تنتهي في/ });
    await date.fill(day(inThreeMonths().getTime()));
    await date.press("Tab");
    await dialog.getByRole("textbox", { name: /السبب/ }).fill("عميل مبكر");
    await dialog.getByRole("button", { name: "إهداء الخطة مجانًا" }).click();
    await expect(dialog.getByText("لهذا الحساب خطة مجانية بالفعل. أنهِها أولًا.")).toBeVisible();
    await page.screenshot({ path: "test-results/give-free-plan-refused-ar.png" });
  });
});
