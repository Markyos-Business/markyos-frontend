"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp, useCurrentAccount } from "@/contexts/AppContext";
import { capabilitiesOn, roleOn } from "@/lib/data/access";
import { useBrandPage } from "@/contexts/pageGuards";
import { ACCOUNT_TYPES, accountTypeOf } from "@/constants/accountTypes";
import { useUrlTab } from "@/hooks/useUrlTab";
import type { TopBarTab } from "@/features/shell";
import { PAGE_SECTION } from "../constants";

const TABS = ["general", "activity", "billing"] as const;
export type SettingsTab = (typeof TABS)[number];
/** Billing is the owner's alone (billing epic 3.3); anyone else is on General. */
const SHARED_TABS: readonly SettingsTab[] = ["general", "activity"];

/** The settings page: the client link and the Activity tab (saved versions). */
export function useSettingsPage(slug: string) {
  const { state } = useApp();
  const page = useBrandPage(slug);
  const ws = page?.workspace;
  const account = useCurrentAccount();
  const { label: typeLabel } = ACCOUNT_TYPES[accountTypeOf(account)];
  const [origin, setOrigin] = useState("");
  const isOwner = ws ? roleOn(ws, state.session) === "owner" : false;
  // The demo has no plan, so nothing to show there.
  const hasBilling = isOwner && !ws?.isDemo;
  // PayPal sends a pack's buyer back to /settings?pack=…; the packs, which
  // record the payment, are on the plan tab, so that link opens there.
  // Kept for the visit: the address drops ?pack once the payment is recorded.
  const params = useSearchParams();
  const [backFromPack] = useState(() => params.has("pack"));
  const [tab, setTab] = useUrlTab<SettingsTab>(hasBilling ? TABS : SHARED_TABS, hasBilling && backFromPack ? "billing" : "general");

  useEffect(() => {
    // Reads the browser's origin to build the client link — not derivable
    // from React state, so this one-time sync is a legitimate effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  if (!page || !ws) return null;
  const capabilities = capabilitiesOn(ws, state.session);
  const tabs: TopBarTab[] = [
    { key: "general", label: "General, access and connections", arLabel: "العام والوصول والتكامل", active: tab === "general", onSelect: () => setTab("general") },
    // Saved versions and restoring one; it used to sit at the foot of Team & history.
    { key: "activity", label: "Versions and activity", arLabel: "سجل الإصدارات والنشاط", active: tab === "activity", onSelect: () => setTab("activity") },
    ...(hasBilling
      ? [{ key: "billing", label: "Plan and billing", arLabel: "خطة المشروع والفوترة", active: tab === "billing", onSelect: () => setTab("billing") }]
      : []),
  ];
  return {
    shell: { workspace: ws, section: PAGE_SECTION.en, arSection: PAGE_SECTION.ar,
      title: { en: `Project settings — \u2068${ws.name}\u2069`, ar: `إعدادات المشروع — \u2068${ws.name}\u2069` },
      intro: { en: "The brand's details, client access, the AI connector, private links and the plan.", ar: "تحكّم في بيانات العلامة، صلاحية وصول العميل، موصل الذكاء الاصطناعي، والروابط السرية، والخطة." }, width: "full" as const, column: "reading" as const, tabs },
    view: {
      ws, isAr: page.isAr, typeLabel, tab, isOwner,
      canGovern: capabilities.canGovern,
      canEdit: capabilities.canEdit,
      actorName: state.session?.name || state.session?.email || "You",
      clientLink: origin ? `${origin}/v/${ws.slug}` : `/v/${ws.slug}`,
    },
  };
}

export type SettingsView = NonNullable<ReturnType<typeof useSettingsPage>>["view"];
