import { describe, expect, it } from "vitest";
import { connectorCopy } from "./connector-copy";

describe("connectorCopy", () => {
  it("has the same words in English and Arabic", () => {
    expect(Object.keys(connectorCopy(true))).toEqual(Object.keys(connectorCopy(false)));
  });
  it("says the link is shown once in both languages", () => {
    expect(connectorCopy(false).copyNow).toContain("won't be shown again");
    expect(connectorCopy(true).copyNow).toContain("لن يظهر مرة أخرى");
  });
});
