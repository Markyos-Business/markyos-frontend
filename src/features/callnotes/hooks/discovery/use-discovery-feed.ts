"use client";

import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED } from "@/lib/api/client";
import { getFeed } from "../../api/call-notes.api";
import type { DiscoveryFeed } from "../../types";

/** The brand's questionnaires and call notes; nothing is asked before the brand is known. */
export function useDiscoveryFeed(brandId: string | null) {
  return useRequest<DiscoveryFeed | null>(() => (brandId && API_ENABLED ? getFeed(brandId) : Promise.resolve(null)), brandId ?? "");
}
