"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui";
import { connectSteps, type ConnectApp, type ConnectMode } from "../../connect-steps-copy";

/**
 * How to add Markyos to ChatGPT or Claude, one app at a time (ticket 14 Dec
 * 2026): what's needed, every field and what goes in it, the sign-in, and
 * how to check it worked. `mode` is the sign-in address or a secret link.
 */
export function ConnectSteps({ isAr, mode, app: given }: { isAr: boolean; mode: ConnectMode; /** The app picked outside; without it the steps bring their own switch. */ app?: ConnectApp }) {
  const c = connectSteps(isAr);
  const [own, setApp] = useState<ConnectApp>("chatgpt");
  const app = given ?? own;
  return (
    <div className="flex flex-col gap-space-4" data-connect-steps={mode}>
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <h4 className="text-body font-semibold text-text">{c.title}</h4>
        {!given && <SegmentedControl
          label={c.switchLabel}
          value={app}
          onChange={setApp}
          options={[
            { value: "chatgpt", label: c.tabs.chatgpt },
            { value: "claude", label: c.tabs.claude },
          ]}
        />}
      </div>
      <p className="text-caption text-text-muted" data-connect-needs>
        <span className="font-semibold text-text">{c.needs}: </span>
        {c.needsText[app]}
      </p>
      <ol className="flex list-decimal flex-col gap-space-2 ps-space-8 text-body text-text-muted" data-connect-app={app}>
        {c.steps[app][mode].map((step) => (
          <li key={step}>
            <bdi dir="auto">{step}</bdi>
          </li>
        ))}
      </ol>
      <p className="text-caption text-text-muted">
        <span className="font-semibold text-text">{c.checkTitle}: </span>
        {c.check[app][mode]}
      </p>
    </div>
  );
}
