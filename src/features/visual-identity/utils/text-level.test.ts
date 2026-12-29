import { describe, expect, it } from "vitest";
import { textLevel } from "./text-level";

describe("textLevel", () => {
  it("warns about a pale colour on white although it reads well on black", () => {
    expect(textLevel("#FFF2A8", "#FFFFFF")).toBe("fail");
    expect(textLevel("#FFF2A8", "#000000")).toBe("AAA");
  });

  it("separates large text from all text, and skips what isn't a colour", () => {
    expect(textLevel("#767676", "#FFFFFF")).toBe("AA");
    expect(textLevel("#8C8C8C", "#FFFFFF")).toBe("AA18");
    expect(textLevel("not a colour", "#FFFFFF")).toBeNull();
  });
});
