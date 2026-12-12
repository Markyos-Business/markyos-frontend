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
        placeholder="omar@wadirum.coffee"
        value={invite.email}
        error={invite.errors.emails}
        onChange={(e) => invite.setEmail(e.target.value)}
        autoFocus
      />
      <InputField label={d.name} dir="auto" value={invite.name} onChange={(e) => invite.setName(e.target.value)} />
      <RadioField
        label={d.role}
        value={invite.role}
        onChange={(v) => invite.setRole(v as MemberRole)}
        error={invite.errors.role}
        // Each option is a sentence; side by side they wrap unevenly (two
        // columns in Arabic, one in English). One column in both.
        orientation="vertical"
        options={roles.map((r) => ({ value: r, label: c.roleHelp[r] }))}
      />
      <fieldset className="flex flex-col gap-field-stack-compact" aria-invalid={invite.errors.brands ? true : undefined} aria-describedby={invite.errors.brands ? "invite-brands-error" : undefined}>
        <legend className="mb-space-3 text-caption text-text-muted">{d.brands}</legend>
        {owned.map((w) => (
          <CheckboxField
            key={w.id}
            label={<span dir="auto">{w.name}</span>}
            checked={invite.brands.includes(w.id)}
            onChange={() => invite.toggleBrand(w.id)}
            state={invite.errors.brands ? "error" : undefined}
          />
        ))}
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
