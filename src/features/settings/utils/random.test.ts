import { describe, expect, it } from "vitest";
import { randomPassword } from "./random";

describe("randomPassword", () => {
  it("is twelve readable characters", () => {
    const p = randomPassword();
    expect(p).toHaveLength(12);
    expect(p).toMatch(/^[a-km-zA-HJ-NP-Z2-9]+$/);
  });
  it("differs every time", () => {
    const seen = new Set(Array.from({ length: 200 }, () => randomPassword()));
    expect(seen.size).toBe(200);
  });
});
