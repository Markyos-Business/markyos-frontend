"use client";

import { Icon, Popover } from "@/components/ui";
import { ShareLinksPanel } from "@/features/sharing";
import type { Workspace } from "@/types";

type ShareStrategyProps = { ws: Workspace; isAr: boolean; label: string; icon?: string };

/** The strategy's client links, in a popover from whichever button asks for them. */
export function ShareStrategy({ ws, isAr, label, icon = "share-alt" }: ShareStrategyProps) {
  return (
    <Popover
      label={isAr ? "مشاركة الاستراتيجية" : "Share the strategy"}
      width={430}
      trigger="pill"
      button={
        <>
          <Icon name={icon} size={16} />
          {label}
        </>
      }
    >
      {() => (
        <div className="p-1">
          <ShareLinksPanel ws={ws} scope="strategy" isAr={isAr} />
        </div>
      )}
    </Popover>
  );
}
