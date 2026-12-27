"use client";

import { useUrlTab } from "@/hooks/useUrlTab";
import { useBrandPage } from "@/contexts/pageGuards";
import { accountCapabilities } from "@/lib/data/accountExperience";
import { COMPLIANCE_TABS, PAGE_SECTION, complianceTabsFor, type ComplianceTab } from "../constants";

/** The compliance page: which checker is open. */
const COMPLIANCE_KEYS = COMPLIANCE_TABS.map((t) => t.key);

export function useCompliancePage(slug: string) {
  const page = useBrandPage(slug);
  const [tab, setTab] = useUrlTab<ComplianceTab>(COMPLIANCE_KEYS, "colors");
  if (!page) return null;
  const tabs = complianceTabsFor(accountCapabilities(page.workspace.ownerAccountType ?? "studio").companyAi);
  // A link to a tab this brand doesn't have opens the first one.
  const open = tabs.some((t) => t.key === tab) ? tab : "colors";
  return {
    tab: open,
    ws: page.workspace,
    shell: {
      workspace: page.workspace,
      section: PAGE_SECTION.en,
      arSection: PAGE_SECTION.ar,
      title: { en: "Checks and quality", ar: "الفحص والجودة" },
      intro: { en: "Check Arabic and English copy against the brand's voice, and compare finished designs with the approved palette.", ar: "افحص النصوص العربية والإنجليزية وفق نبرة العلامة، وقارن ألوان التصاميم الجاهزة باللوحة المعتمدة." },
      width: "full" as const,
      tabs: tabs.map(({ key, label, arLabel }) => ({ key, label, arLabel, active: open === key, onSelect: () => setTab(key) })),
    },
  };
}
