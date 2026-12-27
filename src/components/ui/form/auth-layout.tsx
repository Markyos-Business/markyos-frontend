import type { ReactNode } from "react";
import { Icon } from "../icon";

type AuthLayoutProps = {
  /** The page's one heading: "Sign in", "Check your email". */
  title: string;
  subtitle?: ReactNode;
  /** In the top bar at the start: the logo, usually a link home. */
  brand?: ReactNode;
  /** In the top bar at the end: the language switch. */
  corner?: ReactNode;
  /** Beside the corner, e.g. "Step 1 of 2". */
  step?: ReactNode;
  /** Under the card; at the card's foot with `footerInside`: "New to Markyos? Create an account". */
  footer?: ReactNode;
  /** A way back belongs in the card (Stitch a3, a4); another page, like sign-up, sits under it. */
  footerInside?: boolean;
  /** At the foot of the screen: help, privacy and terms links. */
  bottom?: ReactNode;
  /** An icon in a round tile over a centred heading: "Check your email", "Link sent" (Stitch a3, a4). */
  icon?: { name: string; tone: "info" | "success" };
  /** In the card, above the heading: the account type chosen in step one (Stitch a3). */
  above?: ReactNode;
  /** No card: a centred heading over wide content, e.g. account-type cards side by side. */
  wide?: boolean;
  /** Fill the screen (a real page). False to sit inside another layout (a gallery, a preview). Default true. */
  fill?: boolean;
  children: ReactNode;
};

/**
 * The signed-out screens' frame (Stitch a1–a4, 25 Dec 2026): login, sign-up,
 * forgot password, a code check. A top bar with the logo at the start and the
 * language switch at the end; a centred 448px white card with a hairline,
 * holding the page's `<h1>` and a line under it; links below. `wide` drops
 * the card for a centred heading over wider content.
 * `<main>` and a real `<h1>`: these are the pages someone reaches with no
 * session, so their structure matters most.
 */
const AuthLayout = ({ title, subtitle, brand, corner, step, footer, footerInside = false, bottom, icon, above, wide = false, fill = true, children }: AuthLayoutProps) => {
  const centred = wide || Boolean(icon);
  const heading = (
    <div className={`flex flex-col ${icon ? "gap-space-6" : "gap-space-3"} ${centred ? "items-center text-center" : ""}`}>
      {icon && <span aria-hidden className={`grid size-14 place-items-center rounded-full ${icon.tone === "success" ? "bg-success-soft text-success" : "bg-info-soft text-info"}`}><Icon name={icon.name} size={28} /></span>}
      {/* On a phone the top bar has no room for it beside the logo and the language switch. */}
      {step && <span className="text-caption font-semibold text-text-muted sm:hidden">{step}</span>}
      <h1 className={`font-bold ${wide ? "text-h1" : "text-h2"}`}>{title}</h1>
      {subtitle && <p className={`text-pretty text-text-muted ${wide ? "text-h5 font-medium" : "text-body"}`}>{subtitle}</p>}
    </div>
  );
  const footerBelow = wide || !footerInside;
  return (
    <main className={`relative [--control-height-md:44px] flex flex-col items-center px-5 sm:px-8 ${fill ? "min-h-screen" : ""}`}>
      <div className="flex w-full max-w-6xl items-center justify-between gap-space-5 py-space-8">
        <div className="min-w-0">{brand}</div>
        <div className="flex shrink-0 items-center gap-space-6">
          {step && <span className="text-caption font-semibold text-text-muted max-sm:hidden">{step}</span>}
          {corner}
        </div>
      </div>
      <div className="flex w-full flex-1 flex-col items-center justify-center gap-space-8 pb-space-11 pt-space-6">
        {wide ? (
          <div className="flex w-full max-w-3xl flex-col gap-space-10">
            {heading}
            {children}
          </div>
        ) : (
          <div className="flex w-full max-w-md flex-col gap-space-8 rounded-card border border-hairline bg-surface-0 p-space-8 sm:p-space-10">
            {above}
            {heading}
            {children}
            {footer && !footerBelow && <div className="flex flex-wrap items-baseline justify-center gap-space-3 text-body text-text-muted">{footer}</div>}
          </div>
        )}
        {footer && footerBelow && <div className="flex flex-wrap items-baseline justify-center gap-space-3 text-body text-text-muted">{footer}</div>}
      </div>
      {bottom && <footer className="flex flex-wrap items-center justify-center gap-space-8 py-space-8 text-caption text-text-muted">{bottom}</footer>}
    </main>
  );
};

export { AuthLayout };
export type { AuthLayoutProps };
