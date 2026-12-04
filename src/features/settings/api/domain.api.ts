import { api } from "@/lib/api/client";

export type DnsRecord = { type: string; name: string; value: string };
export type CustomDomain = {
  domain: string;
  status: "pending" | "verified" | "failed";
  records: DnsRecord[];
  error: string;
  checkedAt: string | null;
  verifiedAt: string | null;
};
/** The brand's domain, whether its plan has custom domains, and whether the server is set up for them. */
export type DomainState = { domain: CustomDomain | null; available: boolean; configured: boolean };

const base = (brandId: string) => `/brands/${encodeURIComponent(brandId)}/domain/`;

/** A brand's custom domain (owners only; apps/brands/domains.py). The server decides everything. */
export const getDomain = (brandId: string) => api<DomainState>(base(brandId));
export const connectDomain = (brandId: string, domain: string) =>
  api<DomainState>(base(brandId), { method: "PUT", body: { domain } });
export const checkDomain = (brandId: string) => api<DomainState>(`${base(brandId)}check/`, { method: "POST" });
export const removeDomain = (brandId: string) => api(base(brandId), { method: "DELETE" });
