import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import localFont from "next/font/local";

export const inter = Inter({
  // Arial contains Arabic glyphs and must not precede Plex in shared stacks.
  adjustFontFallback: false,
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  // The app tops out at 500; 600 and 700 are for the guideline templates'
  // headings. Nothing uses 300, so it isn't downloaded (UX audit F20).
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const bricolage = localFont({
  src: [
    {
      path: "../../public/fonts/BricolageGrotesque-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/BricolageGrotesque-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-bricolage",
  display: "swap",
  // The brand face only appears on guideline templates and the wordmark, never
  // in the studio's first paint, so preloading its two TTFs (~180 KB) on every
  // page was wasted (Chrome warned "preloaded but not used"). Pages that use it
  // still fetch it the moment their CSS asks.
  preload: false,
  // next/font otherwise appends a metric-adjusted local fallback ("bricolage
  // Fallback", backed by Arial) to this variable. Because that fallback is a
  // real font that *does* carry Arabic glyphs, it swallowed every Arabic
  // character before the display stack could reach the Arabic face — Arabic
  // headings rendered in Arial. Bricolage is Latin-only, so the stack in
  // tailwind/tokens.js supplies the Arabic and generic fallbacks instead.
  adjustFontFallback: false,
});
