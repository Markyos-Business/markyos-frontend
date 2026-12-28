/**
 * A strategy document read into Strategy (14 Dec 2026): the server's reader
 * (apps/ai/strategy_read) places the document's own words in every Strategy
 * field, in their language, and the person reviews what to keep. Used by the
 * Strategy page's "Fill from a file", Nabeeh's "Review and add to Strategy"
 * and AI Connector drafts. Nothing is saved until the person applies it.
 */
import { richToPlainText } from "@/components/ui";
import { api } from "@/lib/api/client";
import type { ParsedStrategy } from "@/lib/docParse";
import type { BrandStrategy, KeyTerm, Objective, StrategyTextField } from "@/types";

export const TEXT_FIELDS: StrategyTextField[] = ["purpose", "mission", "vision", "targetAudienceSummary", "positioningStatement", "uvp"];

/**
 * Whether a draft's target names a written Strategy field (or its Arabic copy).
 * The Strategy's sections are fixed (ticket 18 Dec 2026): a draft that names
 * anything else is never written into the brand.
 */
export function strategyFieldOf(ref: string): { field: StrategyTextField; lang: "en" | "ar" } | null {
  const ar = ref.endsWith("Ar");
  const field = (ar ? ref.slice(0, -2) : ref) as StrategyTextField;
  return TEXT_FIELDS.includes(field) ? { field, lang: ar ? "ar" : "en" } : null;
}

type Pair = { en: string; ar: string };
export type ProposedValue = { title: string; titleAr: string; description: string; descriptionAr: string };
export type ProposedPersona = { name: string; nameAr: string; role: string; roleAr: string; description: string; descriptionAr: string };
export type ProposedCompetitor = { name: string; nameAr: string; notes: string; notesAr: string };
export type ProposedObjective = { text: string; textAr: string; kind: Objective["kind"]; priority: Objective["priority"] };
export type ProposedOption = { name: string; nameAr: string; idea: string; ideaAr: string; positioning: string; positioningAr: string };
export type ProposedTrait = { trait: string; traitAr: string; doExample: string; doExampleAr: string; dontExample: string; dontExampleAr: string };
export type ProposedTerm = Omit<KeyTerm, "id">;

export type ProposedSection = { title: string; titleAr: string; body: string; bodyAr: string };

export type StrategyProposal = {
  texts: Partial<Record<StrategyTextField, Pair>>;
  coreValues: ProposedValue[];
  personas: ProposedPersona[];
  competitors: ProposedCompetitor[];
  objectives: ProposedObjective[];
  positioningOptions: ProposedOption[];
  voiceTraits: ProposedTrait[];
  keyTerms: ProposedTerm[];
  /** Parts no field takes, each to become a section of the brand's own (28 Dec 2026; absent on older drafts). */
  customSections?: ProposedSection[];
  unplaced: string[];
  found: number;
  fileName?: string;
  /** Fields the document didn't fill: they stay empty (ticket 14 Dec 2026). */
  missing?: (StrategyTextField | ReviewGroup)[];
  /** What nothing came from, with where it is (0-100): its heading and whole text (older drafts have only the excerpt). */
  notPlaced?: { excerpt: string; at: number; title?: string; text?: string }[];
  notPlacedCount?: number;
  /** Items left out because their text wasn't the document's own words. */
  dropped?: number;
};

/** Reads a document on the server: its text (from the browser) or a file attached to a Nabeeh chat. */
export function readStrategy(brandId: string, source: { text: string; name: string } | { attachmentId: string }) {
  return api<{ proposal: StrategyProposal }>(`/brands/${encodeURIComponent(brandId)}/ai/strategy-read/`, {
    method: "POST",
    body: source,
  });
}

