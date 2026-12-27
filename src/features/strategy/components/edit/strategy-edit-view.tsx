"use client";

import { AlertBanner, Button, SectionNumberContext } from "@/components/ui";
import { SINGLE_TEXT_TABS, strategySections, strategySectionHref } from "../../constants";
import type { StrategyPageState } from "../../hooks/use-strategy-page";
import { AudienceTab } from "./tabs/audience-tab";
import { CompetitiveTab } from "./tabs/competitive-tab";
import { CoreValuesTab } from "./tabs/core-values-tab";
import { CustomSectionTab } from "./tabs/custom-section-tab";
import { ObjectivesTab } from "./tabs/objectives-tab";
import { PositioningOptionsTab } from "./tabs/positioning-options-tab";
import { SingleTextTab } from "./tabs/single-text-tab";
import { NabeehPrompt } from "./nabeeh-prompt";
import { TabSequence } from "./tab-sequence";
import { StrategySectionNav } from "./section-nav";
import { strategyCopy } from "../../copy";
import { KeyTermsSection } from "./tabs/key-terms";
import { ToneTab } from "./tabs/tone-tab";
import { TranslationNotice } from "../translate/translate-strategy";
import { VisionMissionTab } from "./tabs/vision-mission-tab";

/** Edit mode: the page's heading, the open section, and the way to the next. */
export function StrategyEditView({ ws, isAr, lang, tab, slug, emptyTabs, toWrite }: StrategyPageState["edit"]) {
  const c = strategyCopy(isAr).sections;
  // Every section's fields written only in the other language, for the summary above the section.
  const sections = strategySections(ws.strategy);
  const gaps = sections.filter((t) => (toWrite[t.key] ?? 0) > 0);
  const totalToWrite = gaps.reduce((sum, t) => sum + toWrite[t.key], 0);
  const firstGap = gaps.find((t) => t.key !== tab);
  const single = tab === "purpose" || tab === "positioning" || tab === "uvp" ? SINGLE_TEXT_TABS[tab] : null;
  const custom = sections.find((t) => t.key === tab)?.custom;
  return (
    // The section list beside the section (a row above it under 1024px), in one scroll.
    <div className="flex min-h-0 flex-1 overflow-auto mk-column-wide pb-24 pt-space-10">
    <div className="grid w-full grid-cols-1 content-start gap-space-8 lg:grid-cols-4">
    <StrategySectionNav wsId={ws.id} slug={slug} sections={sections} current={tab} empty={emptyTabs} toWrite={toWrite} lang={lang} isAr={isAr} />
    <div className="flex min-w-0 flex-col gap-space-8 lg:col-span-3">
      {/* The page's own heading, for screen readers: on screen the numbered
          section below is the title (Stitch c7). */}
      <h1 className="sr-only">{isAr ? "الاستراتيجية" : "Strategy"}</h1>
      <TranslationNotice ws={ws} isAr={isAr} />
      {totalToWrite > 0 && (
        <AlertBanner
          tone="info"
          message={c.toWriteTotal(totalToWrite, gaps.length, c.language[lang])}
          action={firstGap ? <Button href={strategySectionHref(slug, firstGap.key)} variant="secondary" size="sm">{c.firstToWrite}</Button> : undefined}
          actionPlacement="below"
        />
      )}
      <SectionNumberContext value={sections.findIndex((t) => t.key === tab) + 1 || null}>
      {/* One sheet per section: its number and title, its parts, then the way on (Stitch c7). */}
      <div key={`${tab}-${lang}`} className="flex flex-col gap-space-8 rounded-card border border-hairline bg-surface-0 p-space-8 sm:p-space-10">
        {single && <SingleTextTab ws={ws} lang={lang} {...single} />}
        {tab === "vision-mission" && <VisionMissionTab ws={ws} lang={lang} />}
        {tab === "objectives" && <ObjectivesTab ws={ws} lang={lang} />}
        {tab === "core-values" && <CoreValuesTab ws={ws} lang={lang} />}
        {tab === "positioning-options" && <PositioningOptionsTab ws={ws} lang={lang} />}
        {tab === "audience" && <AudienceTab ws={ws} lang={lang} />}
        {tab === "competitive" && <CompetitiveTab ws={ws} lang={lang} />}
        {tab === "tone" && <ToneTab ws={ws} lang={lang} />}
        {tab === "terms" && <KeyTermsSection ws={ws} isAr={isAr} />}
        {custom && <CustomSectionTab ws={ws} lang={lang} section={custom} />}
        <NabeehPrompt isAr={isAr} />
        <TabSequence current={tab} sections={sections} slug={slug} isAr={isAr} empty={emptyTabs} />
      </div>
      </SectionNumberContext>
    </div>
    </div>
    </div>
  );
}
