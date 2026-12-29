"use client";

import { Badge, Icon, StatusDot } from "@/components/ui";
import { useHelpCopy } from "../../hooks/use-help-copy";
import type { HelpLocale, HelpStatus } from "../../types";

const TONE: Record<HelpStatus, "neutral" | "warning" | "info" | "success" | "danger"> = {
  draft: "neutral",
  in_review: "warning",
  scheduled: "info",
  published: "success",
  archived: "neutral",
};

/** Each language's own status: publishing one never publishes the other. */
export function StatusDots({ status }: { status: Record<HelpLocale, HelpStatus | null> }) {
  const { h } = useHelpCopy();
  const a = h.articles;
  return (
    <span className="flex flex-wrap items-center gap-x-space-5 gap-y-space-2">
      {(["en", "ar"] as const).map((locale) => {
        const s = status[locale];
        return <StatusDot key={locale} tone={s ? TONE[s] : "neutral"} label={h.editor.statusIn(a.language[locale], s ? a.status[s] : a.status.none)} />;
      })}
    </span>
  );
}

/** The same, as one small tag per language for a table cell: the full words are its tooltip and its accessible name. */
export function LanguageTags({ status }: { status: Record<HelpLocale, HelpStatus | null> }) {
  const { h } = useHelpCopy();
  const a = h.articles;
  return (
    <span className="flex flex-wrap items-center gap-space-2">
      {(["ar", "en"] as const).map((locale) => {
        const s = status[locale];
        const live = s === "published";
        const label = h.editor.statusIn(a.language[locale], s ? a.status[s] : a.status.none);
        return (
          <span key={locale} title={label}>
            <Badge tone={s ? TONE[s] : "neutral"} icon={live ? <Icon name="check" size={16} /> : undefined}>
              <span aria-hidden className="font-mono">{locale.toUpperCase()}</span>
              {!live && <span aria-hidden>{s ? a.status[s] : a.status.none}</span>}
              <span className="sr-only">{label}</span>
            </Badge>
          </span>
        );
      })}
    </span>
  );
}
