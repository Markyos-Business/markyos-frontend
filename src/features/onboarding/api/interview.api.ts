import { api } from "@/lib/api/client";
import type { StrategyProposal } from "@/features/strategy";
import type { Lang } from "@/types";

export type InterviewTurn = { index: number; topic: string; question: string; language: Lang; followUp: boolean; answer: string; skipped: boolean };

/** One person's interview by Nabeeh on a brand (backend apps/ai/interview.py). */
export type Interview = {
  id: string;
  status: "active" | "ready";
  language: Lang;
  turns: InterviewTurn[];
  /** At most how many questions this session asks. */
  total: number;
  answered: number;
  proposal: StrategyProposal | null;
  draftsLeft: number;
};

/** `gaps`: the topics the Strategy doesn't answer yet, in the order they're asked. */
export type InterviewState = { gaps: string[]; interview: Interview | null };

const base = (brandId: string) => `/brands/${encodeURIComponent(brandId)}/ai/interview/`;
type Step = { interview: Interview };

export const getInterview = (brandId: string) => api<InterviewState>(base(brandId));

/** Starts one about what's missing, or takes up the unfinished one. */
export const startInterview = (brandId: string, language: Lang) => api<Step>(base(brandId), { method: "POST", body: { language } });

/** Answers (or skips) question `index`; the interview comes back with the next one. */
export const answerInterview = (brandId: string, id: string, body: { index: number; text?: string; skip?: boolean }) =>
  api<Step>(`${base(brandId)}${id}/answer/`, { method: "POST", body });

/** Ends the questions and writes the Strategy proposal. Nothing is saved to the Strategy. */
export const draftInterview = (brandId: string, id: string) => api<Step>(`${base(brandId)}${id}/draft/`, { method: "POST" });

export const closeInterview = (brandId: string, id: string) => api<{ interview: null }>(`${base(brandId)}${id}/done/`, { method: "POST" });
