"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ActionsDropdown, Icon } from "@/components/ui";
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
 * The project path: Discover → Handoff (Overview, 22 Nov 2026). An ordered
 * list of links, one per step, each to the step's own page; the current
 * step carries aria-current="step" and every state is said in words for a
 * screen reader. One row from 1280px (mirrored in Arabic by the flex
 * direction), four columns on a tablet, one column on a phone. Owners and editors skip or un-skip a
 * step from its ⋯ menu.
 */
export function PathRail({
  steps,
  stage,
  slug,
  copy,
  canEdit,
  onSkip,
  action,
}: {
  steps: OverviewStep[];
  stage: PathStepKey | null | undefined;
  slug: string;
  copy: OverviewCopy;
  canEdit: boolean;
  onSkip: (step: PathStepKey, skipped: boolean) => void;
  /** The page's main action, beside the current stage (Stitch c1). */
  action?: ReactNode;
}) {
  const at = stage ? steps.findIndex(step => step.key === stage) : -1;
  return (
    <section className="flex flex-col gap-space-6 rounded-card border border-hairline bg-surface-0 p-space-8">
      <div className="flex flex-col gap-space-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-space-2">
          {at >= 0 && <span className="text-caption tabular-nums text-text-faint">{copy.path.stageOf(at + 1, steps.length)}</span>}
          <h2 className="text-h4 font-bold text-text">{copy.stage[stage ?? "complete"]}</h2>
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-ctl-row">{action}</div>}
      </div>
    <nav aria-label={copy.path.label} className="pt-space-6 shadow-rule-t">
      <ol className="grid grid-cols-1 gap-space-3 md:grid-cols-4">
        {steps.map((step, i) => {
          const current = step.key === stage;
          const label = copy.steps[step.key];
          const state = copy.stepState[step.state];
          return (
            <li key={step.key} className="relative flex min-w-0 flex-1 items-center gap-space-1">
              <Link
                href={stepHref(slug, step.key)}
                aria-current={current ? "step" : undefined}
                // button-audit-ignore: a step of the project path, drawn as a path stop
                className={`mk-shaped flex min-h-ctl-md min-w-0 flex-1 items-center overflow-hidden gap-space-3 rounded-control px-space-4 py-space-3 ${
                  current ? "border border-text bg-surface-0" : step.state === "done" ? "bg-canvas" : ""
                }`}
              >
                <span className="flex items-center gap-space-2">
                  <Icon name={STEP_ICON[step.state]} size={18} className={`shrink-0 ${STEP_INK[step.state]}`} />
                  <span aria-hidden className="text-caption tabular-nums text-text-faint">{i + 1}</span>
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className={`truncate text-body ${current ? "font-medium text-text" : step.state === "skipped" ? "text-text-faint line-through" : "text-text"}`}>
                    {label}
                  </span>
                  <span className="truncate text-caption text-text-muted">
                    {/* The highlight and aria-current mark the current step; a screen reader hears it too. */}
                    {current && <span className="sr-only">{`${copy.path.current}: `}</span>}
                    {state}
                  </span>
                </span>
              </Link>
              {canEdit && step.state !== "done" && (
                <ActionsDropdown
                  iconOnly
                  size="sm"
                  label={copy.path.stepActions(label)}
                  items={[
                    step.state === "skipped"
                      ? { label: copy.path.unskip, icon: "undo", onSelect: () => onSkip(step.key, false) }
                      : { label: copy.path.skip, icon: "minus-circle", onSelect: () => onSkip(step.key, true) },
                  ]}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
    </section>
  );
}
