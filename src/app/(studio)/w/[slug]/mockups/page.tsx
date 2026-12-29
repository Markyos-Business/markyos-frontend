"use client";

import { useParams } from "next/navigation";
import { MockupsContent, useMockupsPage } from "@/features/mockups";
import { PageShell } from "@/features/shell";

export default function MockupsPage() {
  const { slug } = useParams<{ slug: string }>();
  const page = useMockupsPage(slug);
  if (!page) return null;
  return (
    <PageShell {...page.shell} help="brand.mockups">
      <MockupsContent ws={page.ws} isAr={page.isAr} />
    </PageShell>
  );
}
