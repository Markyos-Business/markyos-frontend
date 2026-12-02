"use client";

import { useState, type ComponentProps } from "react";
import { AlertBanner, Badge, Button, EmptyHint, PageHeader, Progress, SelectField, SurfaceCard, TextareaField } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { api } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";
import { toneCopy, type ToneFlagKind, type ToneLabel } from "../tone-copy";

const MAX_CHARS = 4000;

type ToneFlag = { excerpt: string; kind: ToneFlagKind; trait: string | null; issue: string; suggestion: string; start: number; end: number; word?: string };
type ToneAnswer = {
  score: number;
  label: ToneLabel;
  traits: { trait: string; score: number }[];
  flags: ToneFlag[];
  allowance?: { limit: number | null; left: number | null; enforced: boolean };
};

type BadgeTone = NonNullable<ComponentProps<typeof Badge>["tone"]>;
const LABEL_TONE: Record<ToneLabel, BadgeTone> = { on_brand: "success", close: "warning", off_brand: "danger" };
const scoreTone = (n: number) => (n >= 80 ? "success" : n >= 50 ? "warning" : "danger");

/**
 * The quick tone check (Brand Brain): paste writing, get a score against the
 * brand's voice, a score per trait, and what to change. The server decides
 * everything (limit, roles, where each quote sits); this shows it. The text
 * is never saved.
 */
export function ToneCheckContent({ ws }: { ws: Workspace }) {
  const { uiLang } = useAppActions();
  const isAr = uiLang(ws) === "ar";
  const c = toneCopy(isAr);
  const traits = ws.strategy.voiceTraits ?? [];
  const channels = ws.strategy.voiceChannels ?? [];
  const [text, setText] = useState("");
  const [channel, setChannel] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<ToneAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check() {
    setBusy(true);
    setError(null);
    try {
      const result = await api<ToneAnswer>(`/brands/${encodeURIComponent(ws.id)}/ai/tone-check/`, { method: "POST", body: { text, channel, language: isAr ? "ar" : "en" } });
      setAnswer(result);
    } catch (err) {
      setError(errorText(err, isAr ? "ar" : "en"));
    } finally {
      setBusy(false);
    }
  }

  const allowance = answer?.allowance;
  // The model names traits as the brand wrote them; show the reader's language when the brand has it.
  const traitName = (name: string) => {
    const known = traits.find((t) => t.trait === name || t.traitAr === name);
    return known ? (isAr ? known.traitAr || known.trait : known.trait || known.traitAr) || name : name;
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto px-space-10 py-space-9" data-tone-check>
      <PageHeader title={c.title} description={c.description} />
      {traits.length === 0 ? (
        <AlertBanner tone="info" message={c.noVoice} />
      ) : (
        <div className="flex flex-wrap items-center gap-space-3 text-caption">
          <span className="text-text-muted">{c.checkingAgainst}</span>
          {traits.map((t) => (
            <Badge key={t.id} tone="accent">{isAr ? t.traitAr || t.trait : t.trait || t.traitAr}</Badge>
          ))}
        </div>
      )}

      <SurfaceCard className="flex flex-col gap-field-stack">
        <TextareaField
          label={c.text}
          hint={c.textHint}
          dir="auto"
          rows={8}
          maxLength={MAX_CHARS}
          value={text}
          placeholder={c.placeholder}
          onChange={(e) => setText(e.target.value)}
        />
        {channels.length > 0 && (
          <SelectField
            label={c.channel}
            value={channel}
            onChange={(value) => setChannel(value)}
            options={[{ value: "", label: c.anyChannel }, ...channels.map((ch) => ({ value: ch.channel, label: isAr ? ch.channelAr || ch.channel : ch.channel }))]}
          />
        )}
        <div className="flex flex-wrap items-center gap-ctl-row">
          <Button variant="primary" loading={busy} disabled={!text.trim() || traits.length === 0} onClick={() => void check()}>
            {c.check}
          </Button>
          {allowance?.enforced && allowance.limit !== null && allowance.left !== null && (
            <span className="text-caption text-text-muted">{c.left(allowance.left, allowance.limit)}</span>
          )}
        </div>
        {error && <AlertBanner tone="danger" message={error} />}
      </SurfaceCard>

      {answer && (
        <SurfaceCard className="flex flex-col gap-space-8" data-tone-result>
          <div className="flex flex-wrap items-center gap-space-5">
            <span className="text-body text-text-muted">{c.score}</span>
            <bdi dir="ltr" className="text-h3 font-medium tabular-nums text-text">{answer.score}</bdi>
            <Badge tone={LABEL_TONE[answer.label]}>{c.labels[answer.label]}</Badge>
          </div>

          {answer.traits.length > 0 && (
            <div className="flex flex-col gap-space-5">
              <h3 className="text-h5 font-medium text-text">{c.traits}</h3>
              {answer.traits.map((t) => (
                <div key={t.trait} className="flex flex-col gap-space-2">
                  <span className="text-body text-text">{traitName(t.trait)}</span>
                  <Progress label={traitName(t.trait)} value={t.score} tone={scoreTone(t.score)} showValue />
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-space-5">
            <h3 className="text-h5 font-medium text-text">{c.flags}</h3>
            {answer.flags.length === 0 ? (
              <EmptyHint>{c.noFlags}</EmptyHint>
            ) : (
              <ul className="flex flex-col gap-space-4">
                {answer.flags.map((f) => (
                  <li key={`${f.start}-${f.end}`} className="flex flex-col gap-space-2 rounded-card bg-surface-sunken p-space-6" data-tone-flag={f.kind}>
                    <div className="flex flex-wrap items-center gap-space-3">
                      <Badge tone={f.kind === "term" ? "danger" : f.kind === "clarity" ? "neutral" : "warning"}>{c.kinds[f.kind]}</Badge>
                      {f.trait && <span className="text-caption text-text-muted">{traitName(f.trait)}</span>}
                    </div>
                    <bdi dir="auto" className="text-body font-medium text-text">{c.quote(f.excerpt)}</bdi>
                    <p className="text-body text-text-muted">{f.issue || (f.word ? c.avoidedWord(f.word) : "")}</p>
                    {f.suggestion && (
                      <p className="text-body text-text">
                        <span className="text-text-muted">{c.suggestion} </span>
                        <bdi dir="auto">{f.suggestion}</bdi>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </SurfaceCard>
      )}

      <p className="max-w-prose text-caption text-text-muted">{c.privacy}</p>
    </div>
  );
}
