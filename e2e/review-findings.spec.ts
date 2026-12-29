import { djangoShell, expect, newBrand, newStudio, payAccount, signIn, signInWithCode, test } from "./fixtures";

/** The eight findings of the 28 Dec 2026 code review that a browser can show. */
const join = (brandId: string, email: string, role: string) =>
  djangoShell(`from apps.brands.models import Membership as M; M.objects.create(workspace_id=${JSON.stringify(brandId)}, email=${JSON.stringify(email)}, role=${JSON.stringify(role)})`);
const patch = (brandId: string, data: object) =>
  djangoShell(`import json; from apps.brands.models import Workspace as W; w=W.objects.get(pk=${JSON.stringify(brandId)}); w.data={**w.data, **json.loads(${JSON.stringify(JSON.stringify(data))})}; w.save()`);

test("Read mode moves through the strategy and stays on", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  const long = "We roast in Wadi Rum and sell in Amman, slowly and with care. ".repeat(12);
  patch(brand.id, { strategy: { purpose: long, vision: long, mission: long, positioningStatement: long, uvp: long, voiceTraits: [{ id: "v1", trait: "Warm", description: long, weAre: "", weAreNot: "", doExample: "", dontExample: "" }] } });
  await signIn(page, studio);
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  await page.getByRole("radio", { name: /Read/ }).click();
  const document = page.getByRole("heading", { level: 1, name: /strategy$/ });
  await expect(document).toBeInViewport();
  const nav = page.getByRole("navigation", { name: "Strategy sections" });
  await nav.getByRole("link", { name: /Personality & tone/ }).click();
  await page.waitForURL(/\/strategy\/tone\?mode=read$/);
  await expect(page.locator("#strategy-tone")).toBeInViewport();
  await expect(document).not.toBeInViewport();
  await expect(page.getByRole("radio", { name: /Read/ })).toBeChecked();
  // And back to editing the section being read.
  await page.getByRole("radio", { name: /Edit/ }).click();
  await expect(page).toHaveURL(/\/strategy\/tone$/);
  await expect(page.getByRole("radio", { name: /Edit/ })).toBeChecked();
});

test("the article editor says whether the article is out and whether it is saved", async ({ page }) => {
  const admin = await newStudio("Abdullah");
  djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.save()`);
  await signInWithCode(page, admin, /\/admin/);
  await page.goto("/admin/cms?lang=en");
  await page.getByRole("button", { name: "New article" }).click();
  await page.getByLabel("English title").fill(`Status ${Date.now()}`);
  await page.getByRole("button", { name: "Create" }).click();
  await page.waitForURL(/\/admin\/cms\/articles\//);
  const main = page.getByRole("main");
  await expect(main.getByText("Draft", { exact: true }).first()).toBeVisible();
  await page.locator('[role="textbox"][contenteditable="true"]').first().click();
  await page.keyboard.type("Not saved yet.");
  await expect(main.getByText(/^Unsaved/).first()).toBeVisible();
});

test("a Studio member can start a questionnaire; a viewer can't", async ({ page, browser }) => {
  const owner = await newStudio();
  const brand = await newBrand(owner);
  for (const [role, count] of [["studio", 1], ["viewer", 0]] as const) {
    const member = await newStudio(`Member ${role}`);
    join(brand.id, member.email, role);
    const own = role === "studio" ? page : await (await browser.newContext()).newPage();
    await signIn(own, member);
    await own.goto(`/w/${brand.slug}/discovery`);
    if (count) await expect(own.getByRole("button", { name: "New questionnaire" }).or(own.getByRole("link", { name: "New questionnaire" })).first()).toBeVisible();
    else {
      await own.waitForLoadState("networkidle");
      await expect(own.getByText("New questionnaire")).toHaveCount(0);
    }
  }
});

test("any unfinished step can be skipped, not only the current one", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/overview`);
  const menu = page.getByRole("button", { name: /actions/i }).first();
  await menu.click();
  const skips = page.getByRole("menuitem", { name: /^Skip / });
  expect(await skips.count()).toBeGreaterThan(1);
  const last = (await skips.last().textContent())!.replace("Skip ", "").trim();
  await skips.last().click();
  await menu.click();
  await expect(page.getByRole("menuitem", { name: `Bring back ${last}` })).toBeVisible();
});

test("a pale colour is marked low on white", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  patch(brand.id, { colors: [{ id: "c1", name: "Butter", hex: "#FFF2A8", isPrimary: true }] });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/visual-identity?tab=colors`);
  await page.getByRole("tab", { name: "Colour" }).click();
  await expect(page.getByText("On white Low")).toBeVisible();
  await expect(page.getByText("On black AAA")).toBeVisible();
});

test("a search inside a filter says when nothing matches, and clears", async ({ page }) => {
  const studio = await newStudio("Rana", { trial: true });
  const mine = await newBrand(studio, "Najd Coffee");
  payAccount(mine.id);
  const other = await newStudio("Omar");
  const theirs = await newBrand(other, "Hijaz Dates");
  join(theirs.id, studio.email, "editor");
  await signIn(page, studio);
  await page.goto("/brands");
  await page.getByRole("button", { name: "Shared with you (1)" }).click();
  await page.getByPlaceholder("Search brands…").fill("Najd");
  await expect(page.getByRole("heading", { name: "No brand matches your search" })).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).last().click();
  await expect(page.getByText("Najd Coffee").first()).toBeVisible();
  await expect(page.getByText("Hijaz Dates").first()).toBeVisible();
});

test("undo doesn't bring back a brand deleted elsewhere", async ({ page }) => {
  const studio = await newStudio("Rana", { trial: true });
  const brand = await newBrand(studio, "Najd Coffee");
  payAccount(brand.id);
  const other = await newBrand(studio, "Wadi Rum");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  await page.waitForLoadState("networkidle");
  djangoShell(`from apps.brands.models import Workspace as W; W.objects.filter(pk=${JSON.stringify(brand.id)}).delete()`);
  await page.getByText("Why does this brand exist? One sentence.").or(page.getByPlaceholder("Why does this brand exist? One sentence.")).first().click();
  await page.keyboard.type("Good mornings.");
  await page.keyboard.press("Tab");
  await expect(page.getByText(/is no longer in your account/)).toBeVisible({ timeout: 15_000 });
  // Undo lives in the builder and its history is the whole app's: open the
  // other brand's without reloading, and go back past the lost edit.
  await page.evaluate(() => (window as unknown as { kept: boolean }).kept = true);
  if (!/\/brands$/.test(page.url())) await page.getByRole("link", { name: /Brands/ }).first().click();
  await page.locator(`a[href="/w/${other.slug}/overview"].mk-card`).click();
  await page.getByRole("link", { name: "Guideline site" }).first().click();
  await expect(page.getByText("Click any text to edit it in place")).toBeVisible();
  const undo = page.getByRole("button", { name: /^Undo/ }).first();
  await expect(undo).toBeEnabled();
  while (await undo.isEnabled()) await undo.click();
  await page.locator('header a[href*="/overview"], header a[href="/brands"]').first().click();
  await page.waitForURL(/overview|brands/);
  if (!/\/brands$/.test(page.url())) await page.getByRole("link", { name: "Brands", exact: true }).first().click();
  await page.waitForURL(/\/brands$/);
  expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
  await expect(page.locator(`a[href="/w/${other.slug}/overview"].mk-card`)).toBeVisible();
  await expect(page.locator("main").getByText("Najd Coffee", { exact: true })).toHaveCount(0);
});
