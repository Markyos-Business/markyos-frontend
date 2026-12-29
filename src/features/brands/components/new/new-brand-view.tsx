"use client";

import { AppFooter, Button, Icon, MarkyosLogo, PageHeader, PageTitleContext, TabPanel, Tabs, useTabIds } from "@/components/ui";
import { AccountMenu } from "@/features/account";
import { START_TABS } from "../../constants";
import type { NewBrandView as NewBrandViewProps } from "../../hooks/new/use-new-brand-page";
import { ImportDropZone } from "../import/import-drop-zone";
import { ImportProgress } from "../import/import-progress";
import { ImportReview } from "../import/import-review";
import { ScratchForm } from "./scratch-form";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";

/** Creating a brand: the bare chrome, the two ways to start, and the one in use. */
export function NewBrandView({ mode, onMode, onLogout, scratch, importer }: NewBrandViewProps) {
  const tabIds = useTabIds();
  const { isAr } = useInterfaceLang();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <div className="flex min-h-screen flex-col bg-surface-0">
      <div className="flex h-14 shrink-0 items-center justify-between gap-space-4 px-space-6 shadow-rule-b sm:px-space-8">
        {/* A way back that isn't logging out. */}
        <div className="flex min-w-0 items-center gap-ctl-row">
          <MarkyosLogo variant="lockup" className="h-6" isAr={isAr} />
          <Button href="/brands" variant="ghost" size="sm" icon={<Icon name="arrow-left" size={16} />} aria-label={t("All brands", "كل البراندات")}>
            {/* On a phone the arrow alone: the words ran into Log out. */}
            <span className="hidden sm:inline">{t("All brands", "كل البراندات")}</span>
          </Button>
        </div>
        <div className="flex items-center gap-ctl-row">
          <Button variant="ghost" size="sm" onClick={onLogout} className="max-sm:hidden">
            {t("Log out", "تسجيل الخروج")}
          </Button>
          <AccountMenu variant="chip" isAr={isAr} />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-space-8 py-12">
        {/* The title first, then the two ways to start (Stitch b2). */}
        <PageHeader eyebrow={<span className="font-mono font-medium text-text-faint"><span dir="ltr">01</span> / {t("New brand", "براند جديد")}</span>} title={scratch.title} description={scratch.description} className="mb-space-10" />
        <Tabs {...tabIds}
          variant="underline"
          label={t("How to start", "طريقة البدء")}
          className="mk-tabs-flush mb-space-8 w-full shadow-rule-b"
          tabs={START_TABS.map((tab) => ({ key: tab.key, label: isAr ? tab.arLabel : tab.label }))}
          active={mode}
          onChange={onMode}
        />

        <TabPanel id={tabIds.panelId} tabsId={tabIds.id} active={mode}>
        {/* The import steps have headings of their own: h2s under the page title. */}
        <PageTitleContext value={scratch.title}>
        {mode === "scratch" ? (
          <ScratchForm {...scratch} />
        ) : importer.stage === "idle" ? (
          <ImportDropZone onFile={importer.onFile} />
        ) : importer.stage === "extracting" ? (
          <ImportProgress fileName={importer.fileName} progress={importer.progress} />
        ) : importer.review ? (
          <ImportReview {...importer.review} />
        ) : null}
        </PageTitleContext>
        </TabPanel>
      </div>
      <AppFooter lang={isAr ? "ar" : "en"} />
    </div>
  );
}
