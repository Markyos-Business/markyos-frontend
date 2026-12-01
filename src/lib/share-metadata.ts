import type { Metadata } from "next";

/**
 * How a link to the app looks when it is shared (WhatsApp, Slack, X, iMessage).
 *
 * Share previews need absolute URLs. Without `metadataBase`, Next falls back to
 * the Vercel deployment URL, which on staging is a preview address that may
 * ask for a Vercel login, so the image would never load. Each environment sets
 * its own address; production needs nothing.
 */
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://app.markyos.com").replace(/\/+$/, "");

// The tagline, which sits beside the logo everywhere (approved brand lines).
const DESCRIPTION = "At home in both languages.";
const IMAGE = { url: "/brand/markyos-share.jpg", width: 1200, height: 630, alt: "Markyos" };

/**
 * Markyos's own pages: the Markyos image and name. No og:title and no og:url:
 * the page's own <title> and the shared link are what a preview should show,
 * and one value here would label every page as the same page.
 */
export const markyosShare: Metadata = {
  metadataBase: new URL(APP_URL),
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: "Markyos", description: DESCRIPTION, images: [IMAGE] },
  twitter: { card: "summary_large_image", description: DESCRIPTION, images: [IMAGE.url] },
};

/**
 * Pages a studio sends its clients (guide sites, questionnaires, analyses).
 * They are the studio's, and on a paid brand carry no Markyos branding, so
 * their previews carry no Markyos image or name.
 */
export const clientPageShare: Metadata = {
  openGraph: { type: "website" },
  twitter: { card: "summary" },
};
