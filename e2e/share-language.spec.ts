import { call, expect, newBrand, newStudio, signIn, test, type Brand, type Studio } from "./fixtures";

/**
 * A strategy share link offers the language switch only when the strategy is
 * complete in both languages (ticket 18 Dec 2026). Otherwise it opens in the
 * language that is, whatever ?lang= says, and the Share panel warns first.
 */
async function share(studio: Studio, brand: Brand, fields: Record<string, string>, keep?: string) {
  // `keep` re-saves the strategy under the same link, as an edit would.
  const token = keep ?? `share${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: {
      version: stored.version,
      data: {
        ...stored.data,
        strategy: { ...stored.data.strategy, ...fields },
        shareLinks: [{ id: token, label: "Full strategy", scope: "strategy", createdAt: Date.now(), revokedAt: null }],
      },
    },
  });
  return token;
}

const languageSwitch = (page: import("@playwright/test").Page) => page.getByRole("radio", { name: /العربية|English/ });

test("Arabic only: no switch, and the page stays Arabic even when the link asks for English", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  const token = await share(studio, brand, { purposeAr: "<p>نصمم بالعربية أولًا.</p>" });

  await page.goto(`/s/${token}?lang=en`);
  await expect(page.getByText("نصمم بالعربية أولًا.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(languageSwitch(page)).toHaveCount(0);
});

test("English only: no switch; adding the Arabic brings it back, emptying it hides it again", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  const token = await share(studio, brand, { purpose: "<p>Design Arabic first.</p>" });

  await page.goto(`/s/${token}?lang=ar`);
  await expect(page.getByText("Design Arabic first.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(languageSwitch(page)).toHaveCount(0);

  // The Arabic is added: after a reload the switch is there and works.
  await share(studio, brand, { purpose: "<p>Design Arabic first.</p>", purposeAr: "<p>نصمم بالعربية أولًا.</p>" }, token);
  await page.goto(`/s/${token}`);
  await expect(page.getByText("Design Arabic first.")).toBeVisible();
  await page.getByRole("radio", { name: /العربية/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.getByText("نصمم بالعربية أولًا.")).toBeVisible();

  // Emptied again: the switch goes, and the page is back in English.
  await share(studio, brand, { purpose: "<p>Design Arabic first.</p>", purposeAr: "<p></p>" }, token);
  await page.reload();
  await expect(page.getByText("Design Arabic first.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(languageSwitch(page)).toHaveCount(0);
});

test("half translated: no switch, and the Share panel says why before the link goes out", async ({ page }) => {
  const studio = await newStudio();
  const brand = await newBrand(studio, "Sahara Tea");
  const token = await share(studio, brand, {
    purpose: "<p>Design Arabic first.</p>",
    purposeAr: "<p>نصمم بالعربية أولًا.</p>",
    mission: "<p>Ship bilingual guides.</p>",
  });
  await page.goto(`/s/${token}`);
  await expect(page.getByText("Ship bilingual guides.")).toBeVisible();
  await expect(languageSwitch(page)).toHaveCount(0);

  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  await page.getByRole("button", { name: /^Share/ }).first().click();
  await expect(page.locator("[data-share-one-language]")).toHaveText("Viewers see the English only until the Arabic is complete.");
});
