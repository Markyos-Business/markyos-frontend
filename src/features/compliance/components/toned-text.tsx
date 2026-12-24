"use client";

import type { SentenceGroup, ToneSeverity } from "../utils/tone-result";

const TINT: Record<ToneSeverity, string> = {
  high: "bg-danger-soft",
  medium: "bg-warning-soft",
  low: "bg-ink-soft",
};

/**
 * The checked text with each problem sentence highlighted (tone check,
 * 24 Dec 2026). A highlighted sentence is a button: it selects its notes.
 * The tint follows its most serious note; the selected one takes the
 * accent ring. No kit component draws marked-up prose, so this lives with
 * the feature.
 */
export function TonedText({
  text,
  groups,
  selected,
  onSelect,
  label,
}: {
  text: string;
  groups: SentenceGroup[];
  selected: number | null;
  onSelect: (start: number) => void;
  label: (n: number) => string;
}) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const g of groups) {
    if (g.start > at) parts.push(text.slice(at, g.start));
    const on = selected === g.start;
    parts.push(
      <button /* button-audit-ignore: a highlighted sentence inside prose; a kit Button can't wrap across lines */
        key={g.start}
        type="button"
        data-tone-sentence={g.severity}
        aria-pressed={on}
        aria-label={`${text.slice(g.start, g.end)} (${label(g.flags.length)})`}
        onClick={() => onSelect(g.start)}
        className={`mk-btn inline rounded-sm text-start text-text ${TINT[g.severity]} ${on ? "ring-2 ring-accent" : ""} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
      >
        {text.slice(g.start, g.end)}
      </button>,
    );
    at = g.end;
  }
  if (at < text.length) parts.push(text.slice(at));
  return (
    <p dir="auto" className="whitespace-pre-wrap text-body text-text" data-toned-text>
      {parts}
    </p>
  );
}
