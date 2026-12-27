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

/**
 * Secret links (owners): for a tool that can't sign in, a private address
 * that reads this brand over MCP. A new link's address is shown once, here,
 * and never again; the list shows a name and the last four characters so
 * links can be told apart, and each one can be revoked.
 */
export function SecretLinksSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = connectorCopy(isAr);
  const lang = isAr ? "ar" : "en";
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [label, setLabel] = useState("");
  // The name field, opened from the head.
  const [naming, setNaming] = useState(false);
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
      setNaming(false);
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
  // Said once, by the AI Connector above, on a plan without it.
  if (!data?.available) return null;
  return (
    <section data-secret-links className="contents">
      <Section
        title={c.linksTitle}
        hint={c.linksHint}
        right={
          <span className="flex items-center gap-space-4">
            <HelpTip label={c.help.label(c.linksTitle)} text={c.help.links} stepsLabel={c.help.steps} />
            {!full && (
              <Button variant={naming ? "secondary" : "primary"} size="sm" aria-expanded={naming} onClick={() => setNaming((n) => !n)}>
                {naming ? c.cancel : c.newLink}
              </Button>
            )}
          </span>
        }
      >
        {/* Always visible (ticket 15 Dec 2026): a link is a key. */}
        <p className="flex items-start gap-space-3 text-caption text-warning" data-links-warning>
          <Icon name="lock" size={16} className="mt-px shrink-0" />
          {c.linksWarning}
        </p>

        {naming && !full && (
          <div className="mk-field-row">
            <InputField label={c.name} dir="auto" autoFocus maxLength={80} value={label} placeholder={c.namePlaceholder} onChange={(e) => setLabel(e.target.value)} className="min-w-0 flex-1" />
            <Button variant="primary" loading={busy} disabled={!label.trim()} onClick={() => void create()} className="shrink-0">
              {c.create}
            </Button>
          </div>
        )}
        {error && <AlertBanner tone="danger" message={error} />}

        {fresh && (
          <AlertBanner
            tone="success"
            title={c.copyNow}
            message={
              <span className="flex flex-col gap-space-4">
                <code dir="ltr" className="break-all rounded-control bg-surface-0 p-space-4 text-caption text-text" data-connector-url>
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

        {full && <p className="text-caption text-text-muted">{c.limit(data.max)}</p>}
        {data.links.length === 0 && <EmptyHint>{c.noLinks}</EmptyHint>}
        {data.links.length > 0 && (
          <ul className="flex flex-col divide-y divide-hairline">
            {data.links.map((link) => (
              <li key={link.id} className="flex items-center gap-space-4 py-space-4 first:pt-0 last:pb-0" data-connector-link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-baseline gap-space-4">
                    <bdi dir="auto" className="truncate text-body font-semibold text-text">{link.label}</bdi>
                    <span dir="ltr" className="shrink-0 font-mono text-caption text-text-muted">…{link.hint}</span>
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
      </Section>
    </section>
  );
}
