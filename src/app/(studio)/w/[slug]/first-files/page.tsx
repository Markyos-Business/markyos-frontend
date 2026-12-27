"use client";

import { useParams } from "next/navigation";
import { FirstFiles } from "@/features/onboarding";

export default function FirstFilesPage() {
  const { slug } = useParams<{ slug: string }>();
  return <FirstFiles slug={slug} />;
}
