import { call, djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * The Nabeeh panel: a chat about the whole brand from the top bar of every
 * brand page. The backend answers with its local stand-in
 * (DISCOVERY_ANALYSIS_FAKE=1), citing the first source it was sent. Chats
 * are kept per person per brand and can be reopened and deleted.
 */

async function withPurpose(token: string, brandId: string) {
  const stored = await call(`/brands/${brandId}/`, { token });
  const strategy = { ...stored.data.strategy, purpose: "Make specialty coffee a daily ritual for students in Riyadh." };
  await call(`/brands/${brandId}/`, { method: "PUT", token, body: { version: stored.version, data: { ...stored.data, strategy } } });
}

test("a starter gets a cited answer, and the chat stays across pages", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await withPurpose(studio.token, brand.id);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy`);
  await page.getByRole("button", { name: "Ask Nabeeh" }).click();
  const panel = page.getByRole("dialog", { name: "Nabeeh" });
  await expect(panel.getByRole("heading", { name: "How can I help with Sahara Tea?" })).toBeVisible();
  await panel.getByRole("button", { name: "Summarise this brand" }).click();
  const reply = panel.locator('[data-turn="assistant"]');
  await expect(reply).toContainText("Stand-in answer from Nabeeh");
  await expect(reply.locator("[data-nabeeh-sources]")).toBeVisible();

  // Enter sends; Shift+Enter would add a line.
  await panel.getByLabel("Message Nabeeh").fill("And the audience?");
  await panel.getByLabel("Message Nabeeh").press("Enter");
  await expect(panel.locator('[data-turn="assistant"]')).toHaveCount(2);

  // Another page, even after a reload: the same chat is still open.
  await page.goto(`/w/${brand.slug}/overview`);
  await page.getByRole("button", { name: "Ask Nabeeh" }).click();
  await expect(page.getByRole("dialog", { name: "Nabeeh" }).locator("[data-turn]")).toHaveCount(4);
});

test("past chats reopen and can be deleted", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/overview`);
  await page.getByRole("button", { name: "Ask Nabeeh" }).click();
  const panel = page.getByRole("dialog");
  await panel.getByLabel("Message Nabeeh").fill("What is missing?");
  await panel.getByRole("button", { name: "Send", exact: true }).click();
  await expect(panel.locator('[data-turn="assistant"]')).toHaveCount(1);

  await panel.getByRole("button", { name: "New chat" }).click();
  await expect(panel.locator("[data-nabeeh-welcome]")).toBeVisible();

  await panel.getByRole("button", { name: "Past chats" }).click();
  const row = panel.locator("[data-nabeeh-chat-row]");
  await expect(row).toHaveCount(1);
  await row.getByRole("button", { name: "What is missing?", exact: true }).click();
  await expect(panel.locator('[data-turn="user"]')).toContainText("What is missing?");

  await panel.getByRole("button", { name: "Past chats" }).click();
  await panel.getByRole("button", { name: "What is missing? actions" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await page.getByRole("dialog", { name: "Delete this chat?" }).getByRole("button", { name: "Delete" }).click();
  await expect(panel.getByText("No past chats on this brand yet.")).toBeVisible();
});

test("the panel reads right to left in Arabic", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang="ar")`);
  await page.goto(`/w/${brand.slug}/overview`);
  await page.getByRole("button", { name: "اسأل نبيه" }).click();
  const panel = page.getByRole("dialog", { name: "نبيه" });
  await expect(panel.getByRole("heading", { name: "كيف أساعدك في Sahara Tea؟" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("viewers don't get Nabeeh", async ({ page }) => {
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
  await page.goto(`/w/${brand.slug}/overview`);
  await expect(page.getByRole("heading", { name: "Sahara Tea", level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ask Nabeeh" })).toHaveCount(0);
});

test("the full page shares the chat with the panel and lists past chats", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/overview`);
  await page.getByRole("button", { name: "Ask Nabeeh" }).click();
  const panel = page.getByRole("dialog", { name: "Nabeeh" });
  await panel.getByLabel("Message Nabeeh").fill("What is missing?");
  await panel.getByLabel("Message Nabeeh").press("Enter");
  await expect(panel.locator('[data-turn="assistant"]')).toHaveCount(1);

  // Open as a page: the same chat, wide, with the list beside it.
  await panel.getByRole("link", { name: "Open as a page" }).click();
  await page.waitForURL(`**/w/${brand.slug}/nabeeh`);
  const view = page.locator("[data-nabeeh-page]");
  await expect(view.locator('[data-turn="user"]')).toContainText("What is missing?");
  await expect(page.getByRole("dialog", { name: "Nabeeh" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Ask Nabeeh" })).toHaveCount(0);
  const list = page.getByRole("complementary", { name: "Past chats" });
  await expect(list.locator('[data-nabeeh-chat-row][aria-current="true"]')).toContainText("What is missing?");

  // A new chat from the page appears in the list once it has a message.
  await list.getByRole("button", { name: "New chat" }).click();
  await expect(view.locator("[data-nabeeh-welcome]")).toBeVisible();
  await view.getByLabel("Message Nabeeh").fill("Who is it for?");
  await view.getByLabel("Message Nabeeh").press("Enter");
  await expect(view.locator('[data-turn="assistant"]')).toHaveCount(1);
  await expect(list.locator("[data-nabeeh-chat-row]")).toHaveCount(2);

  // Picking the older one opens it.
  await list.getByRole("button", { name: "What is missing?", exact: true }).click();
  await expect(view.locator('[data-turn="user"]')).toContainText("What is missing?");
});
