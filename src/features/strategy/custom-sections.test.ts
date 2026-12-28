import { describe, expect, it } from "vitest";
import type { BrandStrategy, Workspace } from "@/types";
import { customSectionsOf, missingIn, resolveStrategy, strategyParity, strategyIsEmpty, strategyReading, withoutInternal } from "@/features/guideline-site";
import { strategySections } from "./constants";

// Ticket 24 Dec 2026: sections the brand names itself, after the built-in ones.
const base = {
  purpose: "Coffee for students.", purposeAr: "قهوة للطلاب.",
  mission: "", vision: "", targetAudienceSummary: "", positioningStatement: "", uvp: "",
  coreValues: [], personas: [], voiceTraits: [], competitorColumns: [], competitors: [], objectives: [], positioningOptions: [],
} as unknown as BrandStrategy;
const withCustom = {
  ...base,
  customSections: [
    { id: "cs1", title: "Brand story", titleAr: "قصة العلامة", body: "<p>Started in a dorm kitchen.</p>", bodyAr: "" },
    { id: "cs2", title: "", titleAr: "الجوائز", body: "", bodyAr: "<p>جائزة ٢٠٢٥</p>" },
  ],
} as BrandStrategy;

describe("custom sections", () => {
  it("are none on a brand from before they existed", () => {
    expect(customSectionsOf(base)).toEqual([]);
    expect(strategySections(base).map((s) => s.key).at(-1)).toBe("terms");
  });

  it("come after the built-in sections, in order, under their own names", () => {
    const list = strategySections(withCustom);
    expect(list.slice(-2).map((s) => [s.key, s.label, s.arLabel])).toEqual([
      ["custom-cs1", "Brand story", "قصة العلامة"],
      // A name written in one language only is shown in the other too.
      ["custom-cs2", "الجوائز", "الجوائز"],
    ]);
  });

  it("marked internal, stay out of what people outside the team read", () => {
    const [story, awards] = withCustom.customSections!;
    const ws = { strategy: { ...base, purpose: "", purposeAr: "", customSections: [{ ...story, internal: true }, { ...awards, bodyAr: "" }] } } as unknown as Workspace;
    expect(withoutInternal(ws).strategy.customSections!.map((c) => c.id)).toEqual(["cs2"]);
    // A strategy with only internal text has nothing to share.
    expect(strategyIsEmpty(ws)).toBe(true);
    // The team's section list keeps it.
    expect(strategySections(ws.strategy).at(-2)?.key).toBe("custom-cs1");
  });

  it("read in one language, falling back per field", () => {
    const ar = resolveStrategy(withCustom, "ar").customSections!;
    expect(ar[0]).toMatchObject({ title: "قصة العلامة", body: "<p>Started in a dorm kitchen.</p>" });
    const en = resolveStrategy(withCustom, "en").customSections!;
    expect(en[1]).toMatchObject({ title: "الجوائز", body: "<p>جائزة ٢٠٢٥</p>" });
  });

  it("count towards what is still to write in each language", () => {
    const parity = strategyParity(withCustom);
    expect(parity["custom-cs1"]).toEqual({ en: 0, ar: 1 });
    expect(parity["custom-cs2"]).toEqual({ en: 2, ar: 0 });
    expect(missingIn(parity, "en")).toBe(2);
    // So the shared guideline offers no language switch until they are written.
    expect(strategyReading(withCustom, "en").switchable).toBe(false);
  });
});
