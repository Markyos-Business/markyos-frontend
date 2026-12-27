"use client";

import type { ReactNode } from "react";
import { Badge, BrandMark, useTheme } from "@/components/ui";
import { pick } from "../logic";
import type { OverviewData } from "../types";

/**
 * The page's head: the brand's logo (or its initials), its name as the one
 * h1 with its languages, one line under it (the tagline and the sector), a
 * status pill when there is one, and the actions (Stitch c1).
 */
export function OverviewHeader({
  header,
  isAr,
  subline,
  languages,
  chip,
  actions,
}: {
  header: OverviewData["header"];
  isAr: boolean;
  subline?: ReactNode;
  /** The languages the brand is written in, e.g. "AR / EN". */
  languages?: string;
  chip?: { label: string; tone: "success" | "neutral" };
  actions?: ReactNode;
}) {
  const { resolved } = useTheme();
  const tagline = pick(header.tagline, isAr);
  return (
    <header className="flex flex-col gap-space-6 border-b border-hairline pb-space-8 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-space-6">
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-control border border-hairline bg-canvas text-h5 font-semibold text-text">
          {header.logo ? (
            <BrandMark src={header.logo} alt="" onDark={resolved === "dark"} plate className="h-7 w-auto max-w-10" fallbackSize={16} />
          ) : (
            header.initials || header.name.slice(0, 1)
          )}
        </span>
        <div className="flex min-w-0 flex-col gap-space-1">
          <div className="flex min-w-0 flex-wrap items-center gap-space-3">
            <h1 dir="auto" className="bidi-auto min-w-0 truncate text-h2 font-bold text-text">{header.name}</h1>
            {languages && <span dir="ltr" className="shrink-0 rounded-sm border border-hairline bg-canvas px-2 py-0.5 font-mono text-caption text-text-muted">{languages}</span>}
            {chip && <Badge dot tone={chip.tone}>{chip.label}</Badge>}
          </div>
          {(tagline || subline) && (
            <p className="min-w-0 truncate text-body text-text-muted">
              {tagline && <bdi>{tagline}</bdi>}
              {tagline && subline ? " · " : ""}
              {subline && <bdi>{subline}</bdi>}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-ctl-row">{actions}</div>}
    </header>
  );
}
