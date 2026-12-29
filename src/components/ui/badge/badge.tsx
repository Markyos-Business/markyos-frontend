import type { ReactNode } from "react";
import { SOFT_VARIANT_CLASSES, type BadgeTone } from "./variants";

type BadgeSize = "sm" | "md";

const sizes: Record<BadgeSize, string> = {
  // Beside a title or in a table cell: a 24px capsule.
  sm: "h-6 min-w-6 gap-space-1 rounded-full px-2.5 text-caption",
  // The spec's Tag (§6.7): 36px with an 8px radius.
  md: "h-tag gap-space-3 rounded-lg px-space-5 text-body",
};

type BadgeProps = {
  /** `tag`: a 22px label with the control corner, for a grade or a kind inside a card (Stitch c12, c13). */
  shape?: "pill" | "tag";
  title?: string;
  tone?: BadgeTone;
  size?: BadgeSize;
  /** An `<Icon>` before the label. */
  icon?: ReactNode;
  /**
   * A status (Stitch, Dec 2026): a tinted pill in its tone, as the designer
   * drew it, without a dot or an edge. The word says the status, so nothing
   * relies on hue alone.
   */
  dot?: boolean;
  className?: string;
  children: ReactNode;
};

/** A short status or count. */
const Badge = ({ tone = "neutral", size = "sm", icon, dot = false, shape = "pill", title, className = "", children }: BadgeProps) =>
  shape === "tag" ? (
    <span title={title} className={`inline-flex h-5.5 shrink-0 items-center whitespace-nowrap rounded-control px-space-3 text-caption font-semibold ${SOFT_VARIANT_CLASSES[tone]} ${className}`}>
      {icon}
      {children}
    </span>
  ) : dot ? (
    <span
      className={`inline-flex h-6.5 shrink-0 items-center gap-space-2 whitespace-nowrap rounded-full px-2.5 text-caption font-semibold ${SOFT_VARIANT_CLASSES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  ) : (
    <span
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap font-semibold ${sizes[size]} ${SOFT_VARIANT_CLASSES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );

export { Badge };
export type { BadgeProps, BadgeSize };
