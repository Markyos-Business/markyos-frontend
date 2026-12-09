"use client";

import { useBrandPage } from "@/contexts/pageGuards";

/** The full Nabeeh page (/w/<slug>/nabeeh): its shell and view. */
export function useNabeehPage(slug: string) {
  const page = useBrandPage(slug);
  if (!page) return null;
  return {
    shell: { workspace: page.workspace, section: "Nabeeh", arSection: "نبيه", width: "full" as const },
    view: { workspace: page.workspace, isAr: page.isAr },
  };
}
