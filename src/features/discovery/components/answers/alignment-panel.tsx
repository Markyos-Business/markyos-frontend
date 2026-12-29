"use client";

import { demoTriesLeft } from "@/lib/data/demo";
import { useEffect, useState } from "react";
import { AlertBanner, Badge, Button, formatDayMonth, Icon, Skeleton } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { errorText } from "@/lib/api/errorText";
import { plural } from "@/lib/i18n/plural";
import { getAlignment, runAlignment } from "../../api/discovery.api";
import type { AlignmentReport, AlignmentStatus, AlignmentView } from "../../types";

/** While a report is being written, read it again this often. */
const POLL_MS = 4000;

const STATUS: Record<AlignmentStatus, { en: string; ar: string; tone: "success" | "warning" | "danger"; card: string }> = {
  // Stitch e3: agreement is a plain card; a split is tinted so it reads first.
  agree: { en: "Agree", ar: "متفقون", tone: "success", card: "border-hairline bg-surface-0" },
  partly: { en: "Partly agree", ar: "متفقون جزئيًا", tone: "warning", card: "border-warning/50 bg-warning-soft/40" },
  disagree: { en: "Disagree", ar: "مختلفون", tone: "danger", card: "border-danger/50 bg-danger-soft/40" },
};

/**
 * The leadership alignment report on a leadership questionnaire's answers
 * page: where the leaders agree, partly agree or disagree, each one quoted by
 * their own answer, and what the company has to decide. The server writes it
 * (apps/ai/alignment.py) once two leaders have submitted; this only asks and
 * shows. A quote opens the leader's answer (`?response=…&q=…`).
 */
