/**
 * What "Fill from a file" says when a file can't be read (QA 16 Dec 2026):
 * what went wrong and what to do, in the reader's language, rather than
 * "Couldn't read that file".
 */
import { ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { UnsupportedFileError } from "@/lib/docParse";
import type { Lang } from "@/types/lang";

const TRY_ANOTHER = {
  en: "Save it as .docx, or copy its text into a .md file, and try again.",
  ar: "احفظه بصيغة ‎.docx، أو انسخ نصه إلى ملف ‎.md، ثم حاول مرة أخرى.",
};

/** A PDF this share of whose characters have no letter is not worth reading. */
export const UNREADABLE_STOP = 0.3;
/** Above this share, the review says parts may be missing. */
export const UNREADABLE_NOTE = 0.01;

export function readFailure(e: unknown, lang: Lang): string {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  if (e instanceof UnsupportedFileError) {
    return t("This type of file can't be read. Choose a .docx, .pdf, .md or .txt file.", "لا يمكن قراءة هذا النوع من الملفات. اختر ملف ‎.docx أو ‎.pdf أو ‎.md أو ‎.txt.");
  }
  if (!(e instanceof ApiError)) {
    // The browser couldn't take the text out of the file (a damaged or locked PDF).
    return t(`This file's text couldn't be taken out of it. ${TRY_ANOTHER.en}`, `تعذّر استخراج نص هذا الملف. ${TRY_ANOTHER.ar}`);
  }
  const data = (e.data ?? {}) as { code?: string; limit?: number };
  if (data.code === "too_short") {
    return t(
      `There isn't enough text in this file to read. If it's a scanned PDF, it holds pictures of pages, not text. ${TRY_ANOTHER.en}`,
      `لا يوجد في هذا الملف نص كافٍ للقراءة. إن كان PDF ممسوحًا ضوئيًا فهو صور صفحات لا نص. ${TRY_ANOTHER.ar}`,
    );
  }
  if (data.code === "too_long") {
    const limit = (data.limit ?? 80000).toLocaleString(lang === "ar" ? "ar-SA" : "en-US");
    return t(
      `This file is too long to read at once. Split it into files of under ${limit} characters and read each.`,
      `هذا الملف أطول من أن يُقرأ مرة واحدة. قسّمه إلى ملفات أقل من ${limit} حرف واقرأ كلًّا منها.`,
    );
  }
  if (e.status === 400) {
    return t(`The text taken from this file couldn't be read as it is. ${TRY_ANOTHER.en}`, `تعذّرت قراءة النص المستخرج من هذا الملف كما هو. ${TRY_ANOTHER.ar}`);
  }
  return errorText(e, lang, { en: "Couldn't read that file.", ar: "تعذّرت قراءة الملف." });
}

/** Said before reading when most of a PDF's characters have no letter. */
export const unreadablePdf = (lang: Lang) =>
  lang === "ar"
    ? `معظم نص هذا الملف بلا حروف مقروءة (خطوطه لا تحمل النص). ${TRY_ANOTHER.ar}`
    : `Most of this file's text has no readable letters (its fonts don't carry the text). ${TRY_ANOTHER.en}`;

/** Said on the review when some characters had no letter. */
export const partlyUnreadable = (lang: Lang) =>
  lang === "ar"
    ? `بعض حروف هذا الملف غير مقروءة، فقد تنقص أجزاء مما يلي. لقراءة كاملة استخدم نسخة ‎.docx أو ‎.md.`
    : "Some characters in this file couldn't be read, so parts below may be missing. For a complete read, use a .docx or .md copy.";
