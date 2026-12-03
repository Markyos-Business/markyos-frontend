import { describe, expect, it } from "vitest";
import { connectCopy } from "./copy";

describe("connectCopy", () => {
  it("has the same words in English and Arabic", () => {
    expect(Object.keys(connectCopy(true))).toEqual(Object.keys(connectCopy(false)));
    expect(connectCopy(true).reads).toHaveLength(connectCopy(false).reads.length);
  });
  it("names the app and where it goes back to", () => {
    expect(connectCopy(false).subtitle("Claude", "claude.ai")).toContain("claude.ai");
    expect(connectCopy(true).title("Claude")).toContain("Claude");
  });
});
