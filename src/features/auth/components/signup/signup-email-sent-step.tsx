"use client";

import { AlertBanner, Button } from "@/components/ui";
import { useSetupEmail } from "../../hooks/signup/use-setup-email";
import type { PasswordSetup } from "../../types";
import { AuthShell } from "../shared/auth-shell";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

type SignupEmailSentStepProps = {
  setup: PasswordSetup;
  /** Back to the details, e.g. to fix a mistyped email. */
  onBack: () => void;
};

/** After sign-up: the "set your password" link is in their inbox (Stitch a3). */
export function SignupEmailSentStep({ setup, onBack }: SignupEmailSentStepProps) {
  const mail = useSetupEmail(setup);
  const { c } = useAuthLang();
  return (
    <AuthShell
      icon={{ name: "mark-email-read", tone: "info" }}
      title={c.sent.title}
      subtitle={<>{c.sent.subtitle} <span dir="ltr" className="font-mono text-caption text-text">{mail.email}</span>. {c.sent.validFor}</>}
      footerInside
      footer={
        <Button variant="ghost" size="inline" onClick={onBack}>
          {c.sent.goBack}
        </Button>
      }
    >
      <AlertBanner message={mail.error} />
      <p className="rounded-control bg-canvas p-space-6 text-center text-caption text-text-muted">
        {c.sent.didntGet}{" "}
        {mail.wait > 0 ? (
          <span className="tabular-nums">{c.sent.sendAgainIn(mail.wait)}</span>
        ) : (
          <Button type="button" variant="ghost" size="inline" onClick={mail.resend} disabled={mail.busy} className="text-caption">
            {c.sent.sendAgain}
          </Button>
        )}
      </p>
    </AuthShell>
  );
}
