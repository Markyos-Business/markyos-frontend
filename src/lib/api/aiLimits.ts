import { api } from "@/lib/api/client";
import type { Allowance } from "@/features/briefs";

export type ViewerDaily = { checks: number; questions: number; viewers: { email: string; checks: number; questions: number }[] };
export type AiLimits = { plan: string; enforced: boolean; renewsOn: string; tools: Record<string, Allowance>; viewerDaily?: ViewerDaily };

/** This month's AI use on a brand against its plan (the server's count, apps/ai/limits.summary). */
export const getAiLimits = (brandId: string) => api<AiLimits>(`/brands/${encodeURIComponent(brandId)}/ai-limits/`);
