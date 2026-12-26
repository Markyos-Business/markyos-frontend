"use client";

import { useParams, useSearchParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { VoiceSetup } from "@/features/onboarding";

export default function VoiceSetupPage() {
  const { slug } = useParams<{ slug: string }>();
  const source = useSearchParams().get("source") === "paste" ? "paste" : "questions";
  return <VoiceSetup slug={slug} source={source} Shell={PageShell} />;
}
