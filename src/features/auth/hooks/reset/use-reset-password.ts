"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppActions } from "@/contexts/AppContext";
import { useToast } from "@/components/ui";
import { API_ENABLED } from "@/lib/api/client";
import { EMAIL_RE } from "../../constants";
import type { ResetStep } from "../../types";
import { takeResetEmail } from "../../utils/reset-email";
import { safeNextPath } from "../../utils/safe-next";
import { scorePassword } from "../../utils/password";
import { useAuthLang } from "../shared/use-auth-lang";

type ResetErrors = { email?: string; token?: string; password?: string; confirm?: string; form?: string };

/**
 * Resetting a forgotten password, in two steps.
 *
 * The honest part is step one. A real product emails a link and tells you
 * nothing about whether the address is registered. Without a backend there is
 * no mail server, so the code is shown on screen — and the screen says that is
 * what is happening, rather than staging a "check your inbox" for a message
 * that will never arrive.
 *
 * With a backend (`API_ENABLED`) it is the real flow: the request step ends on
 * "check your inbox", and the emailed link lands back here with `?token=`,
 * straight on the step that sets the new password.
 */
export function useResetPassword() {
  const { c } = useAuthLang();
  const { requestPasswordReset, resetPassword } = useAppActions();
  const { showToast } = useToast();
  const router = useRouter();
  const search = useSearchParams();

  // A token in the URL is the emailed link: skip straight to the new password.
  const linkToken = API_ENABLED ? search.get("token") : null;
  // A new account's "set your password" link, rather than a reset.
  const setup = linkToken !== null && search.get("setup") === "1";
  // Where the link means to land, e.g. the brand an invite was for. Only a
  // path inside this app: never another site, never a protocol-relative URL.
  const requested = search.get("next");
  const next = safeNextPath(requested);
  const invited = setup && next?.startsWith("/w/") === true;
  const [step, setStep] = useState<ResetStep>(linkToken ? "confirm" : "request");
  // From the login form (handed over in memory, not the address bar), or an older `?email=` link.
  const [email, setEmail] = useState(() => search.get("email") || takeResetEmail());
  const [issued, setIssued] = useState<string | null>(null);
  const [token, setToken] = useState(linkToken ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<ResetErrors>({});
  const [busy, setBusy] = useState(false);

  async function request(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      // Empty and malformed are different problems, and say so.
      setErrors({ email: email.trim() ? c.errors.email : c.errors.emailRequired });
      return;
    }
    setErrors({});
    setBusy(true);
    let code: string | null;
    try {
      code = await requestPasswordReset(email);
    } catch {
      setBusy(false);
      setErrors({ form: c.errors.sendFailed });
      return;
    }
    setBusy(false);
    if (API_ENABLED) {
      setStep("sent");
      return;
    }
    /*
     * The same screen either way.
     *
     * `requestPasswordReset` returns null for an address with no account, and
     * this deliberately does not say so. A reset form that answers "no account
     * with that email" is a way to find out which of someone's addresses are
     * registered here, one guess at a time.
     *
     * So the step always advances. Someone who typed an address that isn't
     * registered gets a code box and no code, which reads as "I must have used
     * the other email" — which is the truth.
     */
    setIssued(code);
    setToken(code ?? "");
    setStep("confirm");
  }

  async function confirmReset(e: FormEvent) {
    e.preventDefault();
    if (busy) return;

    const field: ResetErrors = {};
    if (!token.trim()) {
      field.token = API_ENABLED ? c.errors.needsLink : c.errors.enterCode;
    }
    if (password.length < 8) field.password = c.errors.short;
    else if (scorePassword(password).score === 0) {
      field.password = c.errors.guessable;
    }
    if (confirm !== password) field.confirm = c.errors.mismatch;
    setErrors(field);
    if (Object.keys(field).length > 0) return;

    setBusy(true);
    const out = await resetPassword(token, password);
    setBusy(false);
    const failed = out.error;

    if (failed) {
      if (/code|link/i.test(failed)) setErrors(API_ENABLED ? { form: failed } : { token: failed });
      else setErrors({ form: failed });
      return;
    }

    // With the backend the link has signed them in: a new account goes on to
    // make its first brand, anyone else back to their brands.
    if (API_ENABLED) {
      showToast(out.firstTime ? c.reset.welcome : c.reset.changedElsewhere, "success");
      router.push(next ?? (out.firstTime ? "/brands/new" : "/brands"));
      return;
    }
    showToast(c.reset.changed, "success");
    router.push("/login");
  }

  function startOver() {
    setStep("request");
    setErrors({});
  }

  return {
    setup,
    invited,
    step,
    setStep,
    startOver,
    email,
    setEmail,
    issued,
    token,
    setToken,
    password,
    setPassword,
    confirm,
    setConfirm,
    errors,
    busy,
    request,
    confirmReset,
  };
}

export type ResetState = ReturnType<typeof useResetPassword>;
