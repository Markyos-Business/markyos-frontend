import { call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * The mockup builder (phase 1, templates): drawn in the browser from the
 * brand's approved logo, colours and fonts, in English or Arabic, each one
 * downloadable as a PNG. Logos are the app's own public lockups, so nothing
 * depends on uploads.
 */
const slot = (kind: string, url: string) => ({ kind, phase: "attached", fileName: url.split("/").pop(), format: "svg", url, width: 600, height: 200, clearspaceMultiplier: 0.5 });

async function brandWithIdentity() {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: {
      version: stored.version,
      data: {
        ...stored.data,
        tagline: "Tea for the long road.",
        taglineAr: "شاي للطريق الطويل.",
        colors: [
          { id: "c1", name: "Dune", hex: "#E8DCC4" },
          { id: "c2", name: "Palm", hex: "#0B3D2E", isPrimary: true },
        ],
        logo: {
          arabic: slot("arabic", "/brand/markyos-lockup-ar.svg"),
          latin: slot("latin", "/brand/markyos-lockup-en.svg"),
          symbol: { kind: "symbol", phase: "empty", clearspaceMultiplier: 0.5 },
        },
      },
    },
  });
  return { studio, brand };
}

/** The colour at the middle of the top edge of a mockup's canvas. */
const topPixel = (kind: string) => (page: import("@playwright/test").Page) =>
  page.evaluate((k) => {
    const canvas = document.querySelector(`[data-mockup="${k}"] canvas`) as HTMLCanvasElement;
    const [r, g, b] = canvas.getContext("2d")!.getImageData(canvas.width / 2, 4, 1, 1).data;
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }, kind);

test("the brand's identity is drawn on every template and downloads as a PNG", async ({ page }) => {
  const { studio, brand } = await brandWithIdentity();
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/overview`);
  await page.getByRole("link", { name: "Mockups" }).first().click();
  await expect(page).toHaveURL(new RegExp(`/w/${brand.slug}/mockups`));
  await expect(page.locator("[data-mockup]")).toHaveCount(5);
  // The front of the card is the brand's primary colour, not a placeholder.
  await expect.poll(() => topPixel("card-front")(page)).toBe("#0b3d2e");

  const card = page.locator('[data-mockup="card-front"]');
  const [download] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Download PNG" }).click()]);
  expect(download.suggestedFilename()).toBe(`${brand.slug}-card-front-en.png`);
  await expect(page.getByText("Business card, front downloaded.")).toBeVisible();
});

test("the Arabic mockups use the Arabic lockup and download as their own files", async ({ page }) => {
  const { studio, brand } = await brandWithIdentity();
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/mockups`);
  await expect(page.locator("[data-mockup]")).toHaveCount(5);
  await page.getByRole("radio", { name: "Arabic" }).click();
  await expect(page.getByLabel("Post headline")).toHaveValue("شاي للطريق الطويل.");
  const post = page.locator('[data-mockup="post"]');
  const [download] = await Promise.all([page.waitForEvent("download"), post.getByRole("button", { name: "Download PNG" }).click()]);
  expect(download.suggestedFilename()).toBe(`${brand.slug}-post-ar.png`);
});

test("sample details change the drawing without saving anything", async ({ page }) => {
  const { studio, brand } = await brandWithIdentity();
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/mockups`);
  const back = page.locator('[data-mockup="card-back"] canvas');
  await expect(page.locator("[data-mockup]")).toHaveCount(5);
  const before = await back.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.getByLabel("Name", { exact: true }).fill("Layla Haddad");
  await expect.poll(() => back.evaluate((c: HTMLCanvasElement) => c.toDataURL())).not.toBe(before);
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  expect(JSON.stringify(stored.data)).not.toContain("Layla Haddad");
});

test("a brand with no logo is sent to add one", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/mockups`);
  await expect(page.getByText("Add a logo first")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to Visual identity" })).toHaveAttribute("href", `/w/${brand.slug}/visual-identity`);
  await expect(page.locator("[data-mockup]")).toHaveCount(0);
});
