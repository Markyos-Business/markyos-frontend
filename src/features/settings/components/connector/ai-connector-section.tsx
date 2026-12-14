"use client";

import { useState } from "react";
import { HelpTip } from "./help-tip";
import { ConnectSteps } from "./connect-steps";
import { ActionsDropdown, AlertBanner, Button, CopyButton, EmptyHint, formatDayMonth, Icon, InputField, Section, useDialog, useToast } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";
import { connectorCopy } from "../../connector-copy";
import { createConnectorLink, listConnectorLinks, revokeConnectorLink } from "../../api/connector.api";
import { ConnectedApps } from "./connected-apps";

/**
 * The AI Connector (owners): secret links that let the team's own ChatGPT or
 * Claude read this brand over MCP. A new link's address is shown once, here,
 * and never again; the list shows a name and the last four characters so
 * links can be told apart, and each one can be revoked.
 */
export function AiConnectorSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = connectorCopy(isAr);
  const lang = isAr ? "ar" : "en";
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const links = useRequest(() => listConnectorLinks(ws.id), ws.id);

  if (!API_ENABLED) return null;
  const data = links.data;
  const when = (ms: number) => formatDayMonth(new Date(ms), lang, true);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const result = await createConnectorLink(ws.id, label.trim());
      setFresh(result.url);
      setLabel("");
      links.reload();
      showToast(c.created, "success");
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  }

  async function revoke(id: string, name: string) {
    const ok = await confirm({ title: c.revokeTitle(name), body: c.revokeBody, confirmLabel: c.revoke, tone: "danger", isAr });
    if (!ok) return;
    try {
      await revokeConnectorLink(ws.id, id);
      links.reload();
      showToast(c.revoked, "success");
    } catch (err) {
      showToast(errorText(err, lang), "danger");
    }
  }

  const full = data ? data.links.length >= data.max : false;
  return (
    <Section title={c.title} icon="robot" right={<HelpTip label={c.help.label(c.title)} text={c.help.connector} stepsLabel={c.help.steps} />}>
      <div className="flex flex-col gap-space-6" data-ai-connector>
        <p className="max-w-prose text-body text-text-muted">{ws.ownerAccountType === "company" ? c.companyHint : c.hint}</p>

        {data && !data.available && <AlertBanner tone="info" message={c.paidOnly} />}

        {data?.available && <ConnectedApps ws={ws} isAr={isAr} />}

        {data?.available && (
          <div className="flex flex-col gap-space-2">
            <div className="flex items-center gap-space-2">
              <h3 className="text-h5 font-medium text-text">{c.linksTitle}</h3>
              <HelpTip label={c.help.label(c.linksTitle)} text={c.help.links} stepsLabel={c.help.steps} />
            </div>
            <p className="text-caption text-text-muted">{c.linksHint}</p>
            {/* Always visible (ticket 15 Dec 2026): a link is a key. */}
            <p className="flex items-start gap-space-2 text-caption text-warning" data-links-warning>
              <Icon name="lock" size={16} className="mt-px shrink-0" />
              {c.linksWarning}
            </p>
          </div>
        )}

        {fresh && (
          <AlertBanner
            tone="success"
            title={c.copyNow}
            message={
              <span className="flex flex-col gap-space-4">
                <code dir="ltr" className="break-all rounded-lg bg-surface-sunken p-space-4 text-caption text-text" data-connector-url>
                  {fresh}
                </code>
                <span className="flex flex-wrap gap-ctl-row">
                  <CopyButton variant="secondary" size="sm" text={fresh} label={c.copy} />
                </span>
                <ConnectSteps isAr={isAr} mode="link" />
              </span>
            }
          />
        )}

        {data?.available && (
          <div className="flex flex-wrap items-end gap-ctl-row">
            <div className="min-w-0 flex-1">
              <InputField label={c.name} dir="auto" maxLength={80} value={label} placeholder={c.namePlaceholder} onChange={(e) => setLabel(e.target.value)} />
            </div>
            <Button variant="primary" size="md" loading={busy} disabled={!label.trim() || full} icon={<Icon name="plus" size={16} />} onClick={() => void create()}>
              {c.create}
            </Button>
          </div>
        )}
        {full && <p className="text-caption text-text-muted">{c.limit(data!.max)}</p>}
        {error && <AlertBanner tone="danger" message={error} />}

        {data && data.links.length === 0 && <EmptyHint>{c.noLinks}</EmptyHint>}
        {data && data.links.length > 0 && (
          <ul className="flex flex-col gap-space-3">
            {data.links.map((link) => (
              <li key={link.id} className="flex items-center gap-space-5 rounded-card bg-surface-sunken p-space-6" data-connector-link>
                <div className="flex min-w-0 flex-1 flex-col gap-space-1">
                  <span className="flex items-center gap-space-3">
                    <bdi dir="auto" className="text-body font-medium text-text">{link.label}</bdi>
                    <span dir="ltr" className="text-caption text-text-muted">…{link.hint}</span>
                  </span>
                  <span className="text-caption text-text-muted">
                    {c.madeBy(`\u2068${link.createdBy ?? ""}\u2069`, when(link.createdAt))} · {link.lastUsedAt ? c.lastUsed(when(link.lastUsedAt)) : c.neverUsed}
                  </span>
                </div>
                <ActionsDropdown
                  iconOnly
                  size="sm"
                  label={c.actions(link.label)}
                  items={[{ label: c.revoke, icon: "trash", tone: "danger", onSelect: () => void revoke(link.id, link.label) }]}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
