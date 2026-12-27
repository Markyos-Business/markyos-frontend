import { call, djangoShell, expect, newBrand, newStudio, payBrand, signIn, test } from "./fixtures";

/*
 * What Company brands were missing (Notion plan limits): one studio that
 * isn't counted as an editor, the term base as its own Strategy section,
 * and the month's AI use on every tool, with each viewer's daily cap for
 * the owner.
 */

test("a company invites one studio, and then the Studio role is gone from the invite", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  payBrand(brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/team`);
  await page.getByRole("button", { name: /^Invite a member/ }).click();
  await expect(page.getByRole("button", { name: "Studio", exact: true })).toBeVisible();
  await page.getByLabel("Name").fill("Layla Haddad");
  await page.getByLabel("Email").fill(`studio-${brand.id}@example.com`);
  await page.getByRole("button", { name: "Studio", exact: true }).click();
  await expect(page.getByText("One studio per brand", { exact: false })).toBeVisible();
  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await page.getByRole("button", { name: "Add to team" }).click();
  await saved;
  const stored = await call(`/brands/${brand.id}/`, { token: company.token });
  expect(stored.data.team.find((m: { email: string }) => m.email === `studio-${brand.id}@example.com`)?.role).toBe("studio");

  await page.reload();
  await page.getByRole("button", { name: /^Invite a member/ }).click();
  await expect(page.getByRole("button", { name: "Editor", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Studio", exact: true })).toHaveCount(0);
});

test("a studio brand has no Studio role", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Sahara Tea");
  payBrand(brand.id);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/team`);
  await page.getByRole("button", { name: /^Invite a member/ }).click();
  await expect(page.getByRole("button", { name: "Editor", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Studio", exact: true })).toHaveCount(0);
});

test("the term base is its own Strategy section, with kinds and notes", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/strategy/terms`);
  await expect(page.getByRole("heading", { name: "Term base" })).toBeVisible();
  await page.getByRole("button", { name: "Add term" }).click();
  const row = page.getByRole("row").last();
  await row.getByRole("combobox", { name: "Kind" }).click();
  await page.getByRole("option", { name: "Product name" }).click();
  await row.getByRole("textbox", { name: "Say" }).fill("Sahara Gold");
  await row.getByRole("textbox", { name: "Arabic" }).fill("صحارى الذهبي");
  const saved = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok());
  await row.getByRole("textbox", { name: "Note" }).fill("Our blend; never translated");
  await row.getByRole("textbox", { name: "Note" }).press("Enter");
  await saved;
  const stored = await call(`/brands/${brand.id}/`, { token: company.token });
  expect(stored.data.strategy.keyTerms.at(-1)).toMatchObject({ kind: "product", say: "Sahara Gold", note: "Our blend; never translated" });
  // Personality & tone no longer carries it.
  await page.goto(`/w/${brand.slug}/strategy/tone`);
  await expect(page.getByRole("button", { name: "Add term" })).toHaveCount(0);
});

test("settings show this month's AI use, and a company owner sees each viewer's day", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  payBrand(brand.id);
  const viewer = `viewer-${brand.id}@example.com`;
  const stored = await call(`/brands/${brand.id}/`, { token: company.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: company.token,
    body: { version: stored.version, data: { ...stored.data, team: [{ id: "v1", name: "Omar Aziz", email: viewer, role: "viewer" }] } },
  });
  djangoShell(
    `from apps.ai.models import AiRun; from apps.accounts.models import User; from apps.brands.models import Workspace; w=Workspace.objects.get(pk=${JSON.stringify(brand.id)}); u,_=User.objects.get_or_create(email=${JSON.stringify(viewer)}, defaults={"full_name": "Omar Aziz"}); [AiRun.objects.create(workspace=w, user=u, feature="tone_quick", status="succeeded") for _ in range(3)]`,
  );
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/settings?tab=billing`);
  const usage = page.getByRole("region", { name: "AI use this month" }).or(page.locator("section", { has: page.getByRole("heading", { name: "AI use this month" }) }));
  await expect(usage.first()).toBeVisible();
  await expect(usage.first().getByText("Quick tone checks")).toBeVisible();
  await expect(usage.first().getByText("Nabeeh messages")).toBeVisible();
  await expect(page.locator("[data-viewer-daily]")).toContainText("Each viewer has 30 tone checks and 30 questions a day");
  await expect(page.locator("[data-viewer-daily]")).toContainText("Today: 3/30 checks · 0/30 questions");
});
