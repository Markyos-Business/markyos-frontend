import { api, API_ENABLED } from "@/lib/api/client";
import type { Onboarding, OnboardingPatch } from "../types";

export function getOnboarding(): Promise<Onboarding> {
  if (!API_ENABLED) return Promise.resolve({ active: false });
  return api<Onboarding>("/auth/me/onboarding/");
}

export function saveOnboarding(patch: OnboardingPatch): Promise<Onboarding> {
  return api<Onboarding>("/auth/me/onboarding/", { method: "PATCH", body: patch });
}

export { trackProductEvent as trackOnboarding } from "@/lib/api/product-events";
