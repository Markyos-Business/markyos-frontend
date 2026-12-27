"use client";

import type { ReactNode } from "react";
import { AppFooter } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { API_ENABLED } from "@/lib/api/client";

type PageWidth = "narrow" | "default" | "wide";

const widths: Record<PageWidth, string> = {
  narrow: "max-w-5xl",
  default: "max-w-6xl",
  wide: "max-w-[1440px]",
};

type PageContainerProps = {
  width?: PageWidth;
  /** Shown instead of the page in the browser-only build, for pages that need the server. */
  offline?: ReactNode;
  children: ReactNode;
  /**
   * Room above the heading. The account-level pages sit straight under the
   * beta notice with no top bar of their own, and their h1 touched it.
   */
  spaced?: boolean;
  /** False when the page around it already is the main landmark (a tabbed page wraps its panel in one). */
  landmark?: boolean;
  /** Help, privacy, terms at the end: the studio's pages have it, a brand's pages don't (Stitch c1–c28). */
  footer?: boolean;
};

/**
 * The scrolling body of a page inside `AppLayout`, centred and padded, with
 * the app footer at its end. The column is at least the pane's height, so the
 * footer sits at the bottom of a short page and after the content of a long one.
 */
export function PageContainer({ width = "default", offline, children, spaced = false, landmark = true, footer = true }: PageContainerProps) {
  const { lang } = useInterfaceLang();
  const Body = landmark ? "main" : "div";
  return (
    <Body className="min-h-0 flex-1 overflow-y-auto">
      <div className={`mx-auto flex min-h-full w-full flex-col gap-space-8 px-space-6 pb-space-8 sm:px-space-10 ${spaced ? (landmark ? "pt-space-10" : "pt-space-8") : ""} ${widths[width]}`}>
        {offline && !API_ENABLED ? offline : children}
        {footer && <AppFooter lang={lang} className="mt-auto" />}
      </div>
    </Body>
  );
}
