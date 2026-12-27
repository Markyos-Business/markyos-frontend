"use client";

import { useApp } from "@/contexts/AppContext";
import { hasPlan } from "@/features/billing";
import { demoOff } from "@/lib/data/demo";
import { useBrandPage } from "@/contexts/pageGuards";
import { PAGE_SECTIONS } from "../../constants";
import { logoChoices } from "../../utils/logo-choices";

/** /w/[slug]/forms/[formId]/send: the form's theme and link. */
export function useFormSendPage(slug: string, formId: string) {
  const { state } = useApp();
  const page = useBrandPage(slug);
  if (!page) return null;
  const { workspace, isAr } = page;
  const logos = logoChoices(workspace, isAr);
  const base = `/w/${workspace.slug}/forms/${formId}`;
  return {
    isAr,
    shell: { workspace, section: PAGE_SECTIONS.forms.en, arSection: PAGE_SECTIONS.forms.ar, width: "wide" as const },
    view: {
      formId,
      logos,
      swatches: workspace.colors.map((c) => ({ name: c.name, hex: c.hex })),
      studioName: state.session?.name ?? workspace.name,
      answersHref: `${base}/answers`,
      builderHref: `${base}/edit`,
      isAr,
      accountType: workspace.ownerAccountType ?? "studio",
      // As the server decides it: a plan or a trial hides it unless the brand gives the credit.
      badgeHidden: (hasPlan(workspace.billing) || workspace.billing?.plan === "trial") && !workspace.brandingCredit,
      sendOff: demoOff(workspace, isAr),
    },
  };
}
