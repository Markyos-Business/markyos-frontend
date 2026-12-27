"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { trackOnboarding } from "../api/onboarding.api";
import { useOnboarding } from "../hooks/use-onboarding";
import { useOnboardingRedirect } from "../hooks/use-onboarding-redirect";
import { OnboardingChecklist } from "./onboarding-checklist";

/** What the signed-in app adds for someone onboarding: back to an unfinished step, else the first-steps card. */
export function OnboardingLayer() {
  useOnboardingRedirect();
  useGuideOpened();
  return <OnboardingChecklist />;
}

/** Opening the guide is one of the first steps, whichever way they got there. The demo brand's guide isn't theirs. */
function useGuideOpened() {
  const { onboarding, refresh } = useOnboarding();
  const { state } = useApp();
  const path = usePathname();
  const waiting = !!onboarding?.active && onboarding.checklist.some((i) => i.id === "open_guide" && !i.done);
  const slug = /^\/w\/([^/]+)\/builder$/.exec(path)?.[1];
  const guide = state.workspaces.find((w) => w.slug === slug && !w.isDemo)?.id;
  useEffect(() => {
    if (waiting && guide) void trackOnboarding("guide_opened", {}, guide).then(refresh);
  }, [waiting, guide, refresh]);
}
