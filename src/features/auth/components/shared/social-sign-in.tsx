"use client";

import { AlertBanner, Button, Icon } from "@/components/ui";
import type { GoogleSignInState } from "../../hooks/shared/use-google-sign-in";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

/** The "OR" rule between the Google button and the form. */
const OrRule = ({ label }: { label: string }) => (
  <div className="flex items-center gap-space-4 text-caption font-semibold text-text-faint">
    <span className="h-px flex-1 bg-hairline" />
    {label}
    <span className="h-px flex-1 bg-hairline" />
  </div>
);

/**
 * The Google button and its "OR" rule. It leads the login and signup forms —
 * the quickest way in, offered first — so the rule sits under it, before the
 * form.
 */
export function SocialSignIn({ google, label, disabled = false }: { google: GoogleSignInState; /** The button's words; default "Continue with Google". */ label?: string; /** Another sign-in is running. */ disabled?: boolean }) {
  const { c } = useAuthLang();
  if (!google.enabled) return null;
  return (
    <>
      <AlertBanner message={google.error} />
      <Button
        type="button"
        variant="secondary"
        className="w-full"
        disabled={google.busy || disabled}
        onClick={google.start}
        icon={<Icon name="google" size={16} />}
      >
        {google.busy ? c.google.waiting : label ?? c.google.start}
      </Button>
      <OrRule label={c.or} />
    </>
  );
}
