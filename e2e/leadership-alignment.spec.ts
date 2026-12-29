/* eslint-disable @typescript-eslint/no-explicit-any -- API responses in tests are read loosely; the backend has its own typed tests. */
import { call, djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * The leadership alignment report: one questionnaire, many leaders, each
 * answering from the same link under their own name; the studio then writes
 * a report of where they agree and where they don't. The backend runs the
 * report on its stand-in model (DISCOVERY_ANALYSIS_FAKE=1).
 */

/** A leadership questionnaire, sent: every question optional so a leader can answer one and submit. */
async function leadershipForm(studio: { token: string }, brandId: string) {
  const form = await call("/discovery/forms/", {
    method: "POST",
    token: studio.token,
    body: { brandId, name: "Leadership views", templateKey: "leadership", languages: ["en", "ar"], primaryLanguage: "en" },
  });
  for (const q of form.sections.flatMap((s: { questions: { id: string; required: boolean }[] }) => s.questions)) {
    if (q.required) await call(`/discovery/forms/${form.id}/questions/${q.id}/`, { method: "PATCH", token: studio.token, body: { required: false } });
  }
  return call(`/discovery/forms/${form.id}/send/`, { method: "POST", token: studio.token, body: { recipientName: "Leadership team" } });
}

/** One leader answers every text question in their own words, names themselves, and submits. */
async function leaderAnswers(form: any, name: string, words: string) {
  const texts = form.sections.flatMap((s: any) => s.questions).filter((q: any) => q.type === "text");
  const answers = Object.fromEntries(texts.map((q: any, i: number) => [q.id, `${words} (${i + 1})`]));
  const saved = await call(`/public/forms/${form.publicToken}/answers/`, { method: "POST", body: { answers, language: "en", respondentName: name } });
  await call(`/public/forms/${form.publicToken}/submit/`, { method: "POST", body: { resumeToken: saved.resumeToken } });
}

test("a leader has to give their name before answering", async ({ page }) => {
  // Leadership alignment is a Company's questionnaire.
  const studio = await newStudio("Nour Haddad", { type: "company" });
  const brand = await newBrand(studio, "Wadi Rum Coffee", { client: false });
  const form = await leadershipForm(studio, brand.id);
  await page.goto(`/f/${form.publicToken}`);
  await expect(page.getByLabel("Your name")).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByText("Add your name to start.")).toBeVisible();
  await page.getByLabel("Your name").fill("Nour Haddad");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByLabel("Your name")).toHaveCount(0);
});

test("the studio writes the alignment report and opens each leader's answers from it", async ({ page }) => {
  // Alignment reports are a Company feature (pricing v5.2): a company runs its own leadership.
  const studio = await newStudio("Nour Haddad");
  djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(account_type="company")`);
  const brand = await newBrand(studio, "Wadi Rum Coffee", { client: false });
  const form = await leadershipForm(studio, brand.id);
  await leaderAnswers(form, "Nour Haddad", "Grow in Riyadh first");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/forms/${form.id}/answers`);
  const panel = page.locator("[data-alignment]");
  // One leader isn't enough to compare.
  await expect(panel.getByText("1 of 2 leaders have answered", { exact: false })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Write report" })).toHaveCount(0);

  await leaderAnswers(form, "Omar Aziz", "Export to the Gulf first");
  await page.reload();
  await expect(panel.getByText("2 leaders have answered", { exact: false })).toBeVisible();
  await panel.getByRole("button", { name: "Write report" }).click();
  await expect(panel.locator("[data-theme-status]").first()).toBeVisible({ timeout: 30_000 });
  await expect(panel.getByText("Nour Haddad").first()).toBeVisible();
  await expect(panel.getByText("Omar Aziz").first()).toBeVisible();

  // The leaders' list shows whose answers are open, and switches.
  const leaders = page.locator("[data-leaders]");
  await expect(leaders.getByRole("button", { name: /Nour Haddad/ })).toBeVisible();
  // A quote opens that leader's answer on this page.
  // A quote opens that leader's answers, at the quoted one.
  const first = panel.getByRole("link").first();
  const leader = (await first.getAttribute("aria-label"))!.split(":")[0];
  await first.click();
  await expect(page).toHaveURL(/[?&]response=[^&]+&q=/);
  await expect(leaders.locator('[aria-pressed="true"]')).toContainText(leader);
});
