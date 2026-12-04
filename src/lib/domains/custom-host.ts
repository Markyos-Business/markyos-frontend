/**
 * Custom domains (4 Dec 2026): which guideline site a request's host serves.
 * The app's own hosts are never looked up; any other host is asked of the
 * backend, which answers only for a verified domain whose brand is published
 * and live (apps/brands/domains.py site_for_host).
 */

const DEFAULT_APP_HOSTS = ["app.markyos.com", "app-staging.markyos.com", "localhost", "127.0.0.1"];
const TTL_MS = 60_000;

export function appHosts(env: string | undefined = process.env.APP_HOSTS): string[] {
  const extra = (env ?? "").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean);
  return [...DEFAULT_APP_HOSTS, ...extra];
}

/** The host without its port, lowercased; "" when missing. */
export function hostOf(header: string | null): string {
  return (header ?? "").split(":")[0].trim().toLowerCase().replace(/\.$/, "");
}

/** The app itself, its previews and local development: served as usual. */
export function isAppHost(host: string, hosts: string[] = appHosts()): boolean {
  return !host || hosts.includes(host) || host.endsWith(".vercel.app");
}

/** Real files from public/ and the app's icons: served as they are on a custom domain. */
const PUBLIC_FILE = /^\/(?:fonts\/|brand\/|favicon\.ico$|icon\.svg$|robots\.txt$|markyos-[a-z]+\.(?:svg|png)$)/;

export function isPublicFile(path: string): boolean {
  return PUBLIC_FILE.test(path);
}

/**
 * Where a request on a custom domain goes: on to the brand's own site pages
 * (/v/<slug>/…), and every other path redirected there, so links, titles and
 * the address bar all agree. Another brand's /v/ path is never served here.
 * Returns the path to redirect to, or null to serve the request as it is.
 */
export function redirectFor(slug: string, path: string): string | null {
  const own = `/v/${slug}`;
  if (path === own || path.startsWith(`${own}/`)) return null;
  if (path.startsWith("/p/")) return `${own}${path}`;
  return own;
}

type Cached = { slug: string | null; at: number };
const cache = new Map<string, Cached>();
const MAX_HOSTS = 5_000;

/**
 * The slug the backend serves at `host`, cached for a minute per server.
 * Only real answers are cached (a slug, or 404 for no site): a refusal,
 * an error or a timeout keeps the last good answer, so a busy backend
 * never takes every custom domain offline (security review M3).
 */
export async function slugForHost(host: string, apiUrl: string, now = Date.now(), secret = process.env.DOMAIN_LOOKUP_SECRET): Promise<string | null> {
  const hit = cache.get(host);
  if (hit && now - hit.at < TTL_MS) return hit.slug;
  try {
    const res = await fetch(`${apiUrl}/public/domains/${encodeURIComponent(host)}/`, {
      headers: { Accept: "application/json", ...(secret ? { "X-Domain-Lookup-Key": secret } : {}) },
      signal: AbortSignal.timeout(5_000),
    });
    if (res.ok || res.status === 404) {
      const slug = res.ok ? (((await res.json()) as { slug?: string }).slug ?? null) : null;
      if (cache.size >= MAX_HOSTS) cache.clear();
      cache.set(host, { slug, at: now });
      return slug;
    }
  } catch {
    // Fall through to the last good answer.
  }
  return hit?.slug ?? null;
}

export function clearHostCache() {
  cache.clear();
}
