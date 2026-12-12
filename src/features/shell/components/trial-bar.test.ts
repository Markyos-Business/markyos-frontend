import { describe, expect, it } from "vitest";
import { trialDaysLeft } from "./trial-bar";

const DAY = 86_400_000;

describe("trialDaysLeft", () => {
  it("counts whole days, today's part as one", () => {
    const now = Date.UTC(2026, 11, 12, 9);
    expect(trialDaysLeft(now + 14 * DAY, now)).toBe(14);
    expect(trialDaysLeft(now + 13 * DAY + 1, now)).toBe(14);
    expect(trialDaysLeft(now + 2 * 3_600_000, now)).toBe(1);
  });
});