/** The browser's heading matcher as a proposal, when the reader can't run (no plan, limit used, offline). */
export function fromParsed(p: ParsedStrategy): StrategyProposal {
  const texts: StrategyProposal["texts"] = {};
  for (const f of TEXT_FIELDS) {
    const v = (p as unknown as Record<string, string | undefined>)[f];
    if (v) texts[f] = { en: v, ar: "" };
  }
  const proposal: StrategyProposal = {
    texts,
    coreValues: (p.coreValues ?? []).map((v) => ({ title: v.title, titleAr: "", description: v.description, descriptionAr: "" })),
    personas: (p.personas ?? []).map((x) => ({ name: x.name, nameAr: "", role: x.role, roleAr: "", description: x.description, descriptionAr: "" })),
    competitors: (p.competitors ?? []).map((c) => ({ name: c.title, nameAr: "", notes: c.description, notesAr: "" })),
    objectives: [],
    positioningOptions: [],
    voiceTraits: (p.voiceTraits ?? []).map((t) => ({ trait: t.trait, traitAr: "", doExample: t.doExample, doExampleAr: "", dontExample: t.dontExample, dontExampleAr: "" })),
    keyTerms: [],
    // A heading with text under it is listed with that text instead.
    unplaced: p.unmatched.filter((u) => !(p.others ?? []).some((o) => o.title && u.includes(o.title))),
    notPlaced: (p.others ?? []).map((o) => ({ ...o, excerpt: o.text })),
    found: 0,
  };
  proposal.found = rowsOf(proposal, false).length;
  proposal.missing = [
    ...TEXT_FIELDS.filter((f) => !texts[f]),
    ...(["coreValues", "personas", "competitors", "objectives", "positioningOptions", "voiceTraits", "keyTerms"] as const).filter(
      (g) => (proposal[g] as unknown[]).length === 0,
    ),
  ];
  return proposal;
}

export type ReviewGroup = "texts" | "coreValues" | "personas" | "competitors" | "objectives" | "positioningOptions" | "voiceTraits" | "keyTerms";

export type ReviewRow = {
  id: string;
  group: ReviewGroup;
  /** The field or item's name, in the reader's language. */
  label: string;
  /** What will be added, in the document's own words. */
  preview: string;
  /** Text fields only: the field already has other text, which adding replaces. */
  replaces?: boolean;
  /** The text it would replace. */
  now?: string;
};

export const FIELD_LABEL: Record<StrategyTextField, { en: string; ar: string }> = {
  purpose: { en: "Purpose", ar: "الغاية" },
  mission: { en: "Mission", ar: "الرسالة" },
  vision: { en: "Vision", ar: "الرؤية" },
  targetAudienceSummary: { en: "Target audience", ar: "الجمهور المستهدف" },
  positioningStatement: { en: "Positioning statement", ar: "بيان التموضع" },
  uvp: { en: "Unique value proposition", ar: "عرض القيمة الفريد" },
};

export const GROUP_LABEL: Record<ReviewGroup | "customSections", { en: string; ar: string }> = {
  texts: { en: "Text fields", ar: "الحقول النصية" },
  coreValues: { en: "Core values", ar: "القيم الجوهرية" },
  personas: { en: "Personas", ar: "الشخصيات" },
  competitors: { en: "Competitors", ar: "المنافسون" },
  objectives: { en: "Objectives", ar: "الأهداف" },
  positioningOptions: { en: "Positioning options", ar: "خيارات التموضع" },
  voiceTraits: { en: "Voice traits", ar: "سمات الصوت" },
  keyTerms: { en: "Term base", ar: "قاموس المصطلحات" },
  customSections: { en: "New sections", ar: "أقسام جديدة" },
};

const both = (en: string, ar: string) => [en, ar].filter(Boolean).join(" · ");
/** Parts of a preview, each on its own line. */
const lines = (...parts: (string | undefined)[]) => parts.filter(Boolean).join("\n");

/** A field or list's name, for "Not in the file". */
export function fieldName(key: StrategyTextField | ReviewGroup, isAr: boolean): string {
  const label = (FIELD_LABEL as Record<string, { en: string; ar: string }>)[key] ?? GROUP_LABEL[key as ReviewGroup];
  return label ? (isAr ? label.ar : label.en) : key;
}

