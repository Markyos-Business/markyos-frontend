"use client";

import { AlertBanner, Badge, Button, ContentCard, ErrorState, Icon, KeyValueList, Skeleton } from "@/components/ui";
import type { KeyValueItem } from "@/components/ui";
import { ACCOUNT_TYPES } from "@/constants/accountTypes";
import type { AccountType } from "@/types";
import { errorText } from "@/lib/api/errorText";
import type { LaunchOfferState } from "../../hooks/billing/use-launch-offer";
import { useAdminLaunchLang } from "../../hooks/shared/use-admin-lang";
import type { AdminLaunchOfferStatus } from "../../types";
import { day } from "./format";
import { LaunchOfferDialog, utcDay } from "./launch-offer-dialog";

const TONES: Record<AdminLaunchOfferStatus, "success" | "info" | "neutral"> = { live: "success", scheduled: "info", ended: "neutral", off: "neutral" };

/**
 * The launch offer as the server holds it: status, its days (UTC), the fixed
 * terms, who set it last, and the two things an admin can do. Missing PayPal
 * launch plans are shown first, since the server won't save dates without them.
 */
export function LaunchOfferPanel({ state }: { state: LaunchOfferState }) {
  const { l, lang, isAr } = useAdminLaunchLang();
  const { offer, request } = state;

  if (request.error && !offer) return <ErrorState message={errorText(request.failure, lang, l.loadFailed)} onRetry={request.reload} />;
  if (!offer) return <Skeleton className="h-64 w-full rounded-card" />;

  const typeName = (kind: string) => {
    const known = ACCOUNT_TYPES[kind as AccountType];
    return known ? (isAr ? known.arLabel : known.label) : kind;
  };
  const running = offer.status === "live" || offer.status === "scheduled";
  const items: KeyValueItem[] = [
    { label: l.fields.status, value: <Badge tone={TONES[offer.status]} dot>{l.statuses[offer.status]}</Badge> },
    { label: l.fields.firstDay, value: offer.firstDay ? utcDay(offer.firstDay, lang) : offer.lastDay ? l.startsNow : "—" },
    { label: l.fields.lastDay, value: offer.lastDay ? utcDay(offer.lastDay, lang) : l.noEnd },
    { label: l.fields.terms, value: l.terms(offer.percentOff, offer.months) },
    {
      label: l.fields.source,
      value: offer.source === "admin" && offer.updatedBy ? l.source.admin(offer.updatedBy.name || offer.updatedBy.email, day(offer.updatedAt, lang)) : l.source[offer.source === "admin" ? "none" : offer.source],
    },
  ];

  return (
    <div className="flex flex-col gap-space-5">
      <p className="max-w-prose text-body text-text-muted">{l.intro(offer.percentOff, offer.months)}</p>
      {offer.missingPlans.length > 0 && <AlertBanner tone="warning" title={l.missing.title} message={l.missing.body(offer.missingPlans.map(typeName).join(isAr ? "، " : ", "))} />}
      <ContentCard>
        <div className="flex flex-col gap-space-5">
          <KeyValueList items={items} />
          <p className="text-caption text-text-muted">{l.utcNote}</p>
          <div className="flex flex-wrap items-center gap-ctl-row">
            <Button variant="primary" icon={<Icon name="calendar" size={18} />} onClick={() => state.setEditing(true)} disabled={offer.missingPlans.length > 0}>
              {running ? l.changeDates : l.setDates}
            </Button>
            {running && (
              <Button variant="danger" icon={<Icon name="times" size={18} />} onClick={() => void state.end()} loading={state.ending}>
                {l.end}
              </Button>
            )}
          </div>
        </div>
      </ContentCard>
      <LaunchOfferDialog state={state} />
    </div>
  );
}
