"use client";

import { Icon } from "../icon";
import { useRadioNavigation } from "./use-radio-navigation";

type RadioCardOption<T extends string> = {
  value: T;
  label: string;
  /** A line under the label saying what choosing it means. Every look but `bare` shows it. */
  hint?: string;
  /** A short fact under the hint, e.g. "33 questions · 25 min" (`plain` and side-by-side cards). */
  meta?: string;
  /** An icon name from the icon set. Every look but `plain` and `bare` shows it. */
  icon?: string;
};

type RadioCardGroupProps<T extends string> = {
  /** The group's accessible name. */
  label: string;
  options: RadioCardOption<T>[];
  /** `null` while nothing is chosen yet. */
  value: T | null;
  onChange: (value: T) => void;
  /** Cards per row from tablet width up; 1 stacks them as full-width rows. */
  columns?: 1 | 2 | 3;
  /**
   * One row of small tiles, icon over name, on every width; only the chosen
   * option's hint shows, once, under the row. For a short list where the
   * names already say most of it.
   */
  compact?: boolean;
  /**
   * The icon beside the name and its line, small enough for four choices in
   * two columns on one card. The chosen one fills and its icon turns ink.
   */
  inline?: boolean;
  /**
   * Words only: name, line and `meta`, no icon and no radio mark. The chosen
   * one takes the accent edge and the canvas fill (Stitch b7).
   */
  plain?: boolean;
  /** The name alone, centred, all choices in one row on every width: a short list of channels (Stitch v04). */
  bare?: boolean;
  error?: string;
};

const COLUMNS = { 1: "", 2: "sm:grid-cols-2", 3: "md:grid-cols-3" } as const;

/** Two or more cards acting as one single-choice group, each with a line of explanation. */
const RadioCardGroup = <T extends string>({ label, options, value, onChange, columns = 2, compact = false, inline = false, plain = false, bare = false, error }: RadioCardGroupProps<T>) => {
  const chosen = options.find((o) => o.value === value);
  // One Tab stop, arrow keys between cards (mirrored in Arabic), like native radios.
  const { group, radioProps } = useRadioNavigation({ items: options, value, onChange });
  return (
    <div className="flex flex-col gap-space-2">
      <div
        ref={group}
        role="radiogroup"
        aria-label={label}
        aria-invalid={error ? true : undefined}
        className={bare ? "grid auto-cols-fr grid-flow-col gap-space-4" : compact ? "grid grid-cols-3 gap-space-3" : `grid grid-cols-1 gap-space-6 ${COLUMNS[columns]}`}
      >
        {options.map(({ value: optionValue, label: name, hint, icon = "circle", meta }) => {
          const active = value === optionValue;
          // White cards with a hairline; the chosen one takes the accent edge and ring (Stitch a2, 25 Dec 2026).
          const edge = active ? "border-accent shadow-[0_0_0_1px_var(--accent)]" : error ? "border-danger" : "border-hairline";
          const tile = <span className="grid size-11 shrink-0 place-items-center rounded-control bg-canvas text-text"><Icon name={icon} size={22} /></span>;
          const dot = (
            <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${active ? "border-accent" : "border-hairline"}`}>
              {active && <span className="size-2.5 rounded-full bg-accent" />}
            </span>
          );
          const stacked = !bare && !compact && !inline && columns > 1;
          return (
            <button
              key={optionValue}
              type="button"
              {...radioProps({ value: optionValue })}
              onClick={() => onChange(optionValue)}
              className={`rounded-card border transition-[border-color,box-shadow,background-color] ${(plain || bare) && active ? "bg-canvas" : inline && active ? "bg-surface-1" : "bg-card"} ${edge} ${
                bare
                  ? `grid min-h-ctl-lg place-items-center px-space-3 py-space-4 text-center text-body text-text ${active ? "font-semibold" : ""}`
                  : inline
                  ? "flex items-start gap-space-4 p-space-6 text-start"
                  : compact
                  ? "flex flex-col items-center gap-space-2 px-space-3 py-space-5 text-center"
                  : stacked
                    ? `flex flex-col p-space-8 text-start gap-space-6`
                    : "flex items-center gap-space-5 px-space-6 py-space-5 text-start"
              }`}
            >
              {bare ? (
                name
              ) : inline ? (
                <>
                  <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${active ? "bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}><Icon name={icon} size={16} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-body font-semibold text-text">{name}</span>
                    <span className="block text-caption text-text-muted">{hint}</span>
                  </span>
                </>
              ) : compact ? (
                <>
                  <Icon name={icon} size={24} className={`shrink-0 ${active ? "text-text" : "text-text-muted"}`} />
                  <span className="text-body font-semibold text-text">
                    {name}
                    {/* The tile shows no hint, so screen readers still hear what it means. */}
                    <span className="sr-only">. {hint}</span>
                  </span>
                </>
              ) : plain ? (
                <>
                  <span className="flex flex-1 flex-col gap-space-1">
                    <span className="block text-h4 font-semibold text-text">{name}</span>
                    <span className="block text-pretty text-body text-text-muted">{hint}</span>
                  </span>
                  {meta && <span className={`text-caption font-semibold tabular-nums ${active ? "text-text" : "text-text-muted"}`}>{meta}</span>}
                </>
              ) : stacked ? (
                <>
                  <span className="flex items-center justify-between gap-space-5">{tile}{dot}</span>
                  <span className="flex flex-1 flex-col gap-space-2">
                    <span className="block text-h4 font-semibold text-text">{name}</span>
                    <span className="block text-pretty text-body text-text-muted">{hint}</span>
                  </span>
                  {meta && <span className="text-caption font-semibold text-text-faint">{meta}</span>}
                </>
              ) : (
                <>
                  {tile}
                  <span className="min-w-0 flex-1">
                    <span className="block text-body font-semibold text-text">{name}</span>
                    <span className="block text-caption text-text-muted">{hint}</span>
                  </span>
                  {dot}
                </>
              )}
            </button>
          );
        })}
      </div>
      {compact && chosen && <p className="px-space-4 text-caption text-text-muted">{chosen.hint}</p>}
      {error && (
        <span role="alert" className="text-caption text-danger">
          {error}
        </span>
      )}
    </div>
  );
};

/** RadioCards, by the UI library's name. */
const RadioCards = RadioCardGroup;

export { RadioCardGroup, RadioCards };
export type { RadioCardGroupProps, RadioCardOption };
