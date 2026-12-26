import type { ReactNode } from "react";
import { DOT_VARIANT_CLASSES, SOFT_VARIANT_CLASSES, type BadgeTone } from "./variants";

type BadgeSize = "sm" | "md";

const sizes: Record<BadgeSize, string> = {
  // The spec's Badge (§6.9): 24px, an oval 12px radius, beside a title or in
  // a table cell.
  sm: "h-badge min-w-7.5 gap-space-1 rounded-badge px-2 text-caption",
  // The spec's Tag (§6.7): 36px with an 8px radius.
  md: "h-tag gap-space-3 rounded-lg px-space-5 text-body",
};

type BadgeProps = {
  tone?: BadgeTone;
  size?: BadgeSize;
  /** An `<Icon>` before the label. */
  icon?: ReactNode;
  /**
   * Draw it as a status pill (Stitch, Dec 2026, replacing the grey StatusTag
   * of §6.8): the whole pill takes its tone — a soft tint, the tone as ink and
   * a faint edge in the same colour — with the dot kept, so the status still
   * reads without relying on hue alone.
   */
  dot?: boolean;
  className?: string;
  children: ReactNode;
};

/** A short status or count. */
const Badge = ({ tone = "neutral", size = "sm", icon, dot = false, className = "", children }: BadgeProps) =>
  dot ? (
    <span
      className={`inline-flex h-status-tag shrink-0 items-center gap-space-2 whitespace-nowrap rounded-full border border-current/25 px-space-4 text-caption font-medium ${SOFT_VARIANT_CLASSES[tone]} ${className}`}
    >
      <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${DOT_VARIANT_CLASSES[tone]}`} />
      {icon}
      {children}
    </span>
  ) : (
    <span
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium ${sizes[size]} ${SOFT_VARIANT_CLASSES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );

export { Badge };
export type { BadgeProps, BadgeSize };
