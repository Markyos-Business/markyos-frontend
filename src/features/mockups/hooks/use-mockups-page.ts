"use client";

import { useBrandPage } from "@/contexts/pageGuards";
import { mockupsCopy } from "../copy";

/** The mockups page: the brand, its language and the shell around it. */
export function useMockupsPage(slug: string) {
  const page = useBrandPage(slug);
  if (!page) return null;
  return {
    ws: page.workspace,
    isAr: page.isAr,
    shell: {
      workspace: page.workspace,
      section: mockupsCopy(false).section,
      arSection: mockupsCopy(true).section,
      width: "wide" as const,
    },
  };
}
