import { describe, expect, it } from "vitest";
import { nabeehCopy } from "./copy";

describe("nabeehCopy", () => {
  it("has the same words in both languages", () => {
    const en = nabeehCopy(false);
    const ar = nabeehCopy(true);
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
    expect(ar.starters.map((s) => s.key)).toEqual(en.starters.map((s) => s.key));
    for (const [key, value] of Object.entries(ar)) {
      if (typeof value === "string") expect(value, key).not.toBe("");
    }
  });
  it("names the brand in the greeting", () => {
    expect(nabeehCopy(false).greeting("Qahwa")).toContain("Qahwa");
    expect(nabeehCopy(true).greeting("قهوة")).toContain("قهوة");
  });
});
