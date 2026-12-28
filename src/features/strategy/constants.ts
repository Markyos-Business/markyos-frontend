import type { BrandStrategy, CustomSection } from "@/types";
import { customIn, customSectionKey, customSectionsOf, type CustomSectionKey } from "@/features/guideline-site";

export type StrategyTab =
  | "purpose"
  | "vision-mission"
  | "objectives"
  | "core-values"
  | "audience"
  | "competitive"
  | "positioning-options"
  | "positioning"
  | "uvp"
  | "tone"
  | "terms";
export type StrategyMode = "edit" | "read";

export const PAGE_SECTION = { en: "Strategy", ar: "الاستراتيجية" } as const;

export const STRATEGY_TABS: { key: StrategyTab; label: string; arLabel: string }[] = [
  { key: "purpose", label: "Purpose", arLabel: "الغاية" },
  { key: "vision-mission", label: "Vision & mission", arLabel: "الرؤية والرسالة" },
  { key: "objectives", label: "Objectives", arLabel: "الأهداف" },
  { key: "core-values", label: "Core values", arLabel: "القيم الجوهرية" },
  { key: "audience", label: "Target audience & personas", arLabel: "الجمهور المستهدف" },
  { key: "competitive", label: "Competitive analysis", arLabel: "تحليل المنافسين" },
  { key: "positioning-options", label: "Positioning options", arLabel: "خيارات التموضع" },
  { key: "positioning", label: "Brand positioning", arLabel: "تموضع العلامة" },
  { key: "uvp", label: "Unique value proposition", arLabel: "عرض القيمة الفريد" },
  { key: "tone", label: "Personality & tone", arLabel: "الشخصية والنبرة" },
  { key: "terms", label: "Term base", arLabel: "قاموس المصطلحات" },
];

/** The three tabs that are one written field each. */
export const SINGLE_TEXT_TABS = {
  purpose: {
    field: "purpose",
    icon: "bullseye",
    title: "Purpose",
    arTitle: "الغاية",
    hint: "Why this brand exists — the layer above the logo files.",
    arHint: "لماذا توجد هذه العلامة — الطبقة التي تعلو ملفات الشعار.",
    placeholder: "Why does this brand exist? One sentence.",
    arPlaceholder: "لماذا توجد هذه العلامة؟ جملة واحدة.",
    multiline: false,
  },
  positioning: {
    field: "positioningStatement",
    icon: "bullseye",
    title: "Brand positioning",
    arTitle: "تموضع العلامة",
    hint: "For [audience], [brand] is the [category] that [benefit] because [reason to believe].",
    arHint: "لـ[الجمهور]، [العلامة] هي [الفئة] التي [الفائدة] لأن [سبب التصديق].",
    placeholder: "Write the positioning statement.",
    arPlaceholder: "اكتب جملة التموضع.",
  },
  uvp: {
    field: "uvp",
    icon: "bullseye",
    title: "Unique value proposition",
    arTitle: "عرض القيمة الفريد",
    hint: "The one thing this brand delivers that a competitor genuinely can't.",
    arHint: "الشيء الوحيد الذي تقدمه هذه العلامة ولا يستطيع أي منافس تقديمه فعلًا.",
    placeholder: "What makes this brand the only real option?",
    arPlaceholder: "ما الذي يجعل هذه العلامة الخيار الحقيقي الوحيد؟",
  },
} as const;

/** Objectives' priority, highest first, with a word in each language. */
export const PRIORITIES = [
  { value: "high", label: "High priority", arLabel: "أولوية عالية", tone: "danger" },
  { value: "medium", label: "Medium priority", arLabel: "أولوية متوسطة", tone: "warning" },
  { value: "low", label: "Low priority", arLabel: "أولوية منخفضة", tone: "neutral" },
] as const;

export const OBJECTIVE_KINDS = [
  { value: "business", label: "Business goals", arLabel: "أهداف العمل" },
  { value: "brand", label: "Brand goals", arLabel: "أهداف العلامة" },
] as const;


/** A built-in section key from a URL, checked. */
export const isStrategyTab = (value: string | undefined | null): value is StrategyTab =>
  !!value && STRATEGY_TABS.some((t) => t.key === value);

/** Any section's key: a built-in one, or `custom-<id>` for one the brand added (ticket 24 Dec 2026). */
export type SectionKey = StrategyTab | CustomSectionKey;

/** One entry of the sections list, in order. `custom` is set for the brand's own. */
export type StrategySection = { key: SectionKey; label: string; arLabel: string; custom?: CustomSection };

/** Every section in order: the built-in ones, then the brand's own under their names. */
export function strategySections(s: BrandStrategy): StrategySection[] {
  return [
    ...STRATEGY_TABS,
    ...customSectionsOf(s).map((c) => ({
      key: customSectionKey(c.id),
      label: customIn(c, "en").title,
      arLabel: customIn(c, "ar").title,
      custom: c,
    })),
  ];
}

/** A section's own address (review item 4: every section is a route). */
/** A section's address; `read` keeps Read mode on, which the address carries. */
export const strategySectionHref = (slug: string, key: SectionKey, mode: StrategyMode = "edit") => `/w/${slug}/strategy/${key}${mode === "read" ? "?mode=read" : ""}`;
