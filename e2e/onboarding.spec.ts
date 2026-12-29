import type { Page } from "@playwright/test";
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

const EVENTS = (studio: Studio) => djangoShell(`from apps.accounts.models import ProductEvent as E; print(sorted(set(E.objects.filter(user__email=${JSON.stringify(studio.email)}).values_list("name", flat=True))))`);
const brandField = (studio: Studio, expr: string) => djangoShell(`from apps.brands.models import Workspace as W; w=W.objects.filter(owner__email=${JSON.stringify(studio.email)}).first(); print(w and (${expr}))`);

/** The wizard's question about what to do first, answered. */
async function chooseGoal(page: Page, workspace: string, goal: RegExp) {
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("Workspace name").fill(workspace);
  await page.getByRole("radio", { name: goal }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/start\/first/);
}

test("a new studio says what it wants first, then prepares its questionnaire", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Layla Haddad", { trial: true });
  startOnboarding(studio);
  await signIn(page, studio);
  await page.waitForURL(/\/start\/about/);
  await expect(page.getByRole("heading", { name: "What would you like to do first?" })).toBeVisible();

  // The name and a goal are required.
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter a workspace name to continue.")).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Choose a starting point." })).toBeVisible();

  await chooseGoal(page, "Noon Studio", /Start a new brand/);
  expect(stored(studio, "org_name")).toBe("Noon Studio");
  expect(stored(studio, "goal")).toBe("discovery");

  // Leaving the app mid-wizard comes back to the same step.
  await page.goto("/brands");
  await page.waitForURL(/\/start\/first/);

  await expect(page.getByRole("heading", { name: "What kind of project is it?" })).toBeVisible();
  await page.getByLabel("Project or client name").fill("Ward Café");
  await page.getByRole("radio", { name: "Rebrand" }).click();
  await page.getByRole("button", { name: "Prepare the questionnaire" }).click();
  await page.waitForURL(/\/w\/[^/]+\/forms\/[^/]+\/edit/, { timeout: 30_000 });
  expect(stored(studio, "step")).toBe("done");
  expect(djangoShell(`from apps.discovery.models import DiscoveryForm as F; f=F.objects.get(workspace__owner__email=${JSON.stringify(studio.email)}); print(f.template_key, f.name)`)).toBe("rebrand Ward Café");
  await expect(page.getByText("Your edits are saved as a draft.", { exact: false })).toBeVisible();

  // The first-steps card starts with the goal's own task; hiding it isn't for good.
  const card = page.getByRole("complementary", { name: "Your first steps" });
  await expect(card).toBeVisible();
  await expect(card.getByRole("listitem").nth(0)).toHaveText("Share the questionnaire");
  await card.getByRole("button", { name: "Hide" }).click();
  await expect(card).toBeHidden();
  await expect.poll(() => stored(studio, "checklist_hidden_at")).not.toBe("None");
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Show first steps again" }).click();
  await expect(card).toBeVisible();
});

