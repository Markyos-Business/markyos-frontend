"use client";

import { FormSheet, Tag } from "@/components/ui";
import { SelectField } from "@/components/ui";
import { memberRolesFor } from "../../constants";
import { useCurrentAccount } from "@/contexts/AppContext";
import { accountTypeOf } from "@/constants/accountTypes";
import { usePeopleLang } from "../../hooks/use-people-lang";
import { usePersonAccess } from "../../hooks/person/use-person-access";
import type { AccessChoice } from "../../hooks/person/use-person-access";
import type { Person } from "../../types";

type PersonSheetProps = { person: Person; onClose: () => void };

/** One person's role on each of your brands, changed or removed in one save. */
export function PersonSheet({ person, onClose }: PersonSheetProps) {
  const { c } = usePeopleLang();
  const accountType = accountTypeOf(useCurrentAccount());
  const access = usePersonAccess(person, onClose);
  return (
    <FormSheet
      open
      title={c.sheet.title(person.name)}
      description={
        <>
          <span dir="ltr">{person.email}</span>
          <br />
          {c.sheet.description}
        </>
      }
      submitLabel={c.sheet.save}
      onClose={onClose}
      onSubmit={access.save}
    >
      <div className="flex flex-col gap-field-stack">
        {person.brands.map((b) => {
          const choice = access.draft[b.workspaceId];
          return (
            <div key={b.workspaceId} className="flex flex-col gap-field-stack-compact">
              <SelectField
                label={b.brandName}
                value={choice}
                onChange={(value) => access.choose(b.workspaceId, value as AccessChoice)}
                options={[
                  ...memberRolesFor(accountType, b.role).map((r) => ({ value: r, label: c.roleHelp[r].name })),
                  { value: "remove", label: c.sheet.remove },
                ]}
              />
              {choice === "remove" && (
                <Tag tone="danger" className="self-start">
                  {c.sheet.remove}
                </Tag>
              )}
            </div>
          );
        })}
        <p className="text-caption text-text-muted">{c.sheet.removeAllHint}</p>
      </div>
    </FormSheet>
  );
}
