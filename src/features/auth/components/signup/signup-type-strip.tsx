"use client";

import { Button, Icon } from "@/components/ui";
import { ACCOUNT_TYPES } from "@/constants/accountTypes";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";
import type { SignupFormState } from "../../hooks/signup/use-signup-form";

/** The account type chosen in step one, above the details, with the way back to it (Stitch a3). */
export function SignupTypeStrip({ form }: { form: SignupFormState }) {
  const { lang, c } = useAuthLang();
  const type = form.accountType ? ACCOUNT_TYPES[form.accountType] : null;
  if (!type) return null;
  return (
    <div className="flex items-center justify-between gap-ctl-row rounded-control border border-hairline bg-canvas px-space-6 py-space-3 text-body">
      <span className="flex min-w-0 items-center gap-space-3 font-semibold text-text">
        <Icon name={type.icon} size={18} />
        {c.signup.typeLine(type.signup[lang].name)}
      </span>
      <Button type="button" variant="ghost" size="inline" className="text-caption" onClick={form.toType}>
        {c.signup.change}
      </Button>
    </div>
  );
}
