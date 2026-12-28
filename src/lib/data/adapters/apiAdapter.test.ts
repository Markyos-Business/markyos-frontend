import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "@/lib/api/client";
import type { AppState, Workspace } from "../../../types";
import { buildInitialWorkspaces } from "../mockData";

const calls: { path: string; method?: string }[] = [];

vi.mock("@/lib/api/client", () => {
  class ApiError extends Error {
    constructor(message: string, public status: number, public fields = {}, public data: unknown = null) {
      super(message);
    }
  }
  return {
    ApiError,
    api: vi.fn(async (path: string, options: { method?: string; body?: { data: Workspace } } = {}) => {
      calls.push({ path, method: options.method });
      const data = options.body?.data;
      return { id: data?.id, slug: data?.slug, version: 2, data, fileBase: "" };
    }),
  };
});

const { createApiAdapter } = await import("./apiAdapter");

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() { return items.size; },
    clear: () => items.clear(),
    getItem: (k) => items.get(k) ?? null,
    key: (i) => [...items.keys()][i] ?? null,
    removeItem: (k) => void items.delete(k),
    setItem: (k, v) => void items.set(k, String(v)),
  };
}

function signedInState(): AppState {
  const brand = { ...buildInitialWorkspaces()[0], ownerAccountId: "acc-nour" };
  return {
    session: { accountId: "acc-nour", name: "Nour Haddad", email: "nour@studio.sa", startedAt: 0, remember: true },
    accounts: [],
    resets: [],
    workspaces: [brand],
    auditLog: [],
    sso: { enabled: false, provider: "", domain: "" },
  } as AppState;
}

const noop = () => undefined;
const adapter = () =>
  createApiAdapter({ onServerCopy: noop, onRefused: noop, onLost: noop, onBilling: noop });

