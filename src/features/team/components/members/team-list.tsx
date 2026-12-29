"use client";

import { useState } from "react";
import { ActionsDropdown, Avatar, Badge, FormDialog, RadioField } from "@/components/ui";
import type { ActionItem } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { initialsFor } from "@/lib/utils";
import type { TeamMember, Workspace } from "@/types";
import { ROLES, ROLE_TONE, rolesFor } from "../../constants";
import { useMemberActions } from "../../hooks/use-member-actions";

type TeamListProps = { ws: Workspace; isAr: boolean; canGovern: boolean; isOwner: boolean; editorsFull: boolean; editorsFullNote?: string; isSeated: (email: string) => boolean };

/**
 * The brand's people, one to a row (Stitch c25): who they are, their role as a
 * pill at the row's end, and for an owner the row's ⋯ menu. The owner comes
 * first; when the server's list leaves them out, their own session fills in.
 */
export function TeamList({ ws, isAr, canGovern, isOwner, editorsFull, editorsFullNote, isSeated }: TeamListProps) {
  const { state } = useApp();
  const { roleName, transfer, remove, setRole } = useMemberActions(ws, isAr);
  const t = (en: string, ar: string) => (isAr ? ar : en);
  // The person whose role is being changed, and the role picked in the dialog.
  const [changing, setChanging] = useState<TeamMember | null>(null);
  const [role, setRoleChoice] = useState<TeamMember["role"]>("viewer");

  const people = teamWithOwner(ws, isOwner ? state.session : null);

  const rowActions = (m: TeamMember): ActionItem[] => [
    { label: t("Change role", "تغيير الدور"), icon: "user-shield", onSelect: () => { setRoleChoice(m.role); setChanging(m); } },
    { label: t("Make owner", "تعيين مالكًا"), icon: "key", onSelect: () => void transfer(m) },
    { label: t("Remove from brand", "إزالة من البراند"), icon: "user-slash", tone: "danger", onSelect: () => void remove(m) },
  ];

  return (
    <>
      <ul aria-label={t("Team", "الفريق")} className="divide-y divide-hairline">
        {people.map((m) => {
          const who = m.name || m.email;
          return (
            <li key={m.id} className="flex items-center gap-space-6 px-space-8 py-space-6">
              <Avatar initials={initialsFor(who)} size={36} tone={m.role === "owner" ? "accent" : "muted"} />
              <div className="-ms-space-3 min-w-0 flex-1">
                <div dir="auto" className="bidi-auto truncate text-body font-semibold text-text">{who}</div>
                {/* The address keeps its own direction and sits at the row's start. */}
                <div className="truncate font-mono text-caption text-text-muted"><bdi dir="ltr">{m.email}</bdi></div>
              </div>
              <Badge tone={ROLE_TONE[m.role]}>{roleName(m.role)}</Badge>
              {/* Nothing can be done to the owner's own row: it changes by Make owner on someone else. */}
              {canGovern && (m.role === "owner"
                ? <span aria-hidden className="w-ctl-sm" />
                : <ActionsDropdown iconOnly size="sm" label={t(`${who} actions`, `إجراءات ${who}`)} items={rowActions(m)} />)}
            </li>
          );
        })}
      </ul>
      <FormDialog
        open={changing !== null}
        title={changing ? t(`Change ${changing.name || changing.email}'s role`, `تغيير دور ${changing.name || changing.email}`) : ""}
        submitLabel={t("Save role", "حفظ الدور")}
        onClose={() => setChanging(null)}
        onSubmit={() => { if (changing && role !== changing.role) setRole(changing, role); }}
      >
        <RadioField
          label={t("Role", "الدور")}
          orientation="vertical"
          value={role}
          onChange={(v) => setRoleChoice(v as TeamMember["role"])}
          // Owner isn't offered: it moves only by Make owner.
          options={rolesFor(ws, changing?.role).map((r) => {
            // A full or unpaid brand says why Editor is off (billing epic).
            const off = r === "editor" && editorsFull && changing?.role !== "editor" && !isSeated(changing?.email ?? "");
            return { value: r, label: roleName(r), disabled: off, description: off ? editorsFullNote : undefined };
          })}
        />
      </FormDialog>
    </>
  );
}

/** The brand's people, owner first. `owner` fills in when the list has no owner of its own. */
export function teamWithOwner(ws: Pick<Workspace, "team">, owner: { name?: string; email: string } | null): TeamMember[] {
  const team = [...ws.team].sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role));
  if (!owner || team.some((m) => m.role === "owner")) return team;
  return [{ id: "owner", name: owner.name ?? "", email: owner.email, role: "owner" } as TeamMember, ...team];
}
