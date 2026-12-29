"use client";

import { Button, EmptyState, Icon, TabPanel, Tabs, useTabIds, PageHeader } from "@/components/ui";
import { ImportStrategyModal, type StrategyProposal } from "@/features/strategy";
import type { Draft, Workspace } from "@/types";
import type { DraftsTab } from "../hooks/use-drafts-page";
import { DraftCard } from "./draft-card";

type DraftsViewProps = {
  isAr: boolean;
  tab: DraftsTab;
  onTab: (tab: DraftsTab) => void;
  pending: Draft[];
  decided: Draft[];
  shown: Draft[];
  onAccept: (d: Draft) => void;
  onReject: (d: Draft) => void;
  /** Where proposals come from, offered when the queue is empty. */
  /** Null on a company brand, which has no Discovery. */
  discoveryHref: string | null;
  workspace: Workspace;
  /** An AI Connector's Strategy proposal being reviewed. */
  reviewing: { draft: Draft; proposal: StrategyProposal } | null;
  onReviewClose: () => void;
  onReviewed: () => Promise<void>;
};

/** The queue: what's waiting, what's decided, one card each. */
export function DraftsView({ isAr, tab, onTab, pending, decided, shown, onAccept, onReject, discoveryHref, workspace, reviewing, onReviewClose, onReviewed }: DraftsViewProps) {
  const tabIds = useTabIds();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto mk-column pb-24 pt-space-10">
      <PageHeader title={isAr ? "المسودات" : "Drafts"} description={t(
            "What AI and imports propose, waiting for your review. Nothing is added to the brand until you approve it.",
            "مخرجات الذكاء الاصطناعي والاستيراد بانتظار مراجعتك. لا يُضاف أي مقترح للعلامة إلا بعد اعتماده."
          )} actions={discoveryHref && <Button variant="secondary" href={discoveryHref} icon={<Icon name="quiz" size={16} />}>{t("Open Discovery", "فتح الاكتشاف")}</Button>} />

      <Tabs {...tabIds}
        variant="underline"
        className="shadow-rule-b"
        label={isAr ? "المسودات" : "Drafts"}
        active={tab}
        onChange={onTab}
        tabs={[
          { key: "pending", label: `${t("Waiting for review", "بانتظار المراجعة")} (${pending.length})` },
          { key: "decided", label: `${t("Decided", "تم البت فيها")} (${decided.length})` },
        ]}
      />

      <TabPanel id={tabIds.panelId} tabsId={tabIds.id} active={tab}>
      {shown.length === 0 ? (
        tab === "pending" ? (
          <EmptyState
            icon="inbox"
            title={t("Nothing to review.", "لا شيء للمراجعة.")}
            description={
              discoveryHref
                ? t("Send a discovery questionnaire, or import a document, and what it proposes lands here.", "أرسل استبيان استكشاف أو استورد مستندًا، وسيصل ما يقترحه إلى هنا.")
                : t("Import a document, or use the AI tools, and what they propose lands here.", "استورد مستندًا أو استخدم أدوات الذكاء الاصطناعي، وسيصل ما تقترحه إلى هنا.")
            }
                      />
        ) : (
          <EmptyState
            icon="check-circle"
            title={t("Nothing decided yet.", "لم يُحسم شيء بعد.")}
            description={t("Drafts you accept or reject are kept here, with their reasoning.", "تُحفظ هنا المسودات التي تقبلها أو ترفضها، مع مبرراتها.")}
          />
        )
      ) : (
        <div className="flex flex-col gap-space-6">
          {shown.map((d) => (
            <DraftCard key={d.id} draft={d} isAr={isAr} onAccept={onAccept} onReject={onReject} strategyHref={`/w/${workspace.slug}/strategy`} />
          ))}
        </div>
      )}
      </TabPanel>
      {reviewing && (
        <ImportStrategyModal
          ws={workspace}
          onClose={onReviewClose}
          source={{ kind: "proposal", proposal: reviewing.proposal, fileName: reviewing.proposal.fileName || (isAr ? "المستند" : "the document") }}
          onApplied={onReviewed}
        />
      )}
    </div>
  );
}
