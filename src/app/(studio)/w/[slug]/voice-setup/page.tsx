"use client";

import { useParams, useSearchParams } from "next/navigation";
import { VoiceSetup } from "@/features/onboarding";

export default function VoiceSetupPage() {
  const { slug } = useParams<{ slug: string }>();
  const query = useSearchParams();
  return <VoiceSetup slug={slug} source={query.get("source") === "paste" ? "paste" : "questions"} tryIt={query.get("step") === "try"} />;
}
