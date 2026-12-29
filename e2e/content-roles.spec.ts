import { djangoShell, expect, newStudio, signIn, test, signInWithCode } from "./fixtures";

/**
 * Content roles through the interface: an admin gives a writer the blog
 * only, and the writer then sees just that section, writes a draft, and has
 * no way to publish or reach the admin screens.
 */
test("an editor added for the blog can draft there and nowhere else", async ({ page, browser }) => {
  const admin = await newStudio("Abdullah");
  const writer = await newStudio("Nour Haddad");
  djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.save()`);

  // Admins and content managers always get the emailed code (audit SEC-2).
  await signInWithCode(page, admin, /\/admin/);
  await page.goto("/admin/cms/people");
  await page.getByRole("button", { name: "Add person" }).click();
  await page.getByLabel("Email of their Markyos account").fill(writer.email);
  await page.getByRole("checkbox", { name: "Blog" }).check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(writer.email)).toBeVisible();

  const context = await browser.newContext();
  const editor = await context.newPage();
  await signIn(editor, writer);
  // How a writer finds the area: the account menu, not a typed address.
  await editor.getByRole("button", { name: "Account" }).click();
  await editor.getByRole("link", { name: "Website content" }).click();
  await editor.waitForURL(/\/admin\/cms$/);
  const nav = editor.getByRole("navigation", { name: "Admin" });
  // The sections are tabs across the CMS page (Stitch f4).
  const tabs = editor.getByRole("navigation", { name: "Section screens" });
  await expect(tabs.getByRole("link", { name: "Blog" })).toBeVisible();
  await expect(tabs.getByRole("link", { name: "Guides" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Help Center" })).toHaveCount(0);
  // The platform part of the admin area isn't theirs.
  await expect(nav.getByRole("link", { name: "Users" })).toHaveCount(0);

  await editor.getByRole("button", { name: "New article" }).click();
  await editor.getByLabel("English title").fill(`Notes ${Date.now()}`);
  await editor.getByRole("button", { name: "Create" }).click();
  await editor.waitForURL(/\/admin\/cms\/articles\//);
  await expect(editor.getByRole("button", { name: "Save" })).toBeVisible();
  await expect(editor.getByRole("button", { name: "Publish", exact: true })).toHaveCount(0);
  await expect(editor.getByRole("button", { name: "Delete" })).toHaveCount(0);

  await editor.goto("/admin/cms/people");
  await expect(editor.getByRole("button", { name: "Add person" })).toHaveCount(0);
  await context.close();
});

/**
 * The content manager role: a platform admin gives it on the account page,
 * and that person then starts in the CMS with every section and its
 * settings, and never sees the platform's dashboard or users.
 */
test("a content manager runs the CMS and nothing else of the admin area", async ({ page, browser }) => {
  const admin = await newStudio("Abdullah");
  const manager = await newStudio("Omar Aziz");
  djangoShell(`from apps.accounts.models import User; u=User.objects.get(email=${JSON.stringify(admin.email)}); u.role=User.Role.ADMIN; u.save()`);
  const id = djangoShell(`from apps.accounts.models import User; print(User.objects.get(email=${JSON.stringify(manager.email)}).pk)`);

  // Admins and content managers always get the emailed code (audit SEC-2).
  await signInWithCode(page, admin, /\/admin/);
  await page.goto(`/admin/users/${id}`);
  await page.getByRole("button", { name: "Change role" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: /^Content manager/ }).check();
  await dialog.getByRole("button", { name: "Change role" }).click();
  await expect(page.getByText("Content manager", { exact: true }).first()).toBeVisible();

  const context = await browser.newContext();
  const cms = await context.newPage();
  // Admins and content managers always get the emailed code (audit SEC-2).
  await signInWithCode(cms, manager, /\/admin\/cms$/);
  const nav = cms.getByRole("navigation", { name: "Admin" });
  const tabs = cms.getByRole("navigation", { name: "Section screens" });
  for (const [row, names] of [
    ["Website content", ["Blog", "Guides"]],
    ["Help Center", ["Help articles", "Help categories"]],
    ["CMS settings", ["Sign-ups", "Messages", "Redirects", "CMS people"]],
  ] as const) {
    await nav.getByRole("link", { name: row }).click();
    for (const name of names) await expect(tabs.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(nav.getByRole("link", { name: "Media library" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Analytics and visits" })).toBeVisible();
  await cms.goto("/admin/cms");
  await expect(nav.getByRole("link", { name: "Users" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await expect(cms.getByRole("button", { name: "New article" })).toBeVisible();

  // The platform's screens send them back to the CMS.
  await cms.goto("/admin/users");
  await cms.waitForURL(/\/admin\/cms$/);
  await context.close();
});
