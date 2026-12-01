"use client";

import { useSession } from "@/contexts/AppContext";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED } from "@/lib/api/client";
import { roleOn } from "@/lib/data/access";
import type { Workspace } from "@/types";
import { fetchBrandBilling } from "../api/billing.api";
import type { LaunchPrice } from "../types";
import { hasPlan } from "../utils/billing-state";
import { usePlans } from "./use-plans";

/** What the server says about subscribing this brand now; display only. */
export type CheckoutAnswer = {
  /** The launch offer's price for this owner, or null. */
  offer: LaunchPrice | null;
  /** The account has a plan, and this brand is beyond the brands it covers. */
  overAllowance: boolean;
  /** False when the server would refuse a checkout (a plan or a payment already running). */
  subscribe: boolean;
  /** Asked and not answered yet: no checkout until the server has said (review L2). */
  loading: boolean;
};

const OPEN: CheckoutAnswer = { offer: null, overAllowance: false, subscribe: true, loading: false };

/**
 * The brand's billing answer for the upgrade modal, from the server: it knows
 * who already bought once, and whether the account's plan leaves room for this
 * brand. Asked by the owner of a brand without a plan, while an offer runs or
 * where a plan covers the account (review AM4). Display only; the server
 * decides again when checkout starts.
 */
export function useCheckoutAnswer(ws: Workspace): CheckoutAnswer {
  const session = useSession();
  const plans = usePlans();
  const running = Boolean(plans?.launchOffer);
  const accountScope = Boolean(ws.ownerAccountType && plans?.types[ws.ownerAccountType]?.scope === "account");
  const enabled = API_ENABLED && (running || accountScope) && !hasPlan(ws.billing) && roleOn(ws, session) === "owner";
  const request = useRequest(async () => {
    if (!enabled) return null;
    const answer = await fetchBrandBilling(ws.id);
    return {
      id: ws.id,
      offer: running ? (answer.offer ?? null) : null,
      overAllowance: answer.overAllowance === true,
      subscribe: answer.actions.subscribe !== false,
    };
  }, enabled ? ws.id : "off");
  if (!enabled) return OPEN;
  // A failed read leaves the checkout to the server, which refuses what it must.
  if (request.data?.id !== ws.id) return { ...OPEN, loading: !request.error };
  const { offer, overAllowance, subscribe } = request.data;
  return { offer, overAllowance, subscribe, loading: false };
}

