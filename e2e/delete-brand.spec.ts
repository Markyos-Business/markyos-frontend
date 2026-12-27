import { call, djangoShell, expect, newBrand, newStudio, payAccount, payBrand, signIn, test, type Studio } from "./fixtures";

/*
 * Deleting a brand from its settings: only its owner, by typing its name,
 * never while a subscription can still charge, and never back again from
 * another browser that still holds a copy.
 */

const brandsOf = (studio: Studio) =>
  djangoShell(`from apps.brands.models import Workspace as W; print(sorted(W.objects.filter(owner__email=${JSON.stringify(studio.email)}).values_list("name", flat=True)))`);

test("an owner deletes a brand by typing its name, and no browser brings it back", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Rana Saleh", { trial: true });
  const brand = await newBrand(studio, "Najd Coffee");
  payAccount(brand.id);
  await newBrand(studio, "Wadi Rum");
  // A second device, open on the brand.
  const other = await browser.newContext();
  const elsewhere = await other.newPage();
  await signIn(elsewhere, studio);
  await elsewhere.goto(`/w/${brand.slug}/overview`);
  await expect(elsewhere.getByRole("heading", { name: "Najd Coffee" }).first()).toBeVisible();

  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  await page.getByRole("button", { name: "Delete the brand" }).click();
  const dialog = page.getByRole("dialog").or(page.getByRole("alertdialog"));
  await expect(dialog.getByText("Its guideline site and every shared link stop working")).toBeVisible();
  // Nothing happens until the name is typed.
  const go = dialog.getByRole("button", { name: "Delete the brand" });
  await expect(go).toBeDisabled();
  await dialog.getByRole("textbox").fill("Najd");
  await expect(go).toBeDisabled();
  await dialog.getByRole("textbox").fill("Najd Coffee");
  await go.click();
  await page.waitForURL(/\/brands$/);
  await expect(page.getByText("Najd Coffee was deleted.")).toBeVisible();
  expect(brandsOf(studio)).toBe("['Wadi Rum']");

  // The other device still had it: loading there drops it, and says so.
  await elsewhere.reload();
  await expect(elsewhere.getByText(/is no longer in your account/)).toBeVisible();
  await elsewhere.waitForTimeout(2000);
  expect(brandsOf(studio)).toBe("['Wadi Rum']");
  await other.close();
});

test("a brand that can still charge asks to cancel first", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Hijaz Dates", { client: false });
  payBrand(brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/settings`);
  await page.getByRole("button", { name: "Delete the brand" }).click();
  const dialog = page.getByRole("dialog").or(page.getByRole("alertdialog"));
  await expect(dialog.getByRole("heading", { name: "Cancel the subscription first" })).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel the subscription" }).click();
  await page.waitForURL(/tab=billing/);
  expect(brandsOf(company)).toBe("['Hijaz Dates']");
});

test("an editor isn't offered it", async ({ page }) => {
  const owner = await newStudio("Layla Haddad");
  const editor = await newStudio("Omar Najjar");
  const brand = await newBrand(owner, "Sharq Tea");
  payBrand(brand.id);
  const stored = await call(`/brands/${brand.id}/`, { token: owner.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: owner.token,
    body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, { id: "omar", email: editor.email, name: editor.name, role: "editor" }] } },
  });
  await signIn(page, editor);
  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.getByRole("heading", { name: "Settings" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete the brand" })).toHaveCount(0);
});
