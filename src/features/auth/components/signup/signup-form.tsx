"use client";

import { Button } from "@/components/ui";
import { useGoogleSignIn } from "../../hooks/shared/use-google-sign-in";
import type { SignupFormState } from "../../hooks/signup/use-signup-form";
import { AuthShell } from "../shared/auth-shell";
import { GoogleSignupStep } from "../shared/google-signup-step";
import { API_ENABLED } from "@/lib/api/client";
import { SignupDetailsStep } from "./signup-details-step";
import { SignupEmailSentStep } from "./signup-email-sent-step";
import { SignupTypeStep } from "./signup-type-step";
import { SignupTypeStrip } from "./signup-type-strip";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

/** Signing up: who the account is for, then the details, then the emailed "set your password" link. */
export function SignupForm({ form }: { form: SignupFormState }) {
  // The type already picked goes along, so a new Google account is created at
  // once; with none picked yet, Google asks for it next.
  const google = useGoogleSignIn({ accountType: form.accountType });
  const { c } = useAuthLang();
  if (google.pending) return <GoogleSignupStep google={google} />;
  if (form.setup) return <SignupEmailSentStep setup={form.setup} onBack={form.clearSetup} />;

  const details = form.step === "details";
  return (
    <AuthShell
      // Step one lays the account types side by side with no card (Stitch a2); step two is the card (a3).
      wide={!details}
      above={details ? <SignupTypeStrip form={form} /> : undefined}
      step={c.signup.step(details ? 2 : 1)}
      title={details ? c.signup.detailsTitle : c.signup.createTitle}
      subtitle={
        details
          ? API_ENABLED
            ? c.signup.detailsSubtitleServer
            : c.signup.detailsSubtitleLocal
          : c.signup.createSubtitle
      }
      footer={
        <>
          {c.signup.haveAccount}
          <Button variant="ghost" size="inline" href="/login">
            {c.signup.login}
          </Button>
        </>
      }
    >
      {/* Google sits on the details step, above the form (Stitch a3): the type is chosen by then. */}
      {details ? <SignupDetailsStep form={form} google={google} /> : <SignupTypeStep form={form} />}
    </AuthShell>
  );
}
