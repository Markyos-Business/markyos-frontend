import { call, djangoShell, expect, newBrand, newStudio, payBrand, signIn, test } from "./fixtures";

/*
 * The quick tone check on the Check page (Brand Brain, companies). The
 * backend answers with its local stand-in (DISCOVERY_ANALYSIS_FAKE=1): a
 * "close" score of 72 that flags the text's first word (fix "Come and
 * try"), or "on brand" with nothing to change for "Pull up a chair".
 * Nothing is charged.
 */

async function withVoice(token: string, brandId: string) {
  // The voice per channel comes with a Company plan (Company Free keeps none).
  payBrand(brandId);
  const stored = await call(`/brands/${brandId}/`, { token });
  const strategy = {
    ...stored.data.strategy,
    voiceTraits: [{ id: "vt-1", trait: "Warm, not casual", doExample: "Pull up a chair.", dontExample: "Hey bestie!!" }],
    voiceChannels: [{ id: "c1", channel: "Instagram", register: "saudi", note: "Short." }],
    keyTerms: [{ id: "kt-1", say: "specialty coffee", sayAr: "قهوة مختصة", avoid: "luxury" }],
  };
  await call(`/brands/${brandId}/`, { method: "PUT", token, body: { version: stored.version, data: { ...stored.data, strategy } } });
}

test("a company checks writing against its voice and sees what to change", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withVoice(company.token, brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  const tab = page.locator("[data-tone-check]");
  await expect(tab.getByText("Warm, not casual")).toBeVisible();
  await tab.getByLabel("Writing to check").fill("Grab our luxury coffee today");
  await tab.getByRole("button", { name: "Check tone" }).click();
  const result = page.locator("[data-tone-result]");
  // Labels, not numbers: the score moved too much between runs (3 Dec 2026).
  await expect(result.locator("[data-tone-verdict]")).toContainText("Needs edits");
  await expect(result.getByText("72")).toHaveCount(0);
  // Each trait gets a label too (the stand-in scores them 70: close).
  await expect(result.locator("[data-tone-trait]").first()).toContainText("Close");
  await expect(result.locator("[role=progressbar]")).toHaveCount(0);
  // The stand-in's flag, and the word the brand avoids, found by the server.
  await expect(result.locator('[data-tone-flag="clarity"]')).toContainText("Grab");
  await expect(result.locator('[data-tone-flag="term"]')).toContainText("luxury");
  // With the brand's own word for it, from the term base (audit, 12 Dec 2026).
  await expect(result.locator('[data-tone-flag="term"]')).toContainText("specialty coffee");
  // Named as the Glossary's rule, not the model's own reason (QA, 13 Dec 2026).
  await expect(result.locator('[data-tone-flag="term"]')).toContainText("Glossary: write “specialty coffee”, not “luxury”.");
  // The swap doesn't repeat the word beside it.
  await expect(result.locator('[data-tone-flag="term"] [data-tone-rewrite]')).toContainText("Grab our specialty coffee today");
});

test("without voice traits the check says what to add first", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  const tab = page.locator("[data-tone-check]");
  await expect(tab.getByText("Add voice traits under Strategy", { exact: false })).toBeVisible();
  await tab.getByLabel("Writing to check").fill("Anything");
  await expect(tab.getByRole("button", { name: "Check tone" })).toBeDisabled();
});

test("deep check, rewrite and translate each answer in their own way", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withVoice(company.token, brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  const tab = page.locator("[data-tone-check]");
  await tab.getByLabel("Writing to check").fill("Grab our luxury coffee today");

  await tab.getByRole("radio", { name: "Deep check" }).click();
  await tab.getByRole("button", { name: "Run deep check" }).click();
  await expect(page.locator("[data-tone-summary]")).toContainText("Stand-in summary");
  await expect(page.locator('[data-tone-flag="term"]')).toContainText("luxury");

  await tab.getByRole("radio", { name: "Rewrite" }).click();
  await expect(page.locator("[data-tone-result]")).toHaveCount(0);
  await tab.getByRole("button", { name: "Rewrite in brand voice" }).click();
  const rewrite = page.locator('[data-writing-result="rewrite"]');
  await expect(rewrite).toContainText("A stand-in rewrite in the brand's voice.");
  await expect(rewrite).toContainText("Stand-in change");

  await tab.getByRole("radio", { name: "Translate" }).click();
  // English text goes into Arabic unless someone picks otherwise.
  await expect(tab.getByRole("radio", { name: "Arabic" })).toBeChecked();
  await tab.getByRole("button", { name: "Translate", exact: true }).click();
  await expect(page.locator('[data-writing-result="translate"]')).toContainText("نسخة بديلة بصوت العلامة.");
});

