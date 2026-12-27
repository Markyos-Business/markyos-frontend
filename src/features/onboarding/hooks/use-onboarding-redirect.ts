"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useOnboarding } from "./use-onboarding";

/**
 * Sends someone who hasn't finished the wizard back to their step (spec 12:
 * "next login goes back to the same step"). Used by the studio layout; the
 * wizard's own pages are outside it. Someone who joined on an invitation
 * goes to their one welcome page instead, once.
 */
export function useOnboardingRedirect() {
  const { onboarding } = useOnboarding();
  const router = useRouter();
  const path = usePathname();
  const step = onboarding?.active ? onboarding.step : null;
  const welcome = onboarding?.active === false && !!onboarding.welcome;
  useEffect(() => {
    // Only from the app's front door: a link someone sent them still opens.
    if (welcome && path === "/brands") router.replace("/welcome");
  }, [welcome, path, router]);
  useEffect(() => {
    // /account stays reachable: "Wrong account type?" on About you links there.
    if (!step || step === "done" || path.startsWith("/start") || path.startsWith("/account")) return;
    router.replace(step === "about" ? "/start/about" : "/start/first");
  }, [step, path, router]);
}
