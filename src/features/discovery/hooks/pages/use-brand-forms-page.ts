"use client";

import { useBrandPage } from "@/contexts/pageGuards";
import { accountCapabilities } from "@/lib/data/accountExperience";
import { PAGE_SECTIONS } from "../../constants";

/** /w/[slug]/forms: the brand's forms. */
export function useBrandFormsPage(slug: string) {
  const page = useBrandPage(slug);
  if (!page) return null;
  const { workspace, isAr } = page;
  // A company brand's questionnaires page is its Leadership alignment (plan limits v5.2).
  const leadership = !accountCapabilities(workspace.ownerAccountType ?? "studio").discovery;
  const section = leadership ? PAGE_SECTIONS.leadership : PAGE_SECTIONS.forms;
  return {
    isAr,
    shell: { workspace, section: section.en, arSection: section.ar },
    view: { brandId: workspace.id, newFormHref: `/w/${workspace.slug}/forms/new`, isAr, leadership },
  };
}
