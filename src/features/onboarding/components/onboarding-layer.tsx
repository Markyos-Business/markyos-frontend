"use client";

import { useOnboardingRedirect } from "../hooks/use-onboarding-redirect";
import { OnboardingChecklist } from "./onboarding-checklist";

/** What the signed-in app adds for someone onboarding: back to an unfinished step, else the first-steps card. */
export function OnboardingLayer() {
  useOnboardingRedirect();
  return <OnboardingChecklist />;
}
