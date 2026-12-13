"use client";

import { notFound, useParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { SHOW_MOODBOARD } from "@/lib/data/brandNavigation";
import { MoodboardView, useMoodboardPage } from "@/features/moodboard";

export default function MoodboardBoardPage() {
  // Not part of the launch yet: the link answers as if there were no page.
  if (!SHOW_MOODBOARD) notFound();
  const { slug, boardId } = useParams<{ slug: string; boardId: string }>();
  const page = useMoodboardPage(slug, boardId);
  if (!page) return null;
  return (
    <PageShell {...page.shell}>
      <MoodboardView {...page.view} />
    </PageShell>
  );
}
