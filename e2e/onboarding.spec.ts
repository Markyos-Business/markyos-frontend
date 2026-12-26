import { expect, test, newStudio, newBrand, sentForm, signIn, djangoShell, type Studio } from "./fixtures";

/*
 * Onboarding (designer's spec v1.1). The e2e backend doesn't start it at
 * sign-up (ONBOARDING_AUTOSTART is off with E2E=1, since every test signs up),
 * so each test starts it the way sign-up does.
 */
function startOnboarding(studio: Studio, lang: "en" | "ar" = "en") {
  djangoShell(
    `from apps.accounts.models import User; from apps.accounts import onboarding as o; from django.conf import settings as s; u=User.objects.get(email=${JSON.stringify(studio.email)}); User.objects.filter(pk=u.pk).update(admin_lang="${lang}"); s.ONBOARDING_AUTOSTART=True; u.refresh_from_db(); print(o.start(u).pk)`
  );
}

function stored(studio: Studio, field: string) {
  return djangoShell(`from apps.accounts.models import OnboardingProgress as P; print(P.objects.get(user__email=${JSON.stringify(studio.email)}).${field})`);
}

test("a new studio names itself, then prepares its first form", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Layla Haddad", { trial: true });
  startOnboarding(studio);
  await signIn(page, studio);
  await page.waitForURL(/\/start\/about/);
  await expect(page.getByRole("heading", { name: "Tell us about your studio." })).toBeVisible();

  // The name and a goal are required.
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Add a name.")).toBeVisible();
  await expect(page.getByText("Pick one.")).toBeVisible();

  await page.getByLabel("Studio name").fill("Noon Studio");
  await page.getByRole("radio", { name: "Guideline sites that build themselves" }).click();
  await page.getByRole("radio", { name: "2 to 5" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/start\/first/);
  expect(stored(studio, "org_name")).toBe("Noon Studio");
  expect(stored(studio, "goal")).toBe("sites");

  // Leaving the app mid-wizard comes back to the same step.
  await page.goto("/brands");
  await page.waitForURL(/\/start\/first/);

  await expect(page.getByRole("heading", { name: "Let's send your first discovery form." })).toBeVisible();
  await page.getByLabel("Client or project name").fill("Ward Café");
  await page.getByRole("radio", { name: "Rebrand" }).click();
  await page.getByRole("button", { name: "Prepare the form" }).click();
  await page.waitForURL(/\/w\/[^/]+\/forms\/[^/]+\/edit/, { timeout: 30_000 });
  expect(stored(studio, "step")).toBe("done");
  expect(djangoShell(`from apps.discovery.models import DiscoveryForm as F; f=F.objects.get(workspace__owner__email=${JSON.stringify(studio.email)}); print(f.template_key, f.name)`)).toBe("rebrand Ward Café");

  // The first-steps card, with the goal's order: the brand kit moves up to second.
  const card = page.getByRole("complementary", { name: "Your first steps" });
  await expect(card).toBeVisible();
  await expect(card.getByRole("listitem").nth(0)).toHaveText("Send your first discovery form");
  await expect(card.getByRole("listitem").nth(1)).toHaveText("Upload a brand kit, and watch the guideline site build");
  await card.getByRole("button", { name: "Hide" }).click();
  await expect(card).toBeHidden();
  expect(stored(studio, "checklist_hidden_at")).not.toBe("None");
});

test("a new company starts in Arabic and goes to its voice", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(studio, "ar");
  await signIn(page, studio);
  await page.waitForURL(/\/start\/about/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "عرّفنا بشركتك." })).toBeVisible();
  await page.getByLabel("اسم الشركة").fill("مخبز السنابل");
  await page.getByRole("radio", { name: "محتوى يتحدث بصوت علامتنا" }).click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.waitForURL(/\/start\/first/);
  await expect(page.getByRole("heading", { name: "لنعرّف ماركيوس بصوت علامتك." })).toBeVisible();
  await page.getByRole("radio", { name: /ليس لدينا شيء مكتوب/ }).click();
  await page.waitForURL(/\/w\/[^/]+\/voice-setup\?source=questions/, { timeout: 30_000 });
  // The brand saves in the background.
  await expect
    .poll(() => djangoShell(`from apps.brands.models import Workspace as W; print(W.objects.filter(owner__email=${JSON.stringify(studio.email)}).values_list("name", flat=True).first())`), { timeout: 15_000 })
    .toBe("مخبز السنابل");
  await expect(page.getByRole("complementary", { name: "خطواتك الأولى" })).toBeVisible();

  // Five questions: three traits, then the Brand Brain drafts (the test backend's stand-in).
  await expect(page.getByRole("heading", { name: "خمسة أسئلة عن صوت علامتك." })).toBeVisible();
  await page.getByRole("button", { name: "اكتب صوت علامتي" }).click();
  await expect(page.getByText("اختر صفة واحدة على الأقل.")).toBeVisible();
  for (const trait of ["دافئ", "واثق", "بسيط"]) await page.getByRole("button", { name: trait, exact: true }).click();
  await page.getByRole("radio", { name: "الخليجية" }).click();
  await page.getByRole("button", { name: "اكتب صوت علامتي" }).click();

  // The review: editable cards, then "Use this voice" saves into Personality & tone.
  await expect(page.getByRole("heading", { name: "هذا ما فهمناه عن صوتك." })).toBeVisible({ timeout: 25_000 });
  await expect(page.locator("[data-voice-review=draft]")).toBeVisible();
  await expect(page.locator("[data-voice-trait]")).toHaveCount(3);
  await page.locator("[data-voice-trait]").first().getByLabel("السمة").fill("دافئون بلا تكلّف");
  await page.getByRole("button", { name: "اعتمد هذا الصوت" }).click();
  await page.waitForURL(/\/compliance\?tab=tone&first=1/, { timeout: 15_000 });
  await expect
    .poll(() => djangoShell(`from apps.brands.models import Workspace as W; w=W.objects.get(owner__email=${JSON.stringify(studio.email)}); t=(w.data.get("strategy") or {}).get("voiceTraits") or [{}]; print(len(t), t[0].get("traitAr"))`), { timeout: 15_000 })
    .toBe("3 دافئون بلا تكلّف");

  // The guided first check: a sample text, the result, then the next step.
  await page.getByRole("button", { name: "استخدم نصاً تجريبياً" }).click();
  await expect(page.getByRole("textbox").first()).toHaveValue(/تشكيلتنا الجديدة/);
  await page.getByRole("button", { name: "افحص النبرة" }).click();
  await expect(page.locator("[data-tone-result]")).toBeVisible({ timeout: 25_000 });
  await expect(page.getByRole("link", { name: "ادعُ فريقك" })).toBeVisible();
  await expect
    .poll(() => djangoShell(`from apps.accounts.models import ProductEvent as E; print(sorted(set(E.objects.filter(user__email=${JSON.stringify(studio.email)}).values_list("name", flat=True))))`))
    .toContain("tone_check_completed");
});

