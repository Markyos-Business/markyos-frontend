"use client";

import { useParams } from "next/navigation";
import { PageShell, SyncBadge } from "@/features/shell";
import { ImportStrategyModal, StrategyActions, StrategyEditView, StrategyReadView, useStrategyPage } from "@/features/strategy";

export default function StrategyPage() {
  const { slug, section } = useParams<{ slug: string; section: string }>();
  const page = useStrategyPage(slug, section);
  if (!page) return null;
  return (
    <PageShell {...page.shell} help="brand.strategy" status={page.mode === "edit" && <SyncBadge isAr={page.isAr} />} right={<StrategyActions {...page.actions} />}>
      {page.importOpen && <ImportStrategyModal ws={page.ws} onClose={page.onCloseImport} />}
      {page.mode === "read" ? <StrategyReadView ws={page.ws} isAr={page.isAr} lang={page.lang} edit={page.edit} /> : <StrategyEditView {...page.edit} />}
    </PageShell>
  );
}
