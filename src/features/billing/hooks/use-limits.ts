"use client";

import { accountTypeOf } from "@/constants/accountTypes";
import type { Account, Workspace } from "@/types";
import type { Plans } from "../types";
import { hasPlan } from "../utils/billing-state";
import { usePlans } from "./use-plans";

export type Limits = { brands: number | null; editors: number | null };
const NONE: Limits = { brands: null, editors: null };

/**
 * The limits the server enforces (apps/brands/services.py), from the plans
 * it publishes, so the app explains a limit before it's hit. Without plans
 * nothing is limited here; the server still refuses.
 *
 * - `type`: what the account type allows on a paid brand. Plans don't raise it.
 * - `freeBrands`: how many brands without a plan the account may own, or
 *   null when the Free rules don't apply (admins, the staging switch).
 * - `editorsOn(ws)`: editors allowed on that brand: none without a plan (a
 *   trial isn't one). With `seatsAcrossAccount` it is people on all the
 *   account's brands together.
 */
export function limitsFor(plans: Plans | null, account: Account | null) {
  const type = !plans || account?.isAdmin ? NONE : plans.types[accountTypeOf(account)].limits;
  const free = Boolean(plans?.freeRulesApply) && !account?.isAdmin;
  const freeBrands = free && plans ? plans.free.brands : null;
  const editorsOn = (ws: Pick<Workspace, "billing">): number | null => {
    const cap = plans?.free.editors ?? null;
    if (!free || cap === null || hasPlan(ws.billing)) return type.editors;
    return type.editors === null ? cap : Math.min(type.editors, cap);
  };
  // Studio's seats are people across the account (pricing v5.2): one editor
  // on three brands is one seat. Company's are per brand.
  const seatsAcrossAccount = plans?.types[accountTypeOf(account)]?.scope === "account";
  return { type, freeBrands, editorsOn, seatsAcrossAccount, ready: plans !== null };
}

export function useLimits(account: Account | null) {
  return limitsFor(usePlans(), account);
}

/** The different editors on these brands, the owner not counted. */
export function editorSeats(workspaces: Pick<Workspace, "team">[], ownerEmail: string | undefined): Set<string> {
  const seats = new Set(workspaces.flatMap((w) => w.team.filter((m) => m.role === "editor").map((m) => m.email.trim().toLowerCase())));
  if (ownerEmail) seats.delete(ownerEmail.trim().toLowerCase());
  return seats;
}
