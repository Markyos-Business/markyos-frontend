"use client";

import { BetaNotice } from "./beta-notice";
import { TrialBar } from "./trial-bar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useApp, useCurrentAccount } from "@/contexts/AppContext";
import { isReviewerOnly } from "@/lib/data/access";
import { useDocumentLang, useInterfaceLang } from "@/contexts/useInterfaceLang";
import { accountTypeOf } from "@/constants/accountTypes";
import { accountNavigation } from "@/lib/data/accountNavigation";
import { API_ENABLED } from "@/lib/api/client";
import { AccountMenu } from "@/features/account";
import { NotificationBell } from "@/features/notifications";
import { OnboardingLayer } from "@/features/onboarding";
import { MarkyosLogo } from "@/components/ui";

/** The same location and way back on every account-level page. */
export function AccountHeader({ search }: { search?: ReactNode }) {
  const { isAr, lang, settled } = useInterfaceLang();
  // Every account-level page has this header, so <html> follows the reader's
  // language here; the brands home had no other guard that set it.
  useDocumentLang(lang, settled);
  const account = useCurrentAccount();
  const pathname = usePathname();
  const { state, myWorkspaces } = useApp();
  const links = accountNavigation(accountTypeOf(account), API_ENABLED, isReviewerOnly(myWorkspaces, state.session));
  // A white bar with a hairline (Stitch b1): the lockup, the account's pages
  // as tabs (the current one a grey fill), then the bell and the account chip.
  return <><header className="mk-no-hover shrink-0 bg-surface-0 shadow-rule-b"><div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center gap-space-6 px-space-6 py-space-3 sm:gap-space-10 sm:px-space-8">
    <Link /* button-audit-ignore: the lockup linking home */ href="/brands" aria-label={isAr ? "البراندات" : "Brands"} className="mk-tap mk-shaped shrink-0 rounded-control"><MarkyosLogo variant="lockup" className="h-7" isAr={isAr} /></Link>
    <nav aria-label={isAr ? "تنقل الحساب" : "Account navigation"} className="hidden min-w-0 flex-1 flex-wrap items-center gap-space-2 md:flex">
      {links.map(link => <Link /* button-audit-ignore: a link in the account navigation */ key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}
        className={`mk-tap flex h-9 items-center rounded-control px-space-6 text-body font-semibold ${pathname === link.href || pathname?.startsWith(`${link.href}/`) ? "bg-canvas text-text" : "text-text-muted"}`}>{isAr ? link.arLabel : link.label}</Link>)}
    </nav>
    {/* Shrinks on a phone instead of pushing the bell and avatar to a second row (it did in Arabic). */}
    {search && <div className="ms-auto min-w-0 max-w-48 flex-1 sm:w-48 sm:flex-none">{search}</div>}
    <div className={`flex items-center gap-space-3 ${search ? "" : "ms-auto"}`}><NotificationBell isAr={isAr} /><AccountMenu variant="chip" isAr={isAr} phoneLinks={links} /></div>
  </div></header><BetaNotice /><TrialBar />{API_ENABLED && <OnboardingLayer />}</>;
}
