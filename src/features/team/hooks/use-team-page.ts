"use client";

import { useApp, useCurrentAccount } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { ACCOUNT_TYPES, accountTypeOf } from "@/constants/accountTypes";
import { billingCopy, editorSeats, hasPlan, useLimits, useUpgrade } from "@/features/billing";
import { capabilitiesOn } from "@/lib/data/access";
import type { TeamRole } from "@/types";
import { PAGE_SECTION } from "../constants";

/** The team page: who you are on this brand, and whether its editor seats are full. */
export function useTeamPage(slug: string) {
  const { state, myWorkspaces } = useApp();
  const account = useCurrentAccount();
  const page = useBrandPage(slug);
  const limits = useLimits(account);
  const upgrade = useUpgrade();
  if (!page) return null;
  const { workspace: ws, isAr } = page;

  const capabilities = capabilitiesOn(ws, state.session);
  const myRole: TeamRole = capabilities.role ?? "viewer";
  const { canGovern, canEdit } = capabilities;
  /*
   * Editor seats, by the owner's account type (constants/accountTypes.ts).
   * Only owners change the team, so the signed-in account is the owner here.
   * The server refuses the same thing; this says so before anyone tries.
   */
  const editorLimit = limits.editorsOn(ws);
  // Studio's seats are people across the account; Company's are per brand.
  const seated = limits.seatsAcrossAccount && editorLimit !== 0 ? myWorkspaces.filter((w) => w.ownerAccountId === ws.ownerAccountId) : [ws];
  const seats = editorSeats(seated, account?.email);
  const editorsFull = canGovern && editorLimit !== null && seats.size >= editorLimit;
  // Someone already editing another of the account's brands takes no new seat.
  const isSeated = (email: string) => limits.seatsAcrossAccount && Boolean(editorLimit) && seats.has(email.trim().toLowerCase());
  // The account type allows editors, but this brand has no plan (billing epic).
  // A free brand that is full (none, or Company Free's one) needs a plan for more.
  const editorsNeedPlan = editorsFull && limits.type.editors !== 0 && limits.freeBrands !== null && !hasPlan(ws.billing) && ws.billing?.plan !== "trial";
  const editorsFullNote = editorsNeedPlan
    ? limits.seatsAcrossAccount
      ? billingCopy(page.isAr).v52.accountReason.editor(ws.name)
      : billingCopy(page.isAr).reason.editor.body(ws.name)
    : editorLimit === 0
      ? page.isAr
        ? `حسابات ${ACCOUNT_TYPES[accountTypeOf(account)].arLabel} تعمل منفردة، فلا يمكنها إضافة محرّرين. أضف الأشخاص كمشاهدين أو عملاء.`
        : `${ACCOUNT_TYPES[accountTypeOf(account)].label} accounts work solo, so they can't add editors. Add people as a viewer or client.`
      : limits.seatsAcrossAccount
        ? billingCopy(page.isAr).v52.seatsFull
      : page.isAr
        ? `امتلأت مقاعد المحرّرين (${editorLimit}) في هذه العلامة. أضف الأشخاص كمشاهدين أو عملاء.`
        : `This brand has its ${editorLimit} editor seats filled. Add people as a viewer or client.`;

  return {
    shell: {
      workspace: ws,
      section: PAGE_SECTION.en,
      arSection: PAGE_SECTION.ar,
      width: "full" as const,
      column: "reading" as const,
    },
    view: {
      ws,
      isAr,
      myRole,
      canGovern,
      canEdit,
      editorsFull,
      editorsFullNote,
      isSeated,
      onUpgrade: editorsNeedPlan && myRole === "owner" ? () => upgrade.open({ ws, reason: "editor" }) : undefined,
    },
  };
}

export type TeamPageView = NonNullable<ReturnType<typeof useTeamPage>>["view"];
