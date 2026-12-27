"use client";

import Link from "next/link";
import { getAiLimits } from "@/lib/api/aiLimits";
import { useRequest } from "@/hooks/useRequest";

/**
 * The sidebar's AI credit (Stitch shell): how many Nabeeh messages the brand
 * has left this month, and the way to its plan. Nothing until the count is
 * in, and nothing on a plan without a monthly cap.
 * Once the month is used up, the uses left in packs. Only the owner, who has
 * the Billing tab, gets the link to it.
 */
export function AiCredit({ brandId, slug, isAr, canManage }: { brandId: string; slug: string; isAr: boolean; canManage: boolean }) {
  const { data } = useRequest(() => getAiLimits(brandId), brandId);
  const messages = data?.tools.expert;
  if (!messages || !messages.limit) return null;
  const left = messages.left ?? messages.limit;
  const packs = messages.packLeft ?? 0;
  const line = left === 0 && packs > 0
    ? isAr ? `رصيد الذكاء الاصطناعي: ${packs} من الحزم` : `AI credit: ${packs} from packs`
    : isAr ? `رصيد الذكاء الاصطناعي: ${left} من ${messages.limit}` : `AI credit: ${left} of ${messages.limit}`;
  return (
    <div data-ai-credit title={isAr ? "رسائل نبيه المتبقية هذا الشهر" : "Nabeeh messages left this month"} className="flex flex-col gap-space-1 rounded-card border border-hairline bg-card p-space-3">
      <span className="text-caption tabular-nums text-text-muted">{line}</span>
      {canManage && <Link /* button-audit-ignore: a text link inside the credit note */ href={`/w/${slug}/settings?tab=billing`} className="mk-tap self-start text-caption font-semibold text-accent-text">{isAr ? "إدارة الباقة" : "Manage plan"}</Link>}
    </div>
  );
}