test("a studio making guidelines gets a private draft from one colour, then changes its goal", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Layla Haddad", { trial: true });
  startOnboarding(studio);
  await signIn(page, studio);
  await chooseGoal(page, "Noon Studio", /Create guidelines/);
  await page.getByLabel("Guide project name").fill("Najd Coffee");
  await page.getByRole("button", { name: "Add the identity" }).click();
  await page.waitForURL(/\/first-identity/, { timeout: 30_000 });

  // One thing is enough, and nothing isn't.
  await page.getByRole("button", { name: "Preview the guide" }).click();
  await expect(page.getByText("Add a logo, a colour or a font first.")).toBeVisible();
  await page.getByRole("button", { name: "Add a colour" }).click();
  await page.getByRole("textbox", { name: "Primary" }).fill("#0F4C5C");
  await page.getByRole("textbox", { name: "Primary" }).blur();
  await expect.poll(() => brandField(studio, '(w.data.get("colors") or [{}])[0].get("hex", "").upper()'), { timeout: 15_000 }).toBe("#0F4C5C");

  await page.getByRole("button", { name: "Preview the guide" }).click();
  await expect(page.locator("[data-identity-draft]")).toContainText("Private draft, not published");
  await page.getByRole("button", { name: "Save the draft" }).click();
  await expect(page.locator("[data-identity-saved]")).toContainText("Najd Coffee");
  await expect.poll(() => EVENTS(studio)).toContain("identity_previewed");

  // The card ticks what's done, points at what's next, and the goal can change.
  await page.getByRole("link", { name: "Open the brand" }).click();
  await page.waitForURL(/\/overview/);
  const card = page.getByRole("complementary", { name: "Your first steps" });
  await expect(card).toContainText("2 of 5 done");
  await expect(card.locator("[aria-current=step]")).toHaveText("Set the brand voice");
  await card.getByRole("button", { name: "Change goal" }).click();
  await chooseGoal(page, "Noon Studio", /Manage a brand/);
  await page.getByRole("button", { name: "Open the files" }).click();
  await page.waitForURL(/\/first-files/, { timeout: 30_000 });

  // A file goes in, opens in its own tab and has a link for the team.
  await page.locator("input[type=file]").setInputFiles({ name: "guide.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF") });
  await expect(page.locator("[data-first-file]")).toContainText("guide.pdf");
  await expect(page.locator("[data-first-file]")).toHaveCount(1);
  await page.getByRole("button", { name: "guide.pdf: actions" }).click();
  const [tab] = await Promise.all([page.waitForEvent("popup"), page.getByRole("menuitem", { name: "View the file" }).click()]);
  await tab.close();
  await expect.poll(() => EVENTS(studio)).toContain("file_opened");
});

test("a studio handing over sees what's ready and copies the summary", async ({ page, context }) => {
  test.setTimeout(120_000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const studio = await newStudio("Layla Haddad", { trial: true });
  startOnboarding(studio);
  const brand = await newBrand(studio, "Wadi Rum Coffee", { publishable: true });
  await signIn(page, studio);
  await chooseGoal(page, "Noon Studio", /Deliver a brand/);
  // Their brand is offered, not asked for again.
  await page.getByRole("button", { name: "Review the handover" }).click();
  await page.waitForURL(new RegExp(`/w/${brand.slug}/handover`), { timeout: 30_000 });
  await expect(page.locator("[data-handover=identity]")).toContainText("Ready");
  await expect(page.locator("[data-handover=files]")).toContainText("Missing");
  await expect(page.getByText("Ownership doesn't move now")).toBeVisible();
  await page.getByRole("button", { name: "Copy the handover summary" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("Wadi Rum Coffee");
  await expect.poll(() => EVENTS(studio)).toContain("handover_copied");
  await page.getByRole("button", { name: "Mark as handed over" }).click();
  await page.getByRole("button", { name: "Hand over", exact: true }).click();
  await expect(page.getByText("Handed over", { exact: true })).toBeVisible();
});

test("a new company starts in Arabic and goes to its voice", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(studio, "ar");
  await signIn(page, studio);
  await page.waitForURL(/\/start\/about/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "ما أول شيء تريد إنجازه؟" })).toBeVisible();
  await page.getByLabel("اسم مساحة العمل").fill("مخبز السنابل");
  await page.getByRole("radio", { name: /مراجعة نص/ }).click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.waitForURL(/\/start\/first/);
  await expect(page.getByRole("heading", { name: "هل لديك إرشادات للنبرة؟" })).toBeVisible();
  await page.getByRole("radio", { name: /أحتاج مساعدة لتأسيسها/ }).click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.waitForURL(/\/w\/[^/]+\/voice-setup\?source=questions/, { timeout: 30_000 });
  // The brand saves in the background, under the workspace's own name.
  await expect.poll(() => brandField(studio, "w.name"), { timeout: 15_000 }).toBe("مخبز السنابل");

  // Five questions: up to three qualities, never one of them in both lists.
  await expect(page.getByRole("heading", { name: "صف لنا أسلوب علامتك" })).toBeVisible();
  await page.getByRole("button", { name: "اقتراح نبرة" }).click();
  await expect(page.getByText("اختر صفة واحدة على الأقل.")).toBeVisible();
  const qualities = page.getByRole("group", { name: "اختر حتى ثلاث صفات" });
  for (const trait of ["دافئ", "واثق", "رسمي"]) await qualities.getByRole("button", { name: trait, exact: true }).click();
  await expect(qualities.getByRole("button", { name: "هادئ", exact: true })).toBeDisabled();
  const avoided = page.getByRole("group", { name: "ما الأسلوب الذي تتجنبه؟" });
  await avoided.getByRole("button", { name: "رسمي", exact: true }).click();
  await expect(page.getByText("رسمي في القائمتين.", { exact: false })).toBeVisible();
  await avoided.getByRole("button", { name: "رسمي", exact: true }).click();
  await page.getByRole("button", { name: "اقتراح نبرة" }).click();

  // The review: editable cards, then approving saves into Personality & tone.
  await expect(page.getByRole("heading", { name: "هل تشبه هذه النبرة علامتك؟" })).toBeVisible({ timeout: 25_000 });
  await expect(page.locator("[data-voice-review=draft]")).toBeVisible();
  await expect(page.locator("[data-voice-trait]")).toHaveCount(3);
  await page.locator("[data-voice-trait]").first().getByLabel("السمة").fill("دافئون بلا تكلّف");
  await page.getByRole("button", { name: "اعتماد النبرة" }).click();
  await expect
    .poll(() => brandField(studio, '(lambda t: f"{len(t)} {t[0].get(\'traitAr\') if t else None}")((w.data.get("strategy") or {}).get("voiceTraits") or [])'), { timeout: 15_000 })
    .toBe("3 دافئون بلا تكلّف");

  // Then the voice on a text: an example, the review of it, and the way on.
  await expect(page.locator("[data-voice-try]")).toContainText("دافئون بلا تكلّف");
  // The channels are one choice in a row, and the month's checks left are said (Stitch v04).
  await page.getByRole("radio", { name: "بريد" }).click();
  await expect(page.getByRole("radio", { name: "بريد" })).toBeChecked();
  await page.getByRole("button", { name: "استخدم مثالاً" }).click();
  await expect(page.getByRole("textbox")).toHaveValue(/تشكيلتنا الجديدة/);
  await page.getByRole("button", { name: "فحص النص" }).click();
  await expect(page.locator("[data-voice-result]")).toBeVisible({ timeout: 25_000 });
  await expect.poll(() => EVENTS(studio)).toContain("tone_check_completed");
  await page.getByRole("link", { name: "فتح العلامة" }).click();
  await page.waitForURL(/\/overview/);
  await expect(page.getByRole("complementary", { name: "خطواتك الأولى" })).toBeVisible();
});

