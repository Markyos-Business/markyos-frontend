"use client";

import { useState } from "react";
import { DatePicker, TextareaField } from "@/components/ui";
import { useAdminBillingLang } from "../../hooks/shared/use-admin-lang";
import { compBounds, REASON_MAX, type CompErrors } from "../../utils/billing";

type CompTermsFieldsProps = {
  expiresOn: string | null;
  reason: string;
  errors: CompErrors;
  onExpiresOn: (value: string | null) => void;
  onReason: (value: string) => void;
};

/** When a free plan ends (tomorrow to two years out) and why it was given: both required, wherever one is given. */
export function CompTermsFields({ expiresOn, reason, errors, onExpiresOn, onReason }: CompTermsFieldsProps) {
  const { b } = useAdminBillingLang();
  const [now] = useState(() => new Date());
  const bounds = compBounds(now);
  const e = b.comp.errors;
  return (
    <>
      <DatePicker
        label={b.comp.expires}
        required
        value={expiresOn}
        onChange={onExpiresOn}
        min={bounds.min}
        max={bounds.max}
        hint={b.comp.expiresHint}
        error={errors.expiresOn ? { required: e.dateRequired, past: e.datePast, tooFar: e.dateTooFar }[errors.expiresOn] : undefined}
      />
      <TextareaField
        label={b.comp.reason}
        required
        hint={b.comp.reasonHint}
        value={reason}
        onChange={(event) => onReason(event.target.value)}
        maxLength={REASON_MAX}
        showCount
        rows={3}
        autoGrow
        maxRows={6}
        resizable={false}
        error={errors.reason ? (errors.reason === "required" ? e.reasonRequired : e.reasonTooLong) : undefined}
      />
    </>
  );
}
