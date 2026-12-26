"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStudioPage } from "@/contexts/pageGuards";
import { useOnboarding } from "../hooks/use-onboarding";
import { AboutStep } from "./about-step";
import { FirstStep } from "./first-step";

/**
 * `/start/about` and `/start/first`. The step lives on the server, so a
 * person always lands where they left off: a finished or not-onboarding
 * account goes to Brands, and the address follows the saved step.
 */
export function OnboardingWizard({ screen }: { screen: "about" | "first" }) {
  const { ready } = useStudioPage();
  const { onboarding, save } = useOnboarding();
  const router = useRouter();
  const step = onboarding?.active ? onboarding.step : onboarding ? "none" : null;

  useEffect(() => {
    if (!step) return;
    if (step === "none" || step === "done") router.replace("/brands");
    else if (step !== screen) router.replace(`/start/${step}`);
  }, [step, screen, router]);

  if (!ready || !onboarding?.active || onboarding.step !== screen) return null;
  return screen === "about" ? <AboutStep onboarding={onboarding} onSave={save} /> : <FirstStep onboarding={onboarding} onSave={save} />;
}
