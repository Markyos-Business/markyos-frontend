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

/** A one-page PDF holding `text`, built by hand so pdf.js reads real text. */
function pdfWith(text: string) {
  const stream = `BT /F1 12 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets = objects.map((body, i) => {
    const at = out.length;
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

test("files attached to a chat are read in the browser, sent and kept", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/nabeeh`);
  const input = page.locator("[data-chat-composer-file-input]");

  // A type it can't read is refused before anything is sent.
  await input.setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("x") });
  await expect(page.getByText("Attach a PDF, Word, Markdown or text file.")).toBeVisible();

  await input.setInputFiles([
    { name: "market.pdf", mimeType: "application/pdf", buffer: pdfWith("Riyadh cafes grew 12 percent in 2026.") },
    { name: "notes.md", mimeType: "text/markdown", buffer: Buffer.from("# Tone\n\nWarm, never loud.") },
  ]);
  const toSend = page.getByRole("list", { name: "Files to send" });
  await expect(toSend.getByRole("listitem")).toHaveCount(2);
  await toSend.getByRole("button", { name: /notes\.md/ }).click();
  await expect(toSend.getByRole("listitem")).toHaveCount(1);

  await page.getByLabel("Message Nabeeh").fill("What does the market report say?");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.locator('[data-turn="assistant"]')).toHaveCount(1);
  await expect(page.locator("[data-nabeeh-kept-files]")).toContainText("market.pdf");
  await expect(page.getByRole("list", { name: "Files to send" })).toHaveCount(0);

  // The text, not the file, reached the server, and stays with the chat.
  const chats = await call(`/brands/${brand.id}/ai/chats/`, { token: studio.token });
  const thread = await call(`/brands/${brand.id}/ai/chats/${chats.chats[0].id}/`, { token: studio.token });
  expect(thread.attachments).toMatchObject([{ name: "market.pdf", kind: "pdf" }]);
  expect(thread.attachments[0].chars).toBeGreaterThan(20);

  await page.reload();
  await expect(page.locator("[data-nabeeh-kept-files]")).toContainText("market.pdf");
});

test("Nabeeh's face listens while the person types, and only the newest reply's face is live", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/nabeeh`);
  const face = page.locator("[data-nabeeh-welcome] svg.nbh");
  await expect(face).toHaveAttribute("data-state", "resting");
  await page.getByLabel("Message Nabeeh").fill("Who is this brand for?");
  await expect(face).toHaveAttribute("data-state", "listening");
  await page.getByLabel("Message Nabeeh").press("Enter");
  const reply = page.locator('[data-turn="assistant"]');
  await expect(reply).toHaveCount(1);
  // Only the newest reply's face is live; it listens again as the person types.
  await expect(reply.locator("svg.nbh")).not.toHaveAttribute("data-still", /.*/);
  await page.getByLabel("Message Nabeeh").fill("And");
  await expect(reply.locator("svg.nbh")).toHaveAttribute("data-state", "listening");
});

test("Nabeeh floats in the bottom corner and Ctrl+J opens and closes it", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/overview`);
  const launcher = page.getByRole("button", { name: "Ask Nabeeh" });
  await expect(launcher).toBeVisible();
  // Not in the top bar any more: fixed to the bottom of the screen.
  const box = (await launcher.boundingBox())!;
  expect(box.y).toBeGreaterThan((page.viewportSize()!.height * 2) / 3);

  await page.keyboard.press("Control+j");
  const panel = page.getByRole("dialog", { name: "Nabeeh" });
  await expect(panel).toBeVisible();
  await expect(launcher).toHaveCount(0);
  await page.keyboard.press("Control+j");
  await expect(panel).toHaveCount(0);
  await expect(launcher).toBeVisible();
});
