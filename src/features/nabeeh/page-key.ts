/** The brand pages Nabeeh is told about (apps/ai/chat.py PAGES). */
export const NABEEH_PAGES = [
  "overview", "drafts", "discovery", "strategy", "moodboard", "assets", "identity",
  "guideline", "mockups", "departments", "check", "settings",
] as const;
export type NabeehPage = (typeof NABEEH_PAGES)[number];

// The route's first segment under /w/<slug>/, where it differs from the key.
const ROUTES: Record<string, NabeehPage> = {
  brief: "discovery",
  forms: "discovery",
  "visual-identity": "identity",
  builder: "guideline",
  compliance: "check",
  team: "settings",
};

/** The page key for a brand path, or "" when it isn't one Nabeeh knows. */
export function pageKey(pathname: string | null | undefined): NabeehPage | "" {
  const segment = pathname?.match(/^\/w\/[^/]+\/([^/?#]+)/)?.[1] ?? "";
  if (segment in ROUTES) return ROUTES[segment];
  return (NABEEH_PAGES as readonly string[]).includes(segment) ? (segment as NabeehPage) : "";
}
