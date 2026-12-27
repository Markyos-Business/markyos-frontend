"use client";

import { useState } from "react";
import { formatDayMonth, useDialog, useToast } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { endFreePlan, givePlan } from "../../api/admin.api";
import { compPlan, endComp, syncCheckout } from "../../api/admin-billing.api";
import type { AdminCheckout, AdminCheckoutDetail } from "../../types";
import { endOfDay } from "../../utils/billing";
import { useAdminBillingLang } from "../shared/use-admin-lang";

/**
 * What an admin can comp: a brand (from a checkout, or an account's brand
 * list), or with `account` (its type's name) a whole Freelancer or Studio
 * account, whose `id` is then the account's.
 */
export type CompTarget = { id: string; name: string; account?: string };

/**
 * What an admin does to billing: sync a checkout from PayPal, comp a brand,
 * end a comp. Each asks first (a dialog with its reason), says the outcome
 * in a toast and hands the server's answer back; nothing here decides.
 */
export function useBillingActions(onChanged: (detail?: AdminCheckoutDetail) => void) {
  const { b, isAr, lang } = useAdminBillingLang();
  const { showToast } = useToast();
  const { prompt } = useDialog();
  const [syncFor, setSyncFor] = useState<AdminCheckout | null>(null);
  const [compFor, setCompFor] = useState<CompTarget | null>(null);
  // The checkout whose comp is being ended: its button spins and can't be pressed twice.
  const [ending, setEnding] = useState<string | null>(null);
  const fail = (err: unknown, fallback: { en: string; ar: string }) => errorText(err, lang, fallback);

  /** From the sync dialog: an error to show in it, or nothing once done. */
  async function sync(checkout: AdminCheckout, reason: string): Promise<string | void> {
    try {
      const detail = await syncCheckout(checkout.id, reason);
      showToast(b.sync.done, "success");
      onChanged(detail);
    } catch (err) {
      return fail(err, { en: "Couldn't sync with PayPal. Try again.", ar: "تعذّرت المزامنة مع PayPal. حاول مرة أخرى." });
    }
  }

  /** From the comp dialog. `expiresOn` is the day chosen; the comp lasts through it. */
  async function comp(target: CompTarget, reason: string, expiresOn: string): Promise<string | void> {
    try {
      if (target.account) await givePlan(target.id, reason, endOfDay(expiresOn));
      else await compPlan({ brandId: target.id, reason, expiresAt: endOfDay(expiresOn) });
      const [y, m, d] = expiresOn.split("-").map(Number);
      const date = formatDayMonth(new Date(y, m - 1, d), lang, true);
      showToast(target.account ? b.comp.account.done(target.account, date) : b.comp.done(target.name, date), "success");
      onChanged();
    } catch (err) {
      if (target.account) {
        const code = err instanceof ApiError ? (err.data as { code?: string } | null)?.code : undefined;
        const refused = b.comp.account.refused;
        if (code && code in refused) return refused[code as keyof typeof refused];
        return fail(err, { en: "Couldn't give the free plan. Try again.", ar: b.comp.account.failed });
      }
      return fail(err, { en: "Couldn't comp the plan. Try again.", ar: "تعذّر إهداء الخطة. حاول مرة أخرى." });
    }
  }

  /** Destructive: the reason is asked in a red confirm. */
  async function end(checkout: Pick<AdminCheckout, "id" | "brand" | "deletedBrand" | "scope">, accountWide = checkout.scope === "account") {
    const name = checkout.brand?.name ?? checkout.deletedBrand ?? b.table.deletedBrand;
    await endAfterReason(
      checkout.id,
      accountWide ? { title: b.endComp.accountTitle, body: b.endComp.accountBody } : { title: b.endComp.title(name), body: b.endComp.body(name) },
      (reason) => endComp(checkout.id, reason),
    );
  }

  /** Destructive too: a free plan given with an invitation, before it starts. */
  async function endWaiting(userId: string) {
    await endAfterReason(userId, { title: b.endComp.accountTitle, body: b.endComp.waitingBody }, (reason) => endFreePlan(userId, reason));
  }

  async function endAfterReason(id: string, words: { title: string; body: string }, run: (reason: string) => Promise<unknown>) {
    if (ending) return;
    const reason = await prompt({
      ...words,
      label: b.endComp.reason,
      confirmLabel: b.endComp.confirm,
      tone: "danger",
      isAr,
    });
    if (!reason) return;
    setEnding(id);
    try {
      await run(reason);
      showToast(b.endComp.done, "success");
      onChanged();
    } catch (err) {
      showToast(fail(err, { en: "Couldn't end the comp. Try again.", ar: "تعذّر إنهاء الخطة المُهداة. حاول مرة أخرى." }), "danger");
    } finally {
      setEnding(null);
    }
  }

  return { syncFor, setSyncFor, compFor, setCompFor, ending, sync, comp, end, endWaiting };
}

export type BillingActions = ReturnType<typeof useBillingActions>;
