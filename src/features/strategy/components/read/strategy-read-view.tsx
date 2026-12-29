"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/contexts/AppContext";
import { Badge, Button, Icon } from "@/components/ui";
import { capabilitiesOn } from "@/lib/data/access";
import { StrategyDocument, StrategyProgress } from "@/features/guideline-site";
import type { Lang, Workspace } from "@/types";
import { printStrategyHref } from "../../hooks/print/use-print-strategy";
import { ShareStrategy } from "../actions/share-strategy";
import { StrategySectionNav } from "../edit/section-nav";
import { strategySections } from "../../constants";
import type { StrategyPageState } from "../../hooks/use-strategy-page";
import { WorkingMaterial } from "./working-material";

/** The document's chapter for a section whose key differs. */
const CHAPTER_OF: Record<string, string> = { "vision-mission": "vision", "core-values": "values" };

/** Read mode (Stitch c8): the whole strategy in one card, as the client's link shows it. */
export function StrategyReadView({ ws, isAr, lang, edit }: { ws: Workspace; isAr: boolean; lang: Lang; edit: StrategyPageState["edit"] }) {
  // The section list moves through the document here: opening a section scrolls
  // to its chapter, on arrival too, since each section is its own route. The
  // first one starts at the top, under the document's title.
  const opened = useRef<string>("purpose");
  useEffect(() => {
    if (opened.current === edit.tab) return;
    opened.current = edit.tab;
    document.getElementById(`strategy-${CHAPTER_OF[edit.tab] ?? edit.tab}`)?.scrollIntoView({ block: "start" });
  }, [edit.tab]);
  const { state } = useApp();
  const { canEdit } = capabilitiesOn(ws, state.session);
  return (
    <div className="mk-column-wide min-h-0 flex-1 overflow-auto pb-24 pt-space-10">
      <div className="grid w-full grid-cols-1 content-start gap-space-8 lg:grid-cols-4">
      <StrategySectionNav wsId={ws.id} slug={ws.slug} sections={strategySections(ws.strategy)} current={edit.tab} empty={edit.emptyTabs} toWrite={edit.toWrite} lang={lang} isAr={isAr} canEdit={canEdit} mode="read" />
      <article className="flex min-w-0 flex-col lg:col-span-3 gap-space-10 rounded-card border border-hairline bg-card p-space-8 sm:p-space-10">
        <header className="flex flex-wrap items-center justify-between gap-space-6 border-b border-hairline pb-space-6">
          <div className="flex min-w-0 flex-col items-start gap-space-3">
            <Badge dot tone="info">{isAr ? "وضع القراءة الكاملة (يُستخدم أيضًا للرابط المشارك مع العميل)" : "Full reading view (the client's shared link shows it too)"}</Badge>
            <h1 dir="auto" className="bidi-auto text-h1 font-bold text-text">{isAr ? `استراتيجية ${ws.name}` : `${ws.name} strategy`}</h1>
            {ws.tagline && <p className="text-body text-text-muted"><bdi>{ws.tagline}</bdi></p>}
          </div>
          <div className="flex items-center gap-space-3 print:hidden">
            {canEdit && <ShareStrategy ws={ws} isAr={isAr} icon="copy" label={isAr ? "رابط العميل" : "Client link"} />}
            {/* A paper copy in its own tab, in the language being read, without the app around it. */}
            <Button variant="secondary" onClick={() => window.open(printStrategyHref(ws.slug, lang), "_blank", "noopener")} icon={<Icon name="file-alt" size={16} />}>
              {isAr ? "طباعة / PDF" : "Print / PDF"}
            </Button>
          </div>
        </header>

        <div className="flex max-w-prose flex-col gap-space-8">
          <StrategyDocument ws={ws} isAr={isAr} lang={lang} showMissing showInternal />
          <WorkingMaterial ws={ws} lang={lang} />
          <StrategyProgress ws={ws} isAr={isAr} />
        </div>
      </article>
      </div>
    </div>
  );
}
