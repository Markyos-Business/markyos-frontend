"use client";

import { useState, type FormEvent } from "react";
import { useAppActions } from "@/contexts/AppContext";
import type { LoginFailure, PendingVerification } from "../../types";
import { classifyLoginFailure, loginFailureMessage } from "../../utils/login-failure";
import { validateLogin, type LoginValidation } from "../../utils/login-validation";
import { rememberResetEmail } from "../../utils/reset-email";
import { useAuthLang } from "../shared/use-auth-lang";

/** The login form's fields, its checks, and the sign-in itself. */
export function useLoginForm() {
  const { c } = useAuthLang();
  const { login } = useAppActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [validation, setValidation] = useState<LoginValidation>({});
  const [failure, setFailure] = useState<LoginFailure | null>(null);
  const [busy, setBusy] = useState(false);
  // Set when the account's email was never confirmed: the form gives way to
  // the code step, and the server has already emailed a fresh code.
  const [pending, setPending] = useState<PendingVerification | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;

    const field = validateLogin(email, password);
    setValidation(field);
    setFailure(null);
    if (Object.keys(field).length > 0) return;

    setBusy(true);
    try {
      const out = await login(email, password, remember);
      if (out.error || out.loginFailure) setFailure(out.loginFailure ?? { kind: "unexpected" });
      else if (out.verify) setPending(out.verify);
    } catch (error) {
      setFailure(classifyLoginFailure(error));
    } finally {
      setBusy(false);
    }
  }

  // Correcting a field means the last refusal no longer describes it.
  function edit<T>(set: (value: T) => void) {
    return (value: T) => {
      set(value);
      setFailure(null);
    };
  }

  return {
    email,
    setEmail: edit(setEmail),
    password,
    setPassword: edit(setPassword),
    remember,
    setRemember,
    errors: {
      email: validation.email === "required" ? c.errors.emailRequired : validation.email ? c.errors.email : undefined,
      password: validation.password ? c.errors.password : undefined,
      form: failure ? loginFailureMessage(failure, c.errors) : undefined,
    },
    busy,
    submit,
    /** "Forgot password": the reset page starts with this email filled in. */
    toReset: () => rememberResetEmail(email),
    pending,
    clearPending: () => setPending(null),
  };
}
