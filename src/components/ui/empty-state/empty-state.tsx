import type { ReactNode } from "react";
import { Icon } from "../icon";

type EmptyStateProps = {
  icon: string;
  title: string;
  /**
   * Required so an empty state always says what would be here and how to get
   * it; a bare "No data" fails type-checking.
   */
  description: string;
  action?: ReactNode;
  /** The title's element, when the empty state is the whole page (then it is the page's `h1`). Default: plain text. */
  titleAs?: "h1" | "h2" | "h3";
  /** `lg` when it stands in for a page's whole list (Stitch b1); `md` inside a tab or a card. */
  size?: "md" | "lg";
};

/** What a page or card shows when it has nothing to list yet. */
const EmptyState = ({ icon, title, description, action, titleAs, size = "md" }: EmptyStateProps) => {
  const Title = titleAs ?? "div";
  return (
    // Type and an icon, no illustration (spec §7).
    <div className="flex flex-col items-center gap-space-6 rounded-card border border-hairline bg-surface-0 px-space-10 py-space-11 text-center">
      <span aria-hidden className="grid size-14 place-items-center rounded-full bg-surface-2 text-text-faint"><Icon name={icon} size={28} /></span>
      <div className="flex flex-col items-center gap-space-3">
        <Title className={`text-balance text-text ${size === "lg" ? "text-h2 font-bold" : "text-h4 font-semibold"}`}>{title}</Title>
        <p className="max-w-prose text-pretty text-body text-text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
};

export { EmptyState };
export type { EmptyStateProps };
