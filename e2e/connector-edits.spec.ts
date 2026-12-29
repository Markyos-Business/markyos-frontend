import { createHash, randomBytes } from "node:crypto";
import type { Browser, Page } from "@playwright/test";
import { API, call, expect, newBrand, newStudio, signIn, test, type Studio } from "./fixtures";

/**
 * Changing the brand through the AI Connector, with the person's say
 * (ticket 14 Dec 2026). The test plays an editor's AI app over plain HTTP
 * (sign in, allow, call MCP) and the people in the browser: the change waits
 * in Drafts with what the field says now, is saved only when accepted, and
 * survives a reload without touching other fields. The tool can withdraw a
 * proposal, and a viewer's connection only reads.
 */
const CALLBACK = "http://localhost:3999/callback";
const b64url = (b: Buffer) => b.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function connectAs(page: Page, who: Studio, brandName: string, role: string): Promise<string> {
  const reg = await fetch(`${API}/oauth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_name: "Claude", redirect_uris: [CALLBACK] }),
  }).then((r) => r.json());
  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  const params = new URLSearchParams({ response_type: "code", client_id: reg.client_id, redirect_uri: CALLBACK, code_challenge: challenge, code_challenge_method: "S256", state: "s" });
  const res = await fetch(`${API}/oauth/authorize/?${params}`, { redirect: "manual" });
  const requestId = new URL(res.headers.get("location")!).searchParams.get("request")!;
  let returned = "";
  await page.route("http://localhost:3999/**", (route) => {
    returned = route.request().url();
    return route.fulfill({ status: 200, contentType: "text/html", body: "<p>Back in the AI app</p>" });
  });
  await signIn(page, who);
  await page.goto(`/connect/ai?request=${requestId}`);
  const consent = page.locator("[data-connect-ai]");
  await expect(consent.getByText(brandName)).toBeVisible();
  await expect(consent.getByText(role)).toBeVisible();
  await consent.getByRole("button", { name: "Allow" }).click();
  await expect(page.getByText("Back in the AI app")).toBeVisible();
  const code = new URL(returned).searchParams.get("code")!;
  const tokens = await fetch(`${API}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, code_verifier: verifier, client_id: reg.client_id, redirect_uri: CALLBACK }),
  }).then((r) => r.json());
  return tokens.access_token as string;
}

async function tool(token: string, name: string, args: object) {
  const res = await fetch(`${API}/mcp/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  });
  expect(res.status).toBe(200);
  return (await res.json()).result;
}

async function brandWithTeam() {
  const owner = await newStudio("Omar Aziz", { trial: true });
  const editor = await newStudio("Nour Haddad");
  const viewer = await newStudio("Karim Saleh");
  const brand = await newBrand(owner, "Sahara Tea");
  const stored = await call(`/brands/${brand.id}/`, { token: owner.token });
  await call(`/brands/${brand.id}/`, {
    method: "PUT",
    token: owner.token,
    body: {
      version: stored.version,
      data: {
        ...stored.data,
        strategy: { ...stored.data.strategy, purpose: "Make tea a ritual on long drives.", mission: "Sell good tea." },
        team: [
          ...stored.data.team,
          { id: "ed", name: editor.name, email: editor.email, role: "editor" },
          { id: "vi", name: viewer.name, email: viewer.email, role: "viewer" },
        ],
      },
    },
  });
  return { owner, editor, viewer, brand };
}

async function newPage(browser: Browser) {
  return (await browser.newContext()).newPage();
}

test("an editor's AI tool proposes a change; it's saved only once accepted, and stays", async ({ page }) => {
  const { owner, editor, brand } = await brandWithTeam();
  const strategyNow = async () => (await call(`/brands/${brand.id}/`, { token: owner.token })).data.strategy;
  const before = await strategyNow();
  const token = await connectAs(page, editor, "Sahara Tea", "Editor · can propose changes");

  const proposed = await tool(token, "propose_strategy_edit", {
    field: "mission",
    language: "en",
    text: "Brew a better cup for every road trip in the Gulf.",
    reason: "Names who it's for.",
  });
  expect(proposed.isError).toBe(false);
  expect(proposed.structuredContent).toMatchObject({ brand: "Sahara Tea", field: "mission", before: "Sell good tea.", after: "Brew a better cup for every road trip in the Gulf." });

  // Not saved yet.
  expect((await strategyNow()).mission).toBe("Sell good tea.");

  // The review shows the brand's text now, the new text and why.
  await page.goto(`/w/${brand.slug}/drafts`);
  const card = page.locator("article").filter({ has: page.locator("[data-field-change]") });
  await expect(card).toContainText("AI Connector");
  await expect(card.locator("[data-field-change]")).toContainText("Sell good tea.");
  await expect(card.locator("[data-field-change]")).toContainText("Brew a better cup for every road trip in the Gulf.");
  await expect(card).toContainText("Names who it's for.");
  await card.getByRole("button", { name: /^Approve and add/ }).click();
  await page.getByRole("button", { name: "Replace it" }).click();
  await expect(page.getByText(/Accepted into/)).toBeVisible();

  // Saved on the server, and every other field is as it was.
  await expect.poll(async () => (await strategyNow()).mission).toBe("Brew a better cup for every road trip in the Gulf.");
  const after = await strategyNow();
  // What had a value is unchanged; the app only fills in empty defaults
  // (empty text and lists, the default "Notes" column) when it saves.
  for (const key of Object.keys(before).filter((k) => k !== "mission")) expect(after[key]).toEqual(before[key]);
  for (const key of Object.keys(after).filter((k) => !(k in before) && k !== "competitorColumns")) {
    const v = after[key];
    expect(v === "" || (Array.isArray(v) && v.length === 0), key).toBe(true);
  }
  // And after a reload, the Strategy page shows it.
  await page.goto(`/w/${brand.slug}/strategy`);
  await page.reload();
  await page.getByText("Vision & mission", { exact: true }).first().click();
  await expect(page.getByText("Brew a better cup for every road trip in the Gulf.").first()).toBeVisible();
});

test("the tool withdraws a waiting proposal, and a viewer's tool only reads", async ({ page, browser }) => {
  const { editor, viewer, brand } = await brandWithTeam();
  const token = await connectAs(page, editor, "Sahara Tea", "Editor · can propose changes");
  const proposed = await tool(token, "propose_strategy_edit", { field: "vision", language: "ar", text: "شاي جيد في كل طريق." });
  const cancelled = await tool(token, "cancel_strategy_edit", { draftId: proposed.structuredContent.draftId });
  expect(cancelled.structuredContent).toEqual({ cancelled: true, draftId: proposed.structuredContent.draftId });
  await page.goto(`/w/${brand.slug}/drafts`);
  await expect(page.locator("[data-field-change]")).toHaveCount(0);
  await page.getByRole("tab", { name: /Decided/ }).click();
  await page.getByRole("button", { name: "Details", exact: true }).click();
  await expect(page.locator("[data-field-change]")).toContainText("Withdrawn by the AI tool.");

  const viewerPage = await newPage(browser);
  const viewerToken = await connectAs(viewerPage, viewer, "Sahara Tea", "Viewer · read only");
  const read = await tool(viewerToken, "get_brand_overview", {});
  expect(read.isError).toBe(false);
  const refused = await tool(viewerToken, "propose_strategy_edit", { field: "mission", language: "en", text: "Anything." });
  expect(refused.isError).toBe(true);
  expect(refused.content[0].text).toContain("read-only");
});
