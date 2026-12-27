"use client";

import { Button } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import type { Workspace } from "@/types";
import { ONBOARDING_COPY as c, pick } from "../copy";

/**
 * The dark bar on every page of the demo brand (Stitch a5 D01): what a demo
 * is, what's off in it, and the way back to the person's own work, or to
 * starting it when they have none yet.
 */
export function DemoBanner({ ws }: { ws: Workspace }) {
  const { state } = useApp();
  const { lang } = useInterfaceLang();
  const side = ws.ownerAccountType === "company" ? "company" : "studio";
  const own = state.workspaces.find((w) => !w.isDemo && w.ownerAccountId === ws.ownerAccountId);
  return (
    <aside data-demo-banner className="flex shrink-0 flex-wrap items-center gap-ctl-row bg-text px-space-6 py-space-3 text-caption text-surface-0">
      <p className="min-w-0 flex-1 basis-64">
        <strong className="font-semibold">{pick(c.demoTitle[side], lang)}</strong> {pick(c.demoOff, lang)}
      </p>
      <Button variant="secondary" size="sm" href={own ? `/w/${own.slug}/overview` : "/brands/new"}>
        {pick((own ? c.demoReturn : c.demoStart)[side], lang)}
      </Button>
    </aside>
  );
}
