"use client";

import { useParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { DiscoveryAction, DiscoveryView, useDiscoveryPage } from "@/features/callnotes";
import { AnalysisView } from "@/features/briefs";
import { NeedsServer } from "@/features/discovery";

export default function BrandDiscoveryPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = useDiscoveryPage(slug);
  if (!page) return null;
  const analysis = page.tab === "analysis";
  return (
    <PageShell {...page.shell} action={!analysis && page.canEdit && <DiscoveryAction brandSlug={slug} isAr={page.isAr} section={page.view.section} />} help={analysis ? "brand.analysis" : page.tab === "calls" ? "brand.callNotes" : "brand.discovery"} offline={<NeedsServer isAr={page.isAr} feature={analysis ? "analysis" : "discovery"} />}>
      {analysis ? <AnalysisView {...page.analysis} /> : <DiscoveryView {...page.view} />}
    </PageShell>
  );
}
