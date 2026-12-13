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
    expect(sourceName("S.term.kt-1.ar", true)).toBe("قاموس المصطلحات (بالعربية)");
    expect(sourceName("S.competitor.c1", false)).toBe("Competitor");
    expect(sourceName("S.answer.a1", true)).toBe("سؤال مُجاب");
    expect(sourceName("V.color.c2", true)).toBe("لون");
  });
  it("doesn't take a longer id for a shorter one", () => {
    expect(sourceName("S.purposeful", false, "x")).toBe("x");
  });
  it("falls back to the server's label", () => {
    expect(sourceName("X.new", true, "Something")).toBe("Something");
  });
  it("names Nabeeh's discovery, analysis and brand sources", () => {
    expect(sourceName("F1.Q12", false)).toBe("Questionnaire · Q12");
    expect(sourceName("F2.Q3", true)).toBe("الاستبيان · س3");
    expect(sourceName("C1.T4", false)).toBe("Call notes");
    expect(sourceName("C2.P0", true)).toBe("ملاحظات المكالمة");
    expect(sourceName("A.gaps", true)).toBe("التحليل · الفجوات");
    expect(sourceName("B.overview", false)).toBe("Overview document");
  });
  it("names moodboard and department sources", () => {
    expect(sourceName("M.mb1.z1", false)).toBe("Moodboard");
    expect(sourceName("M.mb1.z1", true)).toBe("لوحة الإلهام");
    expect(sourceName("D.d1", true)).toBe("القسم");
    expect(sourceName("B.industry", true)).toBe("القطاع");
  });
});
