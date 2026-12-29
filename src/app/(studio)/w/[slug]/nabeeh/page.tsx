"use client";

import { useParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { NabeehPageView, useNabeehPage } from "@/features/nabeeh";

export default function NabeehPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = useNabeehPage(slug);
  if (!page) return null;
  return (
    <PageShell {...page.shell} help="brand.nabeeh">
      <NabeehPageView {...page.view} />
    </PageShell>
  );
}
