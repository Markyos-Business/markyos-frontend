"use client";

import { HelpButton, type HelpScreen } from "@/features/helpcenter";
import { Breadcrumb, Button, Icon, TabIndicator, tabButtonId } from "@/components/ui";
import { useTabNavigation } from "@/components/ui";
import { NotificationBell } from "@/features/notifications";
import { AccountMenu } from "@/features/account";
import { SidebarMenuButton } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import type { Workspace } from "@/types";
import type { ReactNode } from "react";

type Bilingual = { en: string; ar: string };

export interface TopBarTab {
  key: string;
  label: string;
  arLabel: string;
  active: boolean;
  onSelect: () => void;
  empty?: boolean;
}

/** Brand breadcrumb, one global account menu, then page actions and sections. */
export function TopBar({ workspace, section, arSection, right, tabs, tabsRight, tabsId, panelId, help, column = "wide", title, intro, action, status }: {
  workspace: Workspace; section: string; arSection?: string; right?: ReactNode;
  /** Beside the breadcrumb: whether the page is saved (Stitch b8). */
  status?: ReactNode;
  /** The screen's ? button: opens the Help panel on its article (helpcenter help-map). */
  help?: HelpScreen;
  /** The page's heading when it says more than its name in the breadcrumb. */
  title?: Bilingual;
  /** One line under the title: what the page is for. */
  intro?: Bilingual;
  /** The page's main action, at the end of the title row. */
  action?: ReactNode;
  /** Which page column the title and tabs line up with. */
  column?: "reading" | "wide";
  tabs?: TopBarTab[]; tabsRight?: ReactNode; tabsId: string; panelId: string;
}) {
  const { uiLang } = useAppActions();
  const isAr = uiLang(workspace) === "ar";
  const pick = (text?: Bilingual) => text && (isAr ? text.ar : text.en);
  const columnClass = column === "wide" ? "mk-column-wide" : "mk-column";
  const active = tabs?.find(tab => tab.active)?.key ?? tabs?.[0]?.key ?? "";
  const { row, tabProps } = useTabNavigation({ tabs: tabs ?? [], active, onChange: key => tabs?.find(tab => tab.key === key)?.onSelect() });
  return (
    // One banner for the breadcrumb, the page actions and the section tabs, so
    // none of them sits outside a landmark.
    <header className="flex shrink-0 flex-col">
      <div className="mk-no-hover flex min-h-topbar flex-wrap shadow-rule-b items-center gap-ctl-row px-space-6 py-space-2 sm:px-space-8">
        <SidebarMenuButton />
        {/* Every brand page starts where the brands are, so the way back is always the first step. */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-space-4"><Breadcrumb label={isAr ? "مسار الصفحة" : "Breadcrumb"} items={[
          { label: isAr ? "البراندات" : "Brands", href: "/brands" },
          { label: workspace.name, href: `/w/${workspace.slug}/overview` },
          { label: isAr && arSection ? arSection : section },
        ]} />{status}</div>
        {/* Help and the bell: the same buttons, in the same place, on every
            brand page. Nabeeh floats in the bottom corner (NabeehLauncher);
            the account sits at the bottom of the brand sidebar. */}
        {right ? (
          <div className="flex flex-wrap items-center gap-ctl-row max-lg:order-last max-lg:w-full">{right}</div>
        ) : (
          <Button href={`/w/${workspace.slug}/settings`} variant="secondary" size="sm" className="max-md:hidden" icon={<Icon name="sliders" size={16} />}>
            {isAr ? "إعدادات المشروع" : "Project settings"}
          </Button>
        )}
        <HelpButton screen={help} />
        <NotificationBell isAr={isAr} />
        {/* The account, as a chip at the end (Stitch shell). */}
        <AccountMenu variant="chip" isAr={isAr} />
      </div>
      {/* The page title and what the page is for, above its tabs (Stitch c4, c10, c23); the open tab's own heading is an h2 below them. */}
      {!!tabs?.length && (
        <div className={`${columnClass} flex flex-wrap items-center justify-between gap-space-6 pb-space-8 pt-space-10`}>
          <div className="flex min-w-0 flex-col gap-space-1">
            <h1 className="text-h2 font-bold text-text sm:text-h1"><bdi>{pick(title) ?? (isAr && arSection ? arSection : section)}</bdi></h1>
            {intro && <p className="max-w-prose text-pretty text-body text-text-muted">{pick(intro)}</p>}
          </div>
          {action}
        </div>
      )}
      {!!tabs?.length && <div className={columnClass}><div className="flex flex-wrap items-center gap-ctl-row shadow-rule-b">
        {/* Wraps at every width: a sideways-scrolling row hid the later tabs
            (Visual identity has eight) off the edge on phones and tablets. */}
        <div ref={row} id={tabsId} role="tablist" aria-label={isAr && arSection ? arSection : section} aria-orientation="horizontal" className="mk-tabs mk-no-hover flex min-w-0 flex-1 flex-wrap items-end gap-x-space-6">
          {tabs.map(tab => <button /* button-audit-ignore: a tab in the page's tablist */ key={tab.key} type="button" role="tab" id={tabButtonId(tabsId, tab.key)}
            aria-selected={tab.active} aria-controls={panelId} data-tab-key={tab.key} {...tabProps(tab.key)} onClick={tab.onSelect}
            className={`relative isolate flex h-ctl-lg shrink-0 cursor-pointer items-center gap-space-3 whitespace-nowrap px-space-3 text-body font-semibold transition-colors ${tab.active ? "text-text" : "text-text-muted"}`}>
            {tab.active && <TabIndicator variant="underline" />}
            {isAr ? tab.arLabel : tab.label}
            {tab.empty && <span role="img" aria-label={isAr ? "لا يوجد محتوى بعد" : "Nothing here yet"} title={isAr ? "لا يوجد محتوى بعد" : "Nothing here yet"} className="size-1.5 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_var(--text-faint)]" />}
          </button>)}
        </div>
        {tabsRight}
      </div></div>}
    </header>
  );
}
