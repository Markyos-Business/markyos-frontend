"use client";

import { useParams } from "next/navigation";
import type { HelpScreen } from "@/features/helpcenter";
import { PageShell } from "@/features/shell";
import { AskContent, AssetColorContent, CopyLinterContent, ToneCheckContent, useCompliancePage } from "@/features/compliance";

const HELP: Record<string, HelpScreen> = { copy: "brand.copyCheck", tone: "brand.toneCheck", ask: "brand.askBrand", colors: "brand.colorCheck" };

export default function CompliancePage() {
  const { slug } = useParams<{ slug: string }>();
  const page = useCompliancePage(slug);
  if (!page) return null;
  return <PageShell {...page.shell} help={HELP[page.tab]}>{page.tab === "colors" ? <AssetColorContent ws={page.ws} /> : page.tab === "tone" ? <ToneCheckContent ws={page.ws} /> : page.tab === "ask" ? <AskContent ws={page.ws} /> : <CopyLinterContent ws={page.ws} />}</PageShell>;
}
