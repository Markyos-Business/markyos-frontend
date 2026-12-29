"use client";

import type { Workspace, WorkspaceStage } from "@/types";
import { STAGES } from "../constants";
import { BoardCard } from "./board-card";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";

type BoardColumnProps = {
  stage: (typeof STAGES)[number];
  items: Workspace[];
  isOver: boolean;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDragOver: (stage: WorkspaceStage) => void;
  onDragLeave: (stage: WorkspaceStage) => void;
  onDrop: (stage: WorkspaceStage) => void;
  onStep: (ws: Workspace, dir: 1 | -1) => void;
};

/** One stage: its name, count and hint, and the brands in it. */
export function BoardColumn({ stage, items, isOver, onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop, onStep }: BoardColumnProps) {
  const { isAr } = useInterfaceLang();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const label = isAr ? stage.arLabel : stage.label;
  return (
    <section
      aria-label={isAr ? `\u2068${label}\u2069 — ${items.length} براندات` : `${label} — ${items.length} brand${items.length === 1 ? "" : "s"}`}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(stage.key);
      }}
      onDragLeave={() => onDragLeave(stage.key)}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(stage.key);
      }}
      className={`flex min-w-0 flex-col gap-space-3 rounded-card border p-space-3 ${isOver ? "border-accent bg-accent-soft" : "border-hairline bg-canvas"}`}
    >
      <header className="flex items-center justify-between gap-space-2 px-space-1">
        <div className="min-w-0">
          <h2 className="text-body font-semibold text-text">{label}</h2>
          <p className="text-caption font-semibold text-text-faint">{isAr ? stage.arHint : stage.hint}</p>
        </div>
        <span className={`shrink-0 rounded-full px-space-3 py-0.5 font-mono text-caption tabular-nums ${items.length > 0 && stage.key === "live" ? "bg-success-soft text-success" : `bg-surface-2 ${items.length === 0 ? "text-text-faint" : "text-text"}`}`}>{items.length}</span>
      </header>

      {items.length === 0 ? (
        <p className="rounded-control border border-dashed border-hairline p-space-6 text-center text-caption font-semibold text-text-faint">{t("No brands here", "لا توجد براندات هنا")}</p>
      ) : (
        items.map((ws) => (
          <BoardCard
            key={ws.id}
            ws={ws}
            stageIndex={STAGES.findIndex((s) => s.key === ws.stage)}
            onDragStart={() => onDragStart(ws.id)}
            onDragEnd={onDragEnd}
            onMove={(dir) => onStep(ws, dir)}
          />
        ))
      )}
    </section>
  );
}
