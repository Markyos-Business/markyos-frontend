import type { Page } from "@playwright/test";
import { expect, test, newStudio, newBrand, signIn, djangoShell, type Studio } from "./fixtures";

/*
 * A founder meets Nabeeh (onboarding card, comment of 1 Dec 2026): Nabeeh
 * reads the strategy they have and asks only about the gaps, or interviews
 * them when there's none. The local stand-in asks the prepared questions and
 * writes each answer into its own field.
 */
const strategy = (founder: Studio, expr: string) =>
  djangoShell(`from apps.brands.models import Workspace as W; w=W.objects.filter(owner__email=${JSON.stringify(founder.email)}).first(); s=(w and w.data.get("strategy")) or {}; print(${expr})`);

function startOnboarding(founder: Studio, lang: "en" | "ar") {
  djangoShell(
    `from apps.accounts.models import User; from apps.accounts import onboarding as o; from django.conf import settings as s; u=User.objects.get(email=${JSON.stringify(founder.email)}); User.objects.filter(pk=u.pk).update(admin_lang="${lang}"); s.ONBOARDING_AUTOSTART=True; u.refresh_from_db(); print(o.start(u).pk)`
  );
}

async function answer(page: Page, text: string, label = "Your answer", send = "Send") {
  const turns = page.locator("[data-turn=user]");
  const before = await turns.count();
  await page.getByRole("textbox", { name: label }).fill(text);
  await page.getByRole("button", { name: send, exact: true }).click();
  await expect(turns).toHaveCount(before + 1);
  await expect(page.locator("[data-interview-thinking]")).toHaveCount(0);
}

test("a new founder with no strategy is interviewed in Arabic, leaves, comes back and reviews a first one", async ({ page }) => {
  test.setTimeout(150_000);
  const founder = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(founder, "ar");
  await signIn(page, founder);
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("اسم مساحة العمل").fill("مخبز السنابل");
  await page.getByRole("radio", { name: /بناء استراتيجيتنا/ }).click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.waitForURL(/\/start\/first/);
  await expect(page.getByRole("heading", { name: "هل لديك استراتيجية جاهزة؟" })).toBeVisible();
  await page.getByRole("radio", { name: /ليس بعد/ }).click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.waitForURL(/\/strategy-setup\?source=interview/, { timeout: 30_000 });

  await expect(page.getByRole("heading", { name: "مرحبًا، أنا نبيه" })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "بدء الأسئلة" }).click();
  await expect(page.locator("[data-turn=assistant]")).toContainText("لماذا وُجدت الشركة");
  const say = (text: string) => answer(page, text, "إجابتك", "إرسال");
  await say("حتى يعود أهل الحي إلى خبز طازج كل صباح.");
  await expect(page.locator("[data-interview-progress]")).toContainText("السؤال 2 من نحو 8");
  await page.getByRole("button", { name: "تخطي هذا السؤال" }).click();
  await expect(page.getByText("تم التخطي")).toBeVisible();
  await expect(page.locator("[data-interview-progress]")).toContainText("السؤال 3 من نحو 8");

  // Left and opened again: the same place, from the first steps.
  await page.getByRole("button", { name: "إكمال لاحقًا" }).click();
  await page.waitForURL(/\/overview/);
  const card = page.getByRole("complementary", { name: "خطواتك الأولى" });
  await card.getByRole("link", { name: /بدء الاستراتيجية|متابعة العمل/ }).first().click();
  await page.waitForURL(/\/strategy-setup/);
  await expect(page.locator("[data-turn=user]")).toHaveText(/خبز طازج/);
  await say("أمهات عاملات يردن فطورًا صحيًا لأولادهن.");
  await say("خبزنا من ثلاثة مكونات فقط: حنطة وماء وملح.");

  // Enough to write from: stop here.
  await page.getByRole("button", { name: "اكتبها مما قلته" }).click();
  await page.getByRole("button", { name: "كتابة الاستراتيجية" }).click();
  await expect(page.getByRole("heading", { name: "استراتيجيتك الأولى جاهزة" })).toBeVisible({ timeout: 20_000 });
  expect(strategy(founder, 's.get("purposeAr") or "none"')).toBe("none");
  await page.getByRole("button", { name: "مراجعة الاستراتيجية" }).click();
  const review = page.getByRole("dialog", { name: "راجع ما كتبه نبيه" });
  await review.getByRole("button", { name: /أضف 3/ }).click();
  await expect(page.locator("[data-interview=done]")).toBeVisible({ timeout: 25_000 });
  await expect(page.locator("[data-interview=done]")).toContainText("ماذا تقدمون ولمن");
  expect(strategy(founder, 's.get("purposeAr")')).toContain("خبز طازج");
});

test("a founder with a file is asked only about what it doesn't say", async ({ page }) => {
  test.setTimeout(120_000);
  const founder = await newStudio("Nour Haddad", { trial: true, type: "company" });
  const brand = await newBrand(founder, "Harbour Books", { client: false });
  await signIn(page, founder);
  await page.goto(`/w/${brand.slug}/strategy-setup`);
  await page.getByRole("radio", { name: /Yes, I have a file/ }).click();
  // The stand-in reads the first line as the purpose.
  await page.locator("input[type=file]").setInputFiles({ name: "strategy.md", mimeType: "text/markdown", buffer: Buffer.from("Nobody should give up on their first Arabic novel.\n\nWe opened in 2019 beside the old harbour in Aqaba.") });
  const review = page.getByRole("dialog", { name: "Fill Strategy from a file" });
  await review.getByRole("button", { name: /^Add \d+ to Strategy/ }).click();

  await expect(page.getByRole("heading", { name: "I have a few questions left" })).toBeVisible({ timeout: 25_000 });
  const gaps = page.locator("[data-interview-gaps]");
  await expect(gaps).not.toContainText("Why the company exists");
  await expect(gaps).toContainText("What you do, and for whom");
  await page.getByRole("button", { name: "Start the questions" }).click();
  await expect(page.locator("[data-turn=assistant]")).toContainText("What do you do, in plain words");

  // A thin answer is asked about once, then it moves on.
  await answer(page, "Sell books");
  await expect(page.locator("[data-turn=assistant]").last()).toContainText("a real example");
  await answer(page, "A monthly box of novels graded by our own teachers.");
  await expect(page.locator("[data-turn=assistant]").last()).toContainText("ideal customer");
});

test("a founder who skips the goal still finds Nabeeh first", async ({ page }) => {
  const founder = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(founder, "en");
  await signIn(page, founder);
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("Workspace name").fill("Harbour Books");
  await page.getByRole("button", { name: "Skip to the workspace" }).click();
  await page.waitForURL(/\/overview/, { timeout: 30_000 });
  await expect(page.getByRole("complementary", { name: "Your first steps" }).getByRole("listitem").first()).toHaveText("Start the strategy");
});

test("a studio's brand has no founder interview", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy-setup`);
  await page.waitForURL(/\/strategy(\/|$)/);
});