describe("endSession", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  it("sends the edit still waiting before the session ends", async () => {
    const repo = adapter();
    await repo.save(signedInState());
    // Signed out before the one-second autosave fired.
    await repo.endSession();
    expect(calls).toEqual([{ path: "/brands/", method: "POST" }]);
  });

  it("forgets what was synced, so nothing is sent for the last account", async () => {
    vi.useFakeTimers();
    try {
      const repo = adapter();
      await repo.save(signedInState());
      await repo.endSession();
      calls.length = 0;
      // The pending timer was cleared: nothing goes out after sign-out.
      await vi.advanceTimersByTimeAsync(10_000);
      expect(calls).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});


describe("a demo brand", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  const demoState = () => {
    const state = signedInState();
    return { ...state, workspaces: state.workspaces.map((w) => ({ ...w, id: "demo-1", isDemo: true })) };
  };

  it("is never created from this browser's copy, so a deleted one stays deleted", async () => {
    const repo = adapter();
    await repo.save(demoState());
    await repo.endSession();
    expect(calls).toEqual([]);
  });

  it("is deleted once, and nothing is saved after", async () => {
    const repo = adapter();
    const state = demoState();
    const [ws] = state.workspaces;
    vi.mocked(api).mockResolvedValueOnce({ id: ws.id, slug: ws.slug, version: 1, data: ws, fileBase: "" });
    await repo.openDemo(state);
    await repo.save(state);
    calls.length = 0;
    await repo.deleteBrand("demo-1");
    await repo.endSession();
    expect(calls).toEqual([{ path: "/brands/demo-1/", method: "DELETE" }]);
  });

  it("counts as deleted when the server no longer has it", async () => {
    vi.mocked(api).mockRejectedValueOnce(new ApiError("Not found.", 404, {}, { detail: "Not found." }));
    await expect(adapter().deleteBrand("demo-1")).resolves.toBeUndefined();
    vi.mocked(api).mockRejectedValueOnce(new ApiError("down", 503));
    await expect(adapter().deleteBrand("demo-1")).rejects.toThrow("down");
  });
});

describe("a brand deleted for good", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  const watched = () => {
    const onLost = vi.fn();
    const onRefused = vi.fn();
    return { onLost, onRefused, repo: createApiAdapter({ onServerCopy: noop, onRefused, onLost, onBilling: noop }) };
  };

  it("isn't created again by a browser that still holds it", async () => {
    const { repo, onLost, onRefused } = watched();
    const state = signedInState();
    vi.mocked(api).mockRejectedValueOnce(new ApiError("This brand was deleted.", 410, {}, { code: "brand_deleted" }));
    await repo.save(state);
    await repo.endSession();
    expect(onLost).toHaveBeenCalledWith(state.workspaces[0], true);
    expect(onRefused).not.toHaveBeenCalled();
  });

  it("leaves its owner's screen when a save finds it gone", async () => {
    vi.useFakeTimers();
    try {
      const { repo, onLost, onRefused } = watched();
      const state = signedInState();
      const [ws] = state.workspaces;
      await repo.save(state);
      await vi.advanceTimersByTimeAsync(1000);
      const edited = { ...state, workspaces: [{ ...ws, name: "Edited" }] };
      vi.mocked(api).mockRejectedValueOnce(new ApiError("Not found.", 404, {}, { detail: "Not found." }));
      await repo.save(edited);
      await vi.advanceTimersByTimeAsync(1000);
      expect(onLost).toHaveBeenCalledWith(edited.workspaces[0], true);
      expect(onRefused).not.toHaveBeenCalled();
      // And it isn't created again from what this browser held.
      calls.length = 0;
      await vi.advanceTimersByTimeAsync(5000);
      await repo.endSession();
      expect(calls).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  // The host's own 404s while the API is being deployed: a page, or Railway's JSON.
  it.each([null, { status: "error", code: 404, message: "Application not found" }])("keeps the brand and its edits when a 404 isn't the API's (%j)", async (body) => {
    vi.useFakeTimers();
    try {
      const { repo, onLost, onRefused } = watched();
      const state = signedInState();
      await repo.save(state);
      await vi.advanceTimersByTimeAsync(1000);
      calls.length = 0;
      vi.mocked(api).mockRejectedValueOnce(new ApiError("Something went wrong.", 404, {}, body));
      await repo.save({ ...state, workspaces: [{ ...state.workspaces[0], name: "Edited" }] });
      await vi.advanceTimersByTimeAsync(1000);
      expect(calls).toEqual([]);
      // Sent again on its own once the API is back.
      await vi.advanceTimersByTimeAsync(60_000);
      expect(calls).toEqual([{ path: `/brands/${state.workspaces[0].id}/`, method: "PUT" }]);
      expect(onLost).not.toHaveBeenCalled();
      expect(onRefused).not.toHaveBeenCalled();
      await repo.endSession();
    } finally {
      vi.useRealTimers();
    }
  });

  it("isn't called deleted on a 404 that isn't the API's", async () => {
    vi.mocked(api).mockRejectedValueOnce(new ApiError("Something went wrong.", 404));
    await expect(watched().repo.deleteBrand("b1")).rejects.toThrow("Something went wrong.");
  });

  it("stays when the server refuses the delete", async () => {
    const { repo } = watched();
    const refusal = new ApiError("Cancel the subscription.", 400, {}, { code: "subscription_active" });
    vi.mocked(api).mockRejectedValueOnce(refusal);
    await expect(repo.deleteBrand("b1")).rejects.toBe(refusal);
  });
});

describe("rejected creates", () => {
  it("retries a corrected brand as a create and reports the refusal", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
    const onRefused = vi.fn();
    const repo = createApiAdapter({ onServerCopy: noop, onRefused, onLost: noop, onBilling: noop });
    const state = signedInState();
    const start = calls.length;
    vi.mocked(api).mockRejectedValueOnce(new ApiError("Invalid slug", 400));
    const log = vi.spyOn(console, "error").mockImplementation(noop);
    try {
      await repo.save(state);
      await vi.advanceTimersByTimeAsync(1000);
      expect(onRefused).toHaveBeenCalledWith(state.workspaces[0], expect.objectContaining({ message: "Invalid slug" }));
      await repo.save(state);
      await vi.advanceTimersByTimeAsync(1000);
      expect(calls.length).toBe(start);
      await repo.save({ ...state, workspaces: [{ ...state.workspaces[0], slug: "corrected" }] });
      await vi.advanceTimersByTimeAsync(1000);
      expect(calls.slice(start)).toEqual([{ path: "/brands/", method: "POST" }]);
      await repo.endSession();
    } finally {
      log.mockRestore();
      vi.useRealTimers();
    }
  });
});

describe("publishSite", () => {
  const brandId = () => signedInState().workspaces[0].id;
  const publishPath = () => `/brands/${encodeURIComponent(brandId())}/publish/`;

  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  it("sends the waiting edit first, then publishes the version it was given", async () => {
    const onServerCopy = vi.fn();
    const repo = createApiAdapter({ onServerCopy, onRefused: noop, onLost: noop, onBilling: noop });
    const state = signedInState();
    await repo.save(state);
    vi.mocked(api).mockClear();

    const brand = state.workspaces[0];
    vi.mocked(api)
      .mockImplementationOnce(async (path) => {
        calls.push({ path, method: "POST" });
        return { id: brand.id, slug: brand.slug, version: 2, data: brand, fileBase: "" };
      })
      .mockImplementationOnce(async (path, options) => {
        calls.push({ path, method: options?.method });
        return { id: brand.id, slug: brand.slug, version: 3, data: brand, fileBase: "" };
      });

    expect(await repo.publishSite(brand.id, true)).toEqual({ ok: true });
    expect(calls).toEqual([
      { path: "/brands/", method: "POST" },
      { path: publishPath(), method: "POST" },
    ]);
    expect(vi.mocked(api).mock.calls[1][1]).toMatchObject({ method: "POST", body: { version: 2 } });
    expect(onServerCopy).toHaveBeenCalledTimes(1);
    await repo.endSession();
  });

  it("reports an older server, so the caller can use the old path", async () => {
    const repo = adapter();
    const state = signedInState();
    await repo.save(state);
    await repo.publishSite(brandId(), true).catch(() => undefined); // creates it first
    vi.mocked(api).mockRejectedValueOnce(new ApiError("Not found", 404));
    expect(await repo.publishSite(brandId(), false)).toMatchObject({ ok: false, unsupported: true });
    await repo.endSession();
  });

  it("takes the newer copy when someone saved in between", async () => {
    const onServerCopy = vi.fn();
    const repo = createApiAdapter({ onServerCopy, onRefused: noop, onLost: noop, onBilling: noop });
    const state = signedInState();
    await repo.save(state);
    const brand = state.workspaces[0];
    const current = { id: brand.id, slug: brand.slug, version: 5, data: { ...brand, name: "Newer" }, fileBase: "" };
    vi.mocked(api)
      // The waiting create goes through; the publish finds a newer version.
      .mockImplementationOnce(async () => ({ id: brand.id, slug: brand.slug, version: 2, data: brand, fileBase: "" }))
      .mockRejectedValueOnce(new ApiError("Changed", 409, {}, { current }));
    const result = await repo.publishSite(brand.id, true);
    expect(result).toMatchObject({ ok: false });
    expect(onServerCopy).toHaveBeenCalledWith(expect.objectContaining({ name: "Newer" }), brand.slug);
    await repo.endSession();
  });
});

describe("publishSite refusals (the first guideline site is free, 25 Nov 2026)", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  async function refusedWith(error: ApiError) {
    const repo = adapter();
    const state = signedInState();
    await repo.save(state);
    const brand = state.workspaces[0];
    vi.mocked(api)
      .mockImplementationOnce(async () => ({ id: brand.id, slug: brand.slug, version: 2, data: brand, fileBase: "" }))
      .mockRejectedValueOnce(error);
    const result = await repo.publishSite(brand.id, true);
    await repo.endSession();
    return result;
  }

  it("names the brand holding the free site when the server refuses with free_site_in_use", async () => {
    const result = await refusedWith(
      new ApiError("Your free site is in use.", 402, {}, { detail: "Your free site is in use.", code: "free_site_in_use", freeSiteBrand: { id: "b-wadi", name: "Wadi Rum Coffee" } }),
    );
    expect(result).toMatchObject({ ok: false, freeSiteInUse: true, planRequired: true, freeSiteBrand: { id: "b-wadi", name: "Wadi Rum Coffee" } });
  });

  it("still reports free_site_in_use when the server names no brand", async () => {
    const result = await refusedWith(new ApiError("Your free site is in use.", 402, {}, { code: "free_site_in_use" }));
    expect(result).toMatchObject({ ok: false, freeSiteInUse: true, freeSiteBrand: null });
  });

  it("keeps plan_required as before, without the free-site flag", async () => {
    const result = await refusedWith(new ApiError("Publishing needs a paid plan.", 402, {}, { code: "plan_required" }));
    expect(result).toMatchObject({ ok: false, planRequired: true });
    expect(result).not.toHaveProperty("freeSiteInUse");
  });

  it("reports an editor's refused free-site claim as owner-only, not as an upgrade", async () => {
    const result = await refusedWith(
      new ApiError("Only the brand's owner can publish it as the account's free site.", 403, {}, { code: "free_site_owner_only" }),
    );
    expect(result).toMatchObject({ ok: false, ownerOnly: true });
    expect(result).not.toHaveProperty("planRequired");
  });
});

describe("voteOnCard", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  it("votes and takes back a vote on the card's own endpoint", async () => {
    const repo = adapter();
    vi.mocked(api)
      .mockResolvedValueOnce({ itemId: "card-1", votes: ["Nour Haddad"] })
      .mockResolvedValueOnce({ itemId: "card-1", votes: [] });
    expect(await repo.voteOnCard("b1", "card-1", true)).toEqual({ ok: true, votes: ["Nour Haddad"] });
    expect(await repo.voteOnCard("b1", "card-1", false)).toEqual({ ok: true, votes: [] });
    expect(vi.mocked(api).mock.calls.slice(-2).map(([path, options]) => [path, options?.method])).toEqual([
      ["/brands/b1/moodboard/votes/card-1/", "PUT"],
      ["/brands/b1/moodboard/votes/card-1/", "DELETE"],
    ]);
  });

  it("reports an older server", async () => {
    vi.mocked(api).mockRejectedValueOnce(new ApiError("Not found", 404));
    expect(await adapter().voteOnCard("b1", "card-1", true)).toMatchObject({ ok: false, unsupported: true });
  });

  it("a changed vote alone doesn't send the whole brand", async () => {
    vi.useFakeTimers();
    try {
      const repo = adapter();
      const state = signedInState();
      const brand = {
        ...state.workspaces[0],
        moodboards: [{ id: "m1", title: "B", createdAt: 0, zones: [{ id: "z1", kind: "mood", title: "", arTitle: "", order: "a", items: [{ id: "card-1", kind: "note", order: "a", size: "m", votes: [] }] }] }],
      } as unknown as Workspace;
      await repo.save({ ...state, workspaces: [brand] });
      await vi.advanceTimersByTimeAsync(1000);
      calls.length = 0;
      const voted = { ...brand, moodboards: brand.moodboards.map((b) => ({ ...b, zones: b.zones.map((z) => ({ ...z, items: z.items.map((i) => ({ ...i, votes: ["Nour Haddad"] })) })) })) };
      await repo.save({ ...state, workspaces: [voted] });
      await vi.advanceTimersByTimeAsync(1000);
      expect(calls).toEqual([]);
      await repo.endSession();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("a save that lost the race", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  it("merges this tab's edit onto the other save and sends the merge on top", async () => {
    vi.useFakeTimers();
    const onServerCopy = vi.fn();
    const onConflict = vi.fn();
    const repo = createApiAdapter({ onServerCopy, onRefused: noop, onLost: noop, onBilling: noop, onConflict });
    const state = signedInState();
    const start = state.workspaces[0];
    // The server holds version 1, as this tab loaded it.
    vi.mocked(api).mockResolvedValueOnce([{ id: start.id, slug: start.slug, version: 1, data: start, fileBase: "" }]);
    const [loaded] = (await repo.pullWorkspaces(state))!;

    // This tab writes the purpose; another tab renamed the brand first (version 4).
    const ours = { ...loaded, strategy: { ...loaded.strategy, purpose: "Ours" } };
    const current = { id: start.id, slug: start.slug, version: 4, data: { ...loaded, name: "Renamed elsewhere" }, fileBase: "" };
    const puts: { version: number; data: Workspace }[] = [];
    vi.mocked(api)
      .mockRejectedValueOnce(new ApiError("Changed", 409, {}, { current }))
      .mockImplementationOnce(async (_path, options) => {
        const body = (options as { body: { version: number; data: Workspace } }).body;
        puts.push(body);
        return { id: start.id, slug: start.slug, version: 5, data: body.data, fileBase: "" };
      });

    await repo.save({ ...state, workspaces: [ours] });
    await vi.advanceTimersByTimeAsync(1100);
    await vi.advanceTimersByTimeAsync(100);

    expect(puts).toHaveLength(1);
    expect(puts[0].version).toBe(4);
    expect(puts[0].data.name).toBe("Renamed elsewhere");
    expect(puts[0].data.strategy.purpose).toBe("Ours");
    expect(onServerCopy).toHaveBeenCalledWith(expect.objectContaining({ name: "Renamed elsewhere" }), start.slug);
    expect(onConflict).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe("billing is the server's", () => {
  it("doesn't send a brand again when only its billing changed (review AM5)", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
    const repo = adapter();
    const state = signedInState();
    try {
      await repo.save(state);
      await vi.advanceTimersByTimeAsync(1000);
      const start = calls.length;
      const covered = { ...state.workspaces[0], billing: { plan: "subscription" as const, coveredBy: { accountType: "studio", interval: "month" as const, brandId: "b1", brandName: "Acme" } } };
      await repo.save({ ...state, workspaces: [covered] });
      await vi.advanceTimersByTimeAsync(1000);
      expect(calls.length).toBe(start);
      await repo.endSession();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("whenSaved (a hand-over is reported once the server answers)", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
  });

  /** The brand stored, then the same brand with its name changed: the edit waited on. */
  async function storedThenEdited(repo: ReturnType<typeof adapter>) {
    const state = signedInState();
    await repo.save(state);
    await vi.advanceTimersByTimeAsync(1000); // the create goes up
    const edited = { ...state, workspaces: [{ ...state.workspaces[0], name: "Handed over" }] };
    return { state, edited, brand: state.workspaces[0] };
  }

  it("resolves true once the edit is stored", async () => {
    vi.useFakeTimers();
    try {
      const repo = adapter();
      const { edited, brand } = await storedThenEdited(repo);
      const answer = repo.whenSaved(brand.id, (ws) => ws.name === "Handed over");
      await repo.save(edited);
      await vi.advanceTimersByTimeAsync(1000);
      await expect(answer).resolves.toBe(true);
      await repo.endSession();
    } finally {
      vi.useRealTimers();
    }
  });

  it("resolves false when the server refuses it, after reporting why", async () => {
    vi.useFakeTimers();
    const onRefused = vi.fn();
    const repo = createApiAdapter({ onServerCopy: noop, onRefused, onLost: noop, onBilling: noop });
    try {
      const { edited, brand } = await storedThenEdited(repo);
      vi.mocked(api)
        .mockRejectedValueOnce(new ApiError("Needs an account", 400, {}, { code: "owner_not_joined" }))
        .mockImplementationOnce(async () => ({ id: brand.id, slug: brand.slug, version: 3, data: brand, fileBase: "" }));
      const answer = repo.whenSaved(brand.id, (ws) => ws.name === "Handed over");
      await repo.save(edited);
      await vi.advanceTimersByTimeAsync(1000);
      await expect(answer).resolves.toBe(false);
      expect(onRefused).toHaveBeenCalledTimes(1);
      await repo.endSession();
    } finally {
      vi.useRealTimers();
    }
  });

  it("isn't answered by a save of other changes", async () => {
    vi.useFakeTimers();
    try {
      const repo = adapter();
      const { state, brand } = await storedThenEdited(repo);
      let settled = false;
      void repo.whenSaved(brand.id, (ws) => ws.name === "Handed over").then(() => (settled = true));
      await repo.save({ ...state, workspaces: [{ ...brand, name: "Something else" }] });
      await vi.advanceTimersByTimeAsync(1000);
      expect(settled).toBe(false);
      await repo.endSession();
    } finally {
      vi.useRealTimers();
    }
  });
});