/** Where in the document a paragraph is. */
export function placeIn(at: number, isAr: boolean): string {
  if (at < 34) return isAr ? "البداية" : "Start";
  if (at < 67) return isAr ? "الوسط" : "Middle";
  return isAr ? "النهاية" : "End";
}

/** One checkbox row per field or item, in the order the Strategy page shows them. */
export function rowsOf(p: StrategyProposal, isAr: boolean, current?: BrandStrategy): ReviewRow[] {
  const t = (x: { en: string; ar: string }) => (isAr ? x.ar : x.en);
  const rows: ReviewRow[] = [];
  for (const f of TEXT_FIELDS) {
    const pair = p.texts[f];
    if (!pair) continue;
    for (const lang of ["en", "ar"] as const) {
      const value = pair[lang];
      if (!value) continue;
      const key = lang === "ar" ? `${f}Ar` : f;
      const now = current ? ((current as unknown as Record<string, string | undefined>)[key] ?? "") : "";
      rows.push({
        id: `texts.${f}.${lang}`,
        group: "texts",
        label: `${t(FIELD_LABEL[f])} (${lang === "ar" ? (isAr ? "عربي" : "Arabic") : isAr ? "إنجليزي" : "English"})`,
        preview: value,
        ...(richToPlainText(now).trim() && now.trim() !== value.trim() ? { replaces: true, now: richToPlainText(now) } : { replaces: false }),
      });
    }
  }
  // Previews show everything that will be saved, whole, one part per line
  // (QA 16 Dec 2026: do and don't joined by a dot couldn't be told apart).
  const DO = { en: "Do", ar: "افعل" };
  const DONT = { en: "Don't", ar: "لا تفعل" };
  const INSTEAD = { en: "Instead of", ar: "بدلًا من" };
  const labelled = (label: { en: string; ar: string }, en: string, ar: string) => (en || ar ? `${t(label)}: ${both(en, ar)}` : "");
  p.coreValues.forEach((v, i) => rows.push({ id: `coreValues.${i}`, group: "coreValues", label: both(v.title, v.titleAr), preview: lines(v.description, v.descriptionAr) }));
  p.personas.forEach((x, i) => rows.push({ id: `personas.${i}`, group: "personas", label: both(x.name, x.nameAr), preview: lines(both(x.role, x.roleAr), x.description, x.descriptionAr) }));
  p.competitors.forEach((c, i) => rows.push({ id: `competitors.${i}`, group: "competitors", label: both(c.name, c.nameAr), preview: lines(c.notes, c.notesAr) }));
  const KIND = { business: { en: "Business", ar: "عمل" }, brand: { en: "Brand", ar: "علامة" } };
  const PRIORITY = { high: { en: "High priority", ar: "أولوية عالية" }, medium: { en: "Medium priority", ar: "أولوية متوسطة" }, low: { en: "Low priority", ar: "أولوية منخفضة" } };
  p.objectives.forEach((o, i) =>
    rows.push({ id: `objectives.${i}`, group: "objectives", label: both(o.text, o.textAr), preview: `${t(KIND[o.kind] ?? KIND.business)} · ${t(PRIORITY[o.priority] ?? PRIORITY.medium)}` }),
  );
  p.positioningOptions.forEach((o, i) => rows.push({ id: `positioningOptions.${i}`, group: "positioningOptions", label: both(o.name, o.nameAr), preview: lines(o.idea, o.ideaAr, o.positioning, o.positioningAr) }));
  p.voiceTraits.forEach((v, i) =>
    rows.push({ id: `voiceTraits.${i}`, group: "voiceTraits", label: both(v.trait, v.traitAr), preview: lines(labelled(DO, v.doExample, v.doExampleAr), labelled(DONT, v.dontExample, v.dontExampleAr)) }),
  );
  p.keyTerms.forEach((k, i) =>
    rows.push({ id: `keyTerms.${i}`, group: "keyTerms", label: both(k.say, k.sayAr), preview: lines(k.avoid && ![k.say, k.sayAr].includes(k.avoid) ? labelled(INSTEAD, k.avoid, "") : "", k.note) }),
  );
  return rows;
}

