import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api/client";

let uploads = 0;
vi.mock("@/lib/api/client", () => ({
  ApiError: class ApiError extends Error {},
  api: vi.fn(async () => ({ url: `https://files.example/brands/${++uploads}.png` })),
}));

const { forgetFiles, inlineFiles, withFileUrls } = await import("./serverFiles");
const LOGO = "data:image/png;base64,iVBORw0KGgo=";
const upload = () => withFileUrls({ logo: LOGO }, () => "");

describe("remembered uploads", () => {
  beforeEach(() => {
    uploads = 0;
    vi.mocked(api).mockClear();
    forgetFiles();
  });

  it("uploads a file once while its brand lives", async () => {
    expect(await upload()).toEqual(await upload());
    expect(api).toHaveBeenCalledTimes(1);
  });

  it("uploads the same file again once a brand was deleted", async () => {
    const first = await upload();
    forgetFiles();
    expect(await upload()).not.toEqual(first);
    expect(api).toHaveBeenCalledTimes(2);
  });

  it("no longer stands in for an erased file", async () => {
    const { logo } = await upload();
    expect(await inlineFiles(logo, "https://files.example/")).toBe(LOGO);
    forgetFiles();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false })));
    expect(await inlineFiles(logo, "https://files.example/")).toBe(logo);
    vi.unstubAllGlobals();
  });
});
