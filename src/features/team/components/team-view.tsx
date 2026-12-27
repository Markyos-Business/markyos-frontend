"use client";

import { useState } from "react";
import { Badge, Button, Icon } from "@/components/ui";
import type { TeamPageView } from "../hooks/use-team-page";
import { ROLE_LABELS } from "../constants";
import { ApprovalSection } from "./approvals/approval-section";
import { TeamSection } from "./members/team-section";
import { SignOffSection } from "./sign-off/sign-off-section";
import { demoOff } from "@/lib/data/demo";
import { accountCapabilities } from "@/lib/data/accountExperience";

/** A brand's people, its client sign-off and its approval queue. Saved versions are on Settings → Activity. */
export function TeamView(view: TeamPageView) {
  const { ws, isAr, myRole, canGovern, canEdit } = view;
  const [adding, setAdding] = useState(false);
  // Client sign-off is a builder's step; a company brand has none (plan limits v5.2).
  const hasClient = accountCapabilities(ws.ownerAccountType ?? "studio").clientRole;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-10 overflow-auto mk-column mk-large-cards pb-24 pt-space-10">
      <div className="flex flex-wrap items-center justify-between gap-space-6">
        <div className="flex min-w-0 flex-col gap-space-1">
          <div className="flex flex-wrap items-center gap-x-space-4 gap-y-space-2">
            <h1 className="text-h1 font-bold text-text">{isAr ? "الفريق والصلاحيات" : "Team and access"}</h1>
            <Badge tone="neutral">{isAr ? "دورك: " : "Your role: "}{ROLE_LABELS[myRole][isAr ? "ar" : "en"]}</Badge>
          </div>
          <p className="text-body text-text-muted">{hasClient
            ? isAr ? "أعضاء العلامة المشاركون، صلاحيات الوصول، وملاحظات العميل وقائمة الاعتماد." : "The people on this brand, what each can do, the client's notes and the approval queue."
            : isAr ? "أعضاء العلامة المشاركون، صلاحيات الوصول، وقائمة الاعتماد." : "The people on this brand, what each can do, and the approval queue."}</p>
        </div>
        {canGovern && (
          <Button variant={adding ? "secondary" : "primary"} icon={adding ? undefined : <Icon name="user-plus" size={16} />} aria-expanded={adding} disabledReason={demoOff(ws, isAr)} onClick={() => setAdding((v) => !v)}>
            {adding ? (isAr ? "إلغاء" : "Cancel") : hasClient ? (isAr ? "دعوة عضو أو عميل" : "Invite a member or client") : isAr ? "دعوة عضو" : "Invite a member"}
          </Button>
        )}
      </div>
      <TeamSection {...view} adding={adding && canGovern} onDone={() => setAdding(false)} />
      {/* Approvals and the client's notes side by side from 1024px (Stitch c25). */}
      <div className="grid grid-cols-1 gap-space-8 lg:grid-cols-2">
        <ApprovalSection ws={ws} canGovern={canGovern} canPropose={canEdit} isAr={isAr} />
        {hasClient && <SignOffSection ws={ws} canGovern={canGovern} isAr={isAr} />}
      </div>
    </div>
  );
}
