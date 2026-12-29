import type { ChecklistItemId } from "../types";

/** The pages that are one first task each: they take the whole window, so the first-steps card stays off them. */
export const TASK_PAGE = /^\/w\/[^/]+\/(strategy-setup|voice-setup|first-identity|first-files|handover)(\/|$)/;

/** Where each first step is done, on one brand. */
export function stepHref(id: ChecklistItemId, slug: string | null): string {
  if (id === "demo") return "/brands/demo";
  if (!slug) return "/brands/new";
  const base = `/w/${slug}`;
  switch (id) {
    case "send_form":
    case "studio_theme":
    case "read_answers":
      return `${base}/discovery`;
    case "identity":
    case "one_item":
      return `${base}/first-identity`;
    case "review_draft":
      return `${base}/first-identity?step=preview`;
    case "open_guide":
      return `${base}/builder`;
    case "strategy":
      return `${base}/strategy-setup`;
    case "voice":
      return `${base}/voice-setup`;
    case "tone_check":
      return `${base}/voice-setup?step=try`;
    case "files":
    case "open_file":
      return `${base}/first-files`;
    case "handover_copy":
    case "handed_off":
      return `${base}/handover`;
    case "invite":
    case "invite_studio":
      return `${base}/team`;
  }
}

/** The brand the steps are about: the person's own one they're in, else their first. */
export function stepBrand<B extends { slug: string }>(mine: B[], path: string): B | null {
  const slug = /^\/w\/([^/]+)/.exec(path)?.[1];
  return mine.find((b) => b.slug === slug) ?? mine[0] ?? null;
}
