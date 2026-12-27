"use client";

import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { ActionsDropdown, Button, EmptyHint, Icon, useDialog } from "@/components/ui";
import type { DepartmentView, Workspace } from "@/types";
import { resolveItem, type DeptItem } from "../../utils/resolve-item";
import { AddItemForm } from "./add-item-form";

type RelevantLinksCardProps = { ws: Workspace; view: DepartmentView; isAr: boolean };

/** The strategy and guideline pieces this department should read, pulled live. */
export function RelevantLinksCard({ ws, view, isAr }: RelevantLinksCardProps) {
  const { removeDeptItem } = useAppActions();
  const [adding, setAdding] = useState(false);
  return (
    <div className="flex flex-col gap-space-4 rounded-card border border-hairline bg-surface-0 p-space-6">
      <div className="flex items-center justify-between">
        <span className="text-h5 font-bold">{isAr ? "روابط ذات صلة" : "Relevant links"}</span>
        <Button variant="ghost" onClick={() => setAdding((v) => !v)} size="sm">
          {adding ? (isAr ? "إلغاء" : "Cancel") : isAr ? "+ إضافة" : "+ Add"}
        </Button>
      </div>
      <p className="-mt-2 text-caption text-text-muted">
        {isAr
          ? "لا شيء هنا نسخة؛ كل عنصر يُسحب مباشرة، فتعديل الاستراتيجية أو أي قسم يحدّث هذا تلقائيًا."
          : "Nothing here is a copy — every item is pulled live, so editing Strategy or a section updates this automatically."}
      </p>

      {adding && <AddItemForm ws={ws} view={view} isAr={isAr} onDone={() => setAdding(false)} />}

      {view.items.length === 0 ? (
        <EmptyHint>{isAr ? "لم يُختر شيء بعد." : "Nothing selected yet."}</EmptyHint>
      ) : (
        <div className="flex flex-col gap-2">
          {view.items.map((item) => (
            <LinkedItem key={item.id} ws={ws} item={item} isAr={isAr} onRemove={() => removeDeptItem(ws.id, view.id, item.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function LinkedItem({ ws, item, isAr, onRemove }: { ws: Workspace; item: DeptItem; isAr: boolean; onRemove: () => void }) {
  const { icon, title, body } = resolveItem(ws, item, isAr);
  const { confirm } = useDialog();
  const remove = async () => {
    const ok = await confirm({
      title: isAr ? `إزالة \u2068${title}\u2069؟` : `Remove ${title}?`,
      body: isAr ? "يُزال من هذا القسم فقط؛ الأصل في الاستراتيجية أو الدليل يبقى كما هو." : "It leaves this department only; the original in Strategy or the guideline stays as it is.",
      confirmLabel: isAr ? "إزالة" : "Remove",
      tone: "danger",
      isAr,
    });
    if (ok) onRemove();
  };
  return (
    <div className="flex items-start gap-ctl-row rounded-control border border-hairline p-space-5">
      <Icon name={icon} size={15} className="mt-0.5 shrink-0 text-accent-text" />
      <div className="min-w-0 flex-1">
        <div className="text-body font-semibold">{title}</div>
        <div className="text-caption text-text-muted">{body}</div>
        {item.relevanceNote && <div className="mt-1 text-caption text-text-faint">{isAr ? "السبب: " : "Why: "}{item.relevanceNote}</div>}
      </div>
      <ActionsDropdown
        iconOnly
        size="sm"
        label={isAr ? `إجراءات \u2068${title}\u2069` : `${title} actions`}
        items={[{ label: isAr ? "إزالة من القسم" : "Remove from department", icon: "trash", tone: "danger", onSelect: () => void remove() }]}
      />
    </div>
  );
}
