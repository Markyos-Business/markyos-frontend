import { describe, expect, it } from "vitest";
import { assistantCopy, fieldName } from "./assistant-copy";

const keys = (o: object): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v).map((c) => `${k}.${c}`) : [k]));

describe("assistantCopy", () => {
  it("has the same words in English and Arabic", () => {
    expect(keys(assistantCopy(true))).toEqual(keys(assistantCopy(false)));
  });
  it("counts what's left in both languages", () => {
    expect(assistantCopy(false).left(39, 40)).toBe("39 of 40 messages left this month");
    expect(assistantCopy(true).left(39, 40)).toContain("39");
  });
  it("names a field and its Arabic copy", () => {
    expect(fieldName(false, "uvp", "en")).toBe("Unique value proposition");
    expect(fieldName(false, "purpose", "ar")).toBe("Purpose (Arabic)");
    expect(fieldName(true, "purpose", "ar")).toBe("الغاية (بالعربية)");
  });
});
