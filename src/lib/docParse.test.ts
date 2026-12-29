import { describe, expect, it } from "vitest";
import { cleanDocumentText, parseStrategyDocument, pdfLines, unreadableShare, type PdfPiece } from "./docParse";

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

// Runs as a PDF printed from Chromium places them: left to right on the page.
const run = (str: string, x: number, width: number, y = 700, height = 10): PdfPiece => ({ str, x, y, width, height });

describe("PDF lines in reading order (16 Dec 2026)", () => {
  it("reads an Arabic line right to left", () => {
    expect(pdfLines([run("حسب سياستنا.", 100, 60), run(":", 164, 3), run("سنمزجه لك. لا تفعل", 167, 74), run(":", 245, 3), run("دافئ. افعل", 248, 50)])).toEqual([
      "دافئ. افعل: سنمزجه لك. لا تفعل: حسب سياستنا.",
    ]);
  });

  it("keeps an English name in its own order on an Arabic line", () => {
    expect(pdfLines([run("مستوردة.", 100, 40), run("Hub", 145, 18), run("Art", 167, 15), run("Synergy", 186, 40), run("يبيع", 231, 20)])).toEqual(["يبيع Hub Art Synergy مستوردة."]);
  });

  it("puts a mark on the letter under it, not on a line of its own", () => {
    expect(pdfLines([run("شحن،", 100, 30), run("ي", 130, 6), run("\u064f", 131, 4, 706), run("قبل أن", 140, 40)])).toEqual(["قبل أن يُشحن،"]);
  });

  // Chromium writes the glyph it draws: the opening « of an Arabic line is
  // drawn, and stored, as ».
  it("faces an Arabic line's quotes the right way", () => {
    expect(pdfLines([run(".", 100, 2), run("«", 102, 6), run("المعرض", 108, 40), run("»", 148, 6), run("تقل", 158, 20)])).toEqual(["تقل «المعرض»."]);
  });

  it("leaves an English line as it was", () => {
    expect(pdfLines([run("Our mission", 50, 60), run("(2027)", 115, 30), run("Riyadh", 50, 40, 680)])).toEqual(["Our mission (2027)", "Riyadh"]);
  });
});

// The app says «براند»; people's own files say either word.
describe("Arabic strategy headings", () => {
  it.each(["العلامة", "البراند"])("reads the headings of a file that says %s", (word) => {
    const parsed = parseStrategyDocument(
      [`غاية ${word}`, "نجمع الناس حول القهوة.", `رؤية ${word}`, "مقهى في كل حي.", `رسالة ${word}`, "نحمّص كل يوم.", `تموضع ${word}`, "الأقرب إلى الحي."].join("\n")
    );
    expect(parsed).toMatchObject({
      purpose: "نجمع الناس حول القهوة.",
      vision: "مقهى في كل حي.",
      mission: "نحمّص كل يوم.",
      positioningStatement: "الأقرب إلى الحي.",
    });
  });
});
