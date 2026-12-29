import { DashboardCard, EmptyHint, Progress } from "@/components/ui";
import type { AdminStats } from "../../types";

/** What people used Nabeeh for in the last 30 days, the commonest first (Stitch b1). */
export function NabeehUse({ ai, isAr }: { ai: NonNullable<AdminStats["ai"]>; isAr: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const names = {
    strategy: t("Strategy and briefs", "الاستراتيجية والبريف"),
    checks: t("Content checks", "فحص المحتوى"),
    writing: t("Rewriting and translation", "إعادة الصياغة والترجمة"),
    images: t("Mockup images", "صور النماذج"),
    chat: t("Questions and chat", "الأسئلة والمحادثة"),
  };
  const rows = (Object.keys(names) as (keyof typeof names)[])
    .map((key) => ({ key, count: ai.byUse[key] ?? 0 }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);
  return (
    <DashboardCard title={t("Nabeeh use", "استخدام نبيه")} subtitle={t("Last 30 days", "آخر 30 يومًا")} as="h2">
      {rows.length === 0 ? (
        <EmptyHint>{t("Nobody has used Nabeeh yet.", "لم يستخدم أحد نبيه بعد.")}</EmptyHint>
      ) : (
        <ul className="flex flex-col gap-space-5">
          {rows.map((row) => (
            <li key={row.key} className="flex flex-col gap-space-2">
              <span className="flex items-center justify-between gap-space-3 text-caption">
                <span className="text-text">{names[row.key]}</span>
                <span dir="ltr" className="font-semibold tabular-nums text-text-muted">{row.count.toLocaleString("en-US")}</span>
              </span>
              <span className="flex"><Progress size="md" label={names[row.key]} value={(row.count / ai.last30d) * 100} /></span>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
