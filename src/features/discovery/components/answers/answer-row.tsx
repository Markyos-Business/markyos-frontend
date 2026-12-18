"use client";

import { useState } from "react";
import { Button, Icon } from "@/components/ui";
import { translateText } from "@/features/strategy";
import type { ResponsesView, UploadedFile } from "../../types";
import { textIn } from "../../utils/question-types";
import { TYPE_RESULTS } from "./type-results";

type Row = ResponsesView["sections"][number]["questions"][number];

/**
 * One answer: the question, then what was said, in the language it was said in.
 * On paper (`paper`) the machine-translation control is left out.
 */
export function AnswerRow({
  question,
  lang,
  isAr,
  files,
  paper = false,
}: {
  question: Row;
  lang: "en" | "ar";
  isAr: boolean;
  files: Record<string, UploadedFile>;
  paper?: boolean;
}) {
  const [translation, setTranslation] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const Result = TYPE_RESULTS[question.type];
  const answer = question.answer;
  const foreign = !paper && answer && question.type === "text" && answer.answeredLanguage !== lang;

  const translate = async () => {
    if (translation) return setTranslation(null);
    setTranslating(true);
    try {
      setTranslation(await translateText(String(answer!.value), answer!.answeredLanguage === "ar" ? "ar-en" : "en-ar"));
    } catch {
      setTranslation(t("The translation service didn't answer. Try again in a minute.", "لم تستجب خدمة الترجمة. حاول بعد دقيقة."));
    }
    setTranslating(false);
  };

  return (
    <div
      id={`q-${question.id}`}
      className={`flex scroll-mt-space-10 flex-col print:break-inside-avoid-page gap-space-3 ${paper ? "" : "px-space-8"} py-space-6 shadow-rule-t transition-colors duration-base ease-standard first:shadow-none motion-reduce:transition-none ${question.visible ? "" : "opacity-60"}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-space-3">
        <h3 className="text-body font-medium text-text-secondary" dir="auto">
          {textIn(question.title, lang)}
        </h3>
        {!question.visible && <span className="text-caption text-text-muted">{t("Hidden by the client's answers", "مخفي بحسب إجابات العميل")}</span>}
      </div>
      {answer ? (
        <>
          {/* Arabic answers read natively: their own direction and leading. */}
          <div dir={answer.answeredLanguage === "ar" ? "rtl" : "ltr"} lang={answer.answeredLanguage} className={answer.answeredLanguage === "ar" ? "leading-[1.7]" : ""}>
            <Result question={question} value={answer.value} lang={lang} files={files} />
          </div>
          {foreign && (
            <div className="flex flex-col gap-space-2 print:hidden">
              <Button variant="ghost" onClick={() => void translate()} disabled={translating}>
                <Icon name="language" size={16} />
                {translating ? t("Translating…", "جارٍ الترجمة…") : translation ? t("Hide translation", "إخفاء الترجمة") : t("Show machine translation", "عرض ترجمة آلية")}
              </Button>
              {translation && (
                <p dir={lang === "ar" ? "rtl" : "ltr"} className="rounded-lg bg-surface-sunken px-space-5 py-space-4 text-body text-text-muted shadow-edge-soft">
                  <span className="mb-space-1 block text-caption">{t("Machine translation", "ترجمة آلية")}</span>
                  {translation}
                </p>
              )}
            </div>
          )}
        </>
      ) : (
        <p className="text-caption text-text-muted">{question.visible ? t("Not answered", "لم يُجَب عنه") : ""}</p>
      )}
    </div>
  );
}
