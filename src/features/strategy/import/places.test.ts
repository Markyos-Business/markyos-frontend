import { describe, expect, it, vi } from "vitest";
import type { BrandStrategy } from "@/types";
import { parseStrategyDocument } from "@/lib/docParse";
import { applyPlaces, firstPlace, itemsOf, MAX_SECTIONS, piecesOf, placeOptions, planPlaces } from "./places";
import { fromParsed, type StrategyProposal } from "./proposal";

// Ticket 28 Dec 2026: what no built-in field takes becomes a section, or goes where the person says.
const proposal = {
  customSections: [
    { title: "", titleAr: "قصة العلامة", body: "", bodyAr: "بدأت من طاولة واحدة." },
    { title: "Pricing", titleAr: "", body: "Monthly is 240.", bodyAr: "" },
  ],
  notPlaced: [
    { title: "Evidence", text: "68% came back.", excerpt: "68% came back.", at: 90 },
    { excerpt: "نتصل بكل من لم تحجز لقاءها الثاني هذا الأسبوع.", at: 95 },
  ],
} as unknown as StrategyProposal;
const current = {
  purpose: "<p>Why we <strong>exist</strong>.</p>",
  vision: "One table.",
  customSections: [{ id: "p1", title: "Pricing ", body: "Old price." }],
} as unknown as BrandStrategy;
const pieces = piecesOf(proposal);

