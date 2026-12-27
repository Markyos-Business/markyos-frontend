export const PAGE_SECTION = { en: "Check", ar: "الفحص" } as const;

export const COMPLIANCE_TABS = [
  { key: "copy", label: "Copy and tone of voice", arLabel: "فحص النصوص ونبرة الصوت", companyOnly: false },
  { key: "colors", label: "Asset colours", arLabel: "فحص ألوان الأصول", companyOnly: false },
  // Brand Brain: the AI quick tone check. A company's only, like Ask.
  { key: "tone", label: "Tone check", arLabel: "فحص النبرة", companyOnly: true },
  // Brand Brain: answers from the brand's own words.
  { key: "ask", label: "Ask the Brand", arLabel: "اسأل علامتك", companyOnly: true },
] as const;

export type ComplianceTab = (typeof COMPLIANCE_TABS)[number]["key"];

/** The tabs a brand has: a builder's brand has no Tone check or Ask. */
export function complianceTabsFor(companyAi: boolean) {
  return COMPLIANCE_TABS.filter((t) => companyAi || !t.companyOnly);
}
