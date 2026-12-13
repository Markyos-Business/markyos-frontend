"use client";

import { accountTypeOf } from "@/constants/accountTypes";
import { useApp } from "@/contexts/AppContext";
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
 * - `editorsOn(ws)`: editors allowed on that brand: none without a plan; a
 *   trial has its plan's seats. With `seatsAcrossAccount` it is people on all the
 *   account's brands together.
 */
export function limitsFor(plans: Plans | null, account: Account | null, owned: Pick<Workspace, "billing">[] = []) {
  const base = !plans || account?.isAdmin ? NONE : plans.types[accountTypeOf(account)].limits;
  // Studio's seats are people across the account (pricing v5.2): one editor
  // on three brands is one seat. Company's are per brand.
  const seatsAcrossAccount = plans?.types[accountTypeOf(account)]?.scope === "account";
  // Add-ons the server says count now (billing.addons): the account's own
  // are on every brand it covers, so the most any brand shows is the account's.
  const extra = (key: "brands" | "editors") => Math.max(0, ...owned.map((w) => w.billing?.addons?.[key] ?? 0));
  const type: Limits = {
    brands: base.brands === null ? null : base.brands + extra("brands"),
    editors: base.editors === null ? null : base.editors + (seatsAcrossAccount ? extra("editors") : 0),
  };
  const free = Boolean(plans?.freeRulesApply) && !account?.isAdmin;
  const freeBrands = free && plans ? plans.free.brands : null;
  const editorsOn = (ws: Pick<Workspace, "billing">): number | null => {
    // A Company brand's own editor add-on counts on that brand only.
    const own = seatsAcrossAccount || type.editors === null ? type.editors : type.editors + (ws.billing?.addons?.editors ?? 0);
    // Company Free takes one editor; builders' free brands none (pricing v5.2).
    const cap = plans?.free.editorsByType?.[accountTypeOf(account)] ?? plans?.free.editors ?? null;
    // The trial is the full plan, seats included (owner's decision, 5 Dec 2026).
    if (!free || cap === null || hasPlan(ws.billing) || ws.billing?.plan === "trial") return own;
    return own === null ? cap : Math.min(own, cap);
  };
  return { type, freeBrands, editorsOn, seatsAcrossAccount, ready: plans !== null };
}

export function useLimits(account: Account | null) {
  const { myWorkspaces } = useApp();
  const owned = account ? myWorkspaces.filter((w) => w.ownerAccountId === account.id) : [];
  return limitsFor(usePlans(), account, owned);
}

/** The different editors on these brands, the owner not counted. */
export function editorSeats(workspaces: Pick<Workspace, "team">[], ownerEmail: string | undefined): Set<string> {
  const seats = new Set(workspaces.flatMap((w) => w.team.filter((m) => m.role === "editor").map((m) => m.email.trim().toLowerCase())));
  if (ownerEmail) seats.delete(ownerEmail.trim().toLowerCase());
  return seats;
}
