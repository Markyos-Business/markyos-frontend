"use client";

import { Button, EmptyState, Icon, PageHeader, Skeleton } from "@/components/ui";
import { StrategyDocument } from "@/features/guideline-site";
import { usePrintStrategy } from "../../hooks/print/use-print-strategy";
import { WorkingMaterial } from "../read/working-material";

/**
 * /print/strategy/[slug]: the strategy as Read mode shows it, as a light
 * document with none of the app around it, ready for "Save as PDF".
 */
export function PrintStrategyView({ slug, lang: requested }: { slug: string; lang?: string }) {
  const { ready, ws, lang, isAr } = usePrintStrategy(slug, requested);
  const t = (en: string, ar: string) => (isAr ? ar : en);

  if (ready && !ws) {
    return (
      <main className="mx-auto max-w-4xl p-space-10">
        <EmptyState
          icon="exclamation-circle"
          title={t("This brand isn't available", "هذه العلامة غير متاحة")}
          description={t("It may have moved, or you're not on its team.", "ربما نُقلت، أو لست ضمن فريقها.")}
        />
      </main>
    );
  }
  if (!ws) {
    return (
      <main className="mx-auto flex max-w-4xl flex-col gap-5 p-space-10" aria-busy="true">
        <Skeleton className="h-10 w-72 rounded-lg" />
        <Skeleton className="h-96 w-full rounded-card" />
      </main>
    );
  }

  return (
    <main
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className="mx-auto flex min-h-screen w-full max-w-[760px] flex-col gap-9 bg-canvas px-space-6 py-space-10 text-text sm:px-space-10 print:max-w-none print:p-0"
    >
      <div className="flex justify-end print:hidden">
        <Button variant="secondary" size="sm" icon={<Icon name="file-export" size={16} />} onClick={() => window.print()}>
          {t("Print / save as PDF", "طباعة / حفظ PDF")}
        </Button>
      </div>
      <PageHeader eyebrow={t("Brand strategy", "استراتيجية العلامة")} title={ws.name} description={ws.tagline ? <bdi>{ws.tagline}</bdi> : undefined} />
      <StrategyDocument ws={ws} isAr={isAr} lang={lang} />
      <WorkingMaterial ws={ws} lang={lang} />
    </main>
  );
}