test("skipping is allowed and lands on the studio board", async ({ page }) => {
  const studio = await newStudio("Omar Aziz", { trial: true });
  startOnboarding(studio);
  await signIn(page, studio);
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("Studio name").fill("Aziz Studio");
  await page.getByRole("radio", { name: "Better client discovery" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/start\/first/);
  await page.getByRole("button", { name: "Skip to the studio board" }).click();
  await page.waitForURL(/\/brands$/);
  expect(stored(studio, "first_move")).toBe("skip");
  await expect(page.getByRole("complementary", { name: "Your first steps" })).toBeVisible();
});

test("an account without onboarding never sees the wizard", async ({ page }) => {
  const studio = await newStudio();
  await signIn(page, studio);
  await page.goto("/start/about");
  await page.waitForURL(/\/brands/);
  await expect(page.getByRole("complementary", { name: "Your first steps" })).toHaveCount(0);
});

test("the send panel shares on WhatsApp and counts the share", async ({ page, context }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  const form = await sentForm(studio, brand);
  await context.route(/wa\.me/, (route) => route.fulfill({ status: 200, body: "ok" }));
  await signIn(page, studio);

  await page.goto(`/w/${brand.slug}/forms/${form.id}/send`);
  const share = page.getByRole("link", { name: "Share on WhatsApp" });
  await expect(share).toBeVisible();
  const href = decodeURIComponent((await share.getAttribute("href")) ?? "");
  expect(href).toContain("https://wa.me/?text=");
  expect(href).toContain(`/f/${form.publicToken}`);

  const [popup] = await Promise.all([page.waitForEvent("popup"), share.click()]);
  await popup.close();
  await expect
    .poll(() => djangoShell(`from apps.accounts.models import ProductEvent as E; print(E.objects.filter(user__email=${JSON.stringify(studio.email)}, name="brief_shared", props__method="whatsapp").count())`))
    .toBe("1");
});

test("a studio tries the demo first, then the demo stays out of its brands", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Rana Saleh", { trial: true });
  startOnboarding(studio);
  await signIn(page, studio);
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("Studio name").fill("Saleh Studio");
  await page.getByRole("radio", { name: "Better client discovery" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/start\/first/);
  await page.getByRole("button", { name: "No client right now? Try a demo project" }).click();

  // Sunbula opens with its banner, and the server holds it as the demo.
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  await expect(page.getByText("This is a demo brand. Try anything. Nothing here is real.")).toBeVisible();
  expect(stored(studio, "first_move")).toBe("demo");
  expect(
    djangoShell(`from apps.brands.models import Workspace as W; print(W.objects.filter(owner__email=${JSON.stringify(studio.email)}, is_demo=True).count())`)
  ).toBe("1");

  // On the board it carries "Demo", and opening it again returns the same one.
  await page.goto("/brands");
  await expect(page.getByText("Demo", { exact: true })).toBeVisible();
  await page.goto("/brands/demo");
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  expect(
    djangoShell(`from apps.brands.models import Workspace as W; print(W.objects.filter(owner__email=${JSON.stringify(studio.email)}).count())`)
  ).toBe("1");

  // "Start your own" goes to a new brand, which the demo doesn't count against.
  await page.getByRole("link", { name: "Start your own" }).click();
  await page.waitForURL(/\/brands\/new/);
  await expect(page.getByText(/limit/i)).toHaveCount(0);
});

test("a company tries the demo in Arabic", async ({ page }) => {
  test.setTimeout(120_000);
  const company = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(company, "ar");
  await signIn(page, company);
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("اسم الشركة").fill("مخبز السنابل");
  await page.getByRole("radio", { name: "محتوى يتحدث بصوت علامتنا" }).click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.waitForURL(/\/start\/first/);
  await page.getByRole("button", { name: "جرّب على علامة تجريبية أولاً" }).click();
  await page.waitForURL(/\/w\/[^/]+\/overview/);
  await expect(page.getByText("هذه علامة تجريبية. جرّب كل شيء، ولن يتأثر شيء.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "سنبلة" }).first()).toBeVisible();
});
