import type { Interview, InterviewTurn } from "../api/interview.api";

/** The question waiting for an answer, or null while the next one is on its way. */
export function openQuestion(interview: Interview | null): InterviewTurn | null {
  const last = interview?.turns.at(-1);
  return interview?.status === "active" && last && !last.answer && !last.skipped ? last : null;
}

export type InterviewStage = "intro" | "chat" | "write" | "empty" | "review" | "thin";

/** What the interview shows: the server's state decides, so coming back lands in the same place. */
export function interviewStage(interview: Interview | null): InterviewStage {
  if (!interview) return "intro";
  if (interview.status === "active") return "chat";
  if (interview.proposal) return interview.proposal.found > 0 ? "review" : "thin";
  return interview.answered > 0 ? "write" : "empty";
}
