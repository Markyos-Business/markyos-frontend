import { describe, expect, it } from "vitest";
import { askCopy } from "./ask-copy";

const keys = (o: object): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v).map((c) => `${k}.${c}`) : [k]));

describe("askCopy", () => {
  it("has the same words in English and Arabic", () => {
    expect(keys(askCopy(true))).toEqual(keys(askCopy(false)));
  });
  it("counts what's left in both languages", () => {
    expect(askCopy(false).left(19, 20)).toBe("19 of 20 questions left this month");
    expect(askCopy(true).left(19, 20)).toContain("19");
  });
});
