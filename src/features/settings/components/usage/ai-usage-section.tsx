"use client";

import { EmptyHint, formatDate, Progress, Row, Section } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { api, API_ENABLED } from "@/lib/api/client";
import type { Allowance } from "@/features/briefs";
import type { Workspace } from "@/types";

type ViewerDaily = { checks: number; questions: number; viewers: { email: string; checks: number; questions: number }[] };
type Limits = { plan: string; enforced: boolean; renewsOn: string; tools: Record<string, Allowance>; viewerDaily?: ViewerDaily };

const getLimits = (brandId: string) => api<Limits>(`/brands/${encodeURIComponent(brandId)}/ai-limits/`);

/** The tools in the order people meet them, with their names (apps/ai/limits.TOOLS). */
const TOOLS: { key: string; en: string; ar: string }[] = [
  { key: "section_copy", en: "Guideline section drafts", ar: "نصوص أقسام الدليل" },
  { key: "mockup", en: "AI mockups", ar: "موك اب بالذكاء الاصطناعي" },
  { key: "analysis_first", en: "First analyses", ar: "التحليلات الأولى" },
  { key: "analysis_rerun", en: "Analysis re-runs", ar: "إعادة التحليل" },
  { key: "quick_check", en: "Quick tone checks", ar: "مراجعات النبرة السريعة" },
  { key: "writing", en: "Deep checks, rewrites and translations", ar: "مراجعات معمّقة وإعادة صياغة وترجمة" },
  { key: "ask", en: "Ask the Brand questions", ar: "أسئلة «اسأل علامتك»" },
  { key: "expert", en: "Nabeeh messages", ar: "رسائل نبيه" },
];

/**
 * This month's AI use on the brand, tool by tool, against its plan's limits
 * (the server's own count, apps/ai/limits.summary). A Company owner also sees
 * each viewer's tone checks and questions today against their daily cap.
 */
export function AiUsageSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const limits = useRequest(() => getLimits(ws.id), ws.id);
  if (!API_ENABLED) return null;
  const data = limits.data;
  const date = (iso: string) => formatDate(new Date(iso), "short", isAr ? "ar" : "en-GB");
  // Tools a plan doesn't have (a limit of 0) aren't listed: hidden, not shown locked.
  const rows = data ? TOOLS.filter((x) => data.tools[x.key] && data.tools[x.key].limit !== 0) : [];
  return (
    <Section title={t("AI use this month", "استخدام الذكاء الاصطناعي هذا الشهر")} icon="chart-bar">
      {data && <p className="text-body text-text-muted">{t(`Counted on this brand's plan. Uses come back on ${date(data.renewsOn)}.`, `يُحتسب على خطة هذه العلامة، ويتجدد في ${date(data.renewsOn)}.`)}</p>}
      {limits.error ? (
        <EmptyHint>{t("Couldn't load this month's use.", "تعذّر تحميل استخدام هذا الشهر.")}</EmptyHint>
      ) : !data ? null : (
        <div className="flex flex-col">
          {rows.map(({ key, en, ar }) => {
            const a = data.tools[key];
            const name = t(en, ar);
            const amount = a.limit === null ? t(`${a.used} used, no monthly cap`, `استُخدم ${a.used}، بلا حد شهري`) : t(`${a.used} of ${a.limit}`, `${a.used} من ${a.limit}`);
            return (
              <Row
                key={key}
                label={name}
                hint={
                  a.trial
                    ? t("Trial limit", "حدّ التجربة")
                    : a.packLeft
                      ? t(`Then ${a.packLeft} more from packs`, `ثم ${a.packLeft} إضافية من الحزم`)
                      : undefined
                }
                right={
                  <span className="flex w-48 items-center gap-ctl-row">
                    {a.limit !== null && <Progress value={(a.used / Math.max(a.limit, 1)) * 100} label={name} tone={a.left === 0 ? "danger" : "accent"} />}
                    <span className="shrink-0 text-caption tabular-nums text-text-muted">{amount}</span>
                  </span>
                }
              />
            );
          })}
        </div>
      )}
      {data?.viewerDaily && (
        <div className="flex flex-col gap-space-3" data-viewer-daily>
          <span className="text-caption text-text-muted">
            {t(
              `Each viewer has ${data.viewerDaily.checks} tone checks and ${data.viewerDaily.questions} questions a day, within the brand's monthly limits.`,
              `لكل مشاهد ${data.viewerDaily.checks} مراجعة نبرة و${data.viewerDaily.questions} سؤالًا في اليوم، ضمن الحدود الشهرية للعلامة.`,
            )}
          </span>
          {data.viewerDaily.viewers.length === 0 ? (
            <EmptyHint>{t("No viewers on this brand yet.", "لا مشاهدين على هذه العلامة بعد.")}</EmptyHint>
          ) : (
            data.viewerDaily.viewers.map((v) => (
              <Row
                key={v.email}
                label={v.email}
                right={
                  <span className="text-caption tabular-nums text-text-muted">
                    {t(
                      `Today: ${v.checks}/${data.viewerDaily!.checks} checks · ${v.questions}/${data.viewerDaily!.questions} questions`,
                      `اليوم: ${v.checks}/${data.viewerDaily!.checks} مراجعة · ${v.questions}/${data.viewerDaily!.questions} سؤال`,
                    )}
                  </span>
                }
              />
            ))
          )}
        </div>
      )}
    </Section>
  );
}
