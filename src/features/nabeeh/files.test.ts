import { describe, expect, it } from "vitest";
import { nabeehCopy } from "./copy";
import { checkText, MAX_FILE_CHARS, readChatFile } from "./files";

const c = nabeehCopy(false);

describe("chat files", () => {
  it("keeps the text of a readable file", () => {
    const read = checkText("brief.md", "  # Brief\n\nCafes in Riyadh.\u0000 ", 30, c);
    expect(read).toEqual({ file: { id: "brief.md-30-25", name: "brief.md", text: "# Brief\n\nCafes in Riyadh.", size: 30 } });
  });

  it("refuses a file with no text, like a scanned PDF", () => {
    expect(checkText("scan.pdf", " \n ", 10, c)).toEqual({ error: c.fileEmpty("scan.pdf") });
  });

  it("refuses a file over the limit", () => {
    expect(checkText("book.txt", "a".repeat(MAX_FILE_CHARS + 1), 1, c)).toEqual({ error: c.fileTooLong("book.txt") });
  });

  it("refuses a type it can't read before reading it", async () => {
    const file = new File(["x"], "photo.png", { type: "image/png" });
    expect(await readChatFile(file, c)).toEqual({ error: c.fileType });
  });

  it("reads a Markdown file", async () => {
    const file = new File(["# Tone\n\nWarm."], "notes.markdown", { type: "text/markdown" });
    expect(await readChatFile(file, c)).toMatchObject({ file: { name: "notes.markdown", text: "# Tone\n\nWarm." } });
  });
});
