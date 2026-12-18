import { describe, expect, it } from "vitest";
import { cleanDocumentText, unreadableShare } from "./docParse";

describe("document text from a PDF (QA 16 Dec 2026)", () => {
  it("drops NUL and control characters, keeping lines", () => {
    expect(cleanDocumentText("Mis\u0000sion\u0007\nOur\tway\u000b")).toBe("Mission\nOur\tway");
  });

  it("reads Arabic presentation forms as letters", () => {
    expect(cleanDocumentText("\ufedb\ufee0\ufee4\ufe94")).toBe("كلمة");
  });

  it("says how much of the text had no letter", () => {
    expect(unreadableShare("ab\u0000\u0000")).toBe(0.5);
    expect(unreadableShare("كلمة واحدة")).toBe(0);
  });
});
