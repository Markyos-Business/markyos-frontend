"use client";

import { Icon } from "../icon";
import { pillSegment, pillSegmentStyle, pillTrack, pillTrackStyle } from "./pill-segments";
import { useRadioNavigation } from "./use-radio-navigation";

type Segment<V extends string> = { value: V; label: string; icon?: string; disabled?: boolean };

type SegmentedControlProps<V extends string> = {
  /** The group's accessible name. */
  label: string;
  options: readonly Segment<V>[];
  value: V;
  onChange: (value: V) => void;
  /** Stretch to the row and share it evenly. */
  fullWidth?: boolean;
  /** Icons alone, each named by its label (a grid/list switch). */
  iconOnly?: boolean;
  /** With fullWidth: on a phone, lay four segments out two by two so no label is cut. */
  gridOnPhone?: boolean;
};

/**
 * Two to five named views or modes of one thing ("Day · Week · Month"), drawn
 * like every "choose one" control (pill-segments). It's a radio group: one Tab stop, the arrow keys move the choice
 * and mirror in Arabic, Home and End jump to the ends. For on/off, use Switch.
 */
const SegmentedControl = <V extends string>({ label, options, value, onChange, fullWidth = false, iconOnly = false, gridOnPhone = false }: SegmentedControlProps<V>) => {
  const { group, radioProps } = useRadioNavigation({ items: options, value, onChange });
  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      className={
        gridOnPhone
          ? `${pillTrack.replace("inline-flex", "grid grid-cols-2 sm:flex")} w-full min-w-0 shrink`
          : `${pillTrack} ${fullWidth ? "flex w-full min-w-0 shrink" : ""}`
      }
      style={pillTrackStyle}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            {...radioProps(o)}
            disabled={o.disabled}
            title={iconOnly ? o.label : undefined}
            onClick={() => onChange(o.value)}
            // Full width shares the row: segments may shrink below their label's
            // natural width (a 220px panel of four tools) and narrow their padding.
            // On a phone the grid gives each label half the row, so it is never cut.
            className={`${pillSegment(iconOnly || !o.label)} flex-1 ${
              gridOnPhone
                ? "min-w-0 !px-space-2 sm:overflow-hidden sm:text-ellipsis"
                : fullWidth
                  ? "min-w-0 overflow-hidden text-ellipsis !px-space-2"
                  : ""
            }`}
            style={pillSegmentStyle(active)}
          >
            {o.icon && <Icon name={o.icon} size={16} />}
            {iconOnly ? <span className="sr-only">{o.label}</span> : o.label}
          </button>
        );
      })}
    </div>
  );
};

export { SegmentedControl };
export type { Segment, SegmentedControlProps };
