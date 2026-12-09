import type { NabeehCopy } from "./copy";
import type { ChatFile } from "./api/chat.api";

/** The server's limits (apps/ai/chat.py), checked here first so a file it
 * would refuse never uses a message. */
export const MAX_FILES = 3;
export const MAX_FILE_CHARS = 40_000;
export const FILE_ACCEPT = ".pdf,.docx,.md,.markdown,.txt";
const KINDS = [".pdf", ".docx", ".md", ".markdown", ".txt"];

export type PendingFile = ChatFile & { id: string; size: number };
type Read = { file: PendingFile } | { error: string };

/** Reads a chosen file's text in the browser; the file itself is never sent. */
export async function readChatFile(file: File, c: NabeehCopy): Promise<Read> {
  const name = file.name.toLowerCase();
  if (!KINDS.some((k) => name.endsWith(k))) return { error: c.fileType };
  let text: string;
  try {
    // extractText (and pdf.js with it) loads only when a file is attached.
    const { extractText } = await import("@/lib/docParse");
    text = name.endsWith(".markdown") ? await file.text() : await extractText(file);
  } catch {
    return { error: c.fileUnreadable(file.name) };
  }
  return checkText(file.name, text, file.size, c);
}

export function checkText(name: string, raw: string, size: number, c: NabeehCopy): Read {
  const text = raw.replace(/\u0000/g, "").trim();
  if (!text) return { error: c.fileEmpty(name) };
  if (text.length > MAX_FILE_CHARS) return { error: c.fileTooLong(name) };
  return { file: { id: `${name}-${size}-${text.length}`, name, text, size } };
}
