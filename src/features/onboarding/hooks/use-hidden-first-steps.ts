"use client";

import { useOnboarding } from "./use-onboarding";

/** For someone who hid their first steps before finishing them: how to show them again. Null for everyone else. */
export function useHiddenFirstSteps(): (() => void) | null {
  const { onboarding, save } = useOnboarding();
  if (!onboarding?.active || onboarding.step !== "done" || !onboarding.checklistHidden || onboarding.completedAt) return null;
  return () => void save({ checklistHidden: false }).catch(() => {});
}
