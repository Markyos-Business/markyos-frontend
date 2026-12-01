import { api } from "@/lib/api/client";
import type { Draft } from "@/types";

/**
 * Drafts the Brand Brain wrote on the server (apps/ai). They live outside the
 * brand document, so an AI run never clashes with someone editing; the
 * Drafts page lists them beside the document's own drafts.
 */
const base = (brandId: string) => `/brands/${encodeURIComponent(brandId)}/drafts/`;

export const listAiDrafts = (brandId: string) => api<{ drafts: Draft[] }>(base(brandId)).then((r) => r.drafts);

/** Records the decision on the server; applying an accepted draft to the brand is the caller's. */
export const decideAiDraft = (brandId: string, draftId: string, decision: "accepted" | "rejected") =>
  api<Draft>(`${base(brandId)}${encodeURIComponent(draftId)}/decide/`, { method: "POST", body: { decision } });
