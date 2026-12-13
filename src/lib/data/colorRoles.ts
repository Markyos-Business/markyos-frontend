import type { ColorRole } from "@/types";

/** What a colour is for (13 Dec 2026): the role tags a studio can give it. "" is no role. */
export const COLOR_ROLES: { value: ColorRole; en: string; ar: string }[] = [
  { value: "", en: "No role", ar: "بلا دور" },
  { value: "primary", en: "Primary", ar: "أساسي" },
  { value: "background", en: "Background", ar: "خلفية" },
  { value: "text", en: "Text", ar: "نص" },
  { value: "accent", en: "Accent", ar: "تمييز" },
];

/** The role's name, or "" when the colour has none. */
export function colorRoleName(role: ColorRole | undefined, isAr: boolean): string {
  const hit = role ? COLOR_ROLES.find((r) => r.value === role) : undefined;
  return hit ? (isAr ? hit.ar : hit.en) : "";
}

/** The usage note in the reader's language, or the other one when that's all there is. */
export function colorUsage(c: { usage?: string; usageAr?: string }, isAr: boolean): string {
  return ((isAr ? c.usageAr || c.usage : c.usage || c.usageAr) ?? "").trim();
}
