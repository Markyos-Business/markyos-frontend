"use client";

import { Badge, Button, ErrorState, Icon, PageHeader, Skeleton, StatTile } from "@/components/ui";
import { STATUS_META } from "../../constants";
import { usePrintAnswers } from "../../hooks/print/use-print-answers";
import { formatDay, formatDuration } from "../../utils/format";
import { textIn } from "../../utils/question-types";
import { AnswerRow } from "../answers/answer-row";

/**
 * /print/answers/[formId]: every answer of a questionnaire as a light
 * document, with none of the app around it, ready for "Save as PDF".
 */
export function PrintAnswersView({ formId, responseId }: { formId: string; responseId?: string | null }) {
  const { answers, isAr } = usePrintAnswers(formId, responseId);
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const lang = isAr ? "ar" : "en";
  const data = answers.data;

  if (answers.error && !data) {
    return (
      <main className="mx-auto max-w-4xl p-space-10">
        <ErrorState message={answers.error} onRetry={answers.reload} />
      </main>
    );
  }
  if (!data) {
    return (
      <main className="mx-auto flex max-w-4xl flex-col gap-5 p-space-10" aria-busy="true">
        <Skeleton className="h-10 w-72 rounded-lg" />
        <Skeleton className="h-96 w-full rounded-card" />
      </main>
    );
  }

  const { form, counters, response } = data;
  const status = STATUS_META[form.status];
  const who = response?.respondentName || form.recipientName;

  return (
    <main
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-space-8 bg-canvas px-space-6 py-space-10 text-text sm:px-space-10 print:max-w-none print:p-0"
    >
      <div className="flex justify-end print:hidden">
        <Button variant="secondary" size="sm" icon={<Icon name="file-export" size={16} />} onClick={() => window.print()}>
          {t("Print / save as PDF", "طباعة / حفظ PDF")}
        </Button>
      </div>

      <PageHeader
        eyebrow={form.workspaceName}
        title={form.name}
        description={
          <span className="flex flex-wrap items-center gap-ctl-row text-caption text-text-muted">
            <Badge tone={status.tone} dot>
              {status[lang]}
            </Badge>
            {who && <bdi>{who}</bdi>}
            {response?.submittedAt && <span>{t(`Submitted ${formatDay(response.submittedAt, false)}`, `أُرسل ${formatDay(response.submittedAt, true)}`)}</span>}
          </span>
        }
      />

      <div className="grid grid-cols-4 gap-space-4 print:break-inside-avoid-page">
        <StatTile value={`${counters.answered}/${counters.total}`} label={t("Answered", "أُجيب عنها")} />
        <StatTile value={formatDuration(counters.timeToSubmitSeconds, isAr)} label={t("Time to submit", "مدة الإجابة")} />
        <StatTile value={counters.respondents} label={t("Respondents", "المجيبون")} />
        <StatTile value={counters.files} label={t("Files", "الملفات")} />
      </div>

      {!response ? (
        <p className="text-body text-text-muted">{t("No answers yet.", "لا إجابات بعد.")}</p>
      ) : (
        data.sections.map((s) => (
          <section key={s.id} className="flex flex-col">
            <h2 className="pb-space-2 text-h4 font-medium" dir="auto">
              {textIn(s.title, lang)}
            </h2>
            {s.questions.map((q) => (
              <AnswerRow key={q.id} question={q} lang={lang} isAr={isAr} files={data.files} paper />
            ))}
          </section>
        ))
      )}
    </main>
  );
}
