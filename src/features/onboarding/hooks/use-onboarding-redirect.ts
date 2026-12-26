"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useOnboarding } from "./use-onboarding";

/**
 * Sends someone who hasn't finished the wizard back to their step (spec 12:
 * "next login goes back to the same step"). Used by the studio layout; the
 * wizard's own pages are outside it.
 */
export function useOnboardingRedirect() {
  const { onboarding } = useOnboarding();
  const router = useRouter();
  const path = usePathname();
  const step = onboarding?.active ? onboarding.step : null;
  useEffect(() => {
    // /account stays reachable: "Wrong account type?" on About you links there.
    if (!step || step === "done" || path.startsWith("/start") || path.startsWith("/account")) return;
    router.replace(step === "about" ? "/start/about" : "/start/first");
  }, [step, path, router]);
}
