"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Button, Icon, LangToggle, MarkyosLogo } from "@/components/ui";
import { HelpButton, type HelpScreen } from "@/features/helpcenter";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import type { Lang } from "@/types";
import { trackOnboarding } from "../api/onboarding.api";
import { ONBOARDING_COPY as c, pick } from "../copy";

export type SaveStateKind = "idle" | "saving" | "saved" | "failed";

/** Each first-run screen's article; the others open the help home. */
const HELP: Partial<Record<string, HelpScreen>> = { strategy: "start.strategy", voice: "start.voice", files: "start.files", identity: "start.identity" };

/** Whether what was typed is kept, said in the bar: nothing until something was saved. */
export function SaveState({ state, savedLabel = c.saved, lang, onRetry }: { state: SaveStateKind; savedLabel?: { en: string; ar: string }; lang: Lang; onRetry?: () => void }) {
  if (state === "idle") return null;
  if (state === "failed") {
    return (
      <span role="status" className="flex items-center gap-space-2 text-caption text-danger">
        <Icon name="exclamation-circle" size={16} />
        {pick(c.saveFailed, lang)}
        {onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry}>
            {pick(c.retry, lang)}
          </Button>
        )}
      </span>
    );
  }
  return (
    <span role="status" className={`flex items-center gap-space-2 text-caption ${state === "saved" ? "text-success" : "text-text-muted"}`}>
      <Icon name={state === "saved" ? "cloud-check" : "sync"} size={16} />
      <span className="max-sm:sr-only">{pick(state === "saved" ? savedLabel : c.saving, lang)}</span>
    </span>
  );
}

/**
 * The bar over onboarding's screens (Stitch a5–a5f): the logo and, on a
 * brand's task, the brand's name and state; then whether it's saved and the
 * language, which is the person's own and keeps what they typed.
 */
export function TaskBar({ screen, brand, brandHref, badge, state }: { screen: string; brand?: string; /** The brand's own page: the way out of a task. */ brandHref?: string; badge?: ReactNode; state?: ReactNode }) {
  const { lang, setLang } = useInterfaceLang();
  return (
    <header className="flex min-h-16 shrink-0 items-center justify-between gap-space-6 border-b border-hairline bg-surface-0 px-space-8 py-space-3">
      <div className="flex min-w-0 items-center gap-space-5">
        <MarkyosLogo variant="lockup" className="h-7 w-auto" isAr={lang === "ar"} hideBeta />
        {brand && (
          <>
            <span aria-hidden className="text-text-faint">/</span>
            {brandHref ? (
              <Link href={brandHref} dir="auto" className="min-w-0 truncate text-body font-semibold text-text underline-offset-4 hover:underline">
                {brand}
              </Link>
            ) : (
              <span dir="auto" className="min-w-0 truncate text-body font-semibold text-text">{brand}</span>
            )}
          </>
        )}
        {badge && <span className="max-sm:hidden">{badge}</span>}
      </div>
      <div className="flex shrink-0 items-center gap-space-5">
        {state}
        <HelpButton labelled={brand ? "wide" : true} screen={HELP[screen]} />
        <LangToggle
          value={lang}
          onChange={(next) => {
            if (next !== lang) void trackOnboarding("language_switched", { from: lang, to: next, screen });
            setLang(next);
          }}
          label={pick(c.langSwitch, lang)}
          scope="chrome"
        />
      </div>
    </header>
  );
}
