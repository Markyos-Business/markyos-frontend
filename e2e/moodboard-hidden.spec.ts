import { expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * The moodboard isn't part of the launch: no sidebar link and no page, for
 * every account type. Boards stay stored (no data is touched).
 */
test.skip(process.env.E2E_MOODBOARD === "1", "this build shows the moodboard");

for (const accountType of ["studio", "freelancer", "company"] as const) {
  test(`a ${accountType} brand has no moodboard`, async ({ page }) => {
    const studio = await newStudio("Layla Haddad", { type: accountType });
    const brand = await newBrand(studio, "Wadi Rum Coffee", { client: accountType !== "company" });
    await signIn(page, studio);

    await page.goto(`/w/${brand.slug}/overview`);
    await expect(page.getByRole("heading").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Moodboard", exact: true })).toHaveCount(0);

    // A 404, or (Company Free) the paid-tool notice that runs first: no board either way.
    const blocked = page.getByText(/Page not found|This is an internal team page\./).first();
    for (const path of ["moodboard", "moodboard/some-board"]) {
      await page.goto(`/w/${brand.slug}/${path}`);
      await expect(blocked).toBeVisible();
      await expect(page.locator("[data-moodboard-canvas]")).toHaveCount(0);
    }
  });
}
