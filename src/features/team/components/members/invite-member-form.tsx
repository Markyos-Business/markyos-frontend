"use client";

import { billingCopy, useAccountScope } from "@/features/billing";
import { type FormEvent, useState } from "react";
import { useAccountCopy } from "@/contexts/useAccountCopy";
import { useAppActions } from "@/contexts/AppContext";
import { Button, useToast } from "@/components/ui";
import { ChipPicker, InputField } from "@/components/ui";
import type { TeamRole, Workspace } from "@/types";
import { ROLE_LABELS, rolesFor } from "../../constants";

type InviteMemberFormProps = {
  ws: Workspace;
  isAr: boolean;
  canGovern: boolean;
  editorsFull: boolean;
  editorsFullNote: string;
  /** They already hold one of the account's editor seats. */
  isSeated: (email: string) => boolean;
  /** Editors need a plan on this brand: opens the upgrade modal. */
  onUpgrade?: () => void;
  onDone: () => void;
};

/** Adds someone to the brand's team with a role. */
export function InviteMemberForm({ ws, isAr, canGovern, editorsFull, editorsFullNote, isSeated, onUpgrade, onDone }: InviteMemberFormProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const copy = useAccountCopy(isAr);
  // Freelancer and Studio buy one plan for the account, not one per brand.
  const account = useAccountScope(ws);
  const { addTeamMember } = useAppActions();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  // Shown as viewer when the seats are full, and it stays the choice: typing
  // the email of someone already seated doesn't switch it to editor (review AL2).
  const [role, setRole] = useState<TeamRole>(() => (editorsFull ? "viewer" : "editor"));
  // A full brand can't take another editor, so the invite falls back to viewer.
  const full = editorsFull && !isSeated(email);
  const inviteRole: TeamRole = role === "editor" && full ? "viewer" : role;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!canGovern || !name.trim() || !email.trim()) return;
    addTeamMember(ws.id, name.trim(), email.trim(), inviteRole);
    setName("");
    setEmail("");
    onDone();
    showToast(t("Team member added.", "أُضيف عضو إلى الفريق."), "success");
  }

  if (!canGovern) return null;

  return (
    <form onSubmit={submit} className="flex shrink-0 flex-col gap-space-6 rounded-card border border-accent bg-canvas p-space-6">
      <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
        <InputField label={t("Name", "الاسم")} dir="auto" value={name} onChange={(e) => setName(e.target.value)} />
        <InputField label={t("Email", "البريد الإلكتروني")} type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
      </div>
      <ChipPicker
        value={inviteRole}
        onChange={setRole}
        // A company brand has no client but one studio (plan limits; the server refuses the rest too).
        options={rolesFor(ws).map((r) => {
          const off = r === "editor" && full;
          return { value: r, label: r === "client" ? copy.reviewerLabel : ROLE_LABELS[r][isAr ? "ar" : "en"], disabled: off, title: off ? editorsFullNote : undefined };
        })}
      />
      {inviteRole === "studio" && (
        <p className="text-caption text-text-muted">
          {t("One studio per brand: it works on the brand like an editor and isn't counted as one.", "استوديو واحد لكل براند: يعمل على البراند كمحرّر ولا يُحتسب محرّرًا.")}
        </p>
      )}
      {full && (
        <div className="flex flex-wrap items-center gap-ctl-row">
          <p className="text-caption text-text-muted">{editorsFullNote}</p>
          {onUpgrade && (
            <Button type="button" variant="secondary" size="sm" onClick={onUpgrade}>
              {account ? billingCopy(isAr).v52.subscribeTitle : billingCopy(isAr).reason.billing.title}
            </Button>
          )}
        </div>
      )}
      <Button type="submit" variant="primary" className="self-start">
        {t("Add to team", "إضافة إلى الفريق")}
      </Button>
    </form>
  );
}
