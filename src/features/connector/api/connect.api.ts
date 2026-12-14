import { api } from "@/lib/api/client";

export type ConnectRequest = {
  app: string;
  redirectHost: string;
  /** Returns to a known AI app (claude.ai, chatgpt.com…). */
  verified: boolean;
  brands: { id: string; name: string; available: boolean; role?: "owner" | "editor" | "studio" | "viewer" }[];
};

/** An AI app's pending sign-in (apps/ai/oauth_views.py). */
export const getConnectRequest = (id: string) => api<ConnectRequest>(`/oauth/requests/${encodeURIComponent(id)}/`);

/** Allow or deny; returns the AI app's address to go back to. */
export const decideConnectRequest = (id: string, approve: boolean, brandId?: string) =>
  api<{ redirect: string }>(`/oauth/requests/${encodeURIComponent(id)}/decide/`, {
    method: "POST",
    body: { approve, brandId: brandId ?? "" },
  });
