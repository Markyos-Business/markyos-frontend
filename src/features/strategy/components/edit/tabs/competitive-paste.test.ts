import { describe, expect, it } from "vitest";
import { pastedTable } from "./competitive-tab";

let n = 0;
const id = () => `c${++n}`;

describe("pastedTable", () => {
  it("writes an Arabic paste into the Arabic copy, headers included", () => {
    const { columns, competitors } = pastedTable(["المنافس", "السعر", "الدعم"], [["دوال", "$$", "لا يوجد"]], "ar", id);
    expect(columns.map((c) => c.labelAr)).toEqual(["السعر", "الدعم"]);
    expect(columns.every((c) => c.label === "")).toBe(true);
    expect(competitors[0]).toMatchObject({ name: "", nameAr: "دوال" });
    expect(Object.values(competitors[0].cellsAr ?? {})).toEqual(["$$", "لا يوجد"]);
    expect(competitors[0].cells).toEqual({});
  });

  it("keeps an English paste in the English copy", () => {
    const { columns, competitors } = pastedTable(["Competitor", "Price"], [["Dual", "$$"]], "en", id);
    expect(columns[0]).toMatchObject({ label: "Price" });
    expect(columns[0].labelAr).toBeUndefined();
    expect(competitors[0]).toMatchObject({ name: "Dual" });
    expect(Object.values(competitors[0].cells)).toEqual(["$$"]);
  });
});
