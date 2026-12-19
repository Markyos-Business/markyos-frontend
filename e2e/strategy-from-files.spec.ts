import { djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * Filling Strategy from a document (14 Dec 2026): from the Strategy page, a
 * Nabeeh chat's file and an AI Connector draft, the same review lists what
 * the server's reader found, and only what the person ticks is added. The
 * reader's answer is given here; its own rules are tested on the server
 * (apps/ai/test_strategy_read.py).
 */

const PROPOSAL = {
  texts: { purpose: { en: "We help families in Riyadh slow down over a good cup.", ar: "" }, mission: { en: "", ar: "نحمّص قهوة مختصة في الرياض لكل بيت." } },
  coreValues: [{ title: "Care", titleAr: "", description: "We greet every guest by name.", descriptionAr: "" }],
  personas: [],
  competitors: [{ name: "Half Million", nameAr: "", notes: "Wide reach, strong stores.", notesAr: "" }],
  objectives: [{ text: "", textAr: "الوصول إلى ٥٠٠٠ مشترك شهري", kind: "business", priority: "high" }],
  positioningOptions: [],
  voiceTraits: [],
  keyTerms: [{ say: "", sayAr: "ضيوفنا", avoid: "العملاء", note: "", kind: "term" }],
  unplaced: ["Launch plan"],
  found: 6,
  missing: ["vision", "uvp", "personas"],
  notPlaced: [
    { excerpt: "Market note 4: cafés in Riyadh opened 4 new branches this year.", at: 50 },
    { excerpt: "We also run barista classes on Fridays for kids.", at: 92 },
  ],
  notPlacedCount: 7,
  dropped: 1,
};
const DOC = "Lomont brand platform\n\nWhy we exist\nWe help families in Riyadh slow down over a good cup.\n";

test("a file fills every Strategy section the person ticks", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Lomont");
  await signIn(page, studio);
  await page.route("**/ai/strategy-read/", (route) => route.fulfill({ json: { proposal: PROPOSAL } }));
  await page.goto(`/w/${brand.slug}/strategy`);
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Fill from a file" }).click();
  const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  await dialog.locator('input[type="file"]').setInputFiles({ name: "lomont.md", mimeType: "text/markdown", buffer: Buffer.from(DOC) });
  const review = dialog.locator("[data-strategy-review]");
  await expect(review).toContainText("Purpose (English)");
  await expect(review).toContainText("Mission (Arabic)");
  await expect(review).toContainText("Half Million");
  await expect(review).toContainText("ضيوفنا");
  await expect(review).toContainText("Launch plan");
  // What stays empty, what wasn't placed (and where), and what was left out.
  await expect(dialog.locator("[data-strategy-missing]")).toContainText("Vision, Unique value proposition, Personas");
  const notPlaced = dialog.locator("[data-strategy-not-placed]");
  await expect(notPlaced).toContainText("Parts of the file not placed (7)");
  await expect(notPlaced).toContainText("Middle");
  await expect(notPlaced).toContainText("barista classes");
  await expect(notPlaced).toContainText("End");
  await expect(dialog.locator("[data-strategy-dropped]")).toContainText("1 item(s) were left out");
  // Leave the competitor out.
  await dialog.locator('[data-review-row="competitors.0"] input').uncheck();
  await dialog.getByRole("button", { name: "Add 5 to Strategy" }).click();
  await expect(page.getByText("Added 5 to Lomont's Strategy from lomont.md.")).toBeVisible();
  await expect(page.getByText("We help families in Riyadh slow down over a good cup.").first()).toBeVisible();
});

test.describe("without the reader", () => {
  // The reader's refusal is answered on purpose.
  test.use({ expectedErrors: [[/status of 402/], { scope: "test" }] });
test("recognised headings still fill, and it says so", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Lomont");
  await signIn(page, studio);
  await page.route("**/ai/strategy-read/", (route) => route.fulfill({ status: 402, json: { detail: "Limit reached.", code: "limit_reached" } }));
  await page.goto(`/w/${brand.slug}/strategy`);
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Fill from a file" }).click();
  const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  await dialog
    .locator('input[type="file"]')
    .setInputFiles({ name: "plan.md", mimeType: "text/markdown", buffer: Buffer.from("# Purpose\n\nWe help families slow down.\n\n# Vision\n\nEvery home, one good cup.\n") });
  await expect(dialog.getByText("only sections with recognised headings were found", { exact: false })).toBeVisible();
  await expect(dialog.locator("[data-strategy-review]")).toContainText("Purpose (English)");
});
});

test("Nabeeh offers to fill Strategy from the chat's file", async ({ page }) => {
  const studio = await newStudio("Nour Haddad");
  const brand = await newBrand(studio, "Lomont");
  await signIn(page, studio);
  await page.route("**/ai/strategy-read/", (route) => route.fulfill({ json: { proposal: PROPOSAL } }));
  await page.goto(`/w/${brand.slug}/nabeeh`);
  await page.locator("[data-chat-composer-file-input]").setInputFiles({ name: "lomont.md", mimeType: "text/markdown", buffer: Buffer.from(DOC) });
  await expect(page.getByRole("list", { name: "Files to send" }).getByText("lomont.md")).toBeVisible();
  await page.getByLabel("Message Nabeeh").fill("أضف هذا الملف إلى أقسام الاستراتيجية");
  await page.getByLabel("Message Nabeeh").press("Enter");
  const offer = page.locator("[data-nabeeh-fill-strategy]");
  await expect(offer).toContainText("lomont.md");
  await offer.getByRole("button", { name: "Review and add to Strategy" }).click();
  const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  await expect(dialog.locator("[data-strategy-review]")).toContainText("Purpose (English)");
  await expect(dialog.getByRole("button", { name: "Add 6 to Strategy" })).toBeEnabled();
});

