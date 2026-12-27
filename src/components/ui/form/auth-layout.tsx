import type { ReactNode } from "react";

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
  /** Under the card: "New to Markyos? Create an account". */
  footer?: ReactNode;
  /** At the foot of the screen: help, privacy and terms links. */
  bottom?: ReactNode;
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
const AuthLayout = ({ title, subtitle, brand, corner, step, footer, bottom, wide = false, fill = true, children }: AuthLayoutProps) => {
  const heading = (
    <div className={`flex flex-col gap-space-2 ${wide ? "items-center text-center" : ""}`}>
      {/* On a phone the top bar has no room for it beside the logo and the language switch. */}
      {step && <span className="text-caption font-semibold text-text-muted sm:hidden">{step}</span>}
      <h1 className={`font-bold ${wide ? "text-h2" : "text-h3"}`}>{title}</h1>
      {subtitle && <p className="text-body text-text-muted">{subtitle}</p>}
    </div>
  );
  return (
    <main className={`relative flex flex-col items-center px-5 sm:px-8 ${fill ? "min-h-screen" : ""}`}>
      <div className="flex w-full max-w-6xl items-center justify-between gap-space-5 py-space-8">
        <div className="min-w-0">{brand}</div>
        <div className="flex shrink-0 items-center gap-space-6">
          {step && <span className="text-caption font-semibold text-text-muted max-sm:hidden">{step}</span>}
          {corner}
        </div>
      </div>
      <div className="flex w-full flex-1 flex-col items-center justify-center gap-space-8 pb-space-11 pt-space-6">
        {wide ? (
          <div className="flex w-full max-w-4xl flex-col gap-space-10">
            {heading}
            {children}
          </div>
        ) : (
          <div className="flex w-full max-w-md flex-col gap-field-stack rounded-card border border-hairline bg-surface-0 p-space-8 sm:p-space-10">
            {heading}
            {children}
          </div>
        )}
        {footer && <div className="flex flex-wrap items-baseline justify-center gap-space-3 text-body text-text-muted">{footer}</div>}
      </div>
      {bottom && <footer className="flex flex-wrap items-center justify-center gap-space-8 py-space-8 text-caption text-text-muted">{bottom}</footer>}
    </main>
  );
};

export { AuthLayout };
export type { AuthLayoutProps };
