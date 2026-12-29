"use client";

import { ActionsDropdown, EmptyHint, formatDayMonth, useDialog, useToast } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";
import { connectorCopy } from "../../connector-copy";
import { disconnectApp, listConnectedApps } from "../../api/connector.api";

/** The AI apps people have connected to this brand by signing in, each with Disconnect. */
export function ConnectedApps({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = connectorCopy(isAr);
  const lang = isAr ? "ar" : "en";
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const apps = useRequest(() => listConnectedApps(ws.id), ws.id);
  const when = (ms: number) => formatDayMonth(new Date(ms), lang, true);

  async function disconnect(id: string, app: string) {
    const ok = await confirm({ title: c.disconnectTitle(app), body: c.disconnectBody, confirmLabel: c.disconnect, tone: "danger", isAr });
    if (!ok) return;
    try {
      await disconnectApp(ws.id, id);
      apps.reload();
      showToast(c.disconnected, "success");
    } catch (err) {
      showToast(errorText(err, lang), "danger");
    }
  }

  return (
    <div className="flex flex-col gap-space-4 rounded-control border border-hairline bg-canvas p-space-6" data-connected-apps>
      <h3 className="text-body font-semibold tabular-nums text-text">{c.appsTitle}{apps.data ? ` (${apps.data.apps.length})` : ""}</h3>
      {apps.data && apps.data.apps.length === 0 && <EmptyHint>{c.noApps}</EmptyHint>}
      {apps.data && apps.data.apps.length > 0 && (
        <ul className="flex flex-col divide-y divide-hairline">
          {apps.data.apps.map((app) => (
            <li key={app.id} className="flex items-center gap-space-4 py-space-4 first:pt-0 last:pb-0" data-connected-app>
              <div className="flex min-w-0 flex-1 flex-col">
                <bdi dir="auto" className="text-body font-semibold text-text">{app.app}</bdi>
                <span className="text-caption text-text-muted">
                  {c.madeBy(`\u2068${app.connectedBy ?? ""}\u2069`, when(app.connectedAt))} · {app.lastUsedAt ? c.lastUsed(when(app.lastUsedAt)) : c.neverUsed}
                </span>
              </div>
              <ActionsDropdown
                iconOnly
                size="sm"
                label={c.appActions(app.app)}
                items={[{ label: c.disconnect, icon: "trash", tone: "danger", onSelect: () => void disconnect(app.id, app.app) }]}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
