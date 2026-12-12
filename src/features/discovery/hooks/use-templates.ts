"use client";

import { useRequest } from "@/hooks/useRequest";
import { listTemplates } from "../api/discovery.api";

/** The templates the chosen brand may start (a company brand's list is shorter). */
export function useTemplates(brandId?: string) {
  return useRequest(() => listTemplates(brandId), `templates:${brandId ?? ""}`);
}
