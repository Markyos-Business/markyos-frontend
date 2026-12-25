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

  // The first template is chosen: the side panel shows it large and downloads it.
  const panel = page.locator('[data-mockup-panel="card-front"]');
  await expect(panel.getByRole("img", { name: "Business card, front" })).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), panel.getByRole("button", { name: "Download PNG" }).click()]);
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
  await page.locator('[data-mockup="post"]').click();
  await expect(page.locator('[data-mockup="post"]')).toHaveAttribute("aria-pressed", "true");
  const post = page.locator('[data-mockup-panel="post"]');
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

test("the gallery filters templates by kind", async ({ page }) => {
  const { studio, brand } = await brandWithIdentity();
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/mockups`);
  await expect(page.locator("[data-mockup]")).toHaveCount(5);
  await page.getByRole("tab", { name: "Print (3)" }).click();
  await expect(page.locator("[data-mockup]")).toHaveCount(3);
  await page.getByRole("tab", { name: "Social (1)" }).click();
  await expect(page.locator("[data-mockup]")).toHaveCount(1);
  await expect(page.locator('[data-mockup="post"]')).toBeVisible();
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

test("an AI scene is painted around the mockup and downloads", async ({ page }) => {
  const { studio, brand } = await brandWithIdentity();
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/mockups`);
  const scene = page.locator('[data-scene="card"]');
  await expect(scene).toContainText("Business card on a desk");
  // Before the first scene: what it is painted around, and what a click uses (UX-D5).
  await expect(scene.locator("[data-scene-preview] img")).toBeVisible();
  await expect(scene.locator("[data-scene-cost]")).toHaveText("Uses 1 AI mockup · about 30 seconds");
  await scene.getByRole("button", { name: "Make the scene" }).click();
  // The local stand-in paints a plain backdrop; the brand's pixels come back on top.
  await expect(scene.getByRole("img", { name: "Business card on a desk" })).toBeVisible();
  await expect(scene.locator("[data-scene-preview]")).toHaveCount(0);
  const middle = await scene.locator("img").evaluate(async (img: HTMLImageElement) => {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(Math.round(c.width / 2), Math.round(c.height / 2) - 100, 1, 1).data;
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  });
  expect(middle).toBe("#0b3d2e");
  const [download] = await Promise.all([page.waitForEvent("download"), scene.getByRole("button", { name: "Download PNG" }).click()]);
  expect(download.suggestedFilename()).toBe(`${brand.slug}-card-scene-en.png`);
  await expect(scene.getByRole("button", { name: "Make another" })).toBeVisible();
});

test("viewers see the mockups but not the AI scenes", async ({ page }) => {
  const { studio, brand } = await brandWithIdentity();
  const viewer = await newStudio("Nour Haddad");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, { id: "v1", name: "Nour Haddad", email: viewer.email, role: "viewer" }] } },
  });
  await signIn(page, viewer);
  await page.goto(`/w/${brand.slug}/mockups`);
  await expect(page.locator("[data-mockup]")).toHaveCount(5);
  await expect(page.locator("[data-scenes]")).toHaveCount(0);
});