test("a studio writes a client's voice by hand", async ({ page }) => {
  const studio = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(studio);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/voice-setup`);
  // Nabeeh's draft and the tone check are a company's: straight to the cards.
  await expect(page.locator("[data-voice-review=manual]")).toBeVisible();
  await page.getByRole("button", { name: "Approve the voice" }).click();
  await expect(page.getByText("Name at least one trait.")).toBeVisible();
  await page.locator("[data-voice-trait]").first().getByLabel("Trait").fill("Plain and warm");
  await page.getByRole("button", { name: "Approve the voice" }).click();
  await page.waitForURL(/\/overview/);
  await expect.poll(() => brandField(studio, '((w.data.get("strategy") or {}).get("voiceTraits") or [{}])[0].get("trait")'), { timeout: 15_000 }).toBe("Plain and warm");
});

test("skipping is allowed and lands on the brands page", async ({ page }) => {
  const studio = await newStudio("Omar Aziz", { trial: true });
  startOnboarding(studio);
  await signIn(page, studio);
  await chooseGoal(page, "Aziz Studio", /Start a new brand/);
  await page.getByRole("button", { name: "Later" }).click();
  await page.waitForURL(/\/brands$/);
  expect(stored(studio, "first_move")).toBe("skip");
  await expect(page.getByRole("complementary", { name: "Your first steps" })).toBeVisible();
});

test("someone who joined on an invitation is welcomed once", async ({ page }) => {
  const owner = await newStudio("Layla Haddad", { trial: true, type: "company" });
  const brand = await newBrand(owner, "Sanabel Bakery", { client: false });
  const guest = await newStudio("Omar Aziz", { trial: true });
  djangoShell(
    `from apps.accounts.models import User; from apps.accounts import onboarding as o; from apps.brands.models import Membership, Workspace; from django.conf import settings as s; u=User.objects.get(email=${JSON.stringify(guest.email)}); w=Workspace.objects.get(pk=${JSON.stringify(brand.id)}); w.data["team"]=[{"id":"guest","name":"Omar Aziz","email":u.email,"role":"viewer"}]; w.save(); Membership.objects.get_or_create(workspace=w, email=u.email, defaults={"role":"viewer"}); s.ONBOARDING_AUTOSTART=True; print(o.start(u))`
  );
  await signIn(page, guest);
  await page.waitForURL(/\/welcome/);
  await expect(page.locator("[data-welcome=company]")).toContainText("Sanabel Bakery");
  await page.getByRole("link", { name: /Get the logo/ }).click();
  await page.waitForURL(/\/visual-identity\?tab=logo/);
  await expect.poll(() => EVENTS(guest)).toContain("welcome_seen");
  await page.goto("/brands");
  await expect(page.getByText("Sanabel Bakery").first()).toBeVisible();
  await expect(page).toHaveURL(/\/brands$/);
});

test("a collaborator's welcome says whose projects they are", async ({ page }) => {
  const owner = await newStudio("Layla Haddad", { trial: true });
  const brand = await newBrand(owner, "Sanabel Bakery", { client: false });
  const guest = await newStudio("Omar Aziz", { trial: true });
  djangoShell(
    `from apps.accounts.models import User; from apps.accounts import onboarding as o; from apps.brands.models import Membership, Workspace; from django.conf import settings as s; u=User.objects.get(email=${JSON.stringify(guest.email)}); w=Workspace.objects.get(pk=${JSON.stringify(brand.id)}); w.data["team"]=[{"id":"own","name":"Layla Haddad","email":w.owner.email,"role":"owner"},{"id":"guest","name":"Omar Aziz","email":u.email,"role":"editor"}]; w.save(); Membership.objects.get_or_create(workspace=w, email=u.email, defaults={"role":"editor"}); s.ONBOARDING_AUTOSTART=True; print(o.start(u))`
  );
  await signIn(page, guest);
  await page.waitForURL(/\/welcome/);
  await expect(page.getByRole("heading", { name: "Your projects with" })).toContainText("Layla Haddad");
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
  await page.getByLabel("Message to send with it").fill("Hello Omar, ten minutes for these?");
  const href = decodeURIComponent((await share.getAttribute("href")) ?? "");
  expect(href).toContain("Hello Omar, ten minutes for these?");
  expect(href).toContain("https://wa.me/?text=");
  expect(href).toContain(`/f/${form.publicToken}`);

  const [popup] = await Promise.all([page.waitForEvent("popup"), share.click()]);
  await popup.close();
  await expect
    .poll(() => djangoShell(`from apps.accounts.models import ProductEvent as E; print(E.objects.filter(user__email=${JSON.stringify(studio.email)}, name="brief_shared", props__method="whatsapp").count())`))
    .toBe("1");
});

const demos = (studio: Studio, field: string) => djangoShell(`from apps.brands.models import Workspace as W; print([${field} for w in W.objects.filter(owner__email=${JSON.stringify(studio.email)}, is_demo=True)])`);

test("a studio tries the example first, and it stays out of its own brands", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Rana Saleh", { trial: true });
  startOnboarding(studio);
  await signIn(page, studio);
  await chooseGoal(page, "Saleh Studio", /Create guidelines/);
  // Nothing of the app's goes with it: the server writes the demo.
  const asked = page.waitForRequest((r) => r.url().endsWith("/brands/demo/") && r.method() === "POST");
  await page.getByRole("button", { name: "Try the example" }).click();
  expect((await asked).postData()).toBeNull();

  // Sunbula opens under its dark bar, with no other bar above it.
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  const bar = page.locator("[data-demo-banner]");
  await expect(bar).toContainText("This is a demo. Your projects won't change.");
  await expect(page.locator("[data-trial-bar]")).toHaveCount(0);
  expect(stored(studio, "first_move")).toBe("demo");
  expect(demos(studio, "w.name")).toBe("['Sunbula']");
  const demo = new URL(page.url()).pathname.split("/")[2];

  // Its guide and its first tasks carry the bar too, and tick no first step.
  await page.goto(`/w/${demo}/builder`);
  await expect(bar).toBeVisible();
  await page.goto(`/w/${demo}/handover`);
  await expect(bar).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy", exact: false }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /handed over/i })).toHaveCount(0);
  expect(EVENTS(studio)).not.toContain("guide_opened");

  // What a demo can't do is off and says why, not tried and refused.
  const off = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto(`/w/${demo}/builder`);
  await expect(off("Publish")).toBeDisabled();
  await page.goto(`/w/${demo}/team`);
  await expect(page.getByRole("button", { name: /^Invite a member/ })).toBeDisabled();
  await page.goto(`/w/${demo}/overview`);
  await page.getByRole("button", { name: /^Share/ }).first().click();
  await expect(off("Create link")).toBeDisabled();
  await page.goto(`/w/${demo}/settings`);
  await expect(page.getByRole("heading", { name: "Settings" }).first()).toBeVisible();
  await expect(page.getByRole("tab", { name: /billing/i })).toHaveCount(0);

  // On the board it carries "Demo", and opening it again returns the same one.
  await page.goto("/brands");
  await expect(page.getByText("Demo", { exact: true })).toBeVisible();
  await page.goto("/brands/demo");
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  expect(demos(studio, "1")).toBe("[1]");

  // With no brand of their own yet, the bar starts one; the demo doesn't count against it.
  await bar.getByRole("link", { name: "Start my own project" }).click();
  await page.waitForURL(/\/brands\/new/);
  await expect(page.getByText(/limit/i)).toHaveCount(0);
});

test("the demo leads back to the person's own project", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Rana Saleh", { trial: true });
  const brand = await newBrand(studio, "Najd Coffee");
  await signIn(page, studio);
  await page.goto("/brands/demo");
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  await page.locator("[data-demo-banner]").getByRole("link", { name: "Back to my project" }).click();
  await page.waitForURL(new RegExp(`/w/${brand.slug}/overview`));
  await expect(page.locator("[data-demo-banner]")).toHaveCount(0);
});

test("a company tries the example in Arabic", async ({ page }) => {
  test.setTimeout(120_000);
  const company = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(company, "ar");
  await signIn(page, company);
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("اسم مساحة العمل").fill("مخبز السنابل");
  await page.getByRole("radio", { name: /تأسيس نبرة علامتنا/ }).click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.waitForURL(/\/start\/first/);
  await page.getByRole("button", { name: "تجربة مثال" }).click();
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  await expect(page.locator("[data-demo-banner]")).toContainText("هذه تجربة. لن تتغير علامتك.");
  await expect(page.getByRole("heading", { name: "سنبلة" }).first()).toBeVisible();
  expect(demos(company, "w.primary_locale")).toBe("['ar']");
});

test("a demo can be deleted, stays gone, and can be opened afresh", async ({ page }) => {
  test.setTimeout(120_000);
  const studio = await newStudio("Rana Saleh", { trial: true });
  const brand = await newBrand(studio, "Najd Coffee");
  await signIn(page, studio);
  await page.goto("/brands/demo");
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  const demo = new URL(page.url()).pathname.split("/")[2];

  // Only the demo offers it.
  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.getByRole("heading", { name: "Settings" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete the demo" })).toHaveCount(0);

  // It asks first, and closing the question keeps it.
  await page.goto(`/w/${demo}/settings`);
  await page.getByRole("button", { name: "Delete the demo" }).click();
  await page.getByRole("dialog").or(page.getByRole("alertdialog")).locator("form").getByRole("button", { name: "Cancel" }).click();
  expect(demos(studio, "1")).toBe("[1]");
  await page.getByRole("button", { name: "Delete the demo" }).click();
  await page.getByRole("dialog").or(page.getByRole("alertdialog")).getByRole("button", { name: "Delete the demo" }).click();
  await page.waitForURL(/\/brands$/);
  await expect(page.getByText("Demo deleted.")).toBeVisible();
  expect(demos(studio, "1")).toBe("[]");

  // Nothing in this browser brings it back, and their own brand is untouched.
  await page.reload();
  await expect(page.getByText("Najd Coffee").first()).toBeVisible();
  await expect(page.getByText("Demo", { exact: true })).toHaveCount(0);
  await page.waitForTimeout(2500);
  expect(djangoShell(`from apps.brands.models import Workspace as W; print(W.objects.filter(owner__email=${JSON.stringify(studio.email)}).count())`)).toBe("1");

  await page.goto("/brands/demo");
  await page.waitForURL(/\/w\/sunbula[^/]*\/overview/);
  expect(demos(studio, "1")).toBe("[1]");
});
