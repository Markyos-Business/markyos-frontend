"use client";

import { useParams, useSearchParams } from "next/navigation";
import { StrategySetup } from "@/features/onboarding";

export default function StrategySetupPage() {
  const { slug } = useParams<{ slug: string }>();
  const source = useSearchParams().get("source");
  return <StrategySetup slug={slug} source={source === "file" || source === "interview" ? source : null} />;
}
