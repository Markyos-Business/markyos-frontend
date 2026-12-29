"use client";

import { useId, useState } from "react";
import { AlertBanner, Avatar, Badge, Button, CopyButton, Icon, RadioCardGroup, TextareaField, labelClasses } from "@/components/ui";
import { applyAllFixes, byImportance, type ToneFlag } from "@/features/compliance";
import { useSyncStatus } from "@/contexts/useSyncStatus";
import { useRequest } from "@/hooks/useRequest";
import { getAiLimits } from "@/lib/api/aiLimits";
import { errorText } from "@/lib/api/errorText";
import type { Lang, Workspace } from "@/types";
import { checkTone, trackOnboarding } from "../api/onboarding.api";
import { options, pick } from "../copy";
import { TRY_CHANNELS, VOICE_COPY as c } from "../voice-copy";
import { TaskCard, TaskHead } from "./task-shell";

const MAX_CHARS = 4000;
/** The notes worth a first look; the whole list is in Check. */
const NOTES = 4;

type Result = { text: string; flags: ToneFlag[]; label: string; verdict: string; sample: boolean };

/** V04 and V05: a real text against the voice just approved, then what Nabeeh would change. */
export function VoiceTry({ ws, lang }: { ws: Workspace; lang: Lang }) {
  const p = (copy: { en: string; ar: string }) => pick(copy, lang);
  const ar = lang === "ar";
  const [text, setText] = useState("");
  const [channel, setChannel] = useState("Post");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  // The server checks against the saved voice, so a voice approved a moment ago has to land first.
  const { status } = useSyncStatus();
  const checks = useRequest(() => getAiLimits(ws.id), ws.id).data?.tools.quick_check;
  const textId = useId();
  const landing = status === "pending" || status === "saving";
  const traits = ws.strategy.voiceTraits ?? [];
  const nameOf = (t: (typeof traits)[number]) => (ar ? t.traitAr || t.trait : t.trait || t.traitAr) ?? "";

  async function check() {
    setBusy(true);
    setError(null);
    try {
      const tone = await checkTone(ws.id, { text, channel, language: lang });
      void trackOnboarding("tone_check_completed", { mode: "quick", label: tone.label, first: 1 }, ws.id);
      setResult({ text: tone.text ?? text.trim(), flags: tone.flags, label: tone.label, verdict: tone.verdict ?? "", sample: text === p(c.sampleText) });
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  }

  if (result) return <VoiceResult ws={ws} lang={lang} result={result} channel={p(TRY_CHANNELS.find((o) => o.value === channel) ?? TRY_CHANNELS[0])} onEdit={() => setResult(null)} />;

  return (
    <TaskCard className="flex flex-col gap-space-8" data-voice-try="">
      <TaskHead
        title={p(c.tryTitle)}
        sub={p(c.trySub)}
        side={
          <Button variant="secondary" href={`/w/${ws.slug}/strategy`}>
            {p(c.editVoice)}
          </Button>
        }
      />
      <p className="flex flex-wrap items-center gap-space-3 rounded-lg border border-hairline bg-canvas px-space-6 py-space-4 text-caption text-text">
        <Icon name="check-circle" size={16} className="shrink-0 text-success" />
        <span className="font-semibold text-success">{p(c.approved)}</span>
        <bdi>{traits.map(nameOf).filter(Boolean).join(" • ")}</bdi>
      </p>
      <div className="flex flex-col gap-space-3">
        <span aria-hidden className={labelClasses}>{p(c.channel)}</span>
        <RadioCardGroup bare label={p(c.channel)} options={options(TRY_CHANNELS, lang)} value={channel} onChange={setChannel} />
      </div>
      <div className="flex flex-col gap-space-3">
        <div className="flex items-center justify-between gap-space-4">
          <label htmlFor={textId} className={labelClasses}>{p(c.text)}</label>
          <Button variant="ghost" size="sm" onClick={() => setText(p(c.sampleText))}>
            {p(c.sample)}
          </Button>
        </div>
        <TextareaField id={textId} dir="auto" rows={6} maxLength={MAX_CHARS} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <AlertBanner tone="danger" message={error ?? undefined} />
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <span className="flex items-center gap-space-3 text-caption text-text-muted">
          <Icon name="info-circle" size={16} className="shrink-0" />
          {p(checks?.limit && checks.left !== null ? c.usesOneOf(checks.left, checks.limit) : c.usesOne)}
        </span>
        <Button variant="primary" size="lg" loading={busy || (landing && !!text.trim())} disabled={!text.trim() || !traits.length} onClick={() => void check()}>
          {p(c.check)}
        </Button>
      </div>
    </TaskCard>
  );
}

function VoiceResult({ ws, lang, result, channel, onEdit }: { ws: Workspace; lang: Lang; result: Result; channel: string; onEdit: () => void }) {
  const p = (copy: { en: string; ar: string }) => pick(copy, lang);
  const ar = lang === "ar";
  const suggestion = applyAllFixes(result.text, result.flags);
  const notes = byImportance(result.flags).slice(0, NOTES);
  const ruleOf = (f: ToneFlag) => {
    if (f.kind !== "trait") return p(c.rule[f.kind]);
    const known = (ws.strategy.voiceTraits ?? []).find((t) => t.trait === f.trait || t.traitAr === f.trait);
    return p(c.rule.trait((known ? (ar ? known.traitAr || known.trait : known.trait || known.traitAr) : f.trait) ?? ""));
  };
  return (
    <TaskCard className="flex flex-col gap-space-8" data-voice-result={result.label}>
      <div className="flex flex-wrap items-start justify-between gap-space-6">
        <div className="flex min-w-0 items-center gap-space-5">
          <Avatar variant="nabeeh" size={40} />
          <div className="flex min-w-0 flex-col items-start gap-space-2">
            {result.sample && <Badge>{p(c.exampleBadge)}</Badge>}
            <h1 className="text-h3 font-bold text-text">{p(c.resultTitle)}</h1>
          </div>
        </div>
        <Badge>
          {p(c.channel)}: {channel}
        </Badge>
      </div>

      <section className="flex flex-col gap-space-3 rounded-card border border-hairline bg-canvas p-space-6">
        <h2 className="text-caption text-text-muted">{p(c.original)}</h2>
        <p dir="auto" className="whitespace-pre-wrap text-body text-text">{result.text}</p>
      </section>

      {result.verdict && <p dir="auto" className="text-body text-text">{result.verdict}</p>}
      {notes.length === 0 ? (
        <AlertBanner tone="success" message={p(c.noNotes)} />
      ) : (
        <ul className="flex flex-col gap-space-4">
          {notes.map((f) => (
            <li key={`${f.start}-${f.end}-${f.kind}`} className="flex flex-col gap-space-3 rounded-card border border-hairline p-space-6" data-voice-note={f.kind}>
              <div className="flex flex-wrap items-center justify-between gap-space-3">
                <span className="text-caption font-semibold text-danger">{p(c.note)}</span>
                <Badge>{ruleOf(f)}</Badge>
              </div>
              <bdi dir="auto" className="text-body font-semibold text-text">{ar ? `«${f.excerpt}»` : `“${f.excerpt}”`}</bdi>
              {f.issue && <p dir="auto" className="text-body text-text-muted">{f.issue}</p>}
            </li>
          ))}
        </ul>
      )}

      {suggestion !== result.text && (
        <section className="flex flex-col gap-space-4 rounded-card border-2 border-accent bg-canvas p-space-6" data-voice-suggestion>
          <div className="flex flex-wrap items-center justify-between gap-space-4">
            <h2 className="text-body font-semibold text-text">{p(c.suggested)}</h2>
            <CopyButton variant="secondary" size="sm" text={suggestion} label={p(c.copySuggested)} copiedMessage={p(c.copied)} failedMessage={p(c.copyFailed)} />
          </div>
          <p dir="auto" className="whitespace-pre-wrap text-body text-text">{suggestion}</p>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <Button variant="secondary" size="lg" onClick={onEdit}>
          {p(c.editText)}
        </Button>
        <Button variant="primary" size="lg" href={`/w/${ws.slug}/overview`}>
          {p(c.openBrand)}
        </Button>
      </div>
    </TaskCard>
  );
}
