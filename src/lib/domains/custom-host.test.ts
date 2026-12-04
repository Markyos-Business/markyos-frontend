import { afterEach, describe, expect, it, vi } from "vitest";
import { clearHostCache, hostOf, isAppHost, redirectFor, slugForHost } from "./custom-host";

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
    expect(await slugForHost("guide.client.com", "https://api.test/api/v1", 0)).toBe("sahara");
    expect(await slugForHost("guide.client.com", "https://api.test/api/v1", 30_000)).toBe("sahara");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.test/api/v1/public/domains/guide.client.com/");
  });
  it("treats an unknown host as no site", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 404 })));
    expect(await slugForHost("nope.com", "https://api.test/api/v1", 0)).toBeNull();
  });
});
