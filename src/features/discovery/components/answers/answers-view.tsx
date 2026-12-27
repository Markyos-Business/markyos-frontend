"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ActionsDropdown, AlertBanner, Badge, Button, EmptyState, Icon, Skeleton, useDialog, useToast } from "@/components/ui";
import { useCitationJump } from "@/hooks/useCitationJump";
import { STATUS_META } from "../../constants";
import { useResponses } from "../../hooks/answers/use-responses";
import { textIn } from "../../utils/question-types";
import { reopenForm } from "../../api/discovery.api";
import type { FormEventType } from "../../types";
import { formatDayTime, formatDuration } from "../../utils/format";
import { AlignmentPanel } from "./alignment-panel";
import { LeadersCard } from "./leaders-card";
import { AnswerRow } from "./answer-row";
import { printAnswersHref } from "../../hooks/print/use-print-answers";
import { errorText } from "@/lib/api/errorText";
import { trackProductEvent } from "@/lib/api/product-events";

type AnswersViewProps = {
  formId: string;
  builderHref: string;
  sendHref: string;
  strategyHref: string;
  isAr: boolean;
  /** The brand's AI analysis of these answers, when it has one. */
  analysisHref?: string;
  /** At the end of the sections box: the related calls. */
  aside?: React.ReactNode;
};

const EVENT_LABELS: Record<FormEventType, { en: string; ar: string; icon: string }> = {
  created: { en: "Created", ar: "أُنشئ", icon: "plus" },
  sent: { en: "Sent", ar: "أُرسل", icon: "envelope" },
  opened: { en: "Opened", ar: "فُتح", icon: "eye" },
  first_answer: { en: "First answer", ar: "أول إجابة", icon: "pen" },
  section_completed: { en: "Section completed", ar: "اكتمل قسم", icon: "check" },
  submitted: { en: "Submitted", ar: "سُلِّم", icon: "check-circle" },
  reminded: { en: "Reminder sent", ar: "أُرسل تذكير", icon: "clock" },
  reopened: { en: "Reopened", ar: "أُعيد فتحه", icon: "undo" },
  analysed: { en: "Analysed", ar: "حُلِّل", icon: "chart-line" },
};

/**
 * What the client said: the timeline, the counters, and every answer by
 * section, each in the language it was written in.
 */
