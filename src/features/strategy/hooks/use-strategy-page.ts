"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { capabilitiesOn } from "@/lib/data/access";
import { richIsEmpty } from "@/components/ui";
import { customSectionKey, customSectionsOf, strategyParity } from "@/features/guideline-site";
import { isStrategyTab, PAGE_SECTION, strategySectionHref, type SectionKey, type StrategyMode } from "../constants";

/**
 * The strategy page: the section being edited, edit or read mode, and which
 * sections are blank. The section is the route (/w/<slug>/strategy/<section>),
 * so the address changes with it, the back button walks back through the
 * sections read, and any section can be linked to (review item 4).
 */
export function useStrategyPage(slug: string, section: string) {
  const { uiLang, state } = useApp();
  const page = useBrandPage(slug);
  const router = useRouter();
  // In the address, not in state: each section is its own route, and the page
  // starts over when it changes.
  const requestedMode: StrategyMode = useSearchParams().get("mode") === "read" ? "read" : "edit";
  // A custom section's address is valid while the brand has that section; it
  // can only be judged once the brand has loaded.
  const custom = page ? customSectionsOf(page.workspace.strategy) : [];
  const valid = isStrategyTab(section) || custom.some((c) => customSectionKey(c.id) === section);
  const tab: SectionKey = valid ? (section as SectionKey) : "purpose";
  const loaded = !!page;
  // An unknown section in the address lands on the first one. A custom section
  // that is gone (just deleted, or an old link) lands on the nearest one left:
  // the last of the brand's own, or Term base.
  const last = custom.at(-1);
  const fallback: SectionKey = section.startsWith("custom-") ? (last ? customSectionKey(last.id) : "terms") : "purpose";
  useEffect(() => {
    if (loaded && !valid) router.replace(strategySectionHref(slug, fallback, requestedMode));
  }, [loaded, valid, router, slug, fallback, requestedMode]);
  const [importOpen, setImportOpen] = useState(false);
  if (!page) return null;
  const { workspace: ws, isAr } = page;
  const { canEdit } = capabilitiesOn(ws, state.session);
  const mode = canEdit ? requestedMode : "read";

  /* Which language of the brand's strategy is being *edited*.
     It follows the interface language, which is what the chrome toggle used to
     do when both were one field — switching the app to Arabic put you in the
     Arabic copy. A second switch here meant two controls on one screen reading
     "EN / ع" and doing different things. */
  const lang = uiLang(ws);

  /**
   * Which sections are still blank, in the language being written. Judged on
   * the copy actually being edited, so switching to Arabic on a brand whose
   * Arabic has not been written yet marks all eight rather than claiming they
   * are done.
   */
  const s = ws.strategy;
  const text = (en: string, ar: string | undefined) => (lang === "ar" ? (ar ?? "") : en).trim();
  const emptyTabs: Record<SectionKey, boolean> = {
    purpose: !text(s.purpose, s.purposeAr),
    "vision-mission": !text(s.vision, s.visionAr) && !text(s.mission, s.missionAr),
    objectives: s.objectives.length === 0,
    "core-values": s.coreValues.length === 0,
    audience: !text(s.targetAudienceSummary, s.targetAudienceSummaryAr) && s.personas.length === 0,
    competitive: s.competitors.length === 0,
    "positioning-options": s.positioningOptions.length === 0,
    positioning: !text(s.positioningStatement, s.positioningStatementAr),
    uvp: !text(s.uvp, s.uvpAr),
    tone: s.voiceTraits.length === 0,
    terms: (s.keyTerms ?? []).length === 0,
    ...Object.fromEntries(custom.map((c) => [customSectionKey(c.id), richIsEmpty(lang === "ar" ? (c.bodyAr ?? "") : c.body)])),
  };

  /**
   * Fields written in the other language only, per section, in the language
   * being written. "Not empty" was all a section could say before, so a
   * strategy written in English read as finished while you edited the Arabic.
   */
  const parity = strategyParity(s);
  const toWrite = { terms: 0, ...Object.fromEntries(Object.entries(parity).map(([key, row]) => [key, row?.[lang] ?? 0])) } as Record<SectionKey, number>;

  return {
    ws,
    isAr,
    lang,
    mode,
    shell: {
      workspace: ws,
      section: PAGE_SECTION.en,
      arSection: PAGE_SECTION.ar,
      // The sections are a list beside the content now (StrategySectionNav),
      // not a row of tabs in the top bar that wrapped onto two lines.
      width: "full" as const,
    },
    actions: {
      ws, isAr, mode, canEdit,
      onMode: (next: StrategyMode) => { if (canEdit) window.history.replaceState(null, "", strategySectionHref(slug, tab, next)); },
      onImport: () => { if (canEdit) setImportOpen(true); },
    },
    importOpen: canEdit && importOpen,
    onCloseImport: () => setImportOpen(false),
    edit: { ws, isAr, lang, tab, slug, emptyTabs, toWrite },
  };
}

export type StrategyPageState = NonNullable<ReturnType<typeof useStrategyPage>>;