export function AlignmentPanel({ formId, isAr, answersHref }: { formId: string; isAr: boolean; answersHref: string }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const lang = isAr ? "ar" : "en";
  const request = useRequest(() => getAlignment(formId), formId);
  const [view, setView] = useState<AlignmentView | null>(null);
  const [starting, setStarting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const current = view ?? request.data;
  const report = current?.report ?? null;
  const writing = report?.status === "queued" || report?.status === "running";

  // A report being written: read it again until it is ready or failed.
  useEffect(() => {
    if (!writing) return;
    const timer = window.setTimeout(async () => {
      try {
        setView(await getAlignment(formId));
      } catch {
        /* a blip: the next tick reads again */
      }
    }, POLL_MS);
    return () => window.clearTimeout(timer);
  }, [writing, formId, current]);

  if (!current && request.loading) return <Skeleton className="h-40 w-full rounded-card" />;
  if (!current) {
    return <AlertBanner message={errorText(request.failure, lang, { en: "Couldn't load the alignment report.", ar: "تعذّر تحميل تقرير التوافق." })} />;
  }

  const themes = report?.status === "ready" ? (report.content?.themes ?? []) : [];
  const agreed = themes.filter((theme) => theme.status === "agree").length;
  const enough = current.leaders >= current.minLeaders;
  const a = current.allowance;
  const left = demoTriesLeft(a, isAr) ?? (
    a.limit === null
      ? null
      : !a.onPlan || a.limit === 0
        ? t("Alignment reports aren't on this brand's plan", "تقارير التوافق ليست ضمن خطة هذا البراند")
        : isAr
          ? `يتبقى ${plural("ar", a.left ?? 0, { zero: "لا شيء", one: "تقرير واحد", two: "تقريران", few: "{n} تقارير", many: "{n} تقريرًا", other: "{n} تقرير" })} من ${a.limit} هذا الشهر · تتجدد في ${formatDayMonth(new Date(`${a.renewsOn}T00:00:00Z`), "ar")}`
          : `${plural("en", a.left ?? 0, { one: "{n} report", other: "{n} reports" })} left of ${a.limit} this month · renews ${formatDayMonth(new Date(`${a.renewsOn}T00:00:00Z`), "en")}`);

  const start = async () => {
    setStarting(true);
    setFailure(null);
    try {
      const started = await runAlignment(formId, lang);
      setView({ ...current, report: started });
    } catch (err) {
      setFailure(errorText(err, lang, { en: "The report couldn't start. Try again.", ar: "تعذّر بدء التقرير. حاول مرة أخرى." }));
    } finally {
      setStarting(false);
    }
  };

  return (
    <section className="flex flex-col gap-space-6 rounded-card border border-hairline bg-card p-space-8" aria-labelledby="alignment-title" data-alignment>
      <div className="flex flex-wrap items-start justify-between gap-space-4 pb-space-5 shadow-rule-b">
        <div className="flex min-w-0 flex-col gap-space-2">
          <div className="flex flex-wrap items-center gap-space-3">
            <h2 id="alignment-title" className="text-h5 font-semibold text-text">
              {t("Leadership alignment report", "تقرير التوافق القيادي")}
            </h2>
            {themes.length > 0 && (
              // Stitch e3: the share agreed, with what it counts on hover and for a screen reader.
              <Badge tone={agreed === themes.length ? "success" : agreed * 2 >= themes.length ? "warning" : "danger"} title={t(`${agreed} of ${themes.length} themes agreed`, `المتفق عليه: ${agreed} من ${themes.length}`)}>
                {t(`${Math.round((agreed / themes.length) * 100)}% agreement`, `توافق ${Math.round((agreed / themes.length) * 100)}%`)}
                <span className="sr-only"> · {t(`${agreed} of ${themes.length} themes agreed`, `المتفق عليه: ${agreed} من ${themes.length}`)}</span>
              </Badge>
            )}
          </div>
          <p className="text-body text-text-muted">
            {enough
              ? isAr
                ? `أجاب ${plural("ar", current.leaders, { one: "قائد واحد", two: "قائدان", few: "{n} قادة", many: "{n} قائدًا", other: "{n} قائد" })}. يقارن التقرير إجاباتهم: أين يتفقون، وأين يختلفون، وما الذي يجب حسمه.`
                : `${plural("en", current.leaders, { one: "{n} leader has", other: "{n} leaders have" })} answered. The report compares their answers: where they agree, where they don't, and what to decide.`
              : isAr
                ? `أجاب ${current.leaders} من ${current.minLeaders}. يُكتب التقرير بعد أن يجيب قائدان على الأقل.`
                : `${current.leaders} of ${current.minLeaders} leaders have answered. The report is written once at least two have.`}
          </p>
        </div>
        {current.canRun && enough && !writing && (
          <div className="flex flex-col items-end gap-space-2">
            <Button
              variant={report ? "secondary" : "primary"}
              size="sm"
              onClick={() => void start()}
              loading={starting}
              disabled={!a.allowed}
              disabledReason={left ?? undefined}
              icon={<Icon name={report ? "sync" : "chart-line"} size={16} />}
            >
              {report ? t("Write again", "اكتبه من جديد") : t("Write report", "اكتب التقرير")}
            </Button>
            {left && <span className="text-caption text-text-muted">{left}</span>}
          </div>
        )}
      </div>

      <AlertBanner message={failure} />

      {writing && (
        <p role="status" className="flex items-center gap-space-3 text-body text-text">
          <Icon name="clock" size={16} className="text-accent-text" />
          {t("Writing the report. This takes a few minutes; you can leave this page.", "يُكتب التقرير. يستغرق ذلك بضع دقائق، ويمكنك مغادرة هذه الصفحة.")}
        </p>
      )}
      {report?.status === "failed" && (
        <AlertBanner tone="danger" message={t("The report couldn't be written, and it didn't use your allowance. Try again.", "تعذّرت كتابة التقرير، ولم يُحتسب من حدّك. حاول مرة أخرى.")} />
      )}
      {report?.status === "ready" && report.content && <Report report={report} isAr={isAr} answersHref={answersHref} />}
    </section>
  );
}

function Report({ report, isAr, answersHref }: { report: AlignmentReport; isAr: boolean; answersHref: string }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const content = report.content!;
  const lang = isAr ? "ar" : "en";
  /** Where a quote opens: that leader's answer, on this page. */
  const hrefOf = (sourceId: string) => {
    const source = report.sources[sourceId];
    if (!source) return null;
    return `${answersHref}?response=${encodeURIComponent(source.responseId)}&q=${encodeURIComponent(source.questionId)}`;
  };
  return (
    <div className="flex flex-col gap-space-8">
      <p dir="auto" className="text-body text-text">{content.summary}</p>
      <ol className="flex flex-col gap-space-3">
        {content.themes.map((theme, i) => (
          <li key={i} className={`flex flex-col gap-space-4 rounded-card border p-space-6 ${STATUS[theme.status].card}`} data-theme-status={theme.status}>
            <div className="flex flex-wrap items-center justify-between gap-space-3">
              <h3 dir="auto" className="text-body font-semibold text-text">{theme.title}</h3>
              <Badge tone={STATUS[theme.status].tone}>{STATUS[theme.status][lang]}</Badge>
            </div>
            <p dir="auto" className="text-body text-text-muted">{theme.summary}</p>
            <ul className="flex flex-col gap-space-4">
              {theme.positions.map((p, j) => (
                <li key={j} className="flex flex-col gap-space-2">
                  <span className="text-body font-semibold text-text"><bdi>{p.leader}</bdi></span>
                  <span dir="auto" className="text-body text-text">{p.stance}</span>
                  {p.citations.map((c, k) => {
                    const href = hrefOf(c.sourceId);
                    const quote = <q dir="auto">{c.quote}</q>;
                    return (
                      <span key={k} className="text-caption text-text-muted">
                        {href ? (
                          // A plain link: this page reloads on that leader's answers and
                          // jumps to the quoted one (a client-side change of only the
                          // query string doesn't reach the answers above).
                          <a href={href} className="inline-flex items-center gap-space-2 hover:text-text" aria-label={`${p.leader}: ${c.quote}`}>
                            {quote} <Icon name="arrow-right" size={16} />
                          </a>
                        ) : (
                          quote
                        )}
                      </span>
                    );
                  })}
                </li>
              ))}
            </ul>
            {theme.decide && (
              <p className="flex items-start gap-space-3 text-body text-text">
                <Icon name="bullseye" size={16} className="mt-0.5 shrink-0 text-accent-text" />
                <span dir="auto">{theme.decide}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
      {content.decisions.length > 0 && (
        <div className="flex flex-col gap-space-3">
          <h3 className="text-h5 font-bold text-text">{t("What to decide", "ما الذي يجب حسمه")}</h3>
          <ol className="flex list-decimal flex-col gap-space-3 ps-space-6">
            {content.decisions.map((d, i) => (
              <li key={i} className="text-body text-text">
                <span dir="auto" className="font-semibold">{d.title}</span>
                <span dir="auto" className="block text-text-muted">{d.why}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="text-caption text-text-muted">
        {t(
          `Written ${formatDayMonth(new Date(report.createdAt), "en", true)} from ${report.leaders.length} leaders' answers. The report shows where they stand; the decisions are yours.`,
          `كُتب في ${formatDayMonth(new Date(report.createdAt), "ar", true)} من إجابات ${report.leaders.length} قادة. يُظهر التقرير مواقفهم، والقرار لكم.`,
        )}
      </p>
    </div>
  );
}
