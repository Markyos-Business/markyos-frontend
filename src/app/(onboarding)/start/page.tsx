"use client";

import { useRedirect } from "@/contexts/pageGuards";

// The fork (spec screen 1) is the account type chosen at sign-up.
export default function OnboardingStartPage() {
  useRedirect("/start/about");
  return null;
}
