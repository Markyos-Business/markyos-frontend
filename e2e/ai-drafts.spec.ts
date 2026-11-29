import { djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * Drafts the Brand Brain writes on the server (apps/ai) show in the brand's
 * one Drafts queue beside the document's own, and deciding one records the
 * decision on the server; accepting writes it into the brand.
 */

function aiDraft(brandId: string, content: string): string {
  return djangoShell(
    [
      "from apps.ai.models import Draft",
      "from apps.brands.models import Workspace",
      `d = Draft.objects.create(workspace=Workspace.objects.get(pk=${JSON.stringify(brandId)}), target_type="strategyField", target_ref="purpose", content=${JSON.stringify(content)}, provenance={"summary": "AI suggestion — purpose", "inputs": [], "requestedBy": "Brand Brain"})`,
      "print(d.pk)",
    ].join("; ")
  );
}

const statusOf = (id: string) =>
  djangoShell(`from apps.ai.models import Draft; print(Draft.objects.get(pk=${JSON.stringify(id)}).status)`);

test("an AI draft is accepted from the Drafts page into the brand", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  const line = "Coffee that brings the desert's quiet into the city.";
  const id = aiDraft(brand.id, line);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/drafts`);

  const card = page.locator("article").filter({ hasText: line });
  await expect(card).toBeVisible();
  await expect(card.getByText("AI", { exact: true })).toBeVisible();
  // Accepting writes the brand, which is saved to the server (a PUT).
  const saved = page.waitForResponse(
    (r) => r.request().method() === "PUT" && r.url().includes(`/brands/${brand.id}/`) && r.ok()
  );
  await card.getByRole("button", { name: /draft actions/ }).click();
  await page.getByRole("menuitem", { name: "Accept" }).click();

  await expect(page.getByText(/Accepted into Purpose/)).toBeVisible();
  await saved;
  await expect.poll(() => statusOf(id)).toBe("accepted");
  await page.getByRole("tab", { name: /Decided/ }).click();
  await expect(page.locator("article").filter({ hasText: line })).toBeVisible();

  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  await expect(page.getByText(line)).toBeVisible();
});

test("rejecting an AI draft asks first and records it on the server", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio);
  const line = "A purpose nobody should accept.";
  const id = aiDraft(brand.id, line);
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/drafts`);

  const card = page.locator("article").filter({ hasText: line });
  await card.getByRole("button", { name: /draft actions/ }).click();
  await page.getByRole("menuitem", { name: "Reject" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reject" }).click();
  await expect.poll(() => statusOf(id)).toBe("rejected");
  await expect(page.locator("article").filter({ hasText: line })).toHaveCount(0);
});
