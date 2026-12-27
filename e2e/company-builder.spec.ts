import { API, call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * A Company account runs its own brand, so a builder's tools are hidden, not
 * shown locked (Plan Limits v5.2: discoveryForms = no): no Discovery, no
 * questionnaires but Leadership alignment, no client role. The server refuses
 * the same things, so a hand-made request gets nothing either.
 */

test("a company brand shows Leadership alignment and none of the builder's tools", async ({ page }) => {
  const company = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);

  await page.goto(`/w/${brand.slug}/overview`);
  const nav = page.getByRole("navigation").filter({ has: page.getByRole("link", { name: "Leadership alignment" }) }).first();
  await expect(nav.getByRole("link", { name: "Leadership alignment" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Discovery", exact: true })).toHaveCount(0);

  // Leadership alignment is the forms page under its own name.
  await nav.getByRole("link", { name: "Leadership alignment" }).click();
  await expect(page).toHaveURL(new RegExp(`/w/${brand.slug}/forms$`));
  await expect(page.getByRole("heading", { name: "Leadership alignment", level: 1 })).toBeVisible();

  // The builder's pages answer with the internal-page notice.
  for (const section of ["discovery", "analysis", "brief"]) {
    await page.goto(`/w/${brand.slug}/${section}`);
    await expect(page.getByText("This is an internal team page.")).toBeVisible();
  }

  // Only the leadership template is offered, and nothing starts blank.
  const templates = await call(`/discovery/templates/?brand=${brand.id}`, { token: company.token });
  expect(templates.map((t: { key: string }) => t.key)).toEqual(["leadership"]);
  const refused = await fetch(`${API}/discovery/forms/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${company.token}` },
    body: JSON.stringify({ brandId: brand.id, name: "Rebrand", templateKey: "rebrand", languages: ["en"], primaryLanguage: "en" }),
  });
  expect(refused.status).toBe(403);
  expect((await refused.json()).code).toBe("company_builder");

  // People: no Client role to invite.
  await page.goto("/people");
  await page.getByRole("button", { name: "Invite a person" }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("radio", { name: "Viewer: reads it, changes nothing." })).toBeVisible();
  await expect(dialog.getByRole("radio", { name: /^Client/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Questionnaires" })).toHaveCount(0);

  // Check: Tone check and Ask the Brand are a company's.
  await page.goto(`/w/${brand.slug}/compliance`);
  await expect(page.getByRole("tab", { name: "Tone check" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Ask the Brand" })).toBeVisible();
});

test("a studio brand keeps Discovery, its templates and the client role, without the company's tools", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);

  await page.goto(`/w/${brand.slug}/overview`);
  await expect(page.getByRole("link", { name: "Discovery", exact: true }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Leadership alignment" })).toHaveCount(0);

  await page.goto(`/w/${brand.slug}/discovery`);
  await expect(page.getByText("This is an internal team page.")).toHaveCount(0);

  const templates = await call(`/discovery/templates/?brand=${brand.id}`, { token: studio.token });
  expect(templates.map((t: { key: string }) => t.key)).toContain("rebrand");
  // Leadership alignment is a company's questionnaire.
  expect(templates.map((t: { key: string }) => t.key)).not.toContain("leadership");

  // Check keeps the local checkers only; a link to Tone check opens the first tab.
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  await expect(page.getByRole("tab", { name: "Asset colours" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Copy and tone of voice" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Tone check" })).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Ask the Brand" })).toHaveCount(0);

  await page.goto("/people");
  await page.getByRole("button", { name: "Invite a person" }).first().click();
  await expect(page.getByRole("dialog").getByRole("radio", { name: "Client: reviews and signs off." })).toBeVisible();
});

test("the Organisation tab shows no SSO or audit log until Enterprise is sold", async ({ browser }) => {
  for (const type of ["company", "studio"] as const) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const owner = await newStudio("Nour Haddad", { type });
    await signIn(page, owner);
    await page.goto("/account?tab=organisation");
    await expect(page.getByRole("tab", { name: "Organisation", selected: true })).toBeVisible();
    await expect(page.getByText("Require SSO for this account")).toHaveCount(0);
    await expect(page.getByText("Audit log", { exact: true })).toHaveCount(0);
    await context.close();
  }
});
