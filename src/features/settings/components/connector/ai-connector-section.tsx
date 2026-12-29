"use client";

import { useState } from "react";
import { AlertBanner, CopyButton, InputField, Section, SegmentedControl } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED, API_URL } from "@/lib/api/client";
import type { Workspace } from "@/types";
import { listConnectorLinks } from "../../api/connector.api";
import { connectSteps, type ConnectApp } from "../../connect-steps-copy";
import { connectorCopy } from "../../connector-copy";
import { ConnectSteps } from "./connect-steps";
import { ConnectedApps } from "./connected-apps";
import { HelpTip } from "./help-tip";

/**
 * The AI Connector (owners): the one address to add in ChatGPT or Claude,
 * which then asks each person to sign in; the steps for the app picked in the
 * head, and the apps already connected (Stitch c26). Links for tools that
 * can't sign in are the section after it (SecretLinksSection).
 */
export function AiConnectorSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = connectorCopy(isAr);
  const s = connectSteps(isAr);
  const [app, setApp] = useState<ConnectApp>("chatgpt");
  const links = useRequest(() => listConnectorLinks(ws.id), ws.id);
  if (!API_ENABLED) return null;
  const available = !!links.data?.available;
  const address = `${API_URL}/mcp/`;

  return (
    <section data-ai-connector className="contents">
      <Section
        title={c.title}
        hint={ws.ownerAccountType === "company" ? c.companyHint : c.hint}
        right={
          <span className="flex items-center gap-space-4">
            <HelpTip label={c.help.label(c.title)} text={c.help.connector} stepsLabel={c.help.steps} />
            {available && (
              <SegmentedControl<ConnectApp>
                label={s.switchLabel}
                value={app}
                onChange={setApp}
                options={[
                  { value: "chatgpt", label: s.tabs.chatgpt },
                  { value: "claude", label: s.tabs.claude },
                ]}
              />
            )}
          </span>
        }
      >
        {links.data && !available && <AlertBanner tone="info" message={c.paidOnly} />}
        {available && (
          <>
            <div className="flex flex-col gap-space-2">
              <div className="mk-field-row">
                <InputField readOnly dir="ltr" label={c.address} value={address} className="min-w-0 flex-1" inputClassName="font-mono" data-connector-address />
                <CopyButton variant="secondary" size="md" text={address} label={c.copyAddress} className="shrink-0" />
              </div>
              <div className="flex items-center gap-space-2 text-caption text-text-muted">
                {c.signInHint}
                <HelpTip label={c.help.label(c.signInTitle)} text={c.help.signIn} stepsLabel={c.help.steps} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-space-6 lg:grid-cols-2">
              <div id="connector-steps" className="scroll-mt-space-10 rounded-control border border-hairline bg-canvas p-space-6">
                <ConnectSteps isAr={isAr} mode="signin" app={app} />
              </div>
              <ConnectedApps ws={ws} isAr={isAr} />
            </div>
          </>
        )}
      </Section>
    </section>
  );
}
