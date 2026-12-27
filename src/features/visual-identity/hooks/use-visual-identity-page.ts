"use client";

import { useUrlTab } from "@/hooks/useUrlTab";
import { useBrandPage } from "@/contexts/pageGuards";
import type { TopBarTab } from "@/features/shell";
import { PAGE_SECTION, TABS, type VisualIdentityTab } from "../constants";

/** Visual identity: which tab is open, and which tabs hold nothing yet. */
const TAB_KEYS = TABS.map(tab => tab.key);

export function useVisualIdentityPage(slug: string) {
  const page = useBrandPage(slug);
  const [tab, setTab] = useUrlTab<VisualIdentityTab>(TAB_KEYS, "logo");
  if (!page) return null;
  const ws = page.workspace;

  /**
   * Which tabs hold nothing yet.
   *
   * Four of these eight are asset grids that are empty in most workspaces, and
   * from the tab row they looked exactly like the four that are full. This is
   * the same count the Overview's Brand insights card reports, read from the
   * same fields, so the two cannot disagree.
   */
  const countOf = (type: string) => ws.assets.filter((a) => a.type === type).length;
  const emptyTabs: Record<VisualIdentityTab, boolean> = {
    logo: Object.values(ws.logo).every((s) => s.phase !== "attached"),
    color: ws.colors.length === 0,
    typography: !ws.typography.latinFamily && !ws.typography.arabicFamily,
    // A sandbox, never empty: it falls back to the system faces.
    "type-lab": false,
    patterns: countOf("pattern") === 0,
    graphics: countOf("graphic") === 0,
    illustrations: countOf("illustration") === 0,
    icons: countOf("icon") === 0,
  };

  const tabs: TopBarTab[] = TABS.map((t) => ({
    key: t.key,
    label: t.label,
    arLabel: t.arLabel,
    active: tab === t.key,
    empty: emptyTabs[t.key],
    onSelect: () => setTab(t.key),
  }));

  return {
    isAr: page.isAr,
    shell: { workspace: ws, section: PAGE_SECTION.en, arSection: PAGE_SECTION.ar,
      intro: { en: "The logo system, the palette, the typefaces and a live type lab.", ar: "نظام الشعارات، لوحة الألوان، الخطوط، ومختبر المعاينة الحية." }, tabs, width: "full" as const },
    view: { ws, tab },
  };
}
