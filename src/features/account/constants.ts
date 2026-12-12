import type { AccountTab } from "./types";

export const ACCOUNT_TABS: { key: AccountTab; label: string; arLabel: string; icon: string }[] = [
  { key: "profile", label: "Profile", arLabel: "الملف الشخصي", icon: "user" },
  { key: "billing", label: "Subscription", arLabel: "الاشتراك", icon: "credit-card" },
  { key: "organisation", label: "Organisation", arLabel: "المؤسسة", icon: "shield-alt" },
];

export const isAccountTab = (v: string | null): v is AccountTab => v === "profile" || v === "billing" || v === "organisation";

/**
 * SSO and the account audit log belong to the Enterprise plan, which isn't
 * sold at launch: hidden for every account until it is (12 Dec 2026). Set
 * NEXT_PUBLIC_ENTERPRISE="1" to show them again.
 */
export const SHOW_ENTERPRISE = process.env.NEXT_PUBLIC_ENTERPRISE === "1";