test("an AI Connector proposal is reviewed in Drafts and accepted by adding it", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Lomont");
  const content = JSON.stringify({ ...PROPOSAL, fileName: "lomont.md" });
  djangoShell(
    [
      "from apps.ai.models import Draft",
      "from apps.brands.models import Workspace",
      `Draft.objects.create(workspace=Workspace.objects.get(pk=${JSON.stringify(brand.id)}), target_type="strategyImport", target_ref="strategy", content=${JSON.stringify(content)}, provenance={"via": "ai_connector", "fileName": "lomont.md"})`,
    ].join("; "),
  );
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/drafts`);
  const card = page.locator("article").filter({ hasText: "Strategy from a document" });
  await expect(card).toContainText("From lomont.md");
  await expect(card).toContainText("Core values: 1");
  await card.getByRole("button", { name: /draft actions/ }).click();
  await page.getByRole("menuitem", { name: "Review and add" }).click();
  const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  await dialog.getByRole("button", { name: "Add 6 to Strategy" }).click();
  await expect(page.getByText("Added 6 to Lomont's Strategy from lomont.md.")).toBeVisible();
  await page.getByRole("tab", { name: /Decided/ }).click();
  await expect(page.locator("article").filter({ hasText: "Strategy from a document" })).toContainText("Accepted");
});

test.describe("a failed read", () => {
  test.use({ expectedErrors: [[/status of 400/], { scope: "test" }] });
test("a PDF's NUL characters never reach the reader, and a failed read says what to do (QA 16 Dec 2026)", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Looment");
  await signIn(page, studio);
  let sent = "";
  await page.route("**/ai/strategy-read/", async (route) => {
    sent = route.request().postData() ?? "";
    await route.fulfill({
      json: {
        proposal: {
          ...PROPOSAL,
          voiceTraits: [{ trait: "Warm", traitAr: "", doExample: "We'll mix it for you.", doExampleAr: "", dontExample: "Per our policy, no mixing.", dontExampleAr: "" }],
        },
      },
    });
  });
  await page.goto(`/w/${brand.slug}/strategy`);
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Fill from a file" }).click();
  const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  const withNul = "Looment\u0000 brand platform\n\nWhy we exist\nWe help\u0000 families in Riyadh slow down over a good cup.\n\u0007";
  await dialog.locator('input[type="file"]').setInputFiles({ name: "looment.txt", mimeType: "text/plain", buffer: Buffer.from(withNul) });
  const review = dialog.locator("[data-strategy-review]");
  await expect(review).toContainText("Purpose (English)");
  expect(sent).not.toContain("\\u0000");
  expect(JSON.parse(sent).text).toContain("We help families in Riyadh");
  // Do and don't each on a line of their own.
  await expect(dialog.locator('[data-review-row="voiceTraits.0"]')).toContainText("Do: We'll mix it for you.");
  await expect(dialog.locator('[data-review-row="voiceTraits.0"]')).toContainText("Don't: Per our policy, no mixing.");

  // A read the server can't take says why and what to do.
  await page.unroute("**/ai/strategy-read/");
  await page.route("**/ai/strategy-read/", (route) => route.fulfill({ status: 400, json: { detail: "There isn't enough text in this file to read.", code: "too_short" } }));
  await dialog.getByRole("button", { name: "Choose another file" }).click();
  await dialog.locator('input[type="file"]').setInputFiles({ name: "scan.txt", mimeType: "text/plain", buffer: Buffer.from(withNul) });
  await expect(dialog).toContainText("There isn't enough text in this file to read.");
  await expect(dialog).toContainText("Save it as .docx, or copy its text into a .md file, and try again.");
});
});

test("an Arabic PDF reaches the reader whole and in reading order (16 Dec 2026)", async ({ page }) => {
  const studio = await newStudio("Layla Haddad");
  const brand = await newBrand(studio, "Looment");
  await signIn(page, studio);
  let sent = "";
  await page.route("**/ai/strategy-read/", async (route) => {
    sent = route.request().postData() ?? "";
    await route.fulfill({ json: { proposal: PROPOSAL } });
  });
  await page.goto(`/w/${brand.slug}/strategy`);
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Fill from a file" }).click();
  const dialog = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  // Printed from Chromium, as most Arabic PDFs are: «لا» is one glyph.
  await dialog.locator('input[type="file"]').setInputFiles("e2e/files/strategy-ar.pdf");
  await expect(dialog.locator("[data-strategy-review]")).toContainText("Purpose (English)");
  const text: string = JSON.parse(sent).text;
  for (const word of [
    "منصة العلامة",
    "قبل أن يُشحن، ونرافق كل استوديو من أول طلب حتى معرضه الأول.",
    "لا في المعارض",
    "ليس لمن: الوكالات الكبيرة",
    "Hub Art Synergy يبيع ألواناً مستوردة",
    "دافئ. افعل: سنمزجه لك. لا تفعل: حسب سياستنا، لا نمزج الألوان.",
    "قل «المجلس» عن صالة العرض",
    "مورّد ثانٍ في تركيا",
  ]) {
    expect(text).toContain(word);
  }
  for (const swapped of ["العالمة", "األول", "املعارض", "ملن"]) {
    expect(text).not.toContain(swapped);
  }
});
