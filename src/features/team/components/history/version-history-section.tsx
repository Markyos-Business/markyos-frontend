"use client";

import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { ActionsDropdown, Button, EmptyHint, Row, Section, useDialog, useToast } from "@/components/ui";
import { InputField } from "@/components/ui";
import { formatRelative } from "@/lib/utils";
import type { Workspace } from "@/types";

type VersionHistorySectionProps = {
  ws: Workspace;
  isAr: boolean;
  actorName: string;
  canEdit: boolean;
};

/** Saved versions of the brand's colours and type, and restoring one. */
export function VersionHistorySection({ ws, isAr, actorName, canEdit }: VersionHistorySectionProps) {
  const { saveVersionSnapshot, restoreVersion } = useAppActions();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [label, setLabel] = useState("");
  const [naming, setNaming] = useState(false);
  const t = (en: string, ar: string) => (isAr ? ar : en);

  function save() {
    if (!canEdit) return;
    saveVersionSnapshot(ws.id, label.trim() || t("Untitled version", "إصدار بلا عنوان"), actorName);
    setLabel("");
    setNaming(false);
    showToast(t("Version saved.", "حُفظ الإصدار."), "success");
  }

  // Restoring overwrites the live brand. It was a single click next to a list
  // of dates — the easiest way to lose an afternoon's work by aiming one row off.
  async function restore(v: Workspace["versionHistory"][number]) {
    if (!canEdit) return;
    const ok = await confirm({
      title: isAr ? `استعادة "${v.label}"؟` : `Restore "${v.label}"?`,
      body: isAr
        ? `يستبدل هذا ألوان العلامة وخطوطها الحالية بالمحفوظة ${formatRelative(v.createdAt)}. احفظ الحالة الحالية كإصدار أولًا إن أردت طريقًا للعودة.`
        : `This replaces the brand's current colours and type with the ones saved ${formatRelative(v.createdAt)}. Save the current state as a version first if you want a way back.`,
      confirmLabel: t("Restore", "استعادة"),
      tone: "danger",
      isAr,
    });
    if (!ok) return;
    restoreVersion(ws.id, v.id);
    showToast(isAr ? `استُعيد "${v.label}".` : `Restored "${v.label}".`, "success");
  }

  return (
    <Section
      title={t("Version history", "سجل الإصدارات")}
      hint={t("Save the brand's colours and type at any moment, and restore them when you need to.", "احفظ نسخة من ألوان العلامة وخطوطها في أي لحظة، واستعدها عند الحاجة.")}
      right={canEdit && <Button variant={naming ? "secondary" : "primary"} aria-expanded={naming} onClick={() => setNaming((n) => !n)}>{naming ? t("Cancel", "إلغاء") : t("Save current as version", "حفظ الحالة الحالية كإصدار")}</Button>}
    >
      {canEdit && naming && <div className="flex items-end gap-ctl-row">
        <InputField
          value={label}
          dir="auto"
          autoFocus
          onChange={(e) => setLabel(e.target.value)}
          aria-label={t("Label for this saved version", "عنوان هذا الإصدار المحفوظ")}
          placeholder={t("Label this version — e.g. Before campaign refresh", "سمِّ هذا الإصدار، مثل: قبل تحديث الحملة")}
          className="flex-1"
        />
        <Button variant="primary" onClick={save}>{t("Save version", "حفظ الإصدار")}</Button>
      </div>}
      {ws.versionHistory.length === 0 ? (
        <EmptyHint>{canEdit ? t("No saved versions yet — save one before a risky edit so it's easy to undo.", "لا إصدارات محفوظة بعد. احفظ واحدًا قبل أي تعديل خطِر ليسهل التراجع.") : t("No saved versions yet.", "لا إصدارات محفوظة بعد.")}</EmptyHint>
      ) : (
        <div className="divide-y divide-hairline">
          {ws.versionHistory.map((v) => (
            <div key={v.id} className="py-space-6 first:pt-0 last:pb-0">
              <Row
                label={v.label}
                hint={`${formatRelative(v.createdAt, undefined, isAr ? "ar" : "en")} · ${t("by", "بواسطة")} ${v.createdBy} · ${v.colors.length} ${isAr ? "ألوان" : "colours"}`}
                right={
                  canEdit && (
                    <ActionsDropdown
                      iconOnly
                      size="sm"
                      label={t(`${v.label} actions`, `إجراءات ${v.label}`)}
                      items={[{ label: t("Restore", "استعادة"), icon: "history", tone: "warning", onSelect: () => void restore(v) }]}
                    />
                  )
                }
              />
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}
