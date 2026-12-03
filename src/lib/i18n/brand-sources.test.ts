import { describe, expect, it } from "vitest";
import { sourceName } from "./brand-sources";

describe("sourceName", () => {
  it("names a field in either language", () => {
    expect(sourceName("S.purpose", false)).toBe("Purpose");
    expect(sourceName("S.purpose", true)).toBe("الغاية");
  });
  it("names list items and Arabic text by their prefix", () => {
    expect(sourceName("S.value.v1", true)).toBe("قيمة جوهرية");
    expect(sourceName("S.value.v1.ar", false)).toBe("Core value (Arabic)");
    expect(sourceName("S.term.kt-1.ar", true)).toBe("مصطلح (بالعربية)");
    expect(sourceName("V.color.c2", true)).toBe("لون");
  });
  it("doesn't take a longer id for a shorter one", () => {
    expect(sourceName("S.purposeful", false, "x")).toBe("x");
  });
  it("falls back to the server's label", () => {
    expect(sourceName("X.new", true, "Something")).toBe("Something");
  });
});
