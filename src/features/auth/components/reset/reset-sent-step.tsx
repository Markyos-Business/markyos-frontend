"use client";

import { Button } from "@/components/ui";
import type { ResetState } from "../../hooks/reset/use-reset-password";
import { AuthShell } from "../shared/auth-shell";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

/** With a server: the link is on its way (Stitch a4). */
export function ResetSentStep({ reset }: { reset: ResetState }) {
  const { c } = useAuthLang();
  return (
    <AuthShell
      icon={{ name: "check-circle", tone: "success" }}
      title={c.reset.sentTitle}
      subtitle={<>{c.reset.sentBefore} <span dir="ltr" className="font-mono text-caption text-text">{reset.email.trim()}</span> {c.reset.sentAfter}</>}
      footerInside
      footer={
        <Button type="button" variant="ghost" size="inline" onClick={() => reset.setStep("request")}>
          {c.reset.tryAnother}
        </Button>
      }
    >
      <Button href="/login" variant="secondary" className="w-full">
        {c.reset.backToLogin}
      </Button>
    </AuthShell>
  );
}
