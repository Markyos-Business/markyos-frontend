"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertBanner, Button, RadioCardGroup } from "@/components/ui";
import { useStudioPage } from "@/contexts/pageGuards";
import { AuthShell } from "@/features/auth";
import { useRequest } from "@/hooks/useRequest";
import { errorText } from "@/lib/api/errorText";
import { connectCopy } from "../copy";
import { decideConnectRequest, getConnectRequest } from "../api/connect.api";

/**
 * "Connect an AI tool": where ChatGPT, Claude or another MCP app sends a
 * brand owner to sign in (apps/ai/oauth.py). Signed out, the guard sends
 * them to log in and back here. They pick one of their brands on a paid
 * plan or trial and allow, or deny; either way the server says where to go
 * back to, and only to an address the app registered.
 */
export function ConnectAiView() {
  const id = useSearchParams().get("request") ?? "";
  const { ready, isAr } = useStudioPage(`/connect/ai?request=${encodeURIComponent(id)}`);
  const c = connectCopy(isAr);
  const lang = isAr ? "ar" : "en";
  const request = useRequest(() => (ready && id ? getConnectRequest(id) : Promise.resolve(null)), `${ready}:${id}`);
  const [brand, setBrand] = useState<string | null>(null);
  const [busy, setBusy] = useState<"allow" | "deny" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  const data = request.data;
  const available = data?.brands.filter((b) => b.available) ?? [];
  const unavailable = data?.brands.filter((b) => !b.available) ?? [];
  const chosen = brand ?? (available.length === 1 ? available[0].id : null);

  async function decide(approve: boolean) {
    setBusy(approve ? "allow" : "deny");
    setError(null);
    try {
      const { redirect } = await decideConnectRequest(id, approve, approve ? chosen ?? undefined : undefined);
      setLeaving(true);
      window.location.assign(redirect);
    } catch (err) {
      setError(errorText(err, lang));
      setBusy(null);
    }
  }

  if (!ready) return null;
  if (!id || request.failure) {
    return (
      <AuthShell title={isAr ? "ربط أداة ذكاء اصطناعي" : "Connect an AI tool"}>
        <AlertBanner tone="danger" message={c.expired} />
      </AuthShell>
    );
  }
  if (!data) {
    return (
      <AuthShell title={isAr ? "ربط أداة ذكاء اصطناعي" : "Connect an AI tool"}>
        <p className="text-body text-text-muted">{c.loading}</p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={c.title(data.app)} subtitle={c.subtitle(data.app, data.redirectHost)}>
      <div className="flex flex-col gap-field-stack" data-connect-ai>
        {!data.verified && <AlertBanner tone="warning" message={c.unverified(data.redirectHost)} />}
        <div className="flex flex-col gap-space-3">
          <h2 className="text-h5 font-medium text-text">{c.canRead}</h2>
          <ul className="flex list-disc flex-col gap-space-2 ps-space-8 text-body text-text">
            {c.reads.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="text-caption text-text-muted">{c.never}</p>
        </div>

        {available.length > 0 ? (
          <RadioCardGroup
            label={c.brand}
            columns={1}
            value={chosen}
            onChange={setBrand}
            options={available.map((b) => ({ value: b.id, label: b.name, hint: b.role ? c.roles[b.role] : c.brandHint, icon: "id-badge" }))}
          />
        ) : (
          <AlertBanner tone="info" message={c.noBrands} />
        )}
        {unavailable.length > 0 && available.length > 0 && (
          <p className="text-caption text-text-muted">{c.paidOnly(unavailable.map((b) => b.name).join(isAr ? "، " : ", "))}</p>
        )}
        {error && <AlertBanner tone="danger" message={error} />}
        {leaving && <p className="text-body text-text-muted">{c.leaving}</p>}

        <div className="flex flex-wrap gap-ctl-row">
          <Button variant="primary" loading={busy === "allow"} disabled={!chosen || busy !== null || leaving} onClick={() => void decide(true)}>
            {c.allow}
          </Button>
          <Button variant="secondary" loading={busy === "deny"} disabled={busy !== null || leaving} onClick={() => void decide(false)}>
            {c.deny}
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}
