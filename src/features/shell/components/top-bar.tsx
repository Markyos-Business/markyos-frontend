"use client";

import { HelpButton, type HelpScreen } from "@/features/helpcenter";
import { Breadcrumb, TabIndicator, tabButtonId } from "@/components/ui";
import { useTabNavigation } from "@/components/ui";
import { NotificationBell } from "@/features/notifications";
import { AccountMenu } from "@/features/account";
import { SidebarMenuButton } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import type { Workspace } from "@/types";
import type { ReactNode } from "react";

export interface TopBarTab {
  key: string;
  label: string;
  arLabel: string;
  active: boolean;
  onSelect: () => void;
  empty?: boolean;
}

/** Brand breadcrumb, one global account menu, then page actions and sections. */
export function TopBar({ workspace, section, arSection, right, tabs, tabsRight, tabsId, panelId, help }: {
  workspace: Workspace; section: string; arSection?: string; right?: ReactNode;
  /** The screen's ? button: opens the Help panel on its article (helpcenter help-map). */
  help?: HelpScreen;
  tabs?: TopBarTab[]; tabsRight?: ReactNode; tabsId: string; panelId: string;
}) {
  const { uiLang } = useAppActions();
  const isAr = uiLang(workspace) === "ar";
  const active = tabs?.find(tab => tab.active)?.key ?? tabs?.[0]?.key ?? "";
  const { row, tabProps } = useTabNavigation({ tabs: tabs ?? [], active, onChange: key => tabs?.find(tab => tab.key === key)?.onSelect() });
  return (
    // One banner for the breadcrumb, the page actions and the section tabs, so
    // none of them sits outside a landmark.
    // A hairline under the whole header (Stitch shell): the top bar sits at the top of the page's frame.
    <header className="flex shrink-0 flex-col shadow-rule-b">
      <div className="mk-no-hover flex min-h-topbar items-center gap-ctl-row px-space-6 py-space-3 sm:px-space-8">
        <SidebarMenuButton />
        {/* Every brand page starts where the brands are, so the way back is always the first step. */}
        <Breadcrumb className="flex-1" label={isAr ? "مسار الصفحة" : "Breadcrumb"} items={[
          { label: isAr ? "العلامات" : "Brands", href: "/brands" },
          { label: workspace.name, href: `/w/${workspace.slug}/overview` },
          { label: isAr && arSection ? arSection : section },
        ]} />
        {/* Help and the bell: the same buttons, in the same place, on every
            brand page. Nabeeh floats in the bottom corner (NabeehLauncher);
            the account sits at the bottom of the brand sidebar. */}
        <HelpButton screen={help} />
        <NotificationBell isAr={isAr} />
        {/* The account, as a chip at the end (Stitch shell). */}
        <AccountMenu variant="chip" isAr={isAr} />
      </div>
      {right && <div className="flex flex-wrap items-center gap-ctl-row px-space-6 pb-space-5 *:flex-wrap sm:px-space-8">{right}</div>}
      {/* The page title sits above its tabs (Stitch c10, c23, c26); the open tab's own heading is an h2 below them. */}
      {!!tabs?.length && <h1 className="px-space-6 pb-space-2 pt-space-6 text-h2 font-bold text-text sm:px-space-8 sm:text-h1"><bdi>{isAr && arSection ? arSection : section}</bdi></h1>}
      {!!tabs?.length && <div className="flex flex-wrap items-center gap-ctl-row px-space-6 sm:px-space-8">
        {/* Wraps at every width: a sideways-scrolling row hid the later tabs
            (Visual identity has eight) off the edge on phones and tablets. */}
        <div ref={row} id={tabsId} role="tablist" aria-label={isAr && arSection ? arSection : section} aria-orientation="horizontal" className="mk-tabs mk-no-hover flex min-w-0 flex-1 flex-wrap items-end gap-space-6">
          {tabs.map(tab => <button /* button-audit-ignore: a tab in the page's tablist */ key={tab.key} type="button" role="tab" id={tabButtonId(tabsId, tab.key)}
            aria-selected={tab.active} aria-controls={panelId} data-tab-key={tab.key} {...tabProps(tab.key)} onClick={tab.onSelect}
            className={`relative isolate flex h-ctl-lg shrink-0 cursor-pointer items-center gap-space-3 whitespace-nowrap px-space-1 text-body transition-colors ${tab.active ? "font-semibold text-text" : "font-medium text-text-muted"}`}>
            {tab.active && <TabIndicator variant="underline" />}
            {isAr ? tab.arLabel : tab.label}
            {tab.empty && <span role="img" aria-label={isAr ? "لا يوجد محتوى بعد" : "Nothing here yet"} title={isAr ? "لا يوجد محتوى بعد" : "Nothing here yet"} className="size-1.5 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_var(--text-faint)]" />}
          </button>)}
        </div>
        {tabsRight}
      </div>}
    </header>
  );
}
