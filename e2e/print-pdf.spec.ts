import type { BrowserContext, Page } from "@playwright/test";
import { djangoShell, expect, newBrand, newStudio, sentForm, signIn, submitAsClient, test, type Brand, type Studio } from "./fixtures";

/*
 * "Print as PDF" prints the document, not the app: each button opens a
 * /print page in its own tab holding only the content, light, in the
 * document's own direction, and hands it to the print dialog.
 */

function seed(brand: Brand, patch: Record<string, unknown>) {
  djangoShell(
    `import json; from apps.brands.models import Workspace as W; w=W.objects.get(pk=${JSON.stringify(brand.id)}); w.data={**w.data, **json.loads(${JSON.stringify(JSON.stringify(patch))})}; w.save()`,
  );
}

function setLang(studio: Studio, lang: "en" | "ar") {
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang=${JSON.stringify(lang)})`);
}

/** Records the print dialog instead of opening it. */
async function catchPrint(context: BrowserContext) {
  await context.addInitScript(() => {
    window.print = () => {
      (window as unknown as { __printed: number }).__printed = ((window as unknown as { __printed?: number }).__printed ?? 0) + 1;
    };
  });
}

const printed = (page: Page) => page.waitForFunction(() => (window as unknown as { __printed?: number }).__printed === 1);

/** Pages in a PDF Chromium wrote. */
const pageCount = (pdf: Buffer) => (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;

const VALUES = Array.from({ length: 14 }, (_, i) => ({
  id: `v${i}`,
  title: `Value ${i + 1}`,
  titleAr: `القيمة ${i + 1}`,
  description: "We roast slowly, by hand, in small batches, and we say so plainly on every bag we sell.",
  descriptionAr: "نحمّص ببطء وباليد وعلى دفعات صغيرة، ونقول ذلك بوضوح على كل كيس نبيعه.",
}));

const STRATEGY = {
  tagline: "Roasted in the desert",
  strategy: {
    purpose: "Make coffee a reason to slow down.",
    purposeAr: "أن تكون القهوة سببًا للتمهّل.",
    mission: "Roast Wadi Rum coffee for people who travel slowly.",
    missionAr: "نحمّص قهوة وادي رم لمن يسافر على مهل.",
    coreValues: VALUES,
  },
};

for (const lang of ["en", "ar"] as const) {
  const t = <T,>(en: T, ar: T): T => (lang === "en" ? en : ar);

  test(`the strategy prints as a document, not the app (${lang})`, async ({ page, context }) => {
    const studio = await newStudio();
    const brand = await newBrand(studio, "Wadi Rum Coffee");
    seed(brand, STRATEGY);
    setLang(studio, lang);
    await catchPrint(context);
    await signIn(page, studio);
    await page.goto(`/w/${brand.slug}/strategy/purpose`);
    await page.getByRole("radio", { name: t("Read", "قراءة") }).click();

    const opened = context.waitForEvent("page");
    await page.getByRole("button", { name: t("Print / PDF", "طباعة / PDF") }).click();
    const paper = await opened;
    await expect(paper).toHaveURL(new RegExp(`/print/strategy/${brand.slug}\\?lang=${lang}$`));
    await printed(paper);

    const main = paper.getByRole("main");
    await expect(main).toHaveAttribute("dir", t("ltr", "rtl"));
    await expect(main).toHaveAttribute("lang", lang);
    await expect(paper.getByRole("heading", { level: 1, name: "Wadi Rum Coffee" })).toBeVisible();
    await expect(main.getByText(t("Make coffee a reason to slow down.", "أن تكون القهوة سببًا للتمهّل."))).toBeVisible();
    await expect(main.getByText(t("Value 14", "القيمة 14"), { exact: true })).toBeVisible();
    // None of the app: no sidebar, top bar or brand navigation, and light for paper.
    await expect(paper.getByRole("navigation")).toHaveCount(0);
    await expect(paper.getByRole("complementary")).toHaveCount(0);
    await expect(paper.locator("html")).toHaveAttribute("data-theme", "light");

    await paper.emulateMedia({ media: "print" });
    await expect(paper.getByRole("button", { name: t("Print / save as PDF", "طباعة / حفظ PDF") })).toBeHidden();
    const pdf = await paper.pdf({ preferCSSPageSize: true, printBackground: true });
    expect(pageCount(pdf)).toBeGreaterThanOrEqual(2);
  });
}

test("a short strategy prints on one page", async ({ page, context }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Wadi Rum Coffee");
  seed(brand, { strategy: { purpose: "Make coffee a reason to slow down.", purposeAr: "أن تكون القهوة سببًا للتمهّل." } });
  await catchPrint(context);
  await signIn(page, studio);
  await page.goto(`/print/strategy/${brand.slug}?lang=en`);
  await printed(page);
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  expect(pageCount(pdf)).toBe(1);
});

test("someone not on the brand's team gets no paper copy", async ({ page, context }) => {
  const owner = await newStudio("Nour Haddad");
  const brand = await newBrand(owner, "Wadi Rum Coffee");
  seed(brand, STRATEGY);
  const stranger = await newStudio("Omar Aziz");
  await catchPrint(context);
  await signIn(page, stranger);
  await page.goto(`/print/strategy/${brand.slug}?lang=en`);
  await expect(page.getByText("This brand isn't available")).toBeVisible();
  await expect(page.getByText("Make coffee a reason to slow down.")).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { __printed?: number }).__printed ?? 0)).toBe(0);
});

test("questionnaire answers print as a document, not the app", async ({ page, context }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Wadi Rum Coffee");
  const form = await sentForm(studio, brand);
  await submitAsClient(form);
  await catchPrint(context);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/forms/${form.id}/answers`);

  const opened = context.waitForEvent("page");
  await page.getByRole("button", { name: "Export PDF" }).click();
  const paper = await opened;
  await expect(paper).toHaveURL(new RegExp(`/print/answers/${form.id}`));
  await printed(paper);

  await expect(paper.getByRole("heading", { level: 1, name: "Wadi Rum Coffee rebrand" })).toBeVisible();
  const answer = paper.getByText("نحمّص القهوة في وادي رم ونبيعها في عمّان.");
  await expect(answer).toBeVisible();
  // The Arabic answer keeps its own direction inside the English page.
  await expect(answer.locator("xpath=ancestor::*[@dir][1]")).toHaveAttribute("dir", "rtl");
  await expect(paper.getByRole("navigation")).toHaveCount(0);
  await expect(paper.getByRole("button", { name: "Show machine translation" })).toHaveCount(0);
  await expect(paper.getByRole("button", { name: "Reopen" })).toHaveCount(0);

  await paper.emulateMedia({ media: "print" });
  const pdf = await paper.pdf({ preferCSSPageSize: true, printBackground: true });
  expect(pageCount(pdf)).toBeGreaterThanOrEqual(1);
});
