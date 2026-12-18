import { call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * The Glossary (term base) saves as you type and never stores empty rows:
 * QA lost seven terms on brand-2 because the text only saved on blur and
 * "Add term" stored a blank row at once.
 */

test("a term saves while typing, with no blur, and survives a reload", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/strategy/terms`);
  await page.getByRole("button", { name: "Add term" }).click();
  const row = page.getByRole("row").last();
  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await row.getByRole("textbox", { name: "Say" }).pressSequentially("Sahara Gold");
  await saved;
  await expect.poll(async () => (await call(`/brands/${brand.id}/`, { token: company.token })).data.strategy.keyTerms?.at(-1)?.say).toBe("Sahara Gold");

  await page.reload();
  await expect(page.getByRole("row").last().getByRole("textbox", { name: "Say" })).toHaveValue("Sahara Gold");
});

test("an added term with nothing typed is never stored", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/strategy/terms`);
  await page.getByRole("button", { name: "Add term" }).click();
  await page.getByRole("button", { name: "Add term" }).click();
  await expect(page.getByRole("textbox", { name: "Say" })).toHaveCount(2);
  await page.getByRole("textbox", { name: "Say" }).first().focus();
  await page.getByRole("textbox", { name: "Say" }).first().blur();
  await page.waitForTimeout(1200);
  const stored = await call(`/brands/${brand.id}/`, { token: company.token });
  expect(stored.data.strategy?.keyTerms ?? []).toHaveLength(0);

  await page.reload();
  await expect(page.getByRole("textbox", { name: "Say" })).toHaveCount(0);
});

test("the inputs show a change saved from elsewhere", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/strategy/terms`);
  await page.getByRole("button", { name: "Add term" }).click();
  const say = page.getByRole("row").last().getByRole("textbox", { name: "Say" });
  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await say.fill("Sahara Gold");
  await say.press("Enter");
  await saved;

  const stored = await call(`/brands/${brand.id}/`, { token: company.token });
  const data = stored.data;
  data.strategy.keyTerms[0].say = "Sahara Silver";
  await call(`/brands/${brand.id}/`, { token: company.token, method: "PUT", body: { data, version: stored.version } });
  await page.reload();
  await expect(page.getByRole("row").last().getByRole("textbox", { name: "Say" })).toHaveValue("Sahara Silver");
});
