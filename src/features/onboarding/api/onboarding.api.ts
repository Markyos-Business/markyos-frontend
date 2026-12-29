import { api, API_ENABLED } from "@/lib/api/client";
import type { ToneFlag } from "@/features/compliance";
import type { Lang, VoiceProfileDraft } from "@/types";
import type { Onboarding, OnboardingPatch } from "../types";

export function getOnboarding(): Promise<Onboarding> {
  if (!API_ENABLED) return Promise.resolve({ active: false });
  return api<Onboarding>("/auth/me/onboarding/");
}

export function saveOnboarding(patch: OnboardingPatch): Promise<Onboarding> {
  return api<Onboarding>("/auth/me/onboarding/", { method: "PATCH", body: patch });
}

export { trackProductEvent as trackOnboarding } from "@/lib/api/product-events";

export type VoiceAnswers = { traits: string[]; never: string[]; arabic: string; english: string; words: string; sample: string };
export type VoiceSetupBody = { source: "guidelines"; guidelines: string } | { source: "answers"; answers: VoiceAnswers };
export type VoiceSetupResult = { profile: VoiceProfileDraft; free: boolean; freeLeft: boolean };

/** Onboarding's voice draft, from pasted guidelines or five answers. Nothing is saved. */
export function draftVoice(brandId: string, body: VoiceSetupBody): Promise<VoiceSetupResult> {
  return api<VoiceSetupResult>(`/brands/${encodeURIComponent(brandId)}/ai/voice-setup/`, { method: "POST", body });
}

export type ToneAnswer = { label: string; verdict?: string; text?: string; flags: ToneFlag[] };

/** One quick tone check against the brand's saved voice. The text isn't stored. */
export function checkTone(brandId: string, body: { text: string; channel: string; language: Lang }): Promise<ToneAnswer> {
  return api<ToneAnswer>(`/brands/${encodeURIComponent(brandId)}/ai/tone-check/`, { method: "POST", body });
}
