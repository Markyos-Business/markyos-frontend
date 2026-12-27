import { api } from "@/lib/api/client";

/** What stops the owner deleting a brand (apps/brands/delete_check.py). */
export const DELETE_BLOCKERS = ["cancel_plan", "cancel_addon", "stopping", "add_brand", "paid_time", "contact"] as const;
export type DeleteBlocker = (typeof DELETE_BLOCKERS)[number];

/** Null when it can be deleted. The server decides again on the delete itself. */
export const getDeleteBlocker = async (brandId: string): Promise<DeleteBlocker | null> =>
  (await api<{ blocker: DeleteBlocker | null }>(`/brands/${encodeURIComponent(brandId)}/deletion/`)).blocker;
