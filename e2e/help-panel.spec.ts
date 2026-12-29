import { djangoShell, expect, newBrand, newStudio, signIn, test, type Studio } from "./fixtures";

/**
 * The demo articles (additive; local and e2e databases only), with the tour
 * under the name it has in the live Help Center, which is what the app opens.
 */
function seedHelp() {
  djangoShell(
    `from django.core.management import call_command; from apps.helpcenter.models import HelpArticleTranslation as T; T.objects.filter(slug="tour-markyos").exists() or (call_command("seed_help_center"), T.objects.filter(locale="en", slug="tour-of-the-workspace").update(slug="tour-markyos"))`
  );
}

function startOnboarding(person: Studio, lang: "en" | "ar" = "en") {
  djangoShell(
    `from apps.accounts.models import User; from apps.accounts import onboarding as o; from django.conf import settings as s; u=User.objects.get(email=${JSON.stringify(person.email)}); User.objects.filter(pk=u.pk).update(admin_lang="${lang}"); s.ONBOARDING_AUTOSTART=True; u.refresh_from_db(); print(o.start(u).pk)`
  );
}

/**
 * The Help Center inside the app (HC-EPIC-001, in-app entry point): a
 * screen's ? opens its article in the Help panel, the person votes, and the
 * sidebar's Help item opens the same panel on search.
 */
test("a person opens a screen's help, reads it, votes and searches", async ({ page }) => {
  seedHelp();
  const studio = await newStudio("Nour Haddad");
  const brand = await newBrand(studio);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/overview`);

  await page.getByRole("button", { name: "Help with this page" }).click();
  const panel = page.getByRole("dialog", { name: "Help" });
  await expect(panel.getByRole("heading", { name: "A tour of the workspace" })).toBeVisible();

  await panel.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(panel.getByRole("heading", { name: "Thanks. Glad it helped." })).toBeVisible();

  await panel.getByRole("button", { name: "All help" }).click();
  await panel.getByRole("searchbox").fill("invite");
  // The seeded article's title since the help copy was corrected (backend
  // helpcenter migration 0008): invites are per brand, not per studio.
  await panel.getByRole("button", { name: /Invite people to a brand/ }).click();
  await expect(panel.getByRole("heading", { name: "Invite people to a brand" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);

  // A page whose article isn't published says so and offers the rest of the
  // help, instead of a dead end.
  await page.goto(`/w/${brand.slug}/mockups`);
  await page.getByRole("button", { name: "Help with this page" }).click();
  await expect(panel.getByText("This help article isn't available yet.")).toBeVisible();
  await expect(panel.getByRole("heading", { name: "Getting started" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);

  // On a page with no article of its own, the same top-bar button opens the
  // panel's front page (the sidebar's Help item moved there, UX audit F1).
  await page.goto(`/w/${brand.slug}/visual-identity?tab=patterns`);
  await page.getByRole("button", { name: "Help with this page" }).click();
  await expect(page.getByRole("dialog", { name: "Help" }).getByRole("heading", { name: "Getting started" })).toBeVisible();
});

test("someone new finds Help on their first screens, in Arabic, and keeps what they typed", async ({ page }) => {
  seedHelp();
  const founder = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(founder, "ar");
  await signIn(page, founder);
  await page.waitForURL(/\/start\/about/);
  await page.getByLabel("اسم مساحة العمل").fill("مخبز السنابل");
  await page.getByRole("button", { name: "المساعدة", exact: true }).click();
  const panel = page.getByRole("dialog", { name: "المساعدة" });
  await expect(panel.getByRole("searchbox")).toBeVisible();
  await expect(panel.getByRole("link", { name: "افتح مركز المساعدة" })).toHaveAttribute("href", /\/help/);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(page.getByLabel("اسم مساحة العمل")).toHaveValue("مخبز السنابل");
});

test("the first-steps card offers a company the 5-minute tour", async ({ page }) => {
  seedHelp();
  const founder = await newStudio("Nour Haddad", { trial: true, type: "company" });
  startOnboarding(founder);
  const brand = await newBrand(founder, "Sanabel", { client: false });
  djangoShell(`from apps.accounts.models import OnboardingProgress as P; print(P.objects.filter(user__email=${JSON.stringify(founder.email)}).update(step="done", goal="hub"))`);
  await signIn(page, founder);
  await page.goto(`/w/${brand.slug}/overview`);
  await page.getByRole("button", { name: "New here? Take the 5-minute tour" }).click();
  await expect(page.getByRole("dialog", { name: "Help" }).getByRole("heading", { name: "A tour of the workspace" })).toBeVisible();
});
