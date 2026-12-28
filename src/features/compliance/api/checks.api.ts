import { api } from "@/lib/api/client";
import type { CheckOutcome } from "../utils/check-score";

/** A check someone chose to keep: its outcome and when, never the text. */
export type SavedCheck = CheckOutcome & { id: string; at: string };

const url = (brandId: string) => `/brands/${encodeURIComponent(brandId)}/tone-checks/`;

export const saveCheck = (brandId: string, outcome: CheckOutcome) => api<{ id: string }>(url(brandId), { method: "POST", body: outcome });

/** The newest 20. */
export const savedChecks = (brandId: string) => api<{ checks: SavedCheck[] }>(url(brandId)).then((r) => r.checks);
