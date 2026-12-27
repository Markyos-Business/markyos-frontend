import { expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * Setup steps for each AI app in Settings → AI Connector (ticket 14 Dec
 * 2026): ChatGPT and Claude each get their own steps, for the sign-in
 * address and for a secret link.
 */
test("Settings shows separate ChatGPT and Claude steps for both ways in", async ({ page }) => {
  const studio = await newStudio("Omar Aziz", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  const signin = page.locator('[data-connect-steps="signin"]');
  await expect(signin).toContainText("chatgpt.com/plugins");
  await expect(signin).toContainText("Authentication: choose OAuth");
  await expect(signin).toContainText("I understand and want to continue");
  await page.locator("[data-ai-connector]").getByRole("radio", { name: "Claude" }).click();
  await expect(signin.locator("[data-connect-app]")).toHaveAttribute("data-connect-app", "claude");
  await expect(signin).toContainText("Add custom connector");
  await expect(signin).toContainText("Check it worked");

  // A secret link gets the no-sign-in version.
  await page.getByRole("button", { name: "New link" }).click();
  await page.getByRole("textbox", { name: "Link name" }).fill("Marketing team's ChatGPT");
  await page.getByRole("button", { name: "Create link" }).click();
  const link = page.locator('[data-connect-steps="link"]');
  await expect(link).toContainText("Authentication: choose No authentication");
  await link.getByRole("radio", { name: "Claude" }).click();
  await expect(link).toContainText("Authentication: choose No sign-in");
});
