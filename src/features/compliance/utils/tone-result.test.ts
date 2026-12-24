import { describe, expect, it } from "vitest";
import { applyFix, byImportance, insteadOf, rewrittenSentence, sentenceGroups, type ToneFlag } from "./tone-result";

const text = "Grab ur luxury coffee now!! It's fresh.";
const flag = (over: Partial<ToneFlag>): ToneFlag => ({
  excerpt: "",
  kind: "clarity",
  trait: null,
  issue: "",
  suggestion: "",
  start: 0,
  end: 0,
  sentenceStart: 0,
  sentenceEnd: 27,
  ...over,
});
const casual = flag({ excerpt: "Grab ur", kind: "trait", severity: "medium", suggestion: "Come and get your", start: 0, end: 7 });
const luxury = flag({ excerpt: "luxury", kind: "term", word: "luxury", suggestion: "specialty", start: 8, end: 14 });
const fresh = flag({ excerpt: "fresh", severity: "low", suggestion: "roasted today", start: 33, end: 38, sentenceStart: 28, sentenceEnd: 39 });

describe("tone result", () => {
  it("puts a word the brand avoids above a style note", () => {
    expect(byImportance([fresh, casual, luxury]).map((f) => f.excerpt)).toEqual(["luxury", "Grab ur", "fresh"]);
  });

  it("groups notes by sentence, tinted by the most serious one", () => {
    const groups = sentenceGroups([fresh, casual, luxury]);
    expect(groups.map((g) => [g.start, g.end, g.severity, g.flags.length])).toEqual([
      [0, 27, "high", 2],
      [28, 39, "low", 1],
    ]);
  });

  it("shows the sentence with the fix in place", () => {
    expect(rewrittenSentence(text, luxury)).toBe("Grab ur specialty coffee now!!");
    expect(rewrittenSentence(text, flag({ start: 0, end: 4 }))).toBeNull();
  });

  it("a Glossary term doesn't repeat the word beside it", () => {
    const t = "We roast our luxury coffee daily.";
    const term = flag({ excerpt: "luxury", kind: "term", suggestion: "specialty coffee", start: 13, end: 19, sentenceEnd: t.length });
    expect(rewrittenSentence(t, term)).toBe("We roast our specialty coffee daily.");
    expect(applyFix(t, [term], term).text).toBe("We roast our specialty coffee daily.");
    const ar = "نحمّص قهوة فاخرة كل صباح.";
    const arTerm = flag({ excerpt: "فاخرة", kind: "term", suggestion: "قهوة مختصة", start: 11, end: 16, sentenceEnd: ar.length });
    expect(applyFix(ar, [arTerm], arTerm).text).toBe("نحمّص قهوة مختصة كل صباح.");
  });

  it("Replace changes only that note's words and moves the rest", () => {
    const out = applyFix(text, [casual, luxury, fresh], casual);
    expect(out.text).toBe("Come and get your luxury coffee now!! It's fresh.");
    const moved = out.flags.find((f) => f.excerpt === "luxury")!;
    expect(out.text.slice(moved.start, moved.end)).toBe("luxury");
    expect(out.text.slice(moved.sentenceStart, moved.sentenceEnd)).toBe("Come and get your luxury coffee now!!");
    const later = out.flags.find((f) => f.excerpt === "fresh")!;
    expect(out.text.slice(later.start, later.end)).toBe("fresh");
    expect(out.flags).toHaveLength(2);
  });

  it("finds the brand's word for an avoided one in the Glossary", () => {
    const terms = [{ say: "specialty", sayAr: "مختص", avoid: "luxury, premium" }];
    expect(insteadOf("Premium", terms, false)).toBe("specialty");
    expect(insteadOf("فاخر", [{ say: "specialty", sayAr: "مختص", avoid: "فاخر" }], true)).toBe("مختص");
    expect(insteadOf("cheap", terms, false)).toBe("");
  });
});
