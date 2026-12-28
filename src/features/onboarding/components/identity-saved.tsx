"use client";

import { Badge, BrandMark, Button, Icon } from "@/components/ui";
import { initialsFor } from "@/lib/utils";
import type { Lang, Workspace } from "@/types";
import { pick } from "../copy";
import { fontChosen, mainLogo } from "../hooks/use-first-identity";
import { IDENTITY_COPY as c, TASK_COPY } from "../task-copy";
import { TaskCard } from "./task-shell";

/** Q03: what was saved, the voice if it isn't set, and the way on. */
export function IdentitySaved({ ws, lang, handover }: { ws: Workspace; lang: Lang; /** They came to hand the project over: that's next. */ handover: boolean }) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const logo = mainLogo(ws);
  const base = `/w/${ws.slug}`;
  const parts = [logo && p(c.hasLogo), ws.colors.length > 0 && p(c.hasColors(ws.colors.length)), fontChosen(ws) && p(c.hasFont)].filter(Boolean).join(" + ");
  return (
    <TaskCard className="flex flex-col gap-space-8" data-identity-saved="">
      <div className="flex items-center gap-space-5">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-success-soft text-success">
          <Icon name="check-circle" size={22} />
        </span>
        <h1 className="min-w-0 text-h2 font-bold break-words text-text">{p(c.savedIn(ws.name))}</h1>
      </div>

      <div className="flex items-center gap-space-5 rounded-card border border-hairline bg-canvas p-space-6">
        {/* The brand's paper, not the interface's: a dark logo has to show in the dark theme too. */}
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg text-h5 font-bold shadow-edge" style={{ background: "#ffffff", color: "#111318" }}>
          {logo ? <BrandMark src={logo.url} lightSrc={logo.lightUrl} alt="" onDark={false} plate style={{ maxWidth: 40, maxHeight: 40 }} /> : initialsFor(ws.name)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body font-semibold text-text">{p(c.draftGuide(ws.name))}</span>
          <span className="text-caption text-text-muted">{[p(TASK_COPY.privateDraft), parts].filter(Boolean).join(" · ")}</span>
        </span>
        <Badge>{p(c.kept)}</Badge>
      </div>

      {!(ws.strategy.voiceTraits ?? []).length && (
        <div className="flex flex-wrap items-center justify-between gap-space-5 rounded-card border border-hairline p-space-6">
          <span className="flex min-w-0 flex-col">
            <span className="text-body font-semibold text-text">{p(c.voiceAsk)}</span>
            <span className="text-caption text-text-muted">{p(c.voiceLine)}</span>
          </span>
          <Button variant="secondary" href={`${base}/voice-setup`}>
            {p(c.setVoice)}
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-ctl-row">
        <Button variant="primary" size="lg" href={handover ? `${base}/handover` : `${base}/builder`}>
          {p(handover ? c.reviewHandover : TASK_COPY.openGuide)}
        </Button>
        <Button variant="secondary" size="lg" href={`${base}/overview`}>
          {p(TASK_COPY.openBrand)}
        </Button>
      </div>
    </TaskCard>
  );
}
