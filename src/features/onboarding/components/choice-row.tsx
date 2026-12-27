"use client";

import { useId } from "react";
import { ChipSelector } from "@/components/ui";

/** A labelled row of single-choice chips with an optional error (spec 4.3: "mostly taps"). */
export function ChoiceRow({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-field-label">
      <p id={id} className="text-body font-semibold text-text">
        {label}
      </p>
      <ChipSelector label={label} options={options} value={value || null} onChange={onChange} />
      {error && (
        <p role="alert" className="text-caption font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
