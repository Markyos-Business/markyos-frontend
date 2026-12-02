import { describe, expect, it } from "vitest";
import { toneCopy } from "./tone-copy";

const keys = (o: object): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v).map((c) => `${k}.${c}`) : [k]));

describe("toneCopy", () => {
  it("has the same words in English and Arabic", () => {
    expect(keys(toneCopy(true))).toEqual(keys(toneCopy(false)));
  });
  it("counts what's left in both languages", () => {
    expect(toneCopy(false).left(24, 25)).toBe("24 of 25 checks left this month");
    expect(toneCopy(true).left(24, 25)).toContain("24");
  });
});
