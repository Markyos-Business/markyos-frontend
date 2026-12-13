"use client";

import { notFound, useParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { SHOW_MOODBOARD } from "@/lib/data/brandNavigation";
import { MoodboardProjectsView, useMoodboardProjectsPage } from "@/features/moodboard";

export default function MoodboardProjectsPage() {
  // Not part of the launch yet: the link answers as if there were no page.
  if (!SHOW_MOODBOARD) notFound();
  const { slug } = useParams<{ slug: string }>();
  const page = useMoodboardProjectsPage(slug);
  if (!page) return null;
  return (
    <PageShell {...page.shell}>
      <MoodboardProjectsView {...page.view} />
    </PageShell>
  );
}
