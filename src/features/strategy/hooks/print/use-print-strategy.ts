"use client";

import { useApp } from "@/contexts/AppContext";
import { useStudioPage } from "@/contexts/pageGuards";
import { usePaperPrint } from "@/hooks/usePaperPrint";
import { roleOn } from "@/lib/data/access";
import type { Lang } from "@/types";

/** Where a brand's strategy prints, in one of its two languages. */
export const printStrategyHref = (slug: string, lang: Lang) => `/print/strategy/${slug}?lang=${lang}`;

/**
 * The paper copy of a brand's strategy: the brand once signed in (a new tab
 * restores its session from the cookie first), only for its owner and team,
 * as the brand pages are; then printed. Everything on it, headings included,
 * is in the language being printed.
 */
export function usePrintStrategy(slug: string, requested?: string) {
  const { state, getWorkspace, uiLang } = useApp();
  const { ready } = useStudioPage(`/print/strategy/${slug}`);
  const found = getWorkspace(slug);
  const ws = found && roleOn(found, state.session) ? found : undefined;
  const lang: Lang = requested === "ar" || requested === "en" ? requested : uiLang(ws);
  usePaperPrint(ready && !!ws);
  return { ready, ws, lang, isAr: lang === "ar" };
}