describe("where a file's other parts go", () => {
  it("proposes a new section, or the brand's section of the same name; leftovers wait", () => {
    expect(pieces.map((p) => firstPlace(p, current))).toEqual(["new", "section.p1", "", ""]);
    // Reading the same file again proposes nothing twice.
    const again = { ...current, customSections: [{ id: "p1", title: "Pricing", body: "<p>Old price.</p><p>Monthly  is 240.</p>" }] } as BrandStrategy;
    expect(firstPlace(pieces[1], again)).toBe("none");
  });

  it("offers a new section, the brand's own sections the text fields and the lists", () => {
    expect(placeOptions(current, false).map((o) => o.value)).toEqual(["new", "section.p1", "text.purpose", "text.mission", "text.vision", "text.targetAudienceSummary", "text.positioningStatement", "text.uvp", "list.coreValues", "list.personas", "list.competitors"]);
  });

  it("adds after what is written, never over it", () => {
    const plan = planPlaces(pieces, { "customSections.1": "section.p1", "notPlaced.0": "text.purpose" }, current);
    expect(plan.changed).toEqual({ p1: { body: "Old price.\n\nMonthly is 240." } });
    expect(plan.texts).toEqual([{ field: "purpose", lang: "en", value: "<p>Why we <strong>exist</strong>.</p><p>68% came back.</p>" }]);
    expect(plan.added).toEqual([]);
  });

  it("goes after the text the same save puts in a field, and joins two parts sent to one place", () => {
    const two = [pieces[2], { ...pieces[2], id: "x", text: "Second part." }];
    const plan = planPlaces(two, { "notPlaced.0": "text.vision", x: "text.vision" }, current, { vision: "New vision." });
    expect(plan.texts[0].value).toBe("New vision.\n\n68% came back.\n\nSecond part.");
  });

  it("names a part with no heading by its first words, in its own language", () => {
    expect(planPlaces(pieces, { "notPlaced.1": "new" }, current).added).toEqual([
      { title: "", titleAr: "نتصل بكل من لم تحجز لقاءها", body: "", bodyAr: "نتصل بكل من لم تحجز لقاءها الثاني هذا الأسبوع." },
    ]);
  });

  it("keeps a new section with the team when asked", () => {
    const plan = planPlaces(pieces, { "customSections.0": "new", "notPlaced.0": "new" }, current, {}, new Set(["customSections.0"]));
    expect(plan.added.map((c) => c.internal)).toEqual([true, undefined]);
  });

  it("stops before the server's limits", () => {
    const full = { ...current, customSections: Array.from({ length: MAX_SECTIONS }, (_, i) => ({ id: `s${i}`, title: `S${i}`, body: "" })) } as BrandStrategy;
    expect(planPlaces(pieces, { "customSections.0": "new" }, full).problem).toEqual({ kind: "sections", over: 1 });
    expect(planPlaces(pieces, { "notPlaced.0": "section.s1" }, full).problem).toBeNull();
    const long = { ...current, customSections: [{ id: "p1", title: "Pricing", body: "x".repeat(19_995) }] } as BrandStrategy;
    expect(planPlaces(pieces, { "customSections.1": "section.p1" }, long).problem).toEqual({ kind: "long", title: "Pricing" });
  });

  it("applies the plan and checks the server holds it", () => {
    const a = { setStrategyText: vi.fn(), addCustomSection: vi.fn(() => "n1"), updateCustomSection: vi.fn(), addToStrategy: vi.fn(), addCoreValue: vi.fn() };
    const plan = planPlaces(pieces, { "customSections.0": "new", "customSections.1": "section.p1", "notPlaced.0": "none" }, current);
    const holds = applyPlaces(plan, "b1", a, current);
    expect(a.addCustomSection).toHaveBeenCalledWith("b1", { title: "", titleAr: "قصة العلامة", body: "", bodyAr: "بدأت من طاولة واحدة." });
    expect(a.updateCustomSection).toHaveBeenCalledWith("b1", "p1", { body: "Old price.\n\nMonthly is 240." });
    expect(a.setStrategyText).not.toHaveBeenCalled();
    expect(holds({ customSections: [{ id: "p1", body: "Old price." }, { id: "n1" }] })).toBe(false);
    expect(holds({ customSections: [{ id: "p1", body: "Old price.\n\nMonthly is 240." }, { id: "n1" }] })).toBe(true);
  });

  it("makes one item per line of a list, or one of the whole part", () => {
    const part = (text: string, lang: "en" | "ar" = "en") => ({ id: "x", title: "What we stand for", text, lang, proposed: false });
    const of = (text: string, list: "coreValues" | "personas" | "competitors", lang?: "ar") => itemsOf(part(text, lang), list).map((x) => [x.name, x.role, x.text]);
    expect(of("- Care: we greet every guest.\n- Honesty — we say the price first.\n- Calm", "coreValues")).toEqual([
      ["Care", "", "we greet every guest."],
      ["Honesty", "", "we say the price first."],
      ["Calm", "", ""],
    ]);
    expect(of("سارة، مهندسة، ٣١ عامًا: انتقلت إلى جدة.\nمنى (مصممة): تعمل من البيت.", "personas", "ar")).toEqual([
      ["سارة", "مهندسة، ٣١ عامًا", "انتقلت إلى جدة."],
      ["منى", "مصممة", "تعمل من البيت."],
    ]);
    expect(of("Layla Haddad — Art Director: signs off every lockup.", "personas")).toEqual([["Layla Haddad", "Art Director", "signs off every lockup."]]);
    // Prose, even with a list inside, stays whole under its heading.
    const prose = "We compete with well-known clubs in the city.\n- Book Club: irregular";
    expect(of(prose, "competitors")).toEqual([["What we stand for", "", prose]]);
  });

  it("adds list items to what is there, once, and checks them on the server", () => {
    const a = { setStrategyText: vi.fn(), addCustomSection: vi.fn(), updateCustomSection: vi.fn(), addToStrategy: vi.fn(), addCoreValue: vi.fn() };
    const parts = [
      { id: "v", title: "القيم", text: "العناية: نرحب بكل ضيفة.", lang: "ar" as const, proposed: false },
      { id: "c", title: "", text: "Book Club: irregular.", lang: "en" as const, proposed: false },
    ];
    const plan = planPlaces(parts, { v: "list.coreValues", c: "list.competitors" }, current);
    const holds = applyPlaces(plan, "b1", a, current);
    const value = { title: "العناية", titleAr: "العناية", description: "", descriptionAr: "نرحب بكل ضيفة." };
    const rival = { name: "Book Club", notes: "irregular.", cells: {} };
    expect(a.addCoreValue).toHaveBeenCalledWith("b1", value);
    expect(a.addToStrategy).toHaveBeenCalledWith("b1", { personas: [], competitors: [rival] });
    expect(holds({ coreValues: [value], competitors: [] })).toBe(false);
    const saved = { coreValues: [{ ...value, id: "1" }], competitors: [{ ...rival, id: "2" }] };
    expect(holds(saved)).toBe(true);
    a.addCoreValue.mockClear();
    applyPlaces(plan, "b1", a, { ...current, ...saved } as unknown as BrandStrategy);
    expect(a.addCoreValue).not.toHaveBeenCalled();
  });

  it("reads older drafts, which have neither", () => {
    expect(piecesOf({ unplaced: ["Launch plan"] } as unknown as StrategyProposal)).toEqual([]);
  });
});

describe("without the reader", () => {
  it("keeps the text under headings it doesn't know", () => {
    const p = fromParsed(parseStrategyDocument("# Purpose\n\nWe help families slow down.\n\n# Brand story\n\nWe began with one table.\n- Six women\n\n# Logo\n"));
    expect(p.texts.purpose?.en).toBe("We help families slow down.");
    expect(p.notPlaced).toMatchObject([{ title: "Brand story", text: "We began with one table.\n- Six women" }]);
    expect(p.unplaced.join()).toContain("Logo");
    expect(p.unplaced.join()).not.toContain("Brand story");
  });
});
