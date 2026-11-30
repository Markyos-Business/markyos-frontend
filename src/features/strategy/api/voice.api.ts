import { api } from "@/lib/api/client";
import type { Allowance } from "@/features/briefs";

/** Drafts the brand's voice profile and key terms into the Drafts queue (apps/ai/voice.py). */
export const draftVoice = (brandId: string) =>
  api<{ reused: boolean; draft: { id: string } | null; allowance: Allowance }>(
    `/brands/${encodeURIComponent(brandId)}/ai/voice/`,
    { method: "POST" }
  );

/** The brand's monthly AI limits, per tool (apps/ai/limits.py). */
export const getAiLimits = (brandId: string) =>
  api<{ plan: string; enforced: boolean; renewsOn: string; tools: Record<string, Allowance> }>(
    `/brands/${encodeURIComponent(brandId)}/ai-limits/`
  );
