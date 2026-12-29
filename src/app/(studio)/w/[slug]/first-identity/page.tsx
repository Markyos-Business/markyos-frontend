"use client";

import { useParams } from "next/navigation";
import { FirstIdentity } from "@/features/onboarding";

export default function FirstIdentityPage() {
  const { slug } = useParams<{ slug: string }>();
  return <FirstIdentity slug={slug} />;
}
