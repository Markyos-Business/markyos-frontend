import { api, ApiError } from "@/lib/api/client";

/** What stops the owner deleting a brand (apps/brands/delete_check.py). */
export const DELETE_BLOCKERS = ["cancel_plan", "cancel_addon", "stopping", "add_brand", "paid_time", "contact"] as const;
export type DeleteBlocker = (typeof DELETE_BLOCKERS)[number];

/**
 * Null when it can be deleted. The server decides again on the delete itself,
 * which also clears a brand already deleted in another tab (a 404 here).
 */
export const getDeleteBlocker = async (brandId: string): Promise<DeleteBlocker | null> => {
  try {
    return (await api<{ blocker: DeleteBlocker | null }>(`/brands/${encodeURIComponent(brandId)}/deletion/`)).blocker;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
};
