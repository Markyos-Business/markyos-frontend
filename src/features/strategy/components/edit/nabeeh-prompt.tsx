"use client";

import { Button, Icon } from "@/components/ui";
import { useNabeehPanel } from "@/features/nabeeh";
import { strategyCopy } from "../../copy";

/** The way to Nabeeh from the section being written (Stitch c7). Nothing where there is no Nabeeh. */
export function NabeehPrompt({ isAr }: { isAr: boolean }) {
  const panel = useNabeehPanel();
  if (!panel) return null;
  const c = strategyCopy(isAr).sections;
  return (
    <div className="flex flex-wrap items-center justify-between gap-space-6 rounded-card border border-hairline bg-canvas p-space-6">
      <p className="flex min-w-0 items-center gap-space-3 text-body font-semibold text-text">
        <Icon name="forum" size={18} className="shrink-0" />
        {c.nabeehAsk}
      </p>
      <Button variant="secondary" onClick={(e) => panel.openNabeeh(e.currentTarget)}>{c.nabeehTalk}</Button>
    </div>
  );
}
