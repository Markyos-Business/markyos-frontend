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
      aria-label={isAr ? `\u2068${label}\u2069 — ${items.length} علامات` : `${label} — ${items.length} brand${items.length === 1 ? "" : "s"}`}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(stage.key);
      }}
      onDragLeave={() => onDragLeave(stage.key)}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(stage.key);
      }}
      // `--hairline-strong` for the edge, not `--hairline`: the interior
      // divider used as a card edge put a 1.35:1 line around a column
      // sitting 1.12:1 from the page.
      className={`flex w-[268px] shrink-0 flex-col gap-2.5 rounded-card p-3 xl:w-auto xl:min-w-0 xl:flex-1 xl:shrink ${
        isOver ? "bg-accent-soft shadow-[inset_0_0_0_1px_var(--accent-ring)]" : "bg-canvas shadow-[inset_0_0_0_1px_var(--hairline)]"
      }`}
    >
      <header className="px-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-caption font-bold">{label}</span>
          <span className="grid min-w-6 place-items-center rounded-full bg-surface-0 text-caption font-semibold text-text shadow-edge">{items.length}</span>
        </div>
        <div className="mt-0.5 text-caption text-text-faint">{isAr ? stage.arHint : stage.hint}</div>
      </header>

      {items.length === 0 ? (
        <p className="rounded-control border border-dashed border-hairline px-space-4 py-space-5 text-center text-caption text-text-faint">{t("Nothing here.", "لا شيء هنا.")}</p>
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
