"use client";

import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { useStudioPage } from "@/contexts/pageGuards";
import { usePaperPrint } from "@/hooks/usePaperPrint";
import { useRequest } from "@/hooks/useRequest";
import { getAnalysis, markExported } from "../../api/briefs.api";
import type { Citation } from "../../types";

/**
 * The print view of one analysis: loaded, shown light whatever the app's
 * theme (paper is white), logged as an export, then handed to the browser's
 * print dialog, which saves the PDF.
 */
export function usePrintReport(id: string) {
  const { state } = useApp();
  // A new tab restores its session from the cookie first; ask only once signed in.
  const { ready } = useStudioPage(`/print/analysis/${id}`);
  const analysis = useRequest(() => (ready ? getAnalysis(id) : new Promise<never>(() => {})), `print:${id}:${ready}`);
  const [citation, setCitation] = useState<Citation | null>(null);
  const data = analysis.data;
  const brandName = (data && state.workspaces.find((w) => w.id === data.workspaceId)?.name) || data?.workspaceSlug || "";

  usePaperPrint(!!data, () => {
    if (data) void markExported(data.id).catch(() => undefined);
  });

  return {
    analysis,
    brandName,
    sections: (data?.sections ?? []).filter((s) => s.status === "ready" && s.current).map((s) => ({ key: s.key, current: s.current })),
    citation,
    open: setCitation,
    close: () => setCitation(null),
  };
}
