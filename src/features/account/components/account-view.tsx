"use client";

import { useRouter } from "next/navigation";
import { AppSidebar, AppTopBar, Avatar, Breadcrumb, PageHeader, TabPanel, Tabs, useTabIds } from "@/components/ui";
import { useApp, useCurrentAccount } from "@/contexts/AppContext";
import { ACCOUNT_TYPES, accountTypeOf } from "@/constants/accountTypes";
import { initialsFor } from "@/lib/utils";
import { AppLayout, PageContainer } from "@/features/shell";
import { ACCOUNT_TABS, SHOW_ENTERPRISE } from "../constants";
import { useAccountPage } from "../hooks/use-account-page";
import { useAccountLang } from "../hooks/shared/use-account-lang";
import { BillingPanel } from "./billing/billing-panel";
import { AccountMenu } from "./menu/account-menu";
import { AuditLogSection } from "./organisation/audit-log-section";
import { OrganisationSection } from "./organisation/organisation-section";
import { SsoSection } from "./organisation/sso-section";
import { UsageSection } from "./organisation/usage-section";
import { ProfilePanel } from "./profile/profile-panel";

/**
 * The account (Stitch b12–b14): an area of its own inside the app's frame,
 * with the person in the sidebar's box, the three sections as rows and tabs,
 * and the way back to the brands.
 */
export function AccountView() {
  const tabIds = useTabIds();
  const page = useAccountPage();
  const { t, isAr } = useAccountLang();
  const { logout } = useApp();
  const account = useCurrentAccount();
  const router = useRouter();
  if (!page || !account) return null;
  const pick = (item: { label: string; arLabel: string }) => (isAr ? item.arLabel : item.label);
  const type = ACCOUNT_TYPES[accountTypeOf(account)];
  const area = t("Account settings", "إعدادات الحساب");
  const current = ACCOUNT_TABS.find((tab) => tab.key === page.tab) ?? ACCOUNT_TABS[0];

  return (
    <AppLayout
      dir={isAr ? "rtl" : "ltr"}
      sidebar={
        <AppSidebar
          label={t("Account", "الحساب")}
          title={account.name || account.email}
          titleHref="/account"
          person
          avatar={<Avatar initials={initialsFor(account.name || account.email)} src={account.avatarUrl} size={28} tone="accent" />}
          subtitle={account.accountType ? (isAr ? `حساب ${type.arLabel}` : `${type.label} account`) : undefined}
          subtitleShown
          back={{ href: "/brands", label: t("Back to your brands", "العودة إلى العلامات") }}
          storageKey="markyos:ui:account-sidebar"
          isAr={isAr}
          headings
          sections={[
            { key: "account", label: area, items: ACCOUNT_TABS.map((tab) => ({ key: tab.key, label: pick(tab), icon: tab.icon, href: `/account?tab=${tab.key}`, active: tab.key === page.tab })) },
            {
              key: "projects",
              label: t("Projects", "المشاريع"),
              items: [
                { key: "brands", label: t("All brands", "كل العلامات التجارية"), icon: "th-large", href: "/brands" },
                // The first brands' own settings, one step away.
                ...page.workspaces.slice(0, 3).map((w) => ({ key: w.id, label: t(`${w.name} settings`, `إعدادات \u2068${w.name}\u2069`), icon: "sliders", href: `/w/${w.slug}/settings` })),
              ],
            },
          ]}
          footer={[{ key: "logout", label: t("Log out", "تسجيل الخروج"), icon: "sign-out-alt", href: "/login", tone: "danger", onSelect: () => { logout(); router.replace("/login"); } }]}
        />
      }
      topbar={
        <AppTopBar
          title={<Breadcrumb items={[{ label: t("Brands", "العلامات"), href: "/brands" }, { label: area }, { label: pick(current) }]} />}
          right={<AccountMenu variant="chip" isAr={isAr} />}
        />
      }
    >
      <PageContainer spaced width="narrow" footer={false}>
        <div className="flex flex-col gap-space-6">
          <PageHeader title={`${area} — ${pick(current)}`} description={isAr ? current.arIntro : current.intro} />
          <Tabs {...tabIds} variant="underline" className="mk-tabs-page shadow-rule-b" label={t("Account", "الحساب")} tabs={ACCOUNT_TABS.map((tab) => ({ key: tab.key, label: pick(tab) }))} active={page.tab} onChange={page.onTab} />
        </div>

        <TabPanel key={page.tab} id={tabIds.panelId} tabsId={tabIds.id} active={page.tab} className="flex flex-col gap-space-8">
          {page.tab === "profile" && <ProfilePanel />}
          {page.tab === "billing" && <BillingPanel workspaces={page.workspaces} />}
          {page.tab === "organisation" && (
            <>
              <OrganisationSection account={account} />
              <UsageSection {...page.usage} />
              {/* Enterprise only, and Enterprise isn't sold yet. */}
              {SHOW_ENTERPRISE && <SsoSection />}
              {SHOW_ENTERPRISE && <AuditLogSection {...page.audit} />}
            </>
          )}
        </TabPanel>
      </PageContainer>
    </AppLayout>
  );
}
