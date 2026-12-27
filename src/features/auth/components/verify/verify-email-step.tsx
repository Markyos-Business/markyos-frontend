"use client";

import { AlertBanner, Button, InputField } from "@/components/ui";
import { codeDigits } from "../../utils/code-digits";
import { useVerifyEmail } from "../../hooks/verify/use-verify-email";
import type { PendingVerification } from "../../types";
import { AuthShell } from "../shared/auth-shell";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

type VerifyEmailStepProps = {
  pending: PendingVerification;
  /** Called once the code is accepted and the session is live. */
  onVerified?: () => void;
  /** Back to the form, e.g. to fix a mistyped email. */
  onBack: () => void;
};


/**
 * "Check your email": the emailed 6-digit code, confirming a new account or,
 * with two-step sign-in, finishing a sign-in.
 */
export function VerifyEmailStep({ pending, onVerified, onBack }: VerifyEmailStepProps) {
  const verify = useVerifyEmail(pending, onVerified);
  const { c } = useAuthLang();
  const copy = c.verify[pending.purpose];
  return (
    <AuthShell
      title={copy.title}
      subtitle={<>{copy.sentTo} <span dir="ltr" className="font-mono text-caption text-text">{verify.email}</span> {copy.why}</>}
      footerInside
      footer={
        <Button variant="ghost" size="inline" onClick={onBack}>
          {copy.backLink}
        </Button>
      }
    >
      <form onSubmit={verify.submit} className="flex flex-col gap-field-stack" noValidate>
        <AlertBanner message={verify.error} />
        {/* One field, not six boxes (Stitch a1): pasting and the phone's code suggestion just work. */}
        <InputField
          label={copy.label}
          inputMode="numeric"
          autoComplete="one-time-code"
          dir="ltr"
          placeholder="000000"
          value={verify.code}
          onChange={(e) => verify.setCode(codeDigits(e.target.value))}
          inputClassName="text-center font-mono text-h4 tracking-widest"
          autoFocus
        />
        <Button type="submit" variant="primary" className="w-full" disabled={verify.busy}>
          {verify.busy ? c.verify.checking : copy.submit}
        </Button>
        <p className="text-center text-caption text-text-faint">
          {c.verify.didntGet}{" "}
          {verify.wait > 0 ? (
            <span>{c.verify.newCodeIn(verify.wait)}</span>
          ) : (
            <Button type="button" variant="ghost" size="inline" onClick={verify.resend} className="text-caption">
              {c.verify.newCode}
            </Button>
          )}
        </p>
      </form>
    </AuthShell>
  );
}
