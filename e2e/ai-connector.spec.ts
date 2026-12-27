import { call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * The AI Connector in brand Settings: the owner makes a secret link, an AI
 * tool reads the brand through it over MCP, and revoking it stops it. The
 * test plays the AI tool with plain HTTP calls to the link shown on screen.
 */
async function mcp(url: string, method: string, params: object = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return { status: res.status, body: res.status === 200 ? await res.json() : null };
}

test("the owner makes a link, an AI tool reads the brand, and revoking stops it", async ({ page }) => {
  const studio = await newStudio("Omar Aziz", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: { version: stored.version, data: { ...stored.data, tagline: "Tea for the long road.", strategy: { ...stored.data.strategy, purpose: "Make tea a ritual on long drives." } } },
  });
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  const section = page.locator("[data-secret-links]");
  await section.getByRole("button", { name: "New link" }).click();
  await section.getByLabel("Link name").fill("Marketing team's ChatGPT");
  await section.getByRole("button", { name: "Create link" }).click();
  await expect(section.getByText("won't be shown again")).toBeVisible();
  const url = (await section.locator("[data-connector-url]").textContent())!.trim();
  expect(url).toMatch(/\/api\/v1\/mcp\/mk_[\w-]+\/$/);
  await expect(section.locator("[data-connector-link]")).toContainText("Marketing team's ChatGPT");
  await expect(section.locator("[data-connector-link]")).toContainText(`…${url.replace(/\/$/, "").slice(-4)}`);

  // The AI tool's side.
  const init = await mcp(url, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "e2e" } });
  expect(init.body.result.serverInfo.name).toBe("Markyos");
  const tools = await mcp(url, "tools/list");
  expect(tools.body.result.tools.map((t: { name: string }) => t.name)).toEqual(["get_brand_overview", "get_voice_and_terms", "get_visual_identity", "fill_strategy", "propose_strategy_edit", "cancel_strategy_edit"]);
  const read = await mcp(url, "tools/call", { name: "get_brand_overview", arguments: {} });
  expect(read.body.result.structuredContent.brand).toBe("Sahara Tea");
  expect(read.body.result.structuredContent.tagline.en).toBe("Tea for the long road.");

  // Leaving and coming back never shows the address again.
  await page.reload();
  await expect(section.locator("[data-connector-url]")).toHaveCount(0);

  await section.getByRole("button", { name: /Marketing team's ChatGPT actions/ }).click();
  await page.getByRole("menuitem", { name: "Revoke" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Revoke" }).click();
  await expect(section.getByText("No links yet.")).toBeVisible();
  expect((await mcp(url, "tools/list")).status).toBe(404);
});

test("free plans see that the connector is on paid plans", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  const brand = await newBrand(studio, "Sahara Tea");
  await signIn(page, studio);
  await page.goto(`/w/${brand.slug}/settings`);
  const section = page.locator("[data-ai-connector]");
  await expect(section.getByText("The AI Connector is on paid plans.")).toBeVisible();
  await expect(section.getByRole("button", { name: "Create link" })).toHaveCount(0);
});

test("only the owner sees the connector", async ({ page }) => {
  const studio = await newStudio("Omar Aziz", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  const viewer = await newStudio("Nour Haddad");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: studio.token,
    body: { version: stored.version, data: { ...stored.data, team: [...stored.data.team, { id: "v1", name: "Nour Haddad", email: viewer.email, role: "viewer" }] } },
  });
  await signIn(page, viewer);
  await page.goto(`/w/${brand.slug}/settings`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-ai-connector]")).toHaveCount(0);
});
