"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Where a shell's top bar takes a page's title and actions. `null` members: not on screen yet. */
export type HeaderSlot = { title: HTMLElement | null; actions: HTMLElement | null };

/**
 * A shell that shows each page's heading in its own top bar (the admin area,
 * Stitch f1–f12) provides this; PageHeader and DashboardHeader then draw
 * there instead of at the top of the page.
 */
export const HeaderSlotContext = createContext<HeaderSlot | null>(null);

type HeaderInBarProps = { slot: HeaderSlot; title: ReactNode; breadcrumb?: ReactNode; actions?: ReactNode };

/** The page's h1 and its actions, drawn in the shell's top bar. */
export function HeaderInBar({ slot, title, breadcrumb, actions }: HeaderInBarProps) {
  return (
    <>
      {slot.title && createPortal(
        <>
          {breadcrumb && <span className="shrink-0 text-body text-text-muted">{breadcrumb}</span>}
          <h1 className="truncate text-h5 font-semibold text-text"><bdi>{title}</bdi></h1>
        </>,
        slot.title,
      )}
      {actions && slot.actions && createPortal(actions, slot.actions)}
    </>
  );
}

export const useHeaderSlot = () => useContext(HeaderSlotContext);
