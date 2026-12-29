"use client";

import { AlertBanner, Button } from "@/components/ui";
import { InputField } from "@/components/ui";
import { API_ENABLED } from "@/lib/api/client";
import type { SignupFormState } from "../../hooks/signup/use-signup-form";
import { PasswordField } from "../shared/password-field";
import { SocialSignIn } from "../shared/social-sign-in";
import type { GoogleSignInState } from "../../hooks/shared/use-google-sign-in";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

/** Step two: name and email; local-only signup also asks for a password. */
export function SignupDetailsStep({ form, google }: { form: SignupFormState; google: GoogleSignInState }) {
  const { c } = useAuthLang();
  return (
    <form onSubmit={form.submit} className="flex flex-col gap-field-stack" noValidate>
      <SocialSignIn google={google} label={c.google.signup} />
      <AlertBanner message={form.errors.form} />

      <InputField
        label={c.fields.name}
        type="text"
        dir="auto"
        placeholder={c.fields.namePlaceholder}
        value={form.name}
        onChange={(e) => form.setName(e.target.value)}
        error={form.errors.name}
        autoComplete="name"
        autoFocus
      />

      <InputField
        label={c.fields.email}
        type="email"
        inputMode="email"
        dir="ltr"
        placeholder={c.fields.emailPlaceholder}
        value={form.email}
        onChange={(e) => form.changeEmail(e.target.value)}
        onBlur={form.checkEmailTaken}
        error={form.errors.email}
        autoComplete="email"
      />

      {/* The browser-only build has no inbox, so its password is set here;
          with the backend it comes from the emailed link. */}
      {!API_ENABLED && (
        <>
          <PasswordField
            label={c.fields.password}
            placeholder={c.fields.passwordPlaceholder}
            value={form.password}
            strength
            onChange={(e) => form.setPassword(e.target.value)}
            error={form.errors.password}
            autoComplete="new-password"
          />


        </>
      )}

      <Button type="submit" variant="primary" className="mt-space-2 w-full" disabled={form.busy}>
        {form.busy ? c.signup.creating : c.signup.submit}
      </Button>

      {/* Said before the button is pressed, not discovered afterwards — and
          only in the browser-only build, where it's true. */}
      {!API_ENABLED && (
        <p className="text-caption text-text-faint">
          {c.signup.localNote}
        </p>
      )}
    </form>
  );
}
