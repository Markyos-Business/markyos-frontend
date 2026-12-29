"use client";

import { useParams } from "next/navigation";
import type { HelpScreen } from "@/features/helpcenter";
import { PageShell } from "@/features/shell";
import { DownloadAssetsButton, VisualIdentityView, useVisualIdentityPage } from "@/features/visual-identity";

/** The tabs with an article of their own; the rest open the help home. */
const HELP: Partial<Record<string, HelpScreen>> = { logo: "brand.logo", color: "brand.colors", typography: "brand.fonts", "type-lab": "brand.fonts" };

export default function VisualIdentityPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = useVisualIdentityPage(slug);
  if (!page) return null;
  return (
    <PageShell {...page.shell} help={HELP[page.view.tab]} right={<DownloadAssetsButton ws={page.view.ws} isAr={page.isAr} />}>
      <VisualIdentityView {...page.view} />
    </PageShell>
  );
}
