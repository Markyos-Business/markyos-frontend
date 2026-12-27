import { AlertBanner, AppFooter, PageHeader } from "@/components/ui";
import { accountExperience } from "@/lib/data/accountExperience";
import { PAGE_SECTION, SHOW_CUSTOM_DOMAINS, SHOW_UNFINISHED_SETTINGS } from "../constants";
import type { SettingsView as SettingsViewProps } from "../hooks/use-settings-page";
import { BillingSection } from "./billing/billing-section";
import { AiConnectorSection } from "./connector/ai-connector-section";
import { AiUsageSection } from "./usage/ai-usage-section";
import { PacksSection } from "./usage/packs-section";
import { BrandSection } from "./brand/brand-section";
import { ClientAccessSection } from "./access/client-access-section";
import { CustomDomainSection } from "./access/custom-domain-section";
import { DesignTokensSection } from "./design/design-tokens-section";
import { GuidelineDesignSection } from "./design/guideline-design-section";
import { SubdomainSection } from "./access/subdomain-section";
import { WhiteLabelSection } from "./billing/white-label-section";
import { DeleteBrandSection } from "./brand/delete-brand-section";
import { DeleteDemoSection } from "./demo/delete-demo-section";
import { OwnerOnly } from "./owner-only";
import { VersionHistorySection } from "@/features/team";
import { BrandBillingTab } from "@/features/billing";

/** A brand's settings, section by section. Keyed by brand so drafts start over on another brand. */
export function SettingsView({ ws, isAr, typeLabel, clientLink, canGovern, canEdit, actorName, tab, isOwner }: SettingsViewProps) {
  const locked = !canGovern;
  // The demo has no link, plan, packs or connector: its settings are the brand's own.
  const demo = !!ws.isDemo;
  if (tab === "billing" && isOwner) {
    return (
      <div key={ws.id} className="flex min-h-0 max-w-[1240px] flex-1 flex-col gap-6 overflow-auto px-space-8 py-space-8">
        <BrandBillingTab ws={ws} isAr={isAr} />
        <AppFooter lang={isAr ? "ar" : "en"} className="mt-auto" />
      </div>
    );
  }
  if (tab === "activity") {
    return (
      <div key={ws.id} className="flex min-h-0 max-w-[1240px] flex-1 flex-col gap-6 overflow-auto px-space-8 py-space-8">
        <PageHeader
          title={isAr ? "النشاط" : "Activity"}
          description={isAr ? `النسخ المحفوظة من ${ws.name}، وكيف تعود إلى إحداها.` : `Saved versions of ${ws.name}, and how to go back to one.`}
        />
        <VersionHistorySection ws={ws} isAr={isAr} actorName={actorName} canEdit={canEdit} />
        <AppFooter lang={isAr ? "ar" : "en"} className="mt-auto" />
      </div>
    );
  }
  return (
    <div key={ws.id} className="flex min-h-0 max-w-[1240px] flex-1 flex-col gap-6 overflow-auto px-space-8 py-space-8">
      <PageHeader title={isAr ? PAGE_SECTION.ar : PAGE_SECTION.en} description={(() => {
            const words = accountExperience(ws.ownerAccountType ?? "studio", isAr ? "ar" : "en");
            return (SHOW_UNFINISHED_SETTINGS ? words.settingsIntroFull : words.settingsIntro).replace("{name}", ws.name);
          })()} />
      {locked && (
        <AlertBanner
          tone="info"
          message={
            isAr
              ? "الوصول والعلامة التجارية يغيّرها مالك العلامة فقط. يمكنك تعديل التصميم والرموز."
              : "Only the brand's owner can change access and branding. You can still change design and tokens."
          }
        />
      )}
      <BrandSection ws={ws} isAr={isAr} />
      {/* The smaller sections two to a row from 1024px (Stitch c26). */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      {!demo && <OwnerOnly locked={locked}><ClientAccessSection ws={ws} clientLink={clientLink} isAr={isAr} /></OwnerOnly>}
      <GuidelineDesignSection ws={ws} isAr={isAr} />
      {SHOW_UNFINISHED_SETTINGS && <OwnerOnly locked={locked}><SubdomainSection ws={ws} isAr={isAr} /></OwnerOnly>}
      {/* Owners only: the server refuses anyone else (4 Dec 2026). */}
      {isOwner && !demo && SHOW_CUSTOM_DOMAINS && <CustomDomainSection ws={ws} isAr={isAr} />}
      {!demo && <BillingSection ws={ws} isAr={isAr} isOwner={isOwner} />}
      {!demo && <AiUsageSection ws={ws} isAr={isAr} />}
      {/* Owners buy packs; the server refuses anyone else (pricing v5.2). */}
      {isOwner && !demo && <PacksSection ws={ws} isAr={isAr} />}
      {!demo && <OwnerOnly locked={locked}><WhiteLabelSection ws={ws} typeLabel={typeLabel} isAr={isAr} /></OwnerOnly>}
      {/* Design tokens (Figma) come with a paid plan or the trial (Notion plan limits, 12 Dec 2026). */}
      {ws.billing.plan !== "free" && <DesignTokensSection ws={ws} isAr={isAr} canGovern={canGovern} />}
      </div>
      {/* Owners only: the server refuses anyone else, so nobody else sees it. */}
      {isOwner && demo && <DeleteDemoSection ws={ws} isAr={isAr} />}
      {isOwner && !demo && !ws.companyFree && <AiConnectorSection ws={ws} isAr={isAr} />}
      {isOwner && !demo && <DeleteBrandSection ws={ws} isAr={isAr} />}
      <AppFooter lang={isAr ? "ar" : "en"} className="mt-auto" />
    </div>
  );
}
