"use client";

import Link from "next/link";
import { Icon } from "@/components/ui";
import { strategySectionHref, type SectionKey, type StrategySection } from "../../constants";
import { strategyCopy } from "../../copy";

/** Previous and next are links to the sections' own addresses (review item 4). */
type TabSequenceProps = { current: SectionKey; sections: StrategySection[]; slug: string; isAr: boolean; empty: Record<SectionKey, boolean> };

/**
 * Where you are in the strategy, and what comes next. A brand strategy is
 * written in an order, so the foot of each section says where it sits and
 * offers the next one, and whether that one is still empty.
 */
export function TabSequence({ current, sections, slug, isAr, empty }: TabSequenceProps) {
  const i = sections.findIndex((t) => t.key === current);
  if (i < 0) return null;
  const prev = i > 0 ? sections[i - 1] : null;
  const next = i < sections.length - 1 ? sections[i + 1] : null;
  const name = (t: { label: string; arLabel: string }) => (isAr ? t.arLabel : t.label);

  const c = strategyCopy(isAr).sections;
  const number = (t: StrategySection) => sections.indexOf(t) + 1;
  // A text link each way with its arrow (Stitch c7); in Arabic the arrows mirror with the page.
  const link = "mk-linkbtn inline-flex min-h-ctl-md items-center gap-space-3 text-body font-semibold";

  return (
    <nav aria-label={c.sequence} className="mt-auto flex flex-wrap items-center justify-between gap-space-6 border-t border-hairline pt-space-6">
      {prev ? (
        <Link href={strategySectionHref(slug, prev.key)} className={`${link} text-text-muted`}>
          <Icon name="arrow-left" size={16} />
          <span>{c.previous}: <span aria-hidden>{number(prev)}. </span><bdi>{name(prev)}</bdi></span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={strategySectionHref(slug, next.key)} className={`${link} text-text`}>
          <span>{c.next}: <span aria-hidden>{number(next)}. </span><bdi>{name(next)}</bdi></span>
          {empty[next.key] && (
            <span title={c.empty} aria-label={c.empty} role="img" className="size-1.5 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_var(--text-faint)]" />
          )}
          <Icon name="arrow-right" size={16} />
        </Link>
      )}
    </nav>
  );
}