test("on a phone the four tasks sit two by two and no label is cut", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withVoice(company.token, brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  const modes = page.locator("[data-tone-check]").getByRole("radio");
  await expect(modes).toHaveCount(4);
  for (const name of ["Quick check", "Deep check", "Rewrite", "Translate"]) {
    const mode = page.locator("[data-tone-check]").getByRole("radio", { name });
    await expect(mode).toBeVisible();
    // The whole label fits its segment.
    expect(await mode.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  const [first, third] = [await modes.nth(0).boundingBox(), await modes.nth(2).boundingBox()];
  expect(third!.y).toBeGreaterThan(first!.y);
});

test("the result highlights each problem sentence, names the rule and replaces only that sentence", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withVoice(company.token, brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  const tab = page.locator("[data-tone-check]");
  const field = tab.getByLabel("Writing to check");
  await field.fill("Grab a seat. We roast luxury coffee daily.");
  await tab.getByRole("button", { name: "Check tone" }).click();
  const result = page.locator("[data-tone-result]");
  // The verdict with one line on why, and no score.
  await expect(result.locator("[data-tone-verdict]")).toContainText("Needs edits");
  await expect(result.locator("[data-tone-verdict]")).toContainText("Stand-in verdict");
  // The word the brand avoids comes first, above the style note.
  const notes = result.locator("[data-tone-flag]");
  await expect(notes.nth(0)).toHaveAttribute("data-tone-flag", "term");
  await expect(notes.nth(0)).toContainText("Fix first");
  await expect(notes.nth(0)).toContainText("Glossary: write “specialty coffee”, not “luxury”.");
  await expect(notes.nth(1)).toContainText("Minor");
  // Both sentences are highlighted; selecting one shows only its notes.
  const sentences = result.locator("[data-tone-sentence]");
  await expect(sentences).toHaveCount(2);
  await expect(sentences.nth(0)).toHaveText("Grab a seat.");
  await sentences.nth(1).click();
  await expect(sentences.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(notes).toHaveCount(1);
  await expect(notes.first()).toHaveAttribute("data-tone-flag", "term");
  await result.getByRole("button", { name: "Show all notes" }).click();
  await expect(notes).toHaveCount(2);
  // The style note shows its sentence with the fix in place.
  const style = result.locator('[data-tone-flag="clarity"]');
  await expect(style.locator("[data-tone-rewrite]")).toContainText("Come and try a seat.");
  // Replace changes only that sentence.
  await style.getByRole("button", { name: "Replace" }).click();
  await expect(field).toHaveValue("Come and try a seat. We roast luxury coffee daily.");
  await expect(notes).toHaveCount(1);
  await expect(sentences).toHaveCount(1);
  await expect(sentences.first()).toHaveText("We roast luxury coffee daily.");
  // Typing by hand makes the notes stale: Replace waits for a new check.
  await field.fill("Something else.");
  await expect(result.getByText("The text changed since the check.", { exact: false }).first()).toBeVisible();
  await expect(result.getByRole("button", { name: "Replace" })).toBeDisabled();
});

test("writing with nothing to change reads on brand with no notes", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withVoice(company.token, brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  const tab = page.locator("[data-tone-check]");
  await tab.getByLabel("Writing to check").fill("Pull up a chair.");
  await tab.getByRole("button", { name: "Check tone" }).click();
  const result = page.locator("[data-tone-result]");
  await expect(result.locator('[data-tone-verdict="on_brand"]')).toContainText("On brand");
  await expect(result.locator("[data-tone-flag]")).toHaveCount(0);
  await expect(result.locator("[data-tone-sentence]")).toHaveCount(0);
  await expect(result.getByText("Nothing to change. This reads like the brand.")).toBeVisible();
});

test("in Arabic the verdict, notes and Replace read right to left", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withVoice(company.token, brand.id);
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(company.email)}).update(admin_lang="ar")`);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=tone`);
  const tab = page.locator("[data-tone-check]");
  const field = tab.getByLabel("النص المراد فحصه");
  await field.fill("تفضّل بالجلوس. قهوتنا luxury كل يوم.");
  await tab.getByRole("button", { name: "افحص النبرة" }).click();
  const result = page.locator("[data-tone-result]");
  await expect(result.locator("[data-tone-verdict]")).toContainText("يحتاج تعديل");
  await expect(result.locator("[data-tone-flag]").first()).toContainText("أصلحه أولًا");
  await expect(result.locator("[data-tone-flag]").first()).toContainText("قاموس المصطلحات");
  await expect(result.locator("[data-toned-text]")).toHaveAttribute("dir", "auto");
  expect(await page.locator("html").getAttribute("dir")).toBe("rtl");
  await result.locator('[data-tone-flag="clarity"]').getByRole("button", { name: "استبدال" }).click();
  await expect(field).toHaveValue("Come and try بالجلوس. قهوتنا luxury كل يوم.");
});
