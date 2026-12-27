"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { ONBOARDING_COPY as c, pick } from "../copy";
import { SaveState, TaskBar, type SaveStateKind } from "./task-bar";

/**
 * Three steps, the first of which (clients or our own brand) is the account
 * type chosen at sign-up, so the wizard itself opens on the second.
 */
const STEPS = 3;

/**
 * The frame around the wizard (Stitch a5, 27 Dec 2026): the bar, then one
 * card with the step, a way into the workspace, and the question.
 */
export function OnboardingShell({
  screen,
  step,
  eyebrow,
  title,
  subtitle,
  saveState = "idle",
  onOpenWorkspace,
  busy,
  footer,
  children,
}: {
  screen: "about" | "first";
  step: number;
  /** Over the title: which task this is the start of. */
  eyebrow?: string;
  title: string;
  subtitle: string;
  saveState?: SaveStateKind;
  /** "Open my workspace": leaves the wizard, on every step. */
  onOpenWorkspace: () => void;
  busy?: boolean;
  /** Under the card. */
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { lang } = useInterfaceLang();
  return (
    <div className="mk-first-run flex min-h-screen flex-col">
      <TaskBar screen={screen} state={<SaveState state={saveState} savedLabel={c.draftSaved} lang={lang} />} />
      <main className="flex flex-1 flex-col items-center justify-center gap-space-6 px-space-6 py-space-10">
        <div className="flex w-full max-w-xl flex-col gap-space-9 rounded-card border border-hairline bg-surface-0 p-space-8 sm:p-space-10">
          <div className="flex items-center justify-between gap-space-5">
            <span className="flex items-center gap-space-4 text-caption font-semibold text-text-muted">
              {pick(c.step(step, STEPS), lang)}
              <span aria-hidden className="flex items-center gap-space-1">
                {Array.from({ length: STEPS }, (_, i) => (
                  <span key={i} className={`h-1.5 rounded-full ${i + 1 === step ? "w-5 bg-accent" : "w-2.5 bg-surface-3"}`} />
                ))}
              </span>
            </span>
            <Button variant="ghost" size="inline" className="text-caption underline underline-offset-4" disabled={busy} onClick={onOpenWorkspace}>
              {pick(c.openWorkspace, lang)}
            </Button>
          </div>
          <div className="flex flex-col gap-space-2">
            {eyebrow && <span className="text-caption font-semibold text-text-muted">{eyebrow}</span>}
            <h1 className="text-h2 font-bold text-text">{title}</h1>
            <p className="text-body text-text-muted">{subtitle}</p>
          </div>
          {children}
        </div>
        {footer}
      </main>
    </div>
  );
}
