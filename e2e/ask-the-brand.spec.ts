import { call, djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * Ask the Brand on the Check page (Brand Brain, companies). The backend
 * answers with its local stand-in (DISCOVERY_ANALYSIS_FAKE=1): one point
 * citing the first source it was sent, or no answer when nothing is written.
 */

async function withPurpose(token: string, brandId: string) {
  const stored = await call(`/brands/${brandId}/`, { token });
  const strategy = { ...stored.data.strategy, purpose: "Make specialty coffee a daily ritual for students in Riyadh." };
  await call(`/brands/${brandId}/`, { method: "PUT", token, body: { version: stored.version, data: { ...stored.data, strategy } } });
}

test("a question gets an answer with where it comes from", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withPurpose(company.token, brand.id);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=ask`);
  const tab = page.locator("[data-ask]");
  await tab.getByLabel("Your question").fill("What is our purpose?");
  await tab.getByRole("button", { name: "Ask", exact: true }).click();
  const answer = page.locator("[data-ask-answer]");
  await expect(answer).toContainText("Stand-in answer from the brand's own words.");
  await expect(answer).toContainText("Purpose");
});

test("when the brand has no answer it says so", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withPurpose(company.token, brand.id);
  // The stand-in always finds a source; the "no answer" reply is the server's shape.
  await page.route("**/ai/ask/", (route) =>
    route.request().method() === "POST" ? route.fulfill({ json: { found: false, points: [], gapId: "g1" } }) : route.fallback(),
  );
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=ask`);
  const tab = page.locator("[data-ask]");
  await tab.getByLabel("Your question").fill("What is our refund policy?");
  await tab.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(tab.getByText("Not written down yet")).toBeVisible();
  await expect(page.locator("[data-ask-answer]")).toHaveCount(0);
});

test("owners see the questions the brand can't answer and mark them answered", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  djangoShell(`from apps.ai.models import AskGap; from apps.brands.models import Workspace; AskGap.objects.create(workspace=Workspace.objects.get(pk=${JSON.stringify(brand.id)}), question="Who are our competitors?")`);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=ask`);
  const gap = page.locator("[data-ask-gap]");
  await expect(gap).toContainText("Who are our competitors?");
  await gap.getByRole("button", { name: /Question actions/ }).click();
  await page.getByRole("menuitem", { name: "Mark answered" }).click();
  await expect(page.locator("[data-ask-gap]")).toHaveCount(0);
  await expect(page.locator("[data-ask]").getByText("No open questions.")).toBeVisible();
});

test("an open question that isn't a real gap can be deleted, after a confirmation", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  djangoShell(`from apps.ai.models import AskGap; from apps.brands.models import Workspace; AskGap.objects.create(workspace=Workspace.objects.get(pk=${JSON.stringify(brand.id)}), question="Who are our competitors?")`);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=ask`);
  const gap = page.locator("[data-ask-gap]");
  await gap.getByRole("button", { name: /Question actions/ }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Delete “Who are our competitors?”?");
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page.locator("[data-ask-gap]")).toHaveCount(0);
  await expect(page.getByText("Question deleted.")).toBeVisible();
});

test("writing the answer to an open question marks it answered", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  djangoShell(`from apps.ai.models import AskGap; from apps.brands.models import Workspace; AskGap.objects.create(workspace=Workspace.objects.get(pk=${JSON.stringify(brand.id)}), question="Who makes our cups?")`);
  await signIn(page, company);
  await page.goto(`/w/${brand.slug}/compliance?tab=ask`);
  await page.locator("[data-ask-gap]").getByRole("button", { name: /Question actions/ }).click();
  await page.getByRole("menuitem", { name: "Write answer" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Who makes our cups?");
  await dialog.getByLabel("Answer").fill("Nile Ceramics in Cairo.");
  await dialog.getByRole("button", { name: "Save answer" }).click();
  await expect(page.getByText("Answer saved. The brand answers this now.")).toBeVisible();
  await expect(page.locator("[data-ask-gap]")).toHaveCount(0);
  const stored = djangoShell(`from apps.ai.models import AskGap; print(AskGap.objects.get(workspace_id=${JSON.stringify(brand.id)}, question="Who makes our cups?").answer)`);
  expect(stored.trim()).toBe("Nile Ceramics in Cairo.");
});

test("a viewer can ask but doesn't see the list", async ({ page }) => {
  const company = await newStudio("Omar Aziz", { type: "company" });
  const brand = await newBrand(company, "Sahara Tea", { client: false });
  await withPurpose(company.token, brand.id);
  const viewer = await newStudio("Nour Haddad");
  const stored = await call(`/brands/${brand.id}/`, { token: company.token });
  await call(`/brands/${brand.id}/`, { method: "PUT", token: company.token, body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, { id: "v1", name: "Nour Haddad", email: viewer.email, role: "viewer" }] } } });
  await signIn(page, viewer);
  await page.goto(`/w/${brand.slug}/compliance?tab=ask`);
  const tab = page.locator("[data-ask]");
  await tab.getByLabel("Your question").fill("What is our purpose?");
  await tab.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.locator("[data-ask-answer]")).toBeVisible();
  await expect(page.locator("[data-ask-gaps]")).toHaveCount(0);
});
