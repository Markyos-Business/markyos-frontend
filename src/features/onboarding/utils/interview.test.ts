import { describe, expect, it } from "vitest";
import type { Interview, InterviewTurn } from "../api/interview.api";
import { interviewStage, openQuestion } from "./interview";

const turn = (patch: Partial<InterviewTurn> = {}): InterviewTurn => ({ index: 0, topic: "purpose", question: "Why?", language: "en", followUp: false, answer: "", skipped: false, ...patch });
const interview = (patch: Partial<Interview> = {}): Interview => ({ id: "i", status: "active", language: "en", turns: [turn()], total: 8, answered: 0, proposal: null, draftsLeft: 3, ...patch });
const proposal = (found: number) => ({ found }) as Interview["proposal"];

describe("the founder interview", () => {
  it("waits for an answer to the last question only", () => {
    expect(openQuestion(interview())?.topic).toBe("purpose");
    expect(openQuestion(interview({ turns: [turn({ answer: "Bread." })] }))).toBeNull();
    expect(openQuestion(interview({ turns: [turn({ skipped: true })] }))).toBeNull();
    expect(openQuestion(interview({ status: "ready" }))).toBeNull();
    expect(openQuestion(null)).toBeNull();
  });

  it("shows the part the server's state calls for", () => {
    expect(interviewStage(null)).toBe("intro");
    expect(interviewStage(interview())).toBe("chat");
    expect(interviewStage(interview({ status: "ready", answered: 2 }))).toBe("write");
    expect(interviewStage(interview({ status: "ready" }))).toBe("empty");
    expect(interviewStage(interview({ status: "ready", answered: 2, proposal: proposal(3) }))).toBe("review");
    expect(interviewStage(interview({ status: "ready", answered: 1, proposal: proposal(0) }))).toBe("thin");
  });
});
