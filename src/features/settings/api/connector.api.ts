import { api } from "@/lib/api/client";

export type ConnectorLink = {
  id: string;
  label: string;
  hint: string;
  createdAt: number;
  createdBy: string | null;
  lastUsedAt: number | null;
};

const base = (brandId: string) => `/brands/${encodeURIComponent(brandId)}/ai/connector-links/`;

/** The brand's live AI Connector links (owners only; apps/ai/connector.py). */
export const listConnectorLinks = (brandId: string) =>
  api<{ available: boolean; links: ConnectorLink[]; max: number }>(base(brandId));

/** Makes a link. `url` is the secret address, returned this once only. */
export const createConnectorLink = (brandId: string, label: string) =>
  api<{ link: ConnectorLink; url: string }>(base(brandId), { method: "POST", body: { label } });

export const revokeConnectorLink = (brandId: string, linkId: string) =>
  api(`${base(brandId)}${encodeURIComponent(linkId)}/revoke/`, { method: "POST" });

export type ConnectedApp = { id: string; app: string; connectedAt: number; connectedBy: string | null; lastUsedAt: number | null };

/** AI apps connected to this brand by signing in (OAuth; owners only). */
export const listConnectedApps = (brandId: string) =>
  api<{ apps: ConnectedApp[] }>(`/brands/${encodeURIComponent(brandId)}/ai/connected-apps/`);

export const disconnectApp = (brandId: string, grantId: string) =>
  api(`/brands/${encodeURIComponent(brandId)}/ai/connected-apps/${encodeURIComponent(grantId)}/revoke/`, { method: "POST" });
