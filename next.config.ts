import type { NextConfig } from "next";

// Without an API URL the app runs browser-only: accounts and brands live in
// that one browser. Production and staging must never ship that by mistake
// (review, 23 Dec 2026), so their builds stop instead. Local builds, branch
// previews and the browser sweeps are untouched.
const shipping = process.env.VERCEL_ENV === "production" || process.env.VERCEL_GIT_COMMIT_REF === "release/staging-v1";
if (shipping && !process.env.NEXT_PUBLIC_API_URL?.trim()) {
  throw new Error("NEXT_PUBLIC_API_URL is not set: production and staging builds need the API.");
}

const nextConfig: NextConfig = {
  // Optional isolated output for gallery checks alongside a running app.
  distDir: process.env.NEXT_BUILD_DIR ?? ".next",
  async headers() {
    return [
      // Every page (audit SEC-1, 8 Dec 2026): no other site may frame the
      // app (clickjacking a Delete or a Pay click), the browser never guesses
      // a file's type, and only the origin leaves in a Referer. The app frames
      // none of its own pages. Listed first so the stricter rules below win.
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      ...["/reset", "/confirm-email"].map(source => ({source, headers:[{key:"Referrer-Policy",value:"no-referrer"},{key:"X-Robots-Tag",value:"noindex, nofollow"}]})),
      // The AI-app consent page can't be framed by another site (clickjacking
      // an Allow click), and its request id never leaves in a Referer.
      {source: "/connect/:path*", headers:[{key:"Content-Security-Policy",value:"frame-ancestors 'none'"},{key:"X-Frame-Options",value:"DENY"},{key:"Referrer-Policy",value:"no-referrer"},{key:"X-Robots-Tag",value:"noindex, nofollow"}]},
    ];
  },
  // The front door ("/" → /login) is in src/proxy.ts: it must not apply on a
  // brand's custom domain, and config redirects run before the proxy.
  async redirects() {
    return [
      // The website's sign-up buttons all point at /start (with ?type=, ?plan=
      // and ?lang=); the query string carries through to the sign-up form.
      { source: "/start", destination: "/signup", permanent: false },
      // The CMS moved into the admin area; old links still land.
      { source: "/content", destination: "/admin/cms", permanent: false },
      { source: "/content/:path*", destination: "/admin/cms/:path*", permanent: false },
      // The brand sidebar's stages (Nov 2026): the type sandbox became a Visual
      // identity tab and Analysis a Discovery tab; their old pages still land.
      { source: "/w/:slug/type-lab", destination: "/w/:slug/visual-identity?tab=type-lab", permanent: false },
      { source: "/w/:slug/analysis", destination: "/w/:slug/discovery?tab=analysis", permanent: false },
    ];
  },
};

export default nextConfig;
