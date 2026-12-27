import { describe, expect, it } from "vitest";
import type { Allowance, Quote } from "../types";
import { allowanceLine } from "./cost";

const allowance = (over: Partial<Allowance> = {}): Allowance => ({
  tool: "analysis_rerun",
  plan: "studio",
  onPlan: true,
  limit: 15,
  used: 11,
  left: 4,
  renewsOn: "2026-12-01",
  enforced: true,
  allowed: true,
  ...over,
});
const quote = (over: Partial<Quote> = {}): Quote => ({ free: false, credits: 0, balance: null, allowed: true, allowance: allowance(), ...over });

describe("what a new analysis uses (pricing v5.1)", () => {
  it("says the first analysis is free", () => {
    expect(allowanceLine(quote({ free: true }), false)).toBe("First analysis free");
    expect(allowanceLine(quote({ free: true }), true)).toBe("التحليل الأول مجاني");
  });

  it("counts the demo's own tries, with no month to renew", () => {
    const demo = quote({ allowance: allowance({ demo: true, limit: 20, left: 7 }) });
    expect(allowanceLine(demo, false)).toBe("7 of 20 AI tries left in the demo");
    expect(allowanceLine(demo, true)).toBe("بقي 7 من 20 محاولة ذكاء اصطناعي في التجربة");
  });

  it("shows the re-runs left this month and when they renew", () => {
    expect(allowanceLine(quote(), false)).toBe("4 re-runs left of 15 this month · renews 1 Dec");
    const ar = allowanceLine(quote(), true)!;
    expect(ar).toContain("4 إعادات متبقية من 15");
    expect(ar).toContain("تتجدد في 1");
  });

  it("says when re-runs aren't on the plan, and nothing when there is no cap", () => {
    expect(allowanceLine(quote({ allowance: allowance({ limit: 0, left: 0 }) }), false)).toBe("Re-runs aren't on this brand's plan");
    expect(allowanceLine(quote({ allowance: allowance({ limit: null, left: null }) }), false)).toBeNull();
    expect(allowanceLine(quote({ allowance: null }), false)).toBeNull();
  });
});
