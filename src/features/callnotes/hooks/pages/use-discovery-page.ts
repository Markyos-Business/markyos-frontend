"use client";

import { useApp } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { canEdit, roleOn } from "@/lib/data/access";
import { useUrlTab } from "@/hooks/useUrlTab";
import type { TopBarTab } from "@/features/shell";
import { useDiscoveryFeed } from "../discovery/use-discovery-feed";
import { PAGE_SECTION } from "../../constants";

const TABS = ["questionnaires", "calls", "analysis"] as const;
export type DiscoveryTab = (typeof TABS)[number];

const LABELS: Record<DiscoveryTab, [string, string]> = {
  questionnaires: ["Questionnaire", "الاستبيان"],
  calls: ["Call notes", "ملاحظات المكالمات"],
  // Analysis reads the two tabs before it, so it lives beside them (it used to be its own page, /analysis).
  analysis: ["Analysis", "التحليل"],
};

/** /w/[slug]/discovery: the questionnaire, the call notes, and the analysis that reads them. */
export function useDiscoveryPage(slug: string) {
  const page = useBrandPage(slug);
  const [tab, setTab] = useUrlTab<DiscoveryTab>(TABS, "questionnaires");
  const { state } = useApp();
  const feed = useDiscoveryFeed(page?.workspace.id ?? null);
  if (!page) return null;
  const { workspace, isAr } = page;
  // How many call notes there are, on their tab (Stitch c4).
  const calls = feed.data?.items.filter((i) => i.type === "call").length ?? 0;
  const count = (key: DiscoveryTab) => (key === "calls" && calls > 0 ? ` (${calls})` : "");
  const tabs: TopBarTab[] = TABS.map((key) => ({
    key,
    label: LABELS[key][0] + count(key),
    arLabel: LABELS[key][1] + count(key),
    active: tab === key,
    onSelect: () => setTab(key),
  }));
  const role = roleOn(workspace, state.session);
  return {
    isAr,
    canEdit: canEdit(role),
    tab,
    shell: { workspace, section: PAGE_SECTION.en, arSection: PAGE_SECTION.ar,
      title: { en: "Discovery and analysis", ar: "الاكتشاف والتحليل" },
      intro: { en: "Gather what the client tells you and your call notes, then run the analysis to draw out directions.", ar: "اجمع مدخلات العميل وملاحظات المكالمات، ثم شغّل التحليل لاستخلاص التوجهات." }, tabs, width: tab === "analysis" ? ("wide" as const) : ("default" as const) },
    view: { feed, brandSlug: workspace.slug, isAr, section: tab === "calls" ? ("calls" as const) : ("questionnaires" as const) },
    analysis: { brandId: workspace.id, brandSlug: workspace.slug, isAr, workspace },
  };
}
