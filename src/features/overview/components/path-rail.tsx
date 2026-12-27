"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui";
import type { PathStepKey } from "@/types";
import type { OverviewCopy } from "../copy";
import { STEP_ICON, stepHref } from "../logic";
import type { OverviewStep, StepState } from "../types";

/** The state as colour *and* shape (filled check, half circle, minus, empty circle) and words. */
const STEP_INK: Record<StepState, string> = {
  done: "text-success",
  in_progress: "text-accent-text",
  skipped: "text-text-faint",
  not_started: "text-text-faint",
};

/**
 * The project path, Discover → Handoff (Stitch c1): the stage the brand is
 * at, what to do next and why, the page's main action, then the eight steps
 * in two rows of four. An ordered list of links, one per step, each to the
 * step's own page; the current step carries aria-current="step" and every
 * state is said in words for a screen reader. Skipping a step is in the
 * header's ⋯ menu.
 */
export function PathRail({
  steps,
  stage,
  note,
  title,
  body,
  slug,
  copy,
  action,
}: {
  steps: OverviewStep[];
  stage: PathStepKey | null | undefined;
  /** Beside the stage's number, e.g. "3 drafts waiting for review". */
  note?: string;
  title: string;
  body?: string;
  slug: string;
  copy: OverviewCopy;
  /** The page's main action, and at most one quieter one before it. */
  action?: ReactNode;
}) {
  const at = stage ? steps.findIndex((step) => step.key === stage) : -1;
  return (
    <section className="flex flex-col gap-space-8 rounded-card border border-hairline bg-surface-0 p-space-8">
      <div className="flex flex-col gap-space-6 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-space-1">
          {at >= 0 && (
            <p className="flex flex-wrap items-center gap-space-2 text-caption font-semibold text-text-faint">
              <span className="font-mono text-text">{copy.path.stageOf(at + 1, steps.length)}</span>
              {note && <span className="tabular-nums">· {note}</span>}
            </p>
          )}
          <h2 className="text-h3 font-semibold text-text">{title}</h2>
          {body && <p className="text-pretty text-body text-text-muted">{body}</p>}
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-space-3">{action}</div>}
      </div>
      <nav aria-label={copy.path.label} className="border-t border-hairline pt-space-6">
        <ol className="grid grid-cols-2 gap-space-3 sm:grid-cols-4">
          {steps.map((step, i) => {
            const current = step.key === stage;
            return (
              <li key={step.key} className="min-w-0">
                <Link
                  href={stepHref(slug, step.key)}
                  aria-current={current ? "step" : undefined}
                  // button-audit-ignore: a step of the project path, drawn as a path stop
                  className={`mk-shaped flex min-h-9.5 items-center gap-space-3 rounded-sm border px-space-3 text-body font-semibold ${
                    current ? "border-accent bg-canvas text-text" : step.state === "done" ? "border-transparent bg-canvas text-text" : "border-transparent text-text-faint"
                  }`}
                >
                  <Icon name={current ? "pending" : STEP_ICON[step.state]} size={16} className={`shrink-0 ${current ? "text-text" : STEP_INK[step.state]}`} />
                  <span className={`truncate ${step.state === "skipped" ? "line-through" : ""}`}>
                    {i + 1}. {copy.steps[step.key]}
                  </span>
                  <span className="sr-only">
                    {current ? `${copy.path.current}, ` : ""}
                    {copy.stepState[step.state]}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </section>
  );
}
