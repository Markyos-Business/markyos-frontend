"use client";

import { useParams } from "next/navigation";
import { Handover } from "@/features/onboarding";

export default function HandoverPage() {
  const { slug } = useParams<{ slug: string }>();
  return <Handover slug={slug} />;
}
