"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionsDropdown, Modal } from "@/components/ui";
import { SegmentedToggle } from "@/components/ui";
import { accountCapabilities } from "@/lib/data/accountExperience";
import type { StrategyPageState } from "../../hooks/use-strategy-page";
import { ShareStrategy } from "./share-strategy";
import { TranslateStrategy } from "../translate/translate-strategy";

/**
 * The top bar's strategy actions. Share and the edit/read switch stay in
 * view; filling the other language and importing a file sit in one menu, so
 * the bar is one row on a phone.
 */
export function StrategyActions({ ws, isAr, mode, canEdit, onMode, onImport }: StrategyPageState["actions"]) {
  const [translating, setTranslating] = useState(false);
  const router = useRouter();
  if (!canEdit) return null;
  // Nabeeh's interview about what's missing: a company's own brand (its onboarding, 1 Dec 2026).
  const interview = accountCapabilities(ws.ownerAccountType ?? "studio").companyAi && !ws.isDemo;
  return (
    <div className="flex items-center gap-ctl-row">
      {/* While reading, the client link sits on the page itself, beside the title (Stitch c8). */}
      {mode === "edit" && <ShareStrategy ws={ws} isAr={isAr} label={isAr ? "مشاركة" : "Share"} />}
      <SegmentedToggle
        label={isAr ? "وضع العرض" : "Mode"}
        off={{ label: isAr ? "تعديل" : "Edit" }}
        on={{ label: isAr ? "قراءة" : "Read" }}
        value={mode === "read"}
        onChange={(read) => onMode(read ? "read" : "edit")}
      />
      <ActionsDropdown
        size="sm"
        label={isAr ? "المزيد" : "More"}
        title={isAr ? "إجراءات الاستراتيجية" : "Strategy actions"}
        align="end"
        items={[
          { label: isAr ? "تعبئة لغة أخرى" : "Fill another language", icon: "language", onSelect: () => setTranslating(true) },
          { label: isAr ? "املأ من ملف" : "Fill from a file", icon: "upload", onSelect: onImport },
          ...(interview ? [{ label: isAr ? "أجب عن أسئلة نبيه" : "Answer Nabeeh's questions", icon: "forum", onSelect: () => router.push(`/w/${ws.slug}/strategy-setup?source=interview`) }] : []),
        ]}
      />
      {translating && (
        <Modal size="md" onClose={() => setTranslating(false)} title={isAr ? "تعبئة لغة أخرى" : "Fill another language"}>
          <div className="flex flex-col gap-space-3">
            <TranslateStrategy ws={ws} direction="ar-en" isAr={isAr} />
            <TranslateStrategy ws={ws} direction="en-ar" isAr={isAr} />
          </div>
        </Modal>
      )}
    </div>
  );
}
