"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp, useCurrentAccount } from "@/contexts/AppContext";
import { homePath } from "@/lib/data/access";
import { safeNextPath } from "../../utils/safe-next";
import { LoginForm } from "./login-form";

/**
 * The login screen, for someone signed out. Someone signed in has no business
 * here: they're sent where they were going, or to their start page. This is
 * also what moves them on after a successful sign-in: the session lands, the
 * form unmounts, and this runs with the account in hand.
 */
export function LoginView() {
  const { state, hydrated } = useApp();
  const account = useCurrentAccount();
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));
  const home = homePath(account);
  useEffect(() => {
    if (hydrated && state.session) router.replace(next || home);
  }, [hydrated, state.session, router, next, home]);

  // Nothing until the stored session has been read: a signed-in person would
  // otherwise see the form flash before being sent on.
  if (!hydrated || state.session) return null;
  return <LoginForm />;
}
