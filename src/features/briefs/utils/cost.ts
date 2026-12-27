import { demoTriesLeft } from "@/lib/data/demo";
import { formatDayMonth } from "@/components/ui";
import { plural } from "@/lib/i18n/plural";
import type { Quote } from "../types";

/**
 * What a new analysis would use, in one line (pricing v5.1: no credits, a
 * monthly limit per AI tool). "First analysis free" for a brand's first; else
 * the month's re-runs left and when they renew, so the limit is seen before
 * it is hit. Null when there is nothing to say (no monthly cap).
 */
export function allowanceLine(quote: Quote, isAr: boolean): string | null {
  if (quote.free) return isAr ? "التحليل الأول مجاني" : "First analysis free";
  const a = quote.allowance;
  const demo = demoTriesLeft(a, isAr);
  if (demo) return demo;
  if (!a || a.limit === null) return null;
  if (!a.onPlan || a.limit === 0) {
    return isAr ? "إعادة التحليل ليست ضمن خطة هذه العلامة" : "Re-runs aren't on this brand's plan";
  }
  const left = a.left ?? 0;
  const renews = formatDayMonth(new Date(`${a.renewsOn}T00:00:00Z`), isAr ? "ar" : "en");
  return isAr
    ? `${plural("ar", left, { zero: "لا إعادات متبقية", one: "إعادة واحدة متبقية", two: "إعادتان متبقيتان", few: "{n} إعادات متبقية", many: "{n} إعادة متبقية", other: "{n} إعادة متبقية" })} من ${a.limit} هذا الشهر · تتجدد في ${renews}`
    : `${plural("en", left, { one: "{n} re-run", other: "{n} re-runs" })} left of ${a.limit} this month · renews ${renews}`;
}
