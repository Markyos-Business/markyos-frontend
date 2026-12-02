export const PAGE_SECTION = { en: "Check", ar: "التدقيق" } as const;

export const COMPLIANCE_TABS = [
  { key: "colors", label: "Asset colours", arLabel: "ألوان الأصول" },
  { key: "copy", label: "Copy linter", arLabel: "مدقّق النصوص" },
  // Brand Brain: the AI quick tone check (companies' monthly quick checks).
  { key: "tone", label: "Tone check", arLabel: "فحص النبرة" },
  // Brand Brain: answers from the brand's own words (companies' monthly Ask).
  { key: "ask", label: "Ask the Brand", arLabel: "اسأل علامتك" },
] as const;

export type ComplianceTab = (typeof COMPLIANCE_TABS)[number]["key"];
