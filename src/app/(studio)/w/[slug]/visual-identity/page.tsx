"use client";

import { useParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { DownloadAssetsButton, VisualIdentityView, useVisualIdentityPage } from "@/features/visual-identity";

export default function VisualIdentityPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = useVisualIdentityPage(slug);
  if (!page) return null;
  return (
    <PageShell {...page.shell} right={<DownloadAssetsButton ws={page.view.ws} isAr={page.isAr} />}>
      <VisualIdentityView {...page.view} />
    </PageShell>
  );
}
