"use client";

import { useRequest } from "@/hooks/useRequest";
import { getResponses } from "../../api/discovery.api";

/** `responseId`: on a leadership questionnaire, which leader to show (the latest when none). */
export function useResponses(formId: string, responseId?: string | null) {
  return useRequest(() => getResponses(formId, responseId), `${formId}:${responseId ?? ""}`);
}
