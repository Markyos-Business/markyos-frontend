import { call, djangoShell, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/*
 * Custom Strategy sections (ticket 24 Dec 2026, replacing card #67): owners and
 * editors add a section of their own, name it and write it; it is kept after a
 * reload, can be moved and deleted, and reads on the Strategy document. Every
 * plan, both languages.
 */

const sectionsOf = async (token: string, brandId: string) =>
  ((await call(`/brands/${brandId}/`, { token })).data?.strategy?.customSections ?? []) as { id: string; title: string; titleAr?: string; body: string; bodyAr?: string }[];

for (const lang of ["en", "ar"] as const) {
  test(`the owner adds a section, writes it, and it is kept (${lang})`, async ({ page }) => {
    const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
    const studio = await newStudio("Omar Aziz");
    const brand = await newBrand(studio, "Sahara Tea");
    djangoShell(`from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(studio.email)}).update(admin_lang=${JSON.stringify(lang)})`);
    await signIn(page, studio);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/w/${brand.slug}/strategy/purpose`);

    const nav = page.getByRole("navigation", { name: t("Strategy sections", "أقسام الاستراتيجية") });
    await nav.getByRole("button", { name: t("Add section", "إضافة قسم") }).click();
    const dialog = page.getByRole("dialog", { name: t("Add a section", "إضافة قسم") });
    // A name is needed.
    await dialog.getByRole("button", { name: t("Add section", "إضافة القسم") }).click();
    await expect(dialog.getByText(t("Name the section.", "اكتب اسم القسم."))).toBeVisible();
    const name = t("Brand story", "قصة العلامة");
    await dialog.getByRole("textbox", { name: t("Section name", "اسم القسم") }).fill(name);
    await dialog.getByRole("button", { name: t("Add section", "إضافة القسم") }).click();
    await expect(dialog).toHaveCount(0);

    // The new section opens, after the eleven built-in ones.
    await page.waitForURL(/\/strategy\/custom-/);
    await expect(nav.getByRole("link")).toHaveCount(12);
    await expect(nav.getByRole("link").last()).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link").last()).toContainText(name);

    const text = t("Started in a dorm kitchen in Riyadh.", "بدأت في مطبخ سكن جامعي في الرياض.");
    await page.getByRole("button", { name: t("Write this section.", "اكتب هذا القسم.") }).click();
    await page.keyboard.type(text);
    await page.keyboard.press("Tab");
    await expect
      .poll(async () => (await sectionsOf(studio.token, brand.id))[0]?.[lang === "ar" ? "bodyAr" : "body"] ?? "", { timeout: 20_000 })
      .toContain(text.slice(0, 10));
    const stored = (await sectionsOf(studio.token, brand.id))[0];
    expect(lang === "ar" ? stored.titleAr : stored.title).toBe(name);

    // Still there after a reload, with the built-in sections unchanged.
    await page.reload();
    await expect(nav.getByRole("link")).toHaveCount(12);
    await expect(page.getByText(text)).toBeVisible();
    await expect(nav.getByRole("link", { name: new RegExp(t("Purpose", "الغاية")) })).toBeVisible();

    // It reads on the Strategy document, under its own name.
    await page.getByRole("radio", { name: new RegExp(t("Read", "قراءة")) }).click();
    await expect(page.getByRole("heading", { name })).toBeVisible();
    await expect(page.getByText(text)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
}

test("sections move and delete from their menu, after a confirm", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  const customSections = [
    { id: "a1", title: "Brand story", body: "<p>Story</p>" },
    { id: "b2", title: "Awards", body: "" },
  ];
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: { version: stored.version, data: { ...stored.data, strategy: { ...stored.data.strategy, customSections } } },
  });
  await signIn(page, studio);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/w/${brand.slug}/strategy/custom-b2`);
  const nav = page.getByRole("navigation", { name: "Strategy sections" });

  await page.getByRole("button", { name: "Awards actions" }).click();
  await page.getByRole("menuitem", { name: "Move up" }).click();
  await expect.poll(async () => (await sectionsOf(studio.token, brand.id)).map((s) => s.id), { timeout: 20_000 }).toEqual(["b2", "a1"]);
  await expect(nav.getByRole("link").nth(11)).toContainText("Awards");

  await page.getByRole("button", { name: "Awards actions" }).click();
  await page.getByRole("menuitem", { name: "Delete section" }).click();
  // Nothing goes until the confirm.
  const confirm = page.getByRole("dialog", { name: "Delete “Awards”?" });
  await expect(confirm).toBeVisible();
  await confirm.getByRole("button", { name: "Delete section" }).click();
  await expect.poll(async () => (await sectionsOf(studio.token, brand.id)).map((s) => s.id), { timeout: 20_000 }).toEqual(["a1"]);
  // It lands on the nearest section left, and so does an old link to it.
  await page.waitForURL(/\/strategy\/custom-a1$/);
  await expect(nav.getByRole("link")).toHaveCount(12);
  await page.goto(`/w/${brand.slug}/strategy/custom-b2`);
  await page.waitForURL(/\/strategy\/custom-a1$/);
  // An address that was never a section still goes to the first.
  await page.goto(`/w/${brand.slug}/strategy/nothing-here`);
  await page.waitForURL(/\/strategy\/purpose$/);
});

test("an editor adds a section too", async ({ page }) => {
  const owner = await newStudio("Omar Aziz", { trial: true });
  const editor = await newStudio("Nour Haddad");
  const brand = await newBrand(owner, "Sahara Tea");
  const stored = await call(`/brands/${brand.id}/`, { token: owner.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: owner.token,
    body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, { id: "nour", name: "Nour Haddad", email: editor.email, role: "editor" }] } },
  });
  await signIn(page, editor);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/w/${brand.slug}/strategy/purpose`);
  await page.getByRole("navigation", { name: "Strategy sections" }).getByRole("button", { name: "Add section" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a section" });
  await dialog.getByRole("textbox", { name: "Section name" }).fill("Partnerships");
  await dialog.getByRole("button", { name: "Add section" }).click();
  await page.waitForURL(/\/strategy\/custom-/);
  await expect.poll(async () => (await sectionsOf(owner.token, brand.id)).map((s) => s.title), { timeout: 20_000 }).toEqual(["Partnerships"]);
  await page.reload();
  await expect(page.getByRole("navigation", { name: "Strategy sections" }).getByRole("link").last()).toContainText("Partnerships");
});
