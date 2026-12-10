"use client";

import { useState } from "react";
import { useDialog, useToast } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { useRequest } from "@/hooks/useRequest";
import { endLaunchOffer, getLaunchOffer, setLaunchOffer } from "../../api/admin-billing.api";
import type { AdminLaunchOffer } from "../../types";
import { useAdminLaunchLang } from "../shared/use-admin-lang";

type Refusal = keyof ReturnType<typeof useAdminLaunchLang>["l"]["refused"];

/**
 * The launch offer tab: the server's view of the offer, and setting or
 * ending it. Each change carries a note the server keeps in the audit log;
 * the server decides whether the window is possible and says why not.
 */
export function useLaunchOffer(active: boolean) {
  const { l, lang, isAr } = useAdminLaunchLang();
  const { showToast } = useToast();
  const { prompt } = useDialog();
  const request = useRequest<AdminLaunchOffer | null>(() => (active ? getLaunchOffer() : Promise.resolve(null)), active ? "launch-offer" : "launch-offer:off");
  const [editing, setEditing] = useState(false);
  const [ending, setEnding] = useState(false);

  /** The server's refusal in the reader's language, else the usual fallback. */
  const fail = (err: unknown, fallback: { en: string; ar: string }) => {
    const code = err instanceof ApiError ? (err.data as { code?: unknown } | null)?.code : undefined;
    if (typeof code === "string" && code in l.refused) return l.refused[code as Refusal];
    return errorText(err, lang, fallback);
  };

  /** From the dates dialog: the failure to show, or nothing once saved. */
  async function save(input: { firstDay: string | null; lastDay: string; note: string }): Promise<string | void> {
    try {
      await setLaunchOffer(input);
      showToast(l.dialog.done, "success");
      setEditing(false);
      request.reload();
    } catch (err) {
      return fail(err, l.failed.save);
    }
  }

  /** Destructive: the reason is asked in a red confirm. */
  async function end() {
    if (ending) return;
    const note = await prompt({ title: l.endConfirm.title, body: l.endConfirm.body, label: l.endConfirm.reason, confirmLabel: l.endConfirm.confirm, tone: "danger", isAr });
    if (!note) return;
    setEnding(true);
    try {
      await endLaunchOffer(note);
      showToast(l.endConfirm.done, "success");
      request.reload();
    } catch (err) {
      showToast(fail(err, l.failed.end), "danger");
    } finally {
      setEnding(false);
    }
  }

  return { request, offer: request.data ?? null, editing, setEditing, ending, save, end };
}

export type LaunchOfferState = ReturnType<typeof useLaunchOffer>;
