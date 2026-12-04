import { afterEach, describe, expect, it, vi } from "vitest";
import { clearHostCache, hostOf, isAppHost, isPublicFile, redirectFor, slugForHost } from "./custom-host";

afterEach(() => {
  clearHostCache();
  vi.unstubAllGlobals();
});

describe("custom hosts", () => {
  it("reads the host without its port or case", () => {
    expect(hostOf("Guide.Client.com:443")).toBe("guide.client.com");
    expect(hostOf(null)).toBe("");
  });
  it("never looks up the app's own hosts or previews", () => {
    expect(isAppHost("app.markyos.com")).toBe(true);
    expect(isAppHost("markyos-git-x.vercel.app")).toBe(true);
    expect(isAppHost("localhost")).toBe(true);
    expect(isAppHost("guide.client.com")).toBe(false);
    // A staging test domain under markyos.com is a custom host.
    expect(isAppHost("guide-test.markyos.com")).toBe(false);
  });
  it("serves only the brand's own site, and redirects everything else to it", () => {
    expect(redirectFor("sahara", "/v/sahara")).toBeNull();
    expect(redirectFor("sahara", "/v/sahara/p/colour")).toBeNull();
    expect(redirectFor("sahara", "/")).toBe("/v/sahara");
    expect(redirectFor("sahara", "/p/colour")).toBe("/v/sahara/p/colour");
    expect(redirectFor("sahara", "/login")).toBe("/v/sahara");
    // Another brand's site is never served on this domain.
    expect(redirectFor("sahara", "/v/nakhla")).toBe("/v/sahara");
    expect(redirectFor("sahara", "/v/sahara-x")).toBe("/v/sahara");
  });
  it("asks the backend once a minute per host", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () => new Response(JSON.stringify({ slug: "sahara" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await slugForHost("guide.client.com", "https://api.test/api/v1", 0, "")).toBe("sahara");
    expect(await slugForHost("guide.client.com", "https://api.test/api/v1", 30_000, "")).toBe("sahara");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.test/api/v1/public/domains/guide.client.com/");
  });
  it("lets only real public files through, never a page dressed as one", () => {
    expect(isPublicFile("/fonts/inter.woff2")).toBe(true);
    expect(isPublicFile("/markyos-mark.svg")).toBe(true);
    expect(isPublicFile("/v/other-brand/p/x.png")).toBe(false);
    expect(isPublicFile("/admin/users/1.png")).toBe(false);
  });
  it("keeps the last good answer when the backend errors, and doesn't cache the error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ slug: "sahara" }), { status: 200 })));
    expect(await slugForHost("guide.client.com", "https://api.test/api/v1", 0, "")).toBe("sahara");
    const failing = vi.fn(async () => new Response("", { status: 429 }));
    vi.stubGlobal("fetch", failing);
    expect(await slugForHost("guide.client.com", "https://api.test/api/v1", 120_000, "")).toBe("sahara");
    expect(await slugForHost("guide.client.com", "https://api.test/api/v1", 121_000, "")).toBe("sahara");
    expect(failing).toHaveBeenCalledTimes(2);
  });
  it("sends the lookup key when it has one", async () => {
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () => new Response("", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    await slugForHost("a.client.com", "https://api.test/api/v1", 0, "k");
    expect((fetchMock.mock.calls[0][1]?.headers as Record<string, string>)["X-Domain-Lookup-Key"]).toBe("k");
  });
  it("treats an unknown host as no site", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 404 })));
    expect(await slugForHost("nope.com", "https://api.test/api/v1", 0, "")).toBeNull();
  });
});
