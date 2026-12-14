/**
 * Custom domains for guideline sites: built and tested on staging (8 Dec
 * 2026), hidden by the owner's call until launch; switched on for staging on
 * 14 Dec 2026. Set NEXT_PUBLIC_CUSTOM_DOMAINS="1" to show the section and the
 * plan's custom domain line; the backend and any connected domain are
 * untouched while it is hidden.
 */
export const SHOW_CUSTOM_DOMAINS = process.env.NEXT_PUBLIC_CUSTOM_DOMAINS === "1";
