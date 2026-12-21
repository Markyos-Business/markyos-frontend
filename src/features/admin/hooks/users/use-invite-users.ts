"use client";

import { useState } from "react";
import { formatDayMonth, useToast } from "@/components/ui";
import type { AccountRole, AccountType } from "@/types";
import { inviteUser } from "../../api/admin.api";
import { EMAIL_RE } from "@/lib/emailList";
import { useAdminLang } from "../shared/use-admin-lang";
import { errorText } from "@/lib/api/errorText";
import { endOfDay, validateComp, type CompErrors } from "../../utils/billing";

type InviteForm = { email: string; role: AccountRole; accountType: AccountType | ""; language: "en" | "ar" | ""; free: boolean; expiresOn: string | null; reason: string };

/** Whose plan covers the whole account, so it can be given before there is a brand (the server refuses the others). */
const FREE_PLAN_TYPES: (AccountType | "")[] = ["freelancer", "studio"];

const EMPTY: InviteForm = { email: "", role: "member", accountType: "studio", language: "", free: false, expiresOn: null, reason: "" };

/** The invite dialog: one email, one account waiting for its emailed link. */
export function useInviteUsers(onInvited: () => void) {
  const { showToast } = useToast();
  const { c, lang } = useAdminLang();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<InviteForm>(EMPTY);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [freeErrors, setFreeErrors] = useState<CompErrors>({});
  const canGiveFree = form.role === "member" && FREE_PLAN_TYPES.includes(form.accountType);

  const set = <K extends keyof InviteForm>(key: K, value: InviteForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key === "email") setEmailError(undefined);
    if (key === "reason" || key === "expiresOn") setFreeErrors((e) => ({ ...e, [key]: undefined }));
  };

  function close() {
    setOpen(false);
    setForm(EMPTY);
    setEmailError(undefined);
    setFreeErrors({});
  }

  /** Resolves to a message to keep the dialog open, `false` for a field error. */
  async function submit(): Promise<string | false | void> {
    const email = form.email.trim().toLowerCase();
    const fieldError = !email ? c.inviteDialog.emailsRequired : !EMAIL_RE.test(email) ? c.inviteDialog.emailInvalid(email) : undefined;
    const free = canGiveFree && form.free;
    const found = free ? validateComp({ reason: form.reason, expiresOn: form.expiresOn }, new Date()) : {};
    setFreeErrors(found);
    setEmailError(fieldError);
    if (fieldError || Object.keys(found).length) return false;
    let given: string | undefined;
    try {
      const user = await inviteUser({
        email,
        role: form.role,
        accountType: form.role === "admin" ? null : form.accountType || null,
        language: form.language || null,
        ...(free && form.expiresOn ? { freePlan: { expiresAt: endOfDay(form.expiresOn), reason: form.reason.trim() } } : {}),
      });
      given = user.freePlan?.until;
    } catch (e) {
      return errorText(e, lang);
    }
    // The free plan is only said when the server says it was given.
    const type = c.types[form.accountType || "none"];
    showToast(given ? c.inviteDialog.sentFree(email, type, formatDayMonth(new Date(given), lang, true)) : c.inviteDialog.sent(email), "success");
    onInvited();
    setForm(EMPTY);
  }

  return { open, setOpen, close, form, set, emailError, freeErrors, canGiveFree, submit };
}
