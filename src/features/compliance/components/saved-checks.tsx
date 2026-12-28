"use client";

import { AlertBanner, Badge, Button, EmptyHint, formatDayMonth, Section, Skeleton } from "@/components/ui";
import type { RequestState } from "@/hooks/useRequest";
import type { SavedCheck } from "../api/checks.api";
import { complianceCopy } from "../copy";
import { VERDICT_TONE, verdictOf } from "../utils/check-score";

/**
 * The checks people chose to keep (Stitch c24): what each was mostly about,
 * its verdict and score, and the day. The writing itself was never sent, so a
 * row is named by its commonest note.
 */
export function SavedChecks({ request, isAr }: { request: RequestState<SavedCheck[]>; isAr: boolean }) {
  const c = complianceCopy(isAr);
  const { data, failure, loading, reload } = request;
  return (
    <Section title={c.history.title}>
      {!data ? (
        failure ? (
          <AlertBanner message={c.history.failed} action={<Button size="sm" variant="secondary" onClick={reload} loading={loading}>{c.history.retry}</Button>} />
        ) : (
          <Skeleton className="h-widget-row w-full rounded-widget" />
        )
      ) : data.length === 0 ? (
        <EmptyHint>{c.history.empty}</EmptyHint>
      ) : (
        <ul className="flex flex-col divide-y divide-hairline" data-saved-checks>
          {data.map((check) => {
            const verdict = verdictOf(check.score);
            return (
              <li key={check.id} className="flex flex-wrap items-center gap-space-4 py-space-4 text-body first:pt-0 last:pb-0">
                <span className="flex min-w-40 flex-1 flex-col">
                  <span className="text-text">{(isAr ? check.topNoteAr || check.topNote : check.topNote || check.topNoteAr) || c.history.clean}</span>
                  <span className="text-caption text-text-muted">{c.history.languages[check.language]}</span>
                </span>
                <Badge tone={VERDICT_TONE[verdict]}>
                  {c.linter.verdicts[verdict]} · <bdi dir="ltr" className="tabular-nums">{check.score}</bdi>
                </Badge>
                <time dateTime={check.at} className="shrink-0 text-caption tabular-nums text-text-muted">{formatDayMonth(new Date(check.at), isAr ? "ar" : "en", true)}</time>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
