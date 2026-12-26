"use client";

import type { ComponentType, ReactNode } from "react";
import { useBrandPage } from "@/contexts/pageGuards";
import type { Workspace } from "@/types";
import { VOICE_COPY, pick } from "../copy";
import { VoiceSetupView } from "./voice-setup-view";

type ShellProps = { workspace: Workspace; section: string; arSection: string; children: ReactNode };

/** /w/[slug]/voice-setup: the brand page around the voice setup. */
export function VoiceSetup({ slug, source, Shell }: { slug: string; source: "paste" | "questions"; Shell: ComponentType<ShellProps> }) {
  const page = useBrandPage(slug);
  if (!page) return null;
  const lang = page.isAr ? "ar" : "en";
  return (
    <Shell workspace={page.workspace} section={pick(VOICE_COPY.page, "en")} arSection={pick(VOICE_COPY.page, "ar")}>
      <VoiceSetupView ws={page.workspace} lang={lang} initialSource={source} />
    </Shell>
  );
}