export function AnswersView({ formId, builderHref, sendHref, strategyHref, isAr, analysisHref, aside }: AnswersViewProps) {
  // A leadership questionnaire: whose answers (`?response=`), and the page to link quotes back to.
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const responseId = params.get("response");
  const { data, error, loading, reload } = useResponses(formId, responseId);
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const [sectionId, setSectionId] = useState<string | null>(null);
  const lang = isAr ? "ar" : "en";
  // A citation in the analysis opens the exact answer (`?q=<question id>`).
  useCitationJump(!!data?.response, (params) => (params.get("q") ? `q-${params.get("q")}` : null));
  const t = (en: string, ar: string) => (isAr ? ar : en);

  // Reading a submitted answer ticks "Read your client's answers" on the first-steps list.
  const viewedId = data?.response?.submittedAt ? data.response.id : null;
  const viewedBrand = data?.form.workspaceId ?? "";
  useEffect(() => {
    if (viewedId) trackProductEvent("brief_answers_viewed", { responseId: viewedId }, viewedBrand);
  }, [viewedId, viewedBrand]);

  if (error && !data) return <EmptyState icon="exclamation-circle" title={t("Couldn't load the answers", "تعذّر تحميل الإجابات")} description={error} />;
  if (loading && !data) return <Skeleton className="h-96 w-full rounded-card" />;
  if (!data) return null;

  const { form, counters } = data;
  const status = STATUS_META[form.status];
  const files = data.files;
  const shown = data.sections.filter((s) => !sectionId || s.id === sectionId);

  const reopen = async () => {
    const ok = await confirm({
      title: t("Reopen this questionnaire?", "إعادة فتح الاستبيان؟"),
      body: t("Your client can change their answers and submit again.", "يمكن لعميلك تعديل إجاباته وإرسالها من جديد."),
      confirmLabel: t("Reopen", "إعادة الفتح"),
      isAr,
    });
    if (!ok) return;
    try {
      await reopenForm(formId);
      showToast(t("Reopened", "أُعيد فتحه"), "success");
      reload();
    } catch (err) {
      showToast(errorText(err, isAr ? "ar" : "en", { en: "That didn't work.", ar: "لم ينجح ذلك." }), "danger");
    }
  };

  return (
    <div className="flex flex-col gap-space-8 print:gap-space-6">
      {/* Whose answers, how many, and the two things to do with them (Stitch b9); the rest is in the ⋯ menu. */}
      <header className="flex flex-wrap items-center justify-between gap-space-6">
        <div className="flex min-w-0 flex-col gap-space-1">
          <div className="flex flex-wrap items-center gap-x-space-4 gap-y-space-2">
            <h1 className="text-h2 font-bold text-text"><bdi>{form.name}</bdi></h1>
            <Badge tone={status.tone} dot>
              {status[lang]} · <bdi dir="ltr" className="tabular-nums">{counters.answered}/{counters.total}</bdi>
            </Badge>
          </div>
          <p className="text-body text-text-muted">
            {[
              form.manyRespondents
                ? t("Leadership questionnaire", "استبيان القيادة")
                : form.recipientName
                  ? t(`Answered by ${form.recipientName}`, `أجابه ${form.recipientName}`)
                  : t("No client named", "لم يُحدَّد العميل"),
              counters.timeToSubmitSeconds ? t(`In ${formatDuration(counters.timeToSubmitSeconds, false)}`, `خلال ${formatDuration(counters.timeToSubmitSeconds, true)}`) : null,
              counters.respondents > 1 ? t(`${counters.respondents} respondents`, `المجيبون: ${counters.respondents}`) : null,
              counters.files > 0 ? t(`Files: ${counters.files}`, `الملفات: ${counters.files}`) : null,
            ].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-space-3 print:hidden">
          {form.status === "submitted" && (
            <Button variant="secondary" onClick={() => void reopen()} icon={<Icon name="lock-open" size={16} />}>
              {t("Reopen", "إعادة فتح")}
            </Button>
          )}
          {/* A paper copy of these answers in its own tab, without the app around it. */}
          <Button variant="primary" onClick={() => window.open(printAnswersHref(formId, data.response?.id), "_blank", "noopener")} icon={<Icon name="file-export" size={16} />}>
            {t("Export PDF", "تصدير PDF")}
          </Button>
          <ActionsDropdown
            iconOnly
            align="end"
            label={t("More actions", "إجراءات أخرى")}
            items={[
              ...(analysisHref ? [{ label: t("Analysis", "التحليل"), icon: "chart-line", onSelect: () => router.push(analysisHref) }] : []),
              { label: t("Open in Strategy", "فتح في الاستراتيجية"), icon: "bullseye", onSelect: () => router.push(strategyHref) },
              { label: t("Questions", "الأسئلة"), icon: "pen", onSelect: () => router.push(builderHref) },
              { label: t("Theme and link", "التصميم والرابط"), icon: "link", onSelect: () => router.push(sendHref) },
            ]}
          />
        </div>
      </header>

      <AlertBanner message={error} />

      {/* Stitch e1–e3: who answered, beside what their answers add up to. */}
      {form.manyRespondents && (
        <div className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <LeadersCard
              leaders={data.leaders ?? []}
              token={form.linkRevoked ? null : form.publicToken}
              current={data.response?.id ?? null}
              onSelect={(id) => router.replace(`${pathname}?response=${encodeURIComponent(id)}`, { scroll: false })}
              isAr={isAr}
            />
          </div>
          <div className="min-w-0 lg:col-span-7">
            <AlignmentPanel formId={formId} isAr={isAr} answersHref={pathname} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="flex flex-col gap-space-6 lg:sticky lg:top-0 print:hidden">
          <nav aria-label={t("Sections", "الأقسام")} className="flex flex-col gap-space-1 rounded-card border border-hairline bg-canvas p-space-3">
            <span className="px-space-3 pb-space-2 pt-space-1 text-caption font-semibold text-text-faint">
              {t(`Questionnaire sections (${data.sections.length})`, `أقسام الاستبيان (${data.sections.length})`)}
            </span>
            <button /* button-audit-ignore: an item in the sections side navigation */
              type="button"
              aria-current={!sectionId ? "true" : undefined}
              onClick={() => setSectionId(null)}
              className={`flex min-h-10 items-center rounded-control px-space-3 text-start text-body font-semibold ${!sectionId ? "border border-hairline bg-surface-0 text-text" : "text-text-muted hover:text-text"}`}
            >
              {t("All sections", "كل الأقسام")}
            </button>
            {data.sections.map((s, i) => {
              const answered = s.questions.filter((q) => q.answer).length;
              const visible = s.questions.filter((q) => q.visible).length;
              return (
                <button /* button-audit-ignore: an item in the sections side navigation */
                  key={s.id}
                  type="button"
                  aria-current={sectionId === s.id ? "true" : undefined}
                  onClick={() => setSectionId(s.id)}
                  className={`flex min-h-10 items-center justify-between gap-space-3 rounded-control px-space-3 text-start text-body font-semibold ${
                    sectionId === s.id ? "border border-hairline bg-surface-0 text-text" : "text-text-muted hover:text-text"
                  }`}
                >
                  <span className="flex min-w-0 gap-space-2"><span className="tabular-nums">{i + 1}.</span><span className="truncate" dir="auto">{textIn(s.title, lang)}</span></span>
                  <span className="text-caption tabular-nums">
                    {answered}/{visible}
                  </span>
                </button>
              );
            })}
            {aside}
          </nav>

          <section aria-label={t("Timeline", "الخط الزمني")} className="flex flex-col gap-space-5 rounded-card border border-hairline bg-surface-0 p-space-8">
            <h2 className="text-h5 font-bold">{t("Timeline", "الخط الزمني")}</h2>
            <ol className="flex flex-col gap-space-5">
              {data.events.map((e, i) => {
                const meta = EVENT_LABELS[e.type];
                return (
                  <li key={i} className="flex gap-space-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-on-soft">
                      <Icon name={meta.icon} size={16} />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-body font-semibold">{meta[lang]}</span>
                      <span className="text-caption text-text-muted">
                        {formatDayTime(e.at, isAr)}
                        {e.actor ? ` · ${e.actor}` : ""}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-space-6">
          {!data.response && (
            <EmptyState
              icon="inbox"
              title={t("No answers yet", "لا إجابات بعد")}
              description={
                form.status === "draft"
                  ? t("Send the questionnaire and answers appear here as your client saves them.", "أرسل الاستبيان، وستظهر الإجابات هنا فور حفظها.")
                  : t("Answers appear here as your client saves them.", "ستظهر الإجابات هنا فور حفظ عميلك لها.")
              }
            />
          )}
          {data.response &&
            shown.map((s) => (
              <section key={s.id} className="flex flex-col gap-space-5">
                <h2 className="text-h5 font-semibold" dir="auto">
                  {textIn(s.title, lang)}
                </h2>
                {s.questions.map((q) => (
                  <AnswerRow key={q.id} question={q} lang={lang} isAr={isAr} files={files} />
                ))}
              </section>
            ))}
        </div>
      </div>
    </div>
  );
}
