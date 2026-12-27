"use client";

import { AlertBanner, Button, Icon } from "@/components/ui";
import { RadioCardGroup } from "@/components/ui";
import { ACCOUNT_TYPES, ACCOUNT_TYPE_KEYS } from "@/constants/accountTypes";
import type { SignupFormState } from "../../hooks/signup/use-signup-form";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

/**
 * Step one: choose who the account is for before either signup method.
 */
export function SignupTypeStep({ form }: { form: SignupFormState }) {
  const { lang, c } = useAuthLang();
  return (
    <div className="flex flex-col items-center gap-space-6">
      <form onSubmit={form.toDetails} className="flex w-full flex-col items-center gap-space-10" noValidate>
        <AlertBanner message={form.errors.form} />
        <div className="flex w-full flex-col gap-space-3">
          {/* Asked first and never preselected: it decides the plans, limits
              and wording the account gets. Side by side from tablet width (Stitch a2). */}
          <span className="sr-only">{c.signup.who}</span>
          <RadioCardGroup
            label={c.signup.who}
            columns={3}
            options={ACCOUNT_TYPE_KEYS.map((key) => ({
              value: key,
              label: ACCOUNT_TYPES[key].signup[lang].name,
              hint: ACCOUNT_TYPES[key].signup[lang].line,
              meta: ACCOUNT_TYPES[key].signup[lang].includes,
              icon: ACCOUNT_TYPES[key].icon,
            }))}
            value={form.accountType}
            onChange={form.chooseAccountType}
            error={form.errors.accountType}
          />
        </div>
        <p className="flex items-center gap-space-2 text-body text-text-muted">
          <Icon name="lightbulb" size={18} className="text-text" />
          {c.signup.ownBrand}
        </p>
        {/* Waits for a choice, so the cards read as the thing to do first. */}
        <Button type="submit" variant="primary" className="w-full max-w-xs" iconEnd={<Icon name="arrow-right" size={16} />} disabled={!form.accountType}>
          {c.signup.continue}
        </Button>
      </form>
    </div>
  );
}
