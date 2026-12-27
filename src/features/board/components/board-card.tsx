"use client";

import Link from "next/link";
import { ActionsDropdown, AssetThumb, Icon } from "@/components/ui";
import type { Workspace } from "@/types";
import { formatRelative } from "@/lib/utils";
import { brandMarkUrl, brandSetup, brandTile } from "@/lib/data/brandSetup";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { STAGES } from "../constants";

type BoardCardProps = {
  ws: Workspace;
  stageIndex: number;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (dir: 1 | -1) => void;
};

/** One brand on the board (Stitch b10): its tile and when it changed, its name, then what it waits on or how far it is. */
export function BoardCard({ ws, stageIndex, onDragStart, onDragEnd, onMove }: BoardCardProps) {
  const { isAr, lang } = useInterfaceLang();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const mark = brandMarkUrl(ws, { symbolOnly: true });
  const pendingDrafts = ws.drafts.filter((d) => d.status === "pending").length;
  const setup = brandSetup(ws);
  const done = setup.filter((step) => step.done).length;
  const complete = done === setup.length;
  const stageName = (i: number) => (isAr ? STAGES[i].arLabel : STAGES[i].label);

  return (
    <article draggable onDragStart={onDragStart} onDragEnd={onDragEnd} className="relative flex cursor-grab flex-col gap-space-3 rounded-control border border-hairline bg-surface-0 p-space-3 active:cursor-grabbing">
      <div className="flex items-center justify-between gap-space-2">
        <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-control bg-surface-2 text-caption font-semibold text-text">
          {mark ? <AssetThumb src={mark} alt="" ground="--surface-2" style={{ height: 20, width: "auto" }} /> : brandTile(ws)}
        </span>
        <span className="flex min-w-0 items-center gap-space-1">
          <span className="truncate text-caption font-semibold tabular-nums text-text-faint">{formatRelative(ws.updatedAt, undefined, lang)}</span>
          {/* As well as dragging: a drag is unusable with a keyboard and awkward on a touch screen. */}
          <span className="relative z-10">
            <ActionsDropdown
              iconOnly
              label={t(`Move ${ws.name}`, `نقل ${ws.name}`)}
              items={[
                ...(stageIndex < STAGES.length - 1 ? [{ label: t(`Move on to ${stageName(stageIndex + 1)}`, `نقل إلى ${stageName(stageIndex + 1)}`), icon: "arrow-right", onSelect: () => onMove(1) }] : []),
                ...(stageIndex > 0 ? [{ label: t(`Move back to ${stageName(stageIndex - 1)}`, `إرجاع إلى ${stageName(stageIndex - 1)}`), icon: "arrow-left", onSelect: () => onMove(-1) }] : []),
              ]}
            />
          </span>
        </span>
      </div>
      {/* The name's link covers the card, so a click anywhere opens the brand. */}
      <Link href={`/w/${ws.slug}/overview`} dir="auto" className="bidi-auto min-h-6 truncate text-body font-semibold text-text after:absolute after:inset-0 after:content-['']">{ws.name}</Link>
      <div className="flex items-center justify-between gap-space-2 border-t border-hairline pt-space-1">
        {pendingDrafts > 0 ? (
          <Link /* button-audit-ignore: a count on a board card, links to the drafts */ href={`/w/${ws.slug}/drafts`} className="mk-tap relative z-10 text-caption font-semibold tabular-nums text-warning">{t(`${pendingDrafts} to review`, `${pendingDrafts} للمراجعة`)}</Link>
        ) : (
          <span className={`text-caption font-semibold tabular-nums ${complete ? "text-success" : "text-text-faint"}`}>{t(`${done} of ${setup.length}`, `${done} من ${setup.length}`)}</span>
        )}
        <Icon name={complete ? "check-circle" : "arrow-right"} size={16} className={complete ? "text-success" : "text-text-faint"} />
      </div>
    </article>
  );
}
