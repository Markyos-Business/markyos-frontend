"use client";

import { AlertBanner, Button } from "@/components/ui";
import { CheckboxField, InputField } from "@/components/ui";
import { useGoogleSignIn } from "../../hooks/shared/use-google-sign-in";
import { useLoginForm } from "../../hooks/login/use-login-form";
import { AuthShell } from "../shared/auth-shell";
import { GoogleSignupStep } from "../shared/google-signup-step";
import { PasswordField } from "../shared/password-field";
import { SocialSignIn } from "../shared/social-sign-in";
import { VerifyEmailStep } from "../verify/verify-email-step";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

/** Email, password, stay signed in, and the way to sign up or reset. */
export function LoginForm() {
  const form = useLoginForm();
  const { c } = useAuthLang();
  const google = useGoogleSignIn({ remember: form.remember });

  // Someone new came through Google: finish their account instead.
  if (google.pending) return <GoogleSignupStep google={google} />;
  // The password was right but the email was never confirmed. Once the code
  // is in, the session lands and the login view moves on by itself.
  if (form.pending) return <VerifyEmailStep pending={form.pending} onBack={form.clearPending} />;

  return (
    <AuthShell
      title={c.login.title}
      subtitle={c.login.subtitle}
      footer={
        <>
          {c.login.newHere}
          {/* No button height or padding: it reads as the end of the sentence. */}
          <Button variant="ghost" href="/signup" className="h-auto px-0">
            {c.login.create}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-field-stack">
        {/* One sign-in at a time: each way in waits while the other runs. */}
        <SocialSignIn google={google} disabled={form.busy} />
        <form onSubmit={form.submit} className="flex flex-col gap-field-stack" noValidate>
          <AlertBanner message={form.errors.form} />

          <InputField
            label={c.fields.email}
            type="email"
            inputMode="email"
            placeholder={c.fields.emailPlaceholder}
            dir="ltr"
            value={form.email}
            onChange={(e) => form.setEmail(e.target.value)}
            error={form.errors.email}
            autoComplete="email"
            autoFocus
          />

          <PasswordField
            label={c.fields.password}
            value={form.password}
            onChange={(e) => form.setPassword(e.target.value)}
            error={form.errors.password}
            autoComplete="current-password"
            // Beside the label, at its end (Stitch a1).
            labelRight={
              <Button variant="ghost" href="/reset" onClick={form.toReset} className="h-auto px-0 text-caption font-medium">
                {c.login.forgot}
              </Button>
            }
          />

          <CheckboxField label={c.login.stay} checked={form.remember} onChange={(e) => form.setRemember(e.target.checked)} />
          <p className="-mt-space-3 text-ui-xs text-text-faint">
            {form.remember ? c.login.stayOn : c.login.stayOff}
          </p>

          <Button type="submit" variant="primary" className="mt-space-1 w-full" loading={form.busy} loadingText={c.login.checking} disabled={google.busy}>
            {c.login.submit}
          </Button>

        </form>
      </div>
    </AuthShell>
  );
}
