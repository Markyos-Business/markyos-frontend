"use client";

import type { ReactNode } from "react";
import { AppFooter } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { API_ENABLED } from "@/lib/api/client";

type PageWidth = "form" | "narrow" | "default" | "wide" | "fluid";

const widths: Record<PageWidth, string> = {
  form: "max-w-3xl",
  narrow: "max-w-5xl",
  default: "max-w-6xl",
  wide: "max-w-[1440px]",
  // The admin area's tables take the whole frame (Stitch f1–f12).
  fluid: "max-w-none",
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
 * the app footer across its end. The column fills the pane, so the footer sits
 * at the bottom of a short page and after the content of a long one.
 */
export function PageContainer({ width = "default", offline, children, spaced = false, landmark = true, footer = true }: PageContainerProps) {
  const { lang } = useInterfaceLang();
  const Body = landmark ? "main" : "div";
  // The studio's own pages have 24px sides and 32px between blocks (Stitch
  // b1–b11); a brand page inside the frame has 32px sides (c1–c28).
  const spacing = width === "fluid" ? "gap-space-8 sm:px-space-8" : footer ? "gap-space-10 sm:px-space-8" : "gap-space-8 sm:px-space-10";
  const top = !spaced ? "" : width === "fluid" || !landmark ? "pt-space-8" : "pt-space-10";
  return (
    <Body className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className={`mx-auto flex w-full flex-1 shrink-0 flex-col px-space-6 pb-space-10 ${spacing} ${top} ${widths[width]}`}>
        {offline && !API_ENABLED ? offline : children}
      </div>
      {footer && <AppFooter lang={lang} />}
    </Body>
  );
}
