import { describe, expect, it } from "vitest";
import { pageKey } from "./page-key";

describe("pageKey", () => {
  it("names the brand page from the path", () => {
    expect(pageKey("/w/qahwa/strategy")).toBe("strategy");
    expect(pageKey("/w/qahwa/strategy/purpose")).toBe("strategy");
    expect(pageKey("/w/qahwa/visual-identity/colors")).toBe("identity");
    expect(pageKey("/w/qahwa/compliance")).toBe("check");
  });
  it("is empty off a known brand page", () => {
    expect(pageKey("/w/qahwa")).toBe("");
    expect(pageKey("/w/qahwa/unknown")).toBe("");
    expect(pageKey("/brands")).toBe("");
    expect(pageKey(null)).toBe("");
  });
});
