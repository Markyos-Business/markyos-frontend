import { API, expect, newBrand, newStudio, payBrand, signIn, test } from "./fixtures";

/*
 * Company Free: a Company brand with no plan and no trial has none of the
 * paid tools (Notion plan limits): no Nabeeh, no AI Connector, no guide
 * password, no moodboard, no voice per channel. Hidden, not locked, and
 * the server refuses them too. A plan (or the trial) brings them back.
 */

async function companyBrand(paid: boolean) {
  const owner = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(owner, "Sahara Tea", { client: false });
  if (paid) payBrand(brand.id);
  return { owner, brand };
}

test("a Company Free brand shows none of the paid tools", async ({ page }) => {
  const { owner, brand } = await companyBrand(false);
  await signIn(page, owner);

  await page.goto(`/w/${brand.slug}/overview`);
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.locator("[data-nabeeh-open]")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Moodboard", exact: true })).toHaveCount(0);

  for (const section of ["moodboard", "nabeeh"]) {
    await page.goto(`/w/${brand.slug}/${section}`);
    await expect(page.getByText("This is an internal team page.")).toBeVisible();
  }

  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.getByRole("heading", { name: "AI Connector" })).toHaveCount(0);
  await expect(page.getByRole("switch", { name: "Password-protect this guideline" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Design tokens" })).toHaveCount(0);

  await page.goto(`/w/${brand.slug}/strategy/tone`);
  await expect(page.getByRole("heading", { name: "Voice per channel" })).toHaveCount(0);

  // The server says no as well.
  const chat = await fetch(`${API}/brands/${brand.id}/ai/chats/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${owner.token}` },
    body: JSON.stringify({ message: "Hello" }),
  });
  expect(chat.status).toBe(403);
  expect((await chat.json()).code).toBe("company_paid");
});

test("a paid Company brand has every paid tool", async ({ page }) => {
  const { owner, brand } = await companyBrand(true);
  await signIn(page, owner);

  await page.goto(`/w/${brand.slug}/overview`);
  await expect(page.locator("[data-nabeeh-open]")).toBeVisible();
  // The moodboard is hidden for every account until launch (moodboard-hidden.spec).
  if (process.env.E2E_MOODBOARD === "1") {
    await expect(page.getByRole("link", { name: "Moodboard", exact: true }).first()).toBeVisible();
  }

  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.getByRole("heading", { name: "AI Connector" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Password-protect this guideline" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Design tokens" })).toBeVisible();

  await page.goto(`/w/${brand.slug}/strategy/tone`);
  await expect(page.getByRole("heading", { name: "Voice per channel" })).toBeVisible();
});
