"use client";

import { useStudioPage } from "@/contexts/pageGuards";
import { usePaperPrint } from "@/hooks/usePaperPrint";
import { useRequest } from "@/hooks/useRequest";
import { getResponses } from "../../api/discovery.api";

/** Where a questionnaire's answers print: one leader's when `responseId` is given. */
export const printAnswersHref = (formId: string, responseId?: string | null) =>
  `/print/answers/${formId}${responseId ? `?response=${encodeURIComponent(responseId)}` : ""}`;

/**
 * The paper copy of a questionnaire's answers: loaded once signed in (a new
 * tab restores its session from the cookie first), then printed.
 */
export function usePrintAnswers(formId: string, responseId?: string | null) {
  const { ready, isAr } = useStudioPage(printAnswersHref(formId, responseId));
  const answers = useRequest(
    () => (ready ? getResponses(formId, responseId) : new Promise<never>(() => {})),
    `print-answers:${formId}:${responseId ?? ""}:${ready}`,
  );
  usePaperPrint(!!answers.data);
  return { answers, isAr };
}
