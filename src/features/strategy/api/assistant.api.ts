import { api } from "@/lib/api/client";
import type { Allowance } from "@/features/briefs";
import type { StrategyTab } from "../constants";

export type AssistantTurn = { role: "user" | "assistant"; text: string };
export type AssistantSource = { id: string; label: string; quote: string };
export type AssistantReply = {
  reply: string;
  sources: AssistantSource[];
  proposal: { field: string; language: "en" | "ar"; text: string; draftId: string } | null;
  allowance: Allowance;
};

/**
 * One message to the strategy assistant (apps/ai/assistant.py). The
 * conversation so far travels with it and is never stored; text it writes
 * for a field is saved to Drafts on the server.
 */
export const sendAssistantMessage = (
  brandId: string,
  body: { section: StrategyTab; message: string; history: AssistantTurn[]; language: "en" | "ar" }
) =>
  api<AssistantReply>(`/brands/${encodeURIComponent(brandId)}/ai/assistant/`, { method: "POST", body });
