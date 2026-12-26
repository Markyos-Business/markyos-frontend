"use client";

import { AlertBanner, Button, SurfaceCard } from "@/components/ui";
import type { Lang } from "@/types";
import { FIRST_CHECK_COPY as c, pick } from "../copy";

/** The sample text "Use a sample text" fills in, in the interface language. */
export const FIRST_CHECK_SAMPLE = (lang: Lang) => pick(c.sampleText, lang);

/** Above the text box on the first check: what to paste, or a sample (spec 4.7). */
export function FirstCheckHint({ lang, onSample }: { lang: Lang; onSample: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-ctl-row" data-first-check>
      <p className="text-body text-text">{pick(c.hint, lang)}</p>
      <Button variant="secondary" size="sm" onClick={onSample}>
        {pick(c.sample, lang)}
      </Button>
    </div>
  );
}

/** Under the first result: what it shows, and the next step (invite the team). */
export function FirstCheckNext({ lang, teamHref }: { lang: Lang; teamHref: string }) {
  return (
    <SurfaceCard className="flex flex-col gap-space-5" data-first-check-next>
      <AlertBanner tone="info" message={pick(c.after, lang)} />
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <p className="text-body text-text">{pick(c.next, lang)}</p>
        <Button variant="primary" href={teamHref}>
          {pick(c.invite, lang)}
        </Button>
      </div>
    </SurfaceCard>
  );
}
