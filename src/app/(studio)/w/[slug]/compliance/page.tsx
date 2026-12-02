"use client";

import { useParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { AskContent, AssetColorContent, CopyLinterContent, ToneCheckContent, useCompliancePage } from "@/features/compliance";

export default function CompliancePage() {
  const { slug } = useParams<{ slug: string }>();
  const page = useCompliancePage(slug);
  if (!page) return null;
  return <PageShell {...page.shell}>{page.tab === "colors" ? <AssetColorContent ws={page.ws} /> : page.tab === "tone" ? <ToneCheckContent ws={page.ws} /> : page.tab === "ask" ? <AskContent ws={page.ws} /> : <CopyLinterContent ws={page.ws} />}</PageShell>;
}
