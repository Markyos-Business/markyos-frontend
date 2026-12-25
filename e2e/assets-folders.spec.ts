import { call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * The assets page (Stitch c9): files grouped into four folders by kind, each
 * card a filter with its count and formats, and a grid/list switch.
 */
test("assets are grouped into folders that filter, with a list view", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  const file = (id: string, type: string, fileName: string) => ({ id, type, fileName, url: `/brand/${fileName}`, sizeKB: 12, tags: [], uploadedAt: Date.now(), status: "approved", versions: [] });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: {
      version: stored.version,
      data: {
        ...stored.data,
        assets: [
          file("a1", "icon", "markyos-icon-black-rounded.svg"),
          file("a2", "icon", "markyos-icon-blue-square.svg"),
          file("a3", "photo", "markyos-share.jpg"),
          file("a4", "pattern", "markyos-pattern.svg"),
        ],
      },
    },
  });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/assets`);

  const marks = page.getByRole("button", { name: /Logos & icons/ });
  await expect(marks).toContainText("2 files");
  await expect(page.getByRole("button", { name: /Photos & patterns/ })).toContainText("JPG · SVG");
  await expect(page.getByRole("heading", { name: "01 · Logos & icons" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "03 · Photos & patterns" })).toBeVisible();

  await marks.click();
  await expect(marks).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "03 · Photos & patterns" })).toHaveCount(0);
  await page.getByRole("button", { name: "View all (4)" }).click();
  await expect(page.getByRole("heading", { name: "03 · Photos & patterns" })).toBeVisible();

  await page.getByRole("radio", { name: "List" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "markyos-share.jpg" })).toBeVisible();
});
