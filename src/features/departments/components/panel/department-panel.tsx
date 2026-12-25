"use client";

import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { Switch } from "@/components/ui";
import { accountExperience } from "@/lib/data/accountExperience";
import type { Workspace } from "@/types";
import { DepartmentHeader } from "./department-header";
import { GuidelineContentCard } from "./guideline-content-card";
import { ImportInstructionsModal } from "../instructions/import-instructions-modal";
import { InstructionEditor } from "../instructions/instruction-editor";
import { RelevantLinksCard } from "./relevant-links-card";

/** Editing one department: its name, whether it is published, its instructions, guideline and links. */
export function DepartmentPanel({ ws, viewId }: { ws: Workspace; viewId: string }) {
  const { setDeptPublish, uiLang } = useAppActions();
  const [importOpen, setImportOpen] = useState(false);
  const view = ws.departmentViews.find((d) => d.id === viewId);
  if (!view) return null;
  const isAr = uiLang(ws) === "ar";
  const words = accountExperience(ws.ownerAccountType ?? "studio", isAr ? "ar" : "en");
  const publishLabel = isAr ? "انشر في موقع الدليل" : "Publish to the guideline site";

  return (
    <div className="flex flex-col gap-5">
      <DepartmentHeader ws={ws} view={view} isAr={isAr} />

      {/* Whether this page reaches the client-facing site. A department page is
          often internal, so publishing is a decision rather than a default
          consequence of writing one. */}
      <div className="flex items-center gap-space-5 rounded-card border border-hairline bg-surface-0 px-space-6 py-space-5">
        <div className="min-w-0 flex-1">
          <div className="text-body font-semibold">{publishLabel}</div>
          <div className="mt-space-1 text-caption text-text-muted">
            {view.publishToSite ? words.departmentPublished : words.departmentInternal}
          </div>
        </div>
        <Switch label={publishLabel} checked={view.publishToSite} onToggle={() => setDeptPublish(ws.id, view.id, !view.publishToSite)} />
      </div>

      <InstructionEditor ws={ws} view={view} onImport={() => setImportOpen(true)} />
      {importOpen && <ImportInstructionsModal ws={ws} view={view} onClose={() => setImportOpen(false)} />}

      <GuidelineContentCard ws={ws} view={view} isAr={isAr} />
      <RelevantLinksCard ws={ws} view={view} isAr={isAr} />
    </div>
  );
}
