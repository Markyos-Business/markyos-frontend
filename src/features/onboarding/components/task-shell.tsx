"use client";

import { type ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/contexts/AppContext";
import { useSyncStatus } from "@/contexts/useSyncStatus";
import { canEdit, roleOn } from "@/lib/data/access";
import type { Lang, Workspace } from "@/types";
import { ONBOARDING_COPY as c } from "../copy";
import { SaveState, TaskBar, type SaveStateKind } from "./task-bar";

const STATES: Record<ReturnType<typeof useSyncStatus>["status"], SaveStateKind> = { idle: "idle", pending: "saving", saving: "saving", saved: "saved", failed: "failed" };
const WIDTHS = { narrow: "max-w-2xl", medium: "max-w-4xl", wide: "max-w-6xl" } as const;

/**
 * The frame around one first task on a brand (Stitch a5b, a5e, a5f): the bar
 * with the brand and whether its edits are saved, then the task alone, with
 * no sidebar. Only people who can edit the brand have anything to do here.
 */
export function TaskShell({ ws, lang, screen, badge, width = "wide", stage, children }: { ws: Workspace; lang: Lang; screen: string; badge?: ReactNode; width?: keyof typeof WIDTHS; /** Which part of the task is showing: each one opens at its top. */ stage?: string; children: ReactNode }) {
  const { status, retry } = useSyncStatus();
  const router = useRouter();
  const allowed = canEdit(roleOn(ws, useSession()));
  const home = `/w/${ws.slug}/overview`;
  useEffect(() => {
    if (!allowed) router.replace(home);
  }, [allowed, home, router]);
  if (!allowed) return null;
  return (
    <div className="mk-first-run flex min-h-0 flex-1 flex-col">
      <TaskBar screen={screen} brand={ws.name} brandHref={home} badge={badge} state={<SaveState state={STATES[status]} savedLabel={c.saved} lang={lang} onRetry={retry} />} />
      <main key={stage} className="min-h-0 flex-1 overflow-auto px-space-6 py-space-9 sm:px-space-9">
        <div className={`mx-auto w-full ${WIDTHS[width]}`}>{children}</div>
      </main>
    </div>
  );
}

/** A task's white sheet. */
export const TaskCard = ({ className = "", children, ...rest }: { className?: string; children: ReactNode } & Record<`data-${string}`, string | undefined>) => (
  <section {...rest} className={`rounded-card border border-hairline bg-surface-0 p-space-8 sm:p-space-10 ${className}`}>
    {children}
  </section>
);

/** A task card's title and line, with what sits across from them. */
export const TaskHead = ({ title, sub, side, badge }: { title: string; sub?: string; side?: ReactNode; badge?: ReactNode }) => (
  <div className="flex flex-wrap items-start justify-between gap-space-6">
    <div className="flex min-w-0 flex-1 basis-64 flex-col items-start gap-space-2">
      {badge}
      <h1 className="text-h2 font-bold text-text">{title}</h1>
      {sub && <p className="text-body text-text-muted">{sub}</p>}
    </div>
    {side}
  </div>
);
