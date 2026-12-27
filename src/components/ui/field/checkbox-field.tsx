"use client";

import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { Icon } from "../icon";

type CheckboxState = "default" | "error" | "success";

type CheckboxInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & {
  /** Part of a group is chosen: a dash instead of a tick; announced as "mixed". */
  indeterminate?: boolean;
  /** The box's ring: danger for an error, success for a confirmed choice (spec §6.6). */
  state?: CheckboxState;
  /** The input itself: react-hook-form's `register` ref, or a focus target. */
  ref?: Ref<HTMLInputElement>;
};

const RING: Record<CheckboxState, string> = { default: "shadow-[inset_0_0_0_1px_var(--text-faint)]", error: "shadow-edge-danger", success: "shadow-edge-success" };

/**
 * The checkbox mark (spec §6.6): an 18px box with a 4px radius, filled with
 * the accent and its ink tick when checked, a dash when indeterminate. Still
 * a real checkbox underneath (its native `indeterminate` is what assistive
 * tech reads as "mixed"); put it inside a `<label>`.
 */
const CheckboxInput = ({ indeterminate = false, state = "default", ref, ...props }: CheckboxInputProps) => (
  <span className="relative flex size-4.5 shrink-0">
    <input
      {...props}
      type="checkbox"
      // Ours sets the native mixed state; the caller's still gets the element.
      ref={(input) => {
        if (input) input.indeterminate = indeterminate;
        if (typeof ref === "function") ref(input);
        else if (ref) ref.current = input;
      }}
      data-indeterminate={indeterminate || undefined}
      className={`peer size-4.5 cursor-pointer appearance-none rounded-sm bg-surface-0 transition-colors checked:bg-accent checked:shadow-none data-indeterminate:bg-accent data-indeterminate:shadow-none disabled:cursor-not-allowed ${RING[state]}`}
    />
    <Icon name={indeterminate ? "minus" : "check"} size={14} className={`pointer-events-none absolute inset-0.5 text-accent-ink ${indeterminate ? "block" : "hidden peer-checked:block"}`} />
  </span>
);

type CheckboxFieldProps = CheckboxInputProps & {
  label: ReactNode;
  /** A line under the label. */
  description?: ReactNode;
  error?: string;
  success?: string;
  /** A small bordered chip, for a short list side by side (Stitch b5). */
  chip?: boolean;
};

/**
 * A checkbox with its label, the whole row clickable; the label goes from
 * muted to heading when checked. An error or success note sits under it and
 * is tied to the box, so it is read with it.
 */
const CheckboxField = ({ label, description, error, success, state, chip = false, ...inputProps }: CheckboxFieldProps) => {
  const noteId = `${useId()}-note`;
  const note = error ?? success;
  return (
    <span className="inline-flex flex-col gap-space-1">
      <label className={chip
        ? "inline-flex cursor-pointer select-none items-center gap-space-2 rounded-control border border-hairline bg-surface-0 px-space-3 py-space-1 text-caption font-semibold text-text has-disabled:cursor-not-allowed has-disabled:text-text-disabled"
        : "inline-flex min-h-6.5 cursor-pointer select-none items-start gap-space-4 text-body text-text-muted has-checked:text-text has-disabled:cursor-not-allowed has-disabled:text-text-disabled"}>
        <span className="flex min-h-6.5 items-center">
          <CheckboxInput
            {...inputProps}
            state={state ?? (error ? "error" : success ? "success" : "default")}
            aria-invalid={error ? true : inputProps["aria-invalid"]}
            aria-describedby={[inputProps["aria-describedby"], note ? noteId : null].filter(Boolean).join(" ") || undefined}
          />
        </span>
        <span className="flex min-h-6.5 flex-col justify-center">
          {label}
          {description && <span className="text-caption text-text-muted">{description}</span>}
        </span>
      </label>
      {note && (
        <span id={noteId} aria-live={error ? "assertive" : "polite"} className={`ps-space-10 text-caption ${error ? "text-danger" : "text-success"}`}>
          {note}
        </span>
      )}
    </span>
  );
};

/** Checkbox, by the UI library's name. */
const Checkbox = CheckboxField;

export { Checkbox, CheckboxField, CheckboxInput };
export type { CheckboxFieldProps, CheckboxInputProps, CheckboxState };
