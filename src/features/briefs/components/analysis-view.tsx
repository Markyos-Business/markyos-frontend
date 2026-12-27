"use client";

import { useEffect, useRef, useState } from "react";
import { AlertBanner, Badge, Button, EmptyState, Icon, PageHeader, Skeleton, Tooltip, useToast } from "@/components/ui";
import { SelectField } from "@/components/ui";
import { formatDay } from "@/features/discovery";
import { useBriefAnalysis } from "../hooks/use-brief-analysis";
import { useBriefOverview } from "../hooks/use-brief-overview";
import { startAnalysis } from "../api/briefs.api";
import { allowanceLine } from "../utils/cost";
import type { Workspace } from "@/types";
import { StudioReport } from "./report/studio-report";
import { ShareWithClient } from "./share/share-with-client";
import { CompareVersions } from "./report/compare-versions";
import { RunningView } from "./run/running-view";
import { RunPanel } from "./run/run-panel";
import { errorText } from "@/lib/api/errorText";

type AnalysisViewProps = { brandId: string; brandSlug: string; isAr: boolean; workspace: Workspace };

/**
 * A brand's Analysis tab: run the first analysis, watch it run, and read the
 * report, version by version.
 */
export function AnalysisView({ brandId, brandSlug, isAr, workspace }: AnalysisViewProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const overview = useBriefOverview(brandId);
  const { showToast } = useToast();
  const [chosen, setChosen] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const versions = overview.data?.versions ?? [];
  const selectedId = chosen ?? versions[0]?.id ?? null;
  const { analysis, error, replaceSection } = useBriefAnalysis(selectedId, isAr);
  const running = !!analysis && (analysis.status === "queued" || analysis.status === "running");

  // Finished while open: say so, and refresh the versions.
  const wasRunning = useRef(false);
  useEffect(() => {
    if (wasRunning.current && analysis && !running) {
      showToast(analysis.status === "ready" ? t("The analysis is ready", "التحليل جاهز") : t("The analysis didn't finish", "لم يكتمل التحليل"), analysis.status === "ready" ? "success" : "danger");
      overview.reload();
    }
    wasRunning.current = running;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the run's state changes
  }, [running, analysis?.status]);

  const run = async (language: "en" | "ar") => {
    setStarting(true);
    try {
      // No cost to confirm (pricing v5.1); at the month's limit the server
      // refuses and errorText says so.
      const started = await startAnalysis(brandId, language, false);
      if (started) {
        setChosen(started.id);
        overview.reload();
      }
    } catch (err) {
      showToast(errorText(err, isAr ? "ar" : "en", { en: "That didn't start.", ar: "لم يبدأ ذلك." }), "danger");
    }
    setStarting(false);
  };

  const data = overview.data;
  const header = analysis && data && (
    <div className="flex flex-wrap items-end justify-between gap-ctl-row">
      <div className="flex flex-wrap items-end gap-ctl-row">
        <div className="w-52">
          <SelectField
            label={t("Version", "الإصدار")}
            value={analysis.id}
            onChange={(value) => setChosen(value)}
            options={versions.map((v) => ({
              value: v.id,
              label: `${t("Version", "الإصدار")} ${v.version} · ${formatDay(v.createdAt, isAr)}`,
            }))}
          />
        </div>
        <Badge>{analysis.language === "ar" ? "العربية" : "English"}</Badge>
        {/* Said, not just shown: "Free run" alone didn't say what made it free. */}
        {analysis.isFreeRun && (
          <Tooltip content={t("This was the brand's first analysis, which is free.", "كان هذا أول تحليل للعلامة، وهو مجاني.")}>
            <span tabIndex={0} className="rounded-md"><Badge tone="success">{t("Free run", "تشغيل مجاني")}</Badge></span>
          </Tooltip>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-ctl-row">
        {analysis.status === "ready" && <CompareVersions current={analysis} versions={versions} isAr={isAr} />}
        {analysis.status === "ready" && (
          <Button
            variant="secondary"
            icon={<Icon name="file-export" size={16} />}
            onClick={() => window.open(`/print/analysis/${analysis.id}`, "_blank", "noopener")}
          >
            {t("Export PDF", "تصدير PDF")}
          </Button>
        )}
        {data.canEdit && !workspace.isDemo && analysis.status === "ready" && <ShareWithClient analysis={analysis} isAr={isAr} />}
        {data.canEdit && data.configured && (
          <>
            <Button variant="secondary" onClick={() => void run(analysis.language)} disabled={starting || running} icon={<Icon name="history" size={16} />}>
              {t("Run again", "تشغيل مجددًا")}
            </Button>
            {/* What's left of the month's re-runs, seen before the limit is hit. */}
            {allowanceLine(data.quote, isAr) && <span className="text-caption text-text-muted">{allowanceLine(data.quote, isAr)}</span>}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("Analysis", "التحليل")}
        description={t(
          "A strategist's read of the brief: where the client contradicts itself, what's missing, and routes to take.",
          "قراءة استراتيجية للموجز: أين يناقض العميل نفسه، وما الذي ينقص، والمسارات الممكنة."
        )}
      />
      <AlertBanner message={overview.error ?? error} />
      {!data ? (
        overview.error ? (
          <EmptyState icon="exclamation-circle" title={t("Couldn't load the analysis", "تعذّر تحميل التحليل")} description={overview.error} />
        ) : (
          <Skeleton className="h-64 w-full rounded-card" />
        )
      ) : versions.length === 0 ? (
        <RunPanel overview={data} isAr={isAr} running={starting} onRun={(language) => void run(language)} />
      ) : !analysis ? (
        <Skeleton className="h-64 w-full rounded-card" />
      ) : running ? (
        <RunningView analysis={analysis} isAr={isAr} />
      ) : (
        // The report reads in its own language and direction, like its shared
        // and printed copy (report-document.tsx); the page around it keeps the
        // interface language. One language per report (screenshot, 5 Dec 2026:
        // English labels on an Arabic report).
        <div dir={analysis.language === "ar" ? "rtl" : "ltr"} lang={analysis.language}>
          <StudioReport
            workspace={workspace}
            analysis={analysis}
            slug={brandSlug}
            canEdit={data.canEdit}
            isAr={analysis.language === "ar"}
            onSection={replaceSection}
            header={header && <div dir={isAr ? "rtl" : "ltr"} lang={isAr ? "ar" : "en"}>{header}</div>}
            onRerun={() => void run(analysis.language)}
          />
        </div>
      )}
    </div>
  );
}
