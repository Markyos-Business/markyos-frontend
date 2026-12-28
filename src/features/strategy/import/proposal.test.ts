import { describe, expect, it, vi } from "vitest";
import type { BrandStrategy } from "@/types";
import { applyProposal, fieldName, fromParsed, placeIn, rowsOf, strategyFieldOf, type StrategyProposal } from "./proposal";

const proposal: StrategyProposal = {
  texts: { purpose: { en: "We help families slow down.", ar: "" }, mission: { en: "", ar: "نحمّص قهوة مختصة." } },
  coreValues: [{ title: "Care", titleAr: "", description: "Every guest by name.", descriptionAr: "" }],
  personas: [],
  competitors: [{ name: "", nameAr: "هاف مليون", notes: "", notesAr: "انتشار واسع" }],
  objectives: [{ text: "", textAr: "٥٠٠٠ مشترك", kind: "business", priority: "high" }],
  positioningOptions: [],
  voiceTraits: [],
  keyTerms: [
    { say: "", sayAr: "ضيوفنا", avoid: "العملاء", note: "", kind: "term" },
    { say: "Lomont", sayAr: "لومنت", avoid: "", note: "", kind: "product" },
  ],
  unplaced: ["Launch plan"],
  found: 7,
};

const current = { purpose: "Old purpose", keyTerms: [{ id: "k1", say: "Lomont", sayAr: "", avoid: "" }] } as unknown as BrandStrategy;

function actions() {
  return { setStrategyText: vi.fn(), addToStrategy: vi.fn(), addCoreValue: vi.fn(), setKeyTerms: vi.fn() };
}

describe("strategy proposal", () => {
  it("has a row per field language and per item, and says when a text replaces one", () => {
    const rows = rowsOf(proposal, false, current);
    expect(rows.map((r) => r.id)).toEqual([
      "texts.purpose.en",
      "texts.mission.ar",
      "coreValues.0",
      "competitors.0",
      "objectives.0",
      "keyTerms.0",
      "keyTerms.1",
    ]);
    expect(rows[0].replaces).toBe(true);
    expect(rows[0].now).toBe("Old purpose");
    expect(rows[1].replaces).toBe(false);
  });

  it("adds only the chosen rows, Arabic in the Arabic fields, and no duplicate terms", () => {
    const a = actions();
    const chosen = new Set(["texts.mission.ar", "competitors.0", "objectives.0", "keyTerms.0", "keyTerms.1"]);
    const n = applyProposal(proposal, chosen, "b1", current, a, () => "new");
    expect(a.setStrategyText).toHaveBeenCalledWith("b1", "mission", "نحمّص قهوة مختصة.", "ar");
    expect(a.addCoreValue).not.toHaveBeenCalled();
    const added = a.addToStrategy.mock.calls[0][1];
    expect(added.competitors[0]).toMatchObject({ name: "هاف مليون", nameAr: "هاف مليون", notesAr: "انتشار واسع" });
    expect(added.objectives[0]).toMatchObject({ text: "٥٠٠٠ مشترك", kind: "business", priority: "high" });
    // "Lomont" is already a term, so only «ضيوفنا» is added.
    const terms = a.setKeyTerms.mock.calls[0][1];
    expect(terms.map((t: { sayAr: string }) => t.sayAr)).toEqual(["", "ضيوفنا"]);
    expect(n).toBe(4);
  });

  it("turns the heading matcher's result into a proposal", () => {
    const p = fromParsed({ purpose: "Why we exist.", coreValues: [{ title: "Care", description: "x" }], headings: {}, unmatched: ["Logo"] });
    expect(p.texts.purpose).toEqual({ en: "Why we exist.", ar: "" });
    expect(p.found).toBe(2);
    expect(p.unplaced).toEqual(["Logo"]);
  });
});

describe("review labels", () => {
  it("names empty fields and where a paragraph sits", () => {
    expect(fieldName("vision", false)).toBe("Vision");
    expect(fieldName("keyTerms", true)).toBe("قاموس المصطلحات");
    expect([placeIn(5, false), placeIn(50, false), placeIn(90, false)]).toEqual(["Start", "Middle", "End"]);
  });

  it("lists the heading matcher's empty fields too", () => {
    const p = fromParsed({ purpose: "Why we exist.", headings: {}, unmatched: [] });
    expect(p.missing).toContain("vision");
    expect(p.missing).not.toContain("purpose");
  });
});

describe("strategyFieldOf", () => {
  it("names only the Strategy's written fields (its sections are fixed)", () => {
    expect(strategyFieldOf("purpose")).toEqual({ field: "purpose", lang: "en" });
    expect(strategyFieldOf("uvpAr")).toEqual({ field: "uvp", lang: "ar" });
    expect(strategyFieldOf("brandStory")).toBeNull();
    expect(strategyFieldOf("coreValues")).toBeNull();
    expect(strategyFieldOf("Ar")).toBeNull();
  });
});

describe("review previews (QA 16 Dec 2026)", () => {
  const read: StrategyProposal = {
    ...proposal,
    texts: {},
    coreValues: [],
    competitors: [],
    objectives: [],
    voiceTraits: [{ trait: "Warm", traitAr: "", doExample: "We'll mix it for you.", doExampleAr: "", dontExample: "Per our policy, no mixing.", dontExampleAr: "" }],
    keyTerms: [
      { say: "Al Majlis", sayAr: "", avoid: "Al Majlis", note: "our showroom", kind: "term" },
      { say: "", sayAr: "ضيوفنا", avoid: "العملاء", note: "", kind: "term" },
    ],
  };

  it("shows do and don't on lines of their own", () => {
    const trait = rowsOf(read, false).find((r) => r.group === "voiceTraits")!;
    expect(trait.preview).toBe("Do: We'll mix it for you.\nDon't: Per our policy, no mixing.");
    expect(rowsOf(read, true).find((r) => r.group === "voiceTraits")!.preview).toContain("لا تفعل: Per our policy");
  });

  it("never shows a term replacing itself", () => {
    const [self, ar] = rowsOf(read, false).filter((r) => r.group === "keyTerms");
    expect(self.preview).toBe("our showroom");
    expect(ar.preview).toBe("Instead of: العملاء");
  });

  it("keeps long text whole", () => {
    const long = "We test every colour in Riyadh's light before it ships. ".repeat(12).trim();
    const row = rowsOf({ ...read, competitors: [{ name: "Hub Art Synergy", nameAr: "", notes: long, notesAr: "" }] }, false).find((r) => r.group === "competitors")!;
    expect(row.preview).toBe(long);
  });
});
