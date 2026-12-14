"use client";

import { ActionsDropdown, CopyButton, EmptyHint, formatDayMonth, useDialog, useToast } from "@/components/ui";
import { HelpTip } from "./help-tip";
import { Faq } from "@/components/ui";
import { ConnectSteps } from "./connect-steps";
import { useRequest } from "@/hooks/useRequest";
import { API_URL } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";
import { connectorCopy } from "../../connector-copy";
import { disconnectApp, listConnectedApps } from "../../api/connector.api";

/**
 * "Connect by signing in" (OAuth, apps/ai/oauth.py): the one address to add
 * in Claude or ChatGPT, which then asks the owner to sign in and pick this
 * brand, and the apps connected that way, each with Disconnect.
 */
export function ConnectedApps({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = connectorCopy(isAr);
  const lang = isAr ? "ar" : "en";
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const apps = useRequest(() => listConnectedApps(ws.id), ws.id);
  const address = `${API_URL}/mcp/`;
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
    <div className="flex flex-col gap-space-6" data-connected-apps>
      <div className="flex flex-col gap-space-3">
        <div className="flex items-center gap-space-2">
          <h3 className="text-h5 font-medium text-text">{c.signInTitle}</h3>
          <HelpTip label={c.help.label(c.signInTitle)} text={c.help.signIn} stepsLabel={c.help.steps} />
        </div>
        <p className="max-w-prose text-body text-text-muted">{c.signInHint}</p>
        <div className="flex flex-wrap items-center gap-ctl-row">
          <code dir="ltr" className="break-all rounded-lg bg-surface-sunken px-space-5 py-space-4 text-caption text-text" aria-label={c.address} data-connector-address>
            {address}
          </code>
          <CopyButton variant="secondary" size="sm" text={address} label={c.copyAddress} />
        </div>
        <div id="connector-steps" className="scroll-mt-space-10">
          <Faq defaultOpenIndex={null} items={[{ question: c.help.showSteps, answer: <ConnectSteps isAr={isAr} mode="signin" /> }]} />
        </div>
      </div>

      <div className="flex flex-col gap-space-3">
        <h3 className="text-h5 font-medium text-text">{c.appsTitle}</h3>
        {apps.data && apps.data.apps.length === 0 && <EmptyHint>{c.noApps}</EmptyHint>}
        {apps.data && apps.data.apps.length > 0 && (
          <ul className="flex flex-col gap-space-3">
            {apps.data.apps.map((app) => (
              <li key={app.id} className="flex items-center gap-space-5 rounded-card bg-surface-sunken p-space-6" data-connected-app>
                <div className="flex min-w-0 flex-1 flex-col gap-space-1">
                  <bdi dir="auto" className="text-body font-medium text-text">{app.app}</bdi>
                  <span className="text-caption text-text-muted">
                    {c.madeBy(`⁨${app.connectedBy ?? ""}⁩`, when(app.connectedAt))} · {app.lastUsedAt ? c.lastUsed(when(app.lastUsedAt)) : c.neverUsed}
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
    </div>
  );
}
