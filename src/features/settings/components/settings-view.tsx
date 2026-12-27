import { AlertBanner } from "@/components/ui";
import { SHOW_CUSTOM_DOMAINS, SHOW_UNFINISHED_SETTINGS } from "../constants";
import type { SettingsView as SettingsViewProps } from "../hooks/use-settings-page";
import { BillingSection } from "./billing/billing-section";
import { AiConnectorSection } from "./connector/ai-connector-section";
import { SecretLinksSection } from "./connector/secret-links-section";
import { AiUsageSection } from "./usage/ai-usage-section";
import { PacksSection } from "./usage/packs-section";
import { BrandSection } from "./brand/brand-section";
import { ClientAccessSection } from "./access/client-access-section";
import { CustomDomainSection } from "./access/custom-domain-section";
import { DesignTokensSection } from "./design/design-tokens-section";
import { GuidelineDesignSection } from "./design/guideline-design-section";
import { SubdomainSection } from "./access/subdomain-section";
import { BadgeRow } from "./design/badge-row";
import { DeleteBrandSection } from "./brand/delete-brand-section";
import { DeleteDemoSection } from "./demo/delete-demo-section";
import { OwnerOnly } from "./owner-only";
import { VersionHistorySection } from "@/features/team";
import { BrandBillingTab } from "@/features/billing";

const COLUMN = "flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto mk-column mk-quiet-fields pb-24 pt-space-8";
/** Two cards to a row, the same height; one alone takes its half. */
const PAIR = "grid grid-cols-1 gap-space-6 empty:hidden lg:grid-cols-2";

/** A brand's settings, section by section. Keyed by brand so drafts start over on another brand. */
export function SettingsView({ ws, isAr, typeLabel, clientLink, canGovern, canEdit, actorName, tab, isOwner }: SettingsViewProps) {
  const locked = !canGovern;
  // The demo has no link, plan, packs or connector: its settings are the brand's own.
  const demo = !!ws.isDemo;
  if (tab === "billing" && isOwner) {
    return (
      <div key={ws.id} className={COLUMN}>
        <BrandBillingTab ws={ws} isAr={isAr}>
          <AiUsageSection ws={ws} isAr={isAr} />
          {/* Owners buy packs; the server refuses anyone else (pricing v5.2). */}
          <PacksSection ws={ws} isAr={isAr} />
        </BrandBillingTab>
      </div>
    );
  }
  if (tab === "activity") {
    return (
      <div key={ws.id} className={COLUMN}>
        <VersionHistorySection ws={ws} isAr={isAr} actorName={actorName} canEdit={canEdit} />
      </div>
    );
  }
  return (
    <div key={ws.id} className={COLUMN}>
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
      {/* The smaller sections two to a row (Stitch c26). */}
      <div className={PAIR}>
        {!demo && <OwnerOnly locked={locked}><ClientAccessSection ws={ws} clientLink={clientLink} isAr={isAr} /></OwnerOnly>}
        <GuidelineDesignSection ws={ws} isAr={isAr}>
          {!demo && <OwnerOnly locked={locked}><BadgeRow ws={ws} typeLabel={typeLabel} isAr={isAr} /></OwnerOnly>}
        </GuidelineDesignSection>
      </div>
      {/* Owners only: the server refuses anyone else, so nobody else sees it. */}
      {isOwner && !demo && !ws.companyFree && <AiConnectorSection ws={ws} isAr={isAr} />}
      <div className={PAIR}>
        {isOwner && !demo && !ws.companyFree && <SecretLinksSection ws={ws} isAr={isAr} />}
        {/* Design tokens (Figma) come with a paid plan or the trial (Notion plan limits, 12 Dec 2026). */}
        {ws.billing.plan !== "free" && <DesignTokensSection ws={ws} isAr={isAr} canGovern={canGovern} />}
        {SHOW_UNFINISHED_SETTINGS && <OwnerOnly locked={locked}><SubdomainSection ws={ws} isAr={isAr} /></OwnerOnly>}
        {/* Owners only: the server refuses anyone else (4 Dec 2026). */}
        {isOwner && !demo && SHOW_CUSTOM_DOMAINS && <CustomDomainSection ws={ws} isAr={isAr} />}
        {/* The owner has these on the plan tab; anyone else reads them here. */}
        {!isOwner && !demo && <BillingSection ws={ws} isAr={isAr} isOwner={isOwner} />}
      </div>
      {!isOwner && !demo && <AiUsageSection ws={ws} isAr={isAr} />}
      {isOwner && demo && <DeleteDemoSection ws={ws} isAr={isAr} />}
      {isOwner && !demo && <DeleteBrandSection ws={ws} isAr={isAr} />}
    </div>
  );
}