/** The app state actions applying uses. */
export type ApplyActions = {
  setStrategyText: (wsId: string, field: StrategyTextField, value: string, lang?: "en" | "ar") => void;
  addToStrategy: (wsId: string, additions: Record<string, unknown>) => void;
  addCoreValue: (wsId: string, value: { title: string; description: string; titleAr?: string; descriptionAr?: string }) => void;
  setKeyTerms: (wsId: string, terms: KeyTerm[]) => void;
};

const opt = (v: string) => (v ? v : undefined);

/** Adds the chosen rows to the brand. Lists are added to; text fields are set. Returns how many were added. */
export function applyProposal(p: StrategyProposal, chosen: Set<string>, wsId: string, current: BrandStrategy, a: ApplyActions, newId: () => string): number {
  let n = 0;
  for (const f of TEXT_FIELDS) {
    const pair = p.texts[f];
    if (!pair) continue;
    for (const lang of ["en", "ar"] as const) {
      if (pair[lang] && chosen.has(`texts.${f}.${lang}`)) {
        a.setStrategyText(wsId, f, pair[lang], lang);
        n++;
      }
    }
  }
  const pick = <T>(group: ReviewGroup, items: T[]) => items.filter((_, i) => chosen.has(`${group}.${i}`));
  for (const v of pick("coreValues", p.coreValues)) {
    a.addCoreValue(wsId, { title: v.title || v.titleAr, description: v.description, titleAr: opt(v.titleAr), descriptionAr: opt(v.descriptionAr) });
    n++;
  }
  const additions = {
    personas: pick("personas", p.personas).map((x) => ({ name: x.name || x.nameAr, role: x.role, description: x.description, nameAr: opt(x.nameAr), roleAr: opt(x.roleAr), descriptionAr: opt(x.descriptionAr) })),
    competitors: pick("competitors", p.competitors).map((c) => ({ name: c.name || c.nameAr, notes: c.notes, cells: {}, nameAr: opt(c.nameAr), notesAr: opt(c.notesAr) })),
    objectives: pick("objectives", p.objectives).map((o) => ({ text: o.text || o.textAr, textAr: opt(o.textAr), kind: o.kind, priority: o.priority })),
    positioningOptions: pick("positioningOptions", p.positioningOptions).map((o) => ({ name: o.name || o.nameAr, idea: o.idea, positioning: o.positioning, notes: [], nameAr: opt(o.nameAr), ideaAr: opt(o.ideaAr), positioningAr: opt(o.positioningAr) })),
    voiceTraits: pick("voiceTraits", p.voiceTraits).map((v) => ({ trait: v.trait || v.traitAr, doExample: v.doExample, dontExample: v.dontExample, traitAr: opt(v.traitAr), doExampleAr: opt(v.doExampleAr), dontExampleAr: opt(v.dontExampleAr) })),
  };
  const listed = Object.values(additions).reduce((sum, list) => sum + list.length, 0);
  if (listed) a.addToStrategy(wsId, Object.fromEntries(Object.entries(additions).filter(([, list]) => list.length)));
  n += listed;
  // Terms the brand already has (same word in either language) aren't added twice.
  const have = new Set((current.keyTerms ?? []).flatMap((k) => [k.say, k.sayAr].filter(Boolean).map((w) => w.trim().toLowerCase())));
  const terms = pick("keyTerms", p.keyTerms).filter((k) => ![k.say, k.sayAr].some((w) => w && have.has(w.trim().toLowerCase())));
  if (terms.length) {
    a.setKeyTerms(wsId, [...(current.keyTerms ?? []), ...terms.map((k) => ({ ...k, id: newId() }))]);
    n += terms.length;
  }
  return n;
}
