"use client";

import { useEffect } from "react";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED, api } from "@/lib/api/client";

/** Told by the Drafts page once a decision is saved, so the sidebar's count follows. */
export const DRAFTS_CHANGED = "markyos:drafts-changed";

/** How many drafts the AI tools left waiting on the server, beside the brand document's own. */
export function usePendingAiDrafts(brandId: string, enabled: boolean) {
  const { data, reload } = useRequest(
    () => (API_ENABLED && enabled ? api<{ drafts: { status: string }[] }>(`/brands/${encodeURIComponent(brandId)}/drafts/`).then((r) => r.drafts) : Promise.resolve([])),
    `${brandId}:${enabled}`,
  );
  useEffect(() => {
    window.addEventListener(DRAFTS_CHANGED, reload);
    return () => window.removeEventListener(DRAFTS_CHANGED, reload);
  }, [reload]);
  return data?.filter((draft) => draft.status === "pending").length ?? 0;
}
