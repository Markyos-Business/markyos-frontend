import { call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * The strategy assistant under each Strategy section (Brand Brain). The
 * backend answers with its local stand-in (DISCOVERY_ANALYSIS_FAKE=1): a
 * question back citing the first source it was sent, and, when the message
 * asks it to write, a proposal for the purpose that goes to Drafts.
 */

async function withPurpose(token: string, brandId: string) {
  const stored = await call(`/brands/${brandId}/`, { token });
  const strategy = { ...stored.data.strategy, purpose: "Make specialty coffee a daily ritual for students in Riyadh." };
  await call(`/brands/${brandId}/`, { method: "PUT", token, body: { version: stored.version, data: { ...stored.data, strategy } } });
}

test("talking a section through gets a reply with where it comes from", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await withPurpose(studio.token, brand.id);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  const panel = page.locator("[data-strategy-assistant]");
  await panel.getByRole("button", { name: "Talk it through" }).click();
  await panel.getByLabel("Your message").fill("Is our purpose specific enough?");
  await panel.getByRole("button", { name: "Send", exact: true }).click();
  const reply = panel.locator('[data-turn="assistant"]');
  await expect(reply).toContainText("Who is this really for?");
  await expect(reply).toContainText("Purpose");
  await expect(panel.locator('[data-turn="user"]')).toContainText("Is our purpose specific enough?");
  // Starting over clears the conversation.
  await panel.getByRole("button", { name: "Start over" }).click();
  await expect(panel.locator("[data-turn]")).toHaveCount(0);
});

test("text it writes goes to Drafts, not the strategy", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await withPurpose(studio.token, brand.id);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  const panel = page.locator("[data-strategy-assistant]");
  await panel.getByRole("button", { name: "Talk it through" }).click();
  await panel.getByLabel("Your message").fill("Write a sharper purpose");
  await panel.getByRole("button", { name: "Send", exact: true }).click();
  const proposal = panel.locator("[data-assistant-proposal]");
  await expect(proposal).toContainText("Stand-in purpose from the assistant.");
  await expect(proposal).toContainText("waiting in Drafts");
  await proposal.getByRole("link", { name: "Open Drafts" }).click();
  await expect(page).toHaveURL(new RegExp(`/w/${brand.slug}/drafts`));
  await expect(page.getByText("Stand-in purpose from the assistant.")).toBeVisible();
  // The strategy itself is unchanged until the draft is accepted.
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  expect(stored.data.strategy.purpose).toBe("Make specialty coffee a daily ritual for students in Riyadh.");
});

test("viewers don't get the assistant", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  const viewer = await newStudio("Nour Haddad");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, { id: "v1", name: "Nour Haddad", email: viewer.email, role: "viewer" }] } },
  });
  await signIn(page, viewer);
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  // Viewers get the read view: the brand's name as the heading, no editor.
  await expect(page.getByRole("heading", { name: "Sahara Tea", level: 1 })).toBeVisible();
  await expect(page.locator("[data-strategy-assistant]")).toHaveCount(0);
});
