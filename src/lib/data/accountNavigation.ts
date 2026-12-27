import type { AccountType } from "@/types";
import { accountCapabilities } from "./accountExperience";

/**
 * Available navigation follows the account and configured build capabilities.
 * A reviewer (client on every brand they're on) gets their brands: People,
 * Questionnaires and Board are the studio's tools. Notifications are the
 * bell in the header (a drawer with "See all"), not a nav item.
 */
export function accountNavigation(type: AccountType, apiEnabled: boolean, reviewer = false) {
  if (reviewer) {
    return [
      { href: "/brands", label: "Brands", arLabel: "العلامات التجارية", icon: "shapes" },
    ];
  }
  return [
    { href: "/brands", label: "Brands", arLabel: "العلامات التجارية", icon: "shapes" },
    { href: "/people", label: "People", arLabel: "الأشخاص", icon: "users" },
    // A company's one questionnaire (Leadership alignment) is on its brand's sidebar.
    ...(apiEnabled && accountCapabilities(type).discovery ? [{ href: "/forms", label: "Questionnaires", arLabel: "الاستبيانات", icon: "clipboard-list" }] : []),
    ...(accountCapabilities(type).board ? [{ href: "/studio/board", label: "Board", arLabel: "لوحة المتابعة", icon: "th-large" }] : []),
  ];
}
