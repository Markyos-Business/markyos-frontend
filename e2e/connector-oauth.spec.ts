import { createHash, randomBytes } from "node:crypto";
import { API, call, expect, newBrand, newStudio, signIn, test } from "./fixtures";

/**
 * "Connect with Markyos": the test plays the AI app (ChatGPT, Claude) with
 * plain HTTP — register, authorize, trade the code, call MCP — and the
 * brand owner in the browser, on the consent page and then in Settings.
 */
const CALLBACK = "http://localhost:3999/callback";
const origin = API.replace(/\/api\/v1\/?$/, "");
const b64url = (b: Buffer) => b.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function startSignIn() {
  const reg = await fetch(`${API}/oauth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_name: "Claude", redirect_uris: [CALLBACK] }),
  }).then((r) => r.json());
  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  const params = new URLSearchParams({
    response_type: "code",
    client_id: reg.client_id,
    redirect_uri: CALLBACK,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state: "e2e-state",
  });
  const res = await fetch(`${API}/oauth/authorize/?${params}`, { redirect: "manual" });
  const requestId = new URL(res.headers.get("location")!).searchParams.get("request")!;
  return { clientId: reg.client_id as string, verifier, requestId };
}

async function mcp(token: string, method: string, params: object = {}) {
  const res = await fetch(`${API}/mcp/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return { status: res.status, body: res.status === 200 ? await res.json() : null };
}

test("an AI app signs in, the owner allows it, it reads the brand, and disconnecting stops it", async ({ page }) => {
  // Discovery: no token is a 401 pointing at the server's metadata.
  const bare = await fetch(`${API}/mcp/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  expect(bare.status).toBe(401);
  expect(bare.headers.get("www-authenticate")).toContain("oauth-protected-resource");
  const meta = await fetch(`${origin}/.well-known/oauth-authorization-server`).then((r) => r.json());
  expect(meta.code_challenge_methods_supported).toEqual(["S256"]);

  const studio = await newStudio("Omar Aziz", { trial: true });
  const brand = await newBrand(studio, "Sahara Tea");
  const stored = await call(`/brands/${brand.id}/`, { token: studio.token });
  await call(`/brands/${brand.id}/`, { method: "PUT", token: studio.token, body: { version: stored.version, data: { ...stored.data, tagline: "Tea for the long road." } } });

  const { clientId, verifier, requestId } = await startSignIn();
  let returned = "";
  await page.route("http://localhost:3999/**", (route) => {
    returned = route.request().url();
    return route.fulfill({ status: 200, contentType: "text/html", body: "<p>Back in the AI app</p>" });
  });

  await signIn(page, studio);
  await page.goto(`/connect/ai?request=${requestId}`);
  const consent = page.locator("[data-connect-ai]");
  await expect(page.getByRole("heading", { name: "Connect localhost to Markyos" })).toBeVisible();
  await expect(page.getByText("you'll go back to localhost")).toBeVisible();
  // The app calls itself "Claude" but returns to localhost, not a known AI
  // app: it is named by its address, and the owner is warned.
  await expect(page.getByText("Unverified app.")).toBeVisible();
  await expect(consent.getByText("Sahara Tea")).toBeVisible();
  await consent.getByRole("button", { name: "Allow" }).click();
  await expect(page.getByText("Back in the AI app")).toBeVisible();

  const back = new URL(returned);
  expect(back.searchParams.get("state")).toBe("e2e-state");
  const tokens = await fetch(`${API}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code: back.searchParams.get("code")!, code_verifier: verifier, client_id: clientId, redirect_uri: CALLBACK }),
  }).then((r) => r.json());
  expect(tokens.token_type).toBe("Bearer");
  const read = await mcp(tokens.access_token, "tools/call", { name: "get_brand_overview", arguments: {} });
  expect(read.body.result.structuredContent.tagline.en).toBe("Tea for the long road.");

  // The owner sees the app and disconnects it.
  await page.goto(`/w/${brand.slug}/settings`);
  const apps = page.locator("[data-connected-apps]");
  await expect(page.locator("[data-connector-address]")).toHaveValue(/\/api\/v1\/mcp\/$/);
  await expect(apps.locator("[data-connected-app]")).toContainText("localhost");
  await apps.getByRole("button", { name: "localhost actions" }).click();
  await page.getByRole("menuitem", { name: "Disconnect" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Disconnect" }).click();
  await expect(apps.getByText("No apps connected yet.")).toBeVisible();
  expect((await mcp(tokens.access_token, "tools/list")).status).toBe(401);
});

test("denying sends the AI app away with nothing", async ({ page }) => {
  const studio = await newStudio("Omar Aziz", { trial: true });
  await newBrand(studio, "Sahara Tea");
  const { requestId } = await startSignIn();
  let returned = "";
  await page.route("http://localhost:3999/**", (route) => {
    returned = route.request().url();
    return route.fulfill({ status: 200, contentType: "text/html", body: "<p>Back in the AI app</p>" });
  });
  await signIn(page, studio);
  await page.goto(`/connect/ai?request=${requestId}`);
  await page.locator("[data-connect-ai]").getByRole("button", { name: "Deny" }).click();
  await expect(page.getByText("Back in the AI app")).toBeVisible();
  expect(new URL(returned).searchParams.get("error")).toBe("access_denied");
});

test("an owner with only free brands can't allow", async ({ page }) => {
  const studio = await newStudio("Omar Aziz");
  await newBrand(studio, "Sahara Tea");
  const { requestId } = await startSignIn();
  await signIn(page, studio);
  await page.goto(`/connect/ai?request=${requestId}`);
  await expect(page.getByText("None of your brands is on a paid plan or a trial")).toBeVisible();
  await expect(page.locator("[data-connect-ai]").getByRole("button", { name: "Allow" })).toBeDisabled();
});
