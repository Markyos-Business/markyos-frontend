"use client";

import { FormDialog } from "@/components/ui";
import { CheckboxField, Icon, InputField, RadioField } from "@/components/ui";
import type { Workspace } from "@/types";
import { memberRolesFor } from "../../constants";
import { useCurrentAccount } from "@/contexts/AppContext";
import { accountTypeOf } from "@/constants/accountTypes";
import { usePeopleLang } from "../../hooks/use-people-lang";
import type { InvitePeopleState } from "../../hooks/invite/use-invite-people";
import type { MemberRole } from "../../types";

type InvitePeopleDialogProps = { invite: InvitePeopleState; owned: Workspace[] };

/** An email, a role, and which of your brands they join. */
export function InvitePeopleDialog({ invite, owned }: InvitePeopleDialogProps) {
  const { c } = usePeopleLang();
  const d = c.inviteDialog;
  // These are the account's own brands, so its type decides the roles.
  const roles = memberRolesFor(accountTypeOf(useCurrentAccount()));
  return (
    <FormDialog open={invite.open} title={d.title} description={d.description} submitLabel={d.submit} onClose={invite.close} onSubmit={invite.submit}>
      <InputField
        label={d.emails}
        type="email"
        inputMode="email"
        autoComplete="off"
        dir="ltr"
        required
        placeholder="name@company.sa"
        value={invite.email}
        error={invite.errors.emails}
        onChange={(e) => invite.setEmail(e.target.value)}
        autoFocus
      />
      <InputField label={d.name} dir="auto" placeholder={d.namePlaceholder} value={invite.name} onChange={(e) => invite.setName(e.target.value)} />
      <RadioField
        label={d.role}
        value={invite.role}
        onChange={(v) => invite.setRole(v as MemberRole)}
        error={invite.errors.role}
        cards
        options={roles.map((r) => ({ value: r, label: c.roleHelp[r].name, description: c.roleHelp[r].line }))}
      />
      <fieldset className="flex flex-col gap-field-stack-compact" aria-invalid={invite.errors.brands ? true : undefined} aria-describedby={invite.errors.brands ? "invite-brands-error" : undefined}>
        <legend className="mb-space-2 text-body font-semibold text-text">{d.brands}</legend>
        <div className="flex flex-wrap gap-space-3">
        {owned.map((w) => (
          <CheckboxField
            chip
            key={w.id}
            label={<span dir="auto">{w.name}</span>}
            checked={invite.brands.includes(w.id)}
            onChange={() => invite.toggleBrand(w.id)}
            state={invite.errors.brands ? "error" : undefined}
          />
        ))}
        </div>
        {invite.errors.brands && (
          <span id="invite-brands-error" role="alert" className="flex items-center gap-space-3 text-caption text-danger">
            <Icon name="exclamation-circle" size={16} aria-hidden />
            {invite.errors.brands}
          </span>
        )}
      </fieldset>
    </FormDialog>
  );
}
