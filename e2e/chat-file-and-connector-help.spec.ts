import { call, djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * Filling Strategy from a file attached to a Nabeeh chat, on its own path
 * (ticket 15 Dec 2026): the file's content reaches the reader, the fields
 * are reviewed, and once added they're saved in that brand on the server.
 * A failure says whether reading the file or access is the problem. Then the
 * AI Connector screen's (?) help: hover, keyboard, tap, both languages.
 */

const DOC = "We help families in Riyadh slow down over a good cup.\n\nValues\nCare: we greet every guest by name.\n";

test("a chat's file fills Strategy, saved in that brand", async ({ page }) => {
  const studio = await newStudio("Omar Aziz", { trial: true });
  const brand = await newBrand(studio, "Lomont");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/nabeeh`);
  await page.locator("[data-chat-composer-file-input]").setInputFiles({ name: "lomont.md", mimeType: "text/markdown", buffer: Buffer.from(DOC) });
  await expect(page.getByRole("list", { name: "Files to send" }).getByText("lomont.md")).toBeVisible();
  await page.getByLabel("Message Nabeeh").fill("What does this file say?");
  await page.getByLabel("Message Nabeeh").press("Enter");
  // Whatever Nabeeh replied, the chat's file can fill Strategy.
  const kept = page.locator("[data-nabeeh-kept-files]");
  await kept.getByRole("button", { name: "Review and add to Strategy" }).click();
  await page.getByRole("menuitem", { name: "Fill Strategy from lomont.md" }).click();
  const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  // The local stand-in reads the file's first line as the purpose: the content arrived.
  await expect(dialog.locator("[data-strategy-review]")).toContainText("We help families in Riyadh slow down over a good cup.");
  await dialog.getByRole("button", { name: /Add 1 to Strategy/ }).click();
  await expect(page.getByText("Added 1 to Lomont's Strategy from lomont.md.")).toBeVisible();
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  expect(stored.data.strategy.purpose).toBe("We help families in Riyadh slow down over a good cup.");
});

test.describe("when it can't", () => {
  test.use({ expectedErrors: [[/status of 40[03]/], { scope: "test" }] });
  test("a failure says whether reading the file or access is the problem", async ({ page }) => {
    const studio = await newStudio("Nour Haddad", { trial: true });
    const brand = await newBrand(studio, "Lomont");
    await signIn(page, studio);
    await page.goto(`/w/${brand.slug}/nabeeh`);
    await page.locator("[data-chat-composer-file-input]").setInputFiles({ name: "lomont.md", mimeType: "text/markdown", buffer: Buffer.from(DOC) });
    await page.getByLabel("Message Nabeeh").fill("Read this");
    await page.getByLabel("Message Nabeeh").press("Enter");
    const kept = page.locator("[data-nabeeh-kept-files]");
    await expect(kept).toBeVisible();

    await page.route("**/ai/strategy-read/", (route) => route.fulfill({ status: 403, json: { detail: "You can't use this on this brand.", code: "forbidden" } }));
    await kept.getByRole("button", { name: "Review and add to Strategy" }).click();
    await page.getByRole("menuitem", { name: "Fill Strategy from lomont.md" }).click();
    const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
    await expect(dialog).toContainText("Access: ");
    await page.keyboard.press("Escape");

    await page.unroute("**/ai/strategy-read/");
    await page.route("**/ai/strategy-read/", (route) => route.fulfill({ status: 400, json: { detail: "There isn't enough text in this file to read.", code: "too_short" } }));
    await kept.getByRole("button", { name: "Review and add to Strategy" }).click();
    await page.getByRole("menuitem", { name: "Fill Strategy from lomont.md" }).click();
    await expect(page.getByRole("dialog", { name: "Fill Strategy from a file" })).toContainText("Reading the file: There isn't enough text");
  });
});

test("the Connector's (?) opens on hover, keyboard and in Arabic, and the link warning stays", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.locator("[data-links-warning]")).toContainText("Anyone with a link can use it without signing in.");

  // Hover: opens without taking focus, and closes when the pointer leaves.
  const help = page.getByRole("button", { name: "What is Connect by signing in?" });
  await help.hover();
  const panel = page.locator("[data-help-tip-panel]");
  await expect(panel).toContainText("Use this in most cases.");
  await expect(help).not.toBeFocused();
  await page.mouse.move(0, 0);
  await expect(panel).toHaveCount(0);

  // Keyboard: focus and Enter open it, with its link to the steps; Escape closes.
  await help.focus();
  await page.keyboard.press("Enter");
  await expect(panel.getByRole("link", { name: "See the setup steps" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(help).toBeFocused();

  // Arabic.
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang="ar")`);
  await page.goto(`/w/${brand.slug}/settings`);
  await page.getByRole("button", { name: "ما هو روابط سرّية؟" }).click();
  await expect(page.locator("[data-help-tip-panel]")).toContainText("المالك وحده يصنع الروابط.");
  await expect(page.locator("[data-links-warning]")).toContainText("احفظ الروابط سرّاً");
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("a tap opens the (?) and its link", async ({ page }) => {
    const studio = await newStudio("Omar Aziz", { trial: true });
    const brand = await newBrand(studio, "Sahara Tea");
    await signIn(page, studio);
    await page.goto(`/w/${brand.slug}/settings`);
    await page.getByRole("button", { name: "What is AI Connector?" }).tap();
    await expect(page.locator("[data-help-tip-panel]")).toContainText("It can also propose changes");
    await page.locator("[data-help-tip-panel]").getByRole("link", { name: "See the setup steps" }).tap();
    await expect(page.locator("[data-help-tip-panel]")).toHaveCount(0);
  });
});
