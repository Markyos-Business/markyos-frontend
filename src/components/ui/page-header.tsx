"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { HeaderInBar, useHeaderSlot } from "./header-slot";

/**
 * The title a tabbed page already shows above its tabs (Stitch, Dec 2026).
 * Inside it a PageHeader names the open tab instead: an h2, a size down, and
 * nothing at all when it would only repeat the page's own title.
 */
const PageTitleContext = createContext<string | null>(null);

type PageHeaderProps = {
  title: string;
  headingLevel?: 1 | 2 | 3;
  description?: ReactNode;
  /**
   * Facts about this very page (draft or published, unsaved, a count). Shown
   * under the title everywhere; where the title sits in the shell's top bar,
   * at the top of the page. A description is left out there, a status never.
   */
  status?: ReactNode;
  /** Above the title: where this page sits, e.g. "Admin / Users". */
  breadcrumb?: ReactNode;
  /** A short label above the title, e.g. "Brand strategy" over a brand's name. */
  eyebrow?: ReactNode;
  /** The page's main buttons, on the end side. */
  actions?: ReactNode;
  /** Quieter buttons before the main ones (Export, Settings). */
  secondaryActions?: ReactNode;
  className?: string;
};

/**
 * A page's title, a line under it, and its actions; on a phone the actions
 * drop under the title. Every authenticated page's title block is this one,
 * so each page has exactly one h1 and they all look alike.
 *
 * The title is bidi-isolated: a form, department or person named in another
 * script keeps its own word order without flipping the heading's alignment.
 */
const PageHeader = ({ headingLevel = 1, title, description, status, breadcrumb, eyebrow, actions, secondaryActions, className = "" }: PageHeaderProps) => {
  const pageTitle = useContext(PageTitleContext);
  const slot = useHeaderSlot();
  const nested = pageTitle !== null && headingLevel === 1;
  const Heading = nested ? "h2" : (`h${headingLevel}` as "h1" | "h2" | "h3");
  if (slot && !nested && headingLevel === 1) return (
    <>
      <HeaderInBar slot={slot} title={title} breadcrumb={breadcrumb} actions={(actions || secondaryActions) && <>{secondaryActions}{actions}</>} />
      {status && <div className={`text-body text-text-muted ${className}`}>{status}</div>}
    </>
  );
  return (
  <div className={`flex flex-col gap-space-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between ${className}`}>
    <div className="min-w-0 sm:min-w-64 sm:flex-1">
      {breadcrumb && <div className="mb-space-1 text-caption text-text-muted">{breadcrumb}</div>}
      {eyebrow && <div className="mb-space-1 text-caption font-semibold text-text-muted">{eyebrow}</div>}
      {!(nested && title === pageTitle) && <Heading className={`${nested ? "text-h3" : "text-h1"} font-bold text-text`}><bdi>{title}</bdi></Heading>}
      {description && <div className="mt-space-1 max-w-[70ch] text-body text-text-muted">{description}</div>}
      {status && <div className="mt-space-1 text-body text-text-muted">{status}</div>}
    </div>
    {(actions || secondaryActions) && (
      <div className="flex flex-wrap items-center gap-space-4">
        {secondaryActions}
        {actions}
      </div>
    )}
  </div>
  );
};

export { PageHeader, PageTitleContext };
export type { PageHeaderProps };
