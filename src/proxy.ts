import { NextResponse, type NextRequest } from "next/server";
import { hostOf, isAppHost, redirectFor, slugForHost } from "@/lib/domains/custom-host";

/**
 * A brand's guideline site on its own domain (4 Dec 2026). Requests on the
 * app's own hosts pass through untouched; on any other host the backend
 * says which published site it serves: its /v/<slug> pages are served,
 * every other path is redirected there.
 * A host the backend doesn't know gets a plain 404, never the app.
 */
export async function proxy(request: NextRequest) {
  const host = hostOf(request.headers.get("host"));
  if (isAppHost(host)) {
    // The front door is always login; it sends anyone signed in on to their home.
    if (request.nextUrl.pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url, 307);
    }
    return NextResponse.next();
  }
  const api = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
  const slug = api ? await slugForHost(host, api) : null;
  if (!slug) return new NextResponse("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });
  const target = redirectFor(slug, request.nextUrl.pathname);
  if (!target) return NextResponse.next();
  // On the custom domain itself, whatever host the server thinks it is.
  const url = new URL(target, `${request.nextUrl.protocol}//${request.headers.get("host")}`);
  return NextResponse.redirect(url, 307);
}

export const config = {
  // Not static files, images, the app's API routes or files in public/.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|svg|webp|woff2?|ico)$).*)"],
};
