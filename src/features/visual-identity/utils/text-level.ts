import { contrastRatio } from "@/lib/utils";

export type TextLevel = "AAA" | "AA" | "AA18" | "fail";

/** WCAG level of text in `hex` on `ground`: AA18 passes for large text only. Null when either isn't a colour. */
export function textLevel(hex: string, ground: string): TextLevel | null {
  const ratio = contrastRatio(hex, ground);
  if (ratio === null) return null;
  return ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA18" : "fail";
}
