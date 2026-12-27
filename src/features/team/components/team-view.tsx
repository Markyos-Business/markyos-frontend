"use client";

import { useState } from "react";
import { AppFooter, Badge, Button, Icon, PageHeader } from "@/components/ui";
import type { TeamPageView } from "../hooks/use-team-page";
import { PAGE_SECTION, ROLE_LABELS, ROLE_TONE } from "../constants";
import { ApprovalSection } from "./approvals/approval-section";
import { TeamSection } from "./members/team-section";
import { SignOffSection } from "./sign-off/sign-off-section";
import { demoOff } from "@/lib/data/demo";
import { accountCapabilities } from "@/lib/data/accountExperience";

/** A brand's people, its client sign-off and its approval queue. Saved versions are on Settings → Activity. */
export function TeamView(view: TeamPageView) {
  const { ws, isAr, myRole, canGovern, canEdit } = view;
  const [adding, setAdding] = useState(false);
  return (
    <div className="flex min-h-0 max-w-[1240px] flex-1 flex-col gap-6 overflow-auto px-space-8 py-space-8">
      <PageHeader title={isAr ? PAGE_SECTION.ar : PAGE_SECTION.en} description={<>{isAr
            ? "من يستطيع تغيير ماذا، ومن اعتمده. دورك في هذه العلامة:"
            : "Who can change what, and who approved it. You're signed in on this brand as"}{" "}
          <Badge tone={ROLE_TONE[myRole]}>{ROLE_LABELS[myRole][isAr ? "ar" : "en"]}</Badge></>}
        actions={canGovern && (
          <Button variant={adding ? "secondary" : "primary"} icon={adding ? undefined : <Icon name="user-plus" size={18} />} aria-expanded={adding} disabledReason={demoOff(ws, isAr)} onClick={() => setAdding((v) => !v)}>
            {adding ? (isAr ? "إلغاء" : "Cancel") : isAr ? "دعوة" : "Invite"}
          </Button>
        )} />
      <TeamSection {...view} adding={adding && canGovern} onDone={() => setAdding(false)} />
      {/* Client sign-off is a builder's step; a company brand has none (plan limits v5.2). */}
      {/* Sign-off and approvals side by side from 1024px (Stitch c25). */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {accountCapabilities(ws.ownerAccountType ?? "studio").clientRole && <SignOffSection ws={ws} canGovern={canGovern} isAr={isAr} />}
        <ApprovalSection ws={ws} canGovern={canGovern} canPropose={canEdit} isAr={isAr} />
      </div>
      <AppFooter lang={isAr ? "ar" : "en"} className="mt-auto" />
    </div>
  );
}
