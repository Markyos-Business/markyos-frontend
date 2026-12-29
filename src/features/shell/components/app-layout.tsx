import { API_ENABLED } from "@/lib/api/client";
import { BetaNotice } from "./beta-notice";
import { TrialBar } from "./trial-bar";
import type { CSSProperties, ReactNode, Ref } from "react";
import { MobileSidebar, SidebarDrawerProvider } from "@/components/ui";
import { HelpPanelProvider } from "@/features/helpcenter";
import { OnboardingLayer } from "@/features/onboarding";

/**
 * The signed-in app's frame: a sidebar beside one column that holds an
 * optional top bar and the page.
 *
 * Exactly one viewport tall, with the document itself locked: the chrome has
 * to stay put while only the pane a page designates scrolls. With
 * `min-h-screen` the shell grew to content height instead, so the whole
 * document scrolled and took the chrome with it — and any inner
 * `flex-1 min-h-0 overflow-y-auto` never bounded, so it never scrolled either.
 *
 * `relative` makes the frame the containing block for absolutely positioned
 * descendants that have no positioned ancestor of their own, such as the
 * `sr-only` caption on a table. Without it their containing block is the page
 * itself, `overflow-hidden` doesn't clip them, and one sitting below the fold
 * made the document taller than the screen: scrolling over the sidebar then
 * moved the whole frame up and showed black underneath.
 */
export function AppLayout({
  sidebar,
  topbar,
  children,
  dir,
  style,
  paneRef,
  notices = true,
}: {
  /** Usually an `AppSidebar`; omit or pass `false` for a full-width page. */
  sidebar?: ReactNode;
  topbar?: ReactNode;
  children: ReactNode;
  dir?: "ltr" | "rtl";
  style?: CSSProperties;
  /** The column beside the sidebar, for a shell that listens to it. */
  paneRef?: Ref<HTMLDivElement>;
  /** The beta and trial bars on top; off on a page that is one short task. */
  notices?: boolean;
}) {
  const hasSidebar = Boolean(sidebar);
  return (
    // The Help panel wraps the sidebar and the page, so both can open it.
    <HelpPanelProvider>
    <SidebarDrawerProvider available={hasSidebar} isAr={dir === "rtl"}>
      <div data-app-mode={API_ENABLED ? "connected" : "demo"} dir={dir} className="relative flex h-screen overflow-hidden" style={style}>
        {/* Beside the page from tablet width up; on a phone the same sidebar
            opens as a drawer from the top bar's menu button instead, so the
            page gets the whole screen. */}
        {hasSidebar && <div className="hidden md:flex">{sidebar}</div>}
        {/* Beside a sidebar the page is a framed card on the canvas (Stitch
            shell c0): 8px in from the edges, a hairline and the frame corner.
            On a phone it fills the screen. */}
        <div ref={paneRef} className={`flex min-h-0 min-w-0 flex-1 flex-col ${hasSidebar ? "md:my-space-3 md:me-space-3 md:overflow-hidden md:rounded-frame md:border md:border-hairline md:bg-surface-0" : ""}`}>
          {notices && <BetaNotice />}
          {notices && <TrialBar />}
          {topbar}
          {children}
        </div>
        {hasSidebar && <MobileSidebar>{sidebar}</MobileSidebar>}
        {/* Onboarding: an unfinished wizard step, or the first-steps card. */}
        {API_ENABLED && <OnboardingLayer />}
      </div>
    </SidebarDrawerProvider>
    </HelpPanelProvider>
  );
}
