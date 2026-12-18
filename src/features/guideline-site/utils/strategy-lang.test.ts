import { describe, expect, it } from "vitest";
import type { BrandStrategy } from "@/types";
import { resolveStrategy, strategyReading } from "./strategy-lang";

const strategy = {
  purpose: "", purposeAr: "نصمم بالعربية أولًا.",
  mission: "Ship bilingual guides.", missionAr: "",
  vision: "", visionAr: "", targetAudienceSummary: "", targetAudienceSummaryAr: "",
  positioningStatement: "", positioningStatementAr: "", uvp: "", uvpAr: "",
  coreValues: [{ id: "v1", title: "", titleAr: "العربية أصل لا ترجمة", description: "", descriptionAr: "الإنجليزية شريكة." }],
  personas: [], voiceTraits: [], competitorColumns: [], competitors: [],
} as unknown as BrandStrategy;

describe("resolveStrategy", () => {
  it("shows Arabic-only text to an English reader instead of a blank", () => {
    const en = resolveStrategy(strategy, "en");
    expect(en.purpose).toBe("نصمم بالعربية أولًا.");
    expect(en.coreValues[0]).toMatchObject({ title: "العربية أصل لا ترجمة", description: "الإنجليزية شريكة." });
    expect(en.mission).toBe("Ship bilingual guides.");
  });
  it("shows English-only text to an Arabic reader", () => {
    expect(resolveStrategy(strategy, "ar").mission).toBe("Ship bilingual guides.");
  });
});

describe("strategyReading", () => {
  const base = {
    purpose: "", purposeAr: "", mission: "", missionAr: "", vision: "", visionAr: "",
    targetAudienceSummary: "", targetAudienceSummaryAr: "", positioningStatement: "", positioningStatementAr: "",
    uvp: "", uvpAr: "", objectives: [], coreValues: [], personas: [], voiceTraits: [], competitorColumns: [], competitors: [], positioningOptions: [],
  } as unknown as BrandStrategy;
  const with_ = (fields: Partial<BrandStrategy>) => ({ ...base, ...fields }) as BrandStrategy;

  it("keeps the switch while nothing is written", () => {
    expect(strategyReading(base, "en")).toEqual({ lang: "en", switchable: true });
  });
  it("Arabic only: no switch, opens in Arabic whatever was asked", () => {
    expect(strategyReading(with_({ purposeAr: "<p>نصمم بالعربية أولًا.</p>" }), "en")).toEqual({ lang: "ar", switchable: false });
  });
  it("English only: no switch, opens in English", () => {
    expect(strategyReading(with_({ purpose: "Design Arabic first." }), "ar")).toEqual({ lang: "en", switchable: false });
  });
  it("complete in both: the switch shows and the reader's choice stands", () => {
    const s = with_({ purpose: "Design Arabic first.", purposeAr: "نصمم بالعربية أولًا." });
    expect(strategyReading(s, "ar")).toEqual({ lang: "ar", switchable: true });
    expect(strategyReading(s, "en")).toEqual({ lang: "en", switchable: true });
  });
  it("half translated: no switch, opens in the complete language", () => {
    const s = with_({ purpose: "Design Arabic first.", purposeAr: "نصمم بالعربية أولًا.", mission: "Ship bilingual guides." });
    expect(strategyReading(s, "ar")).toEqual({ lang: "en", switchable: false });
  });
  it("a field emptied in one language hides the switch again", () => {
    const s = with_({ purpose: "Design Arabic first.", purposeAr: "<p> </p>" });
    expect(strategyReading(s, "ar")).toEqual({ lang: "en", switchable: false });
  });
  it("neither complete: the one with fewer gaps", () => {
    const s = with_({ purpose: "A", mission: "B", visionAr: "ج" });
    expect(strategyReading(s, "ar")).toEqual({ lang: "en", switchable: false });
  });
});
