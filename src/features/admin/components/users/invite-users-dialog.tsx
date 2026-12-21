"use client";

import { FormDialog } from "@/components/ui";
import { CheckboxField, InputField, SelectField } from "@/components/ui";
import { ACCOUNT_TYPE_KEYS } from "@/constants/accountTypes";
import type { AccountRole, AccountType } from "@/types";
import { useAdminLang } from "../../hooks/shared/use-admin-lang";
import { CompTermsFields } from "../billing/comp-terms-fields";
import type { useInviteUsers } from "../../hooks/users/use-invite-users";

type InviteUsersDialogProps = { invite: ReturnType<typeof useInviteUsers> };

/** An email, a role, an account type and a language, and for a freelancer or studio its plan for free; the email becomes a waiting account. */
export function InviteUsersDialog({ invite }: InviteUsersDialogProps) {
  const { c } = useAdminLang();
  const d = c.inviteDialog;
  const { form, set } = invite;
  return (
    <FormDialog
      open={invite.open}
      title={d.title}
      description={d.description}
      submitLabel={d.submit}
      onClose={invite.close}
      onSubmit={invite.submit}
    >
      <InputField
        label={d.emails}
        type="email"
        inputMode="email"
        autoComplete="off"
        dir="ltr"
        required
        placeholder="omar@wadirum.coffee"
        value={form.email}
        error={invite.emailError}
        onChange={(e) => set("email", e.target.value)}
        autoFocus
      />
      <div className="flex flex-col gap-field-stack">
        <SelectField
          label={d.role}
          value={form.role}
          onChange={(value) => set("role", value as AccountRole)}
          options={[
            { value: "member", label: c.roles.member },
            { value: "content", label: c.roles.content },
            { value: "admin", label: c.roles.admin },
          ]}
        />
        {/* Admins have no account type: it sets a customer's plans and limits. */}
        {form.role !== "admin" && (
          <SelectField
            label={d.type}
            value={form.accountType}
            onChange={(value) => set("accountType", value as AccountType)}
            options={ACCOUNT_TYPE_KEYS.map((key) => ({ value: key, label: c.types[key] }))}
          />
        )}
        <SelectField
          label={d.language}
          value={form.language}
          onChange={(value) => set("language", value as "en" | "ar" | "")}
          options={[
            { value: "", label: c.filters.followsBrand },
            { value: "en", label: c.locales.en },
            { value: "ar", label: c.locales.ar },
          ]}
        />
        {invite.canGiveFree && (
          <CheckboxField
            label={d.freePlan(c.types[form.accountType || "none"])}
            description={d.freePlanHint}
            checked={form.free}
            onChange={(e) => set("free", e.target.checked)}
          />
        )}
        {invite.canGiveFree && form.free && (
          <CompTermsFields
            expiresOn={form.expiresOn}
            reason={form.reason}
            errors={invite.freeErrors}
            onExpiresOn={(value) => set("expiresOn", value)}
            onReason={(value) => set("reason", value)}
          />
        )}
      </div>
    </FormDialog>
  );
}
