import { api, API_ENABLED } from "@/lib/api/client";
import type { Onboarding, OnboardingEvent, OnboardingPatch } from "../types";

export function getOnboarding(): Promise<Onboarding> {
  if (!API_ENABLED) return Promise.resolve({ active: false });
  return api<Onboarding>("/auth/me/onboarding/");
}

export function saveOnboarding(patch: OnboardingPatch): Promise<Onboarding> {
  return api<Onboarding>("/auth/me/onboarding/", { method: "PATCH", body: patch });
}

/**
 * A funnel event. Fire and forget: a lost event must never block or break
 * what the person is doing.
 */
export function trackOnboarding(name: OnboardingEvent, props: Record<string, unknown> = {}, workspaceId = ""): void {
  if (!API_ENABLED) return;
  void api<void>("/auth/me/onboarding/events/", { method: "POST", body: { name, props, workspaceId } }).catch(() => {});
}
