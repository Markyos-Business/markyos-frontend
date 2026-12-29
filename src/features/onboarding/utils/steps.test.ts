import { describe, expect, it } from "vitest";
import { TASK_PAGE, stepBrand, stepHref } from "./steps";

describe("first steps", () => {
  const mine = [{ slug: "one" }, { slug: "two" }];

  it("are about the brand someone is in, else their first", () => {
    expect(stepBrand(mine, "/w/two/overview")?.slug).toBe("two");
    expect(stepBrand(mine, "/w/not-theirs/overview")?.slug).toBe("one");
    expect(stepBrand(mine, "/brands")?.slug).toBe("one");
    expect(stepBrand([], "/brands")).toBeNull();
  });

  it("open on their own task, or on a new brand when there is none", () => {
    expect(stepHref("identity", "one")).toBe("/w/one/first-identity");
    expect(stepHref("tone_check", "one")).toBe("/w/one/voice-setup?step=try");
    expect(stepHref("strategy", "one")).toBe("/w/one/strategy-setup");
    expect(stepHref("files", null)).toBe("/brands/new");
  });

  it("know the pages the card stays off", () => {
    expect(TASK_PAGE.test("/w/one/first-files")).toBe(true);
    expect(TASK_PAGE.test("/w/one/strategy-setup")).toBe(true);
    expect(TASK_PAGE.test("/w/one/strategy/purpose")).toBe(false);
    expect(TASK_PAGE.test("/w/one/overview")).toBe(false);
  });
});
