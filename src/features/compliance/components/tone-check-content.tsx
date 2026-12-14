"use client";

import { useState, type ComponentProps } from "react";
import { AlertBanner, Avatar, Badge, Button, CopyButton, EmptyHint, PageHeader, SegmentedControl, SelectField, SurfaceCard, TextareaField } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { api } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";
import { toneCopy, type ToneFlagKind, type ToneLabel, type WritingMode } from "../tone-copy";

const MAX_CHARS = 4000;

type ToneFlag = { excerpt: string; kind: ToneFlagKind; trait: string | null; issue: string; suggestion: string; start: number; end: number; word?: string };
type Allowance = { tool: string; limit: number | null; left: number | null; enforced: boolean };
type ToneAnswer = {
  score: number;
  label: ToneLabel;
  traits: { trait: string; score: number }[];
  flags: ToneFlag[];
  summary?: string;
  allowance?: Allowance;
};
type TextAnswer = {
  text: string;
  changes: { what: string; why: string }[];
  avoidedWords: string[];
  /** Each kept word with the brand's own term for it (empty when the term base has none). Absent on an older server. */
  avoidedTerms?: { word: string; instead: string }[];
  target: "en" | "ar" | null;
  allowance?: Allowance;
};
type Answer = { mode: WritingMode; tone?: ToneAnswer; text?: TextAnswer };

const MODES: WritingMode[] = ["quick", "deep", "rewrite", "translate"];
const hasArabic = (value: string) => /[\u0600-\u06FF]/.test(value);

type BadgeTone = NonNullable<ComponentProps<typeof Badge>["tone"]>;
const LABEL_TONE: Record<ToneLabel, BadgeTone> = { on_brand: "success", close: "warning", off_brand: "danger" };
/**
 * Labels only, no numbers (decided 3 Dec 2026). The golden set showed the
 * same text scoring up to 13 points apart on two runs, and the plan's rule
 * is to show the label and hide the number until the score holds within 5.
 * A trait's label uses the server's bands: 80 and up on brand, 50 up close.
 */
const labelOf = (n: number): ToneLabel => (n >= 80 ? "on_brand" : n >= 50 ? "close" : "off_brand");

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
  const [mode, setMode] = useState<WritingMode>("quick");
  const [target, setTarget] = useState<"en" | "ar" | "">("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Translate goes to the other language unless someone picks one.
  const into = target || (hasArabic(text) ? "en" : "ar");

  async function check() {
    setBusy(true);
    setError(null);
    const language = isAr ? "ar" : "en";
    const brand = `/brands/${encodeURIComponent(ws.id)}/ai`;
    try {
      if (mode === "quick") {
        const tone = await api<ToneAnswer>(`${brand}/tone-check/`, { method: "POST", body: { text, channel, language } });
        setAnswer({ mode, tone });
      } else if (mode === "deep") {
        const tone = await api<ToneAnswer>(`${brand}/writing/`, { method: "POST", body: { mode, text, channel, language } });
        setAnswer({ mode, tone });
      } else {
        const result = await api<TextAnswer>(`${brand}/writing/`, { method: "POST", body: { mode, text, channel, language, target: mode === "translate" ? into : "" } });
        setAnswer({ mode, text: result });
      }
    } catch (err) {
      setError(errorText(err, isAr ? "ar" : "en"));
    } finally {
      setBusy(false);
    }
  }

  const allowance = answer?.tone?.allowance ?? answer?.text?.allowance;
  const left =
    allowance?.enforced && allowance.limit !== null && allowance.left !== null
      ? (allowance.tool === "writing" ? c.writingLeft : c.left)(allowance.left, allowance.limit)
      : null;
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

      {/* Checking writing edits nothing of the brand: viewers on Company check their own. */}
      <SurfaceCard className="flex flex-col gap-field-stack" data-viewer-input>
        <SegmentedControl<WritingMode>
          label={c.mode}
          // Four tasks share the row; on a phone they go two by two so none is cut.
          fullWidth
          gridOnPhone
          value={mode}
          onChange={(next) => {
            setMode(next);
            setAnswer(null);
          }}
          options={MODES.map((value) => ({ value, label: c.modes[value] }))}
        />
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
        {mode === "translate" && (
          <SegmentedControl<"en" | "ar">
            label={c.into}
            value={into}
            onChange={setTarget}
            options={[
              { value: "ar", label: c.languages.ar },
              { value: "en", label: c.languages.en },
            ]}
          />
        )}
        <div className="flex flex-wrap items-center gap-ctl-row">
          <Button variant="primary" loading={busy} disabled={!text.trim() || traits.length === 0} onClick={() => void check()}>
            {c.run[mode]}
          </Button>
          {left && <span className="text-caption text-text-muted">{left}</span>}
        </div>
        {error && <AlertBanner tone="danger" message={error} />}
      </SurfaceCard>

      {answer?.text && (
        <SurfaceCard className="flex flex-col gap-space-8" data-writing-result={answer.mode}>
          <div className="flex flex-wrap items-center justify-between gap-ctl-row">
            <h3 className="flex items-center gap-space-3 text-h5 font-medium text-text">
              <Avatar variant="nabeeh" size={24} />
              {answer.mode === "translate" ? c.translation : c.rewrite}
            </h3>
            <CopyButton variant="secondary" size="sm" text={answer.text.text} label={c.copy} />
          </div>
          {answer.text.avoidedWords.length > 0 && (
            <AlertBanner
              tone="warning"
              message={c.stillAvoided(
                (answer.text.avoidedTerms?.length ? answer.text.avoidedTerms.map((t) => (t.instead ? c.swap(t.word, t.instead) : t.word)) : answer.text.avoidedWords).join(isAr ? "، " : ", "),
              )}
            />
          )}
          <p dir="auto" className="whitespace-pre-wrap text-body text-text">{answer.text.text}</p>
          {answer.text.changes.length > 0 && (
            <div className="flex flex-col gap-space-4">
              <h4 className="text-body font-medium text-text">{c.changes}</h4>
              <ul className="flex flex-col gap-space-3">
                {answer.text.changes.map((change, i) => (
                  <li key={i} className="flex flex-col gap-space-1 rounded-card bg-surface-sunken p-space-6">
                    <bdi dir="auto" className="text-body font-medium text-text">{change.what}</bdi>
                    <span className="text-body text-text-muted">{change.why}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </SurfaceCard>
      )}

      {answer?.tone && (
        <SurfaceCard className="flex flex-col gap-space-8" data-tone-result>
          <div className="flex flex-wrap items-center gap-space-5">
            <Avatar variant="nabeeh" size={24} />
            <span className="text-body text-text-muted">{c.score}</span>
            <Badge tone={LABEL_TONE[answer.tone.label]}>{c.labels[answer.tone.label]}</Badge>
          </div>

          {answer.tone.summary && (
            <div className="flex flex-col gap-space-2" data-tone-summary>
              <h3 className="text-h5 font-medium text-text">{c.summary}</h3>
              <p className="text-body text-text">{answer.tone.summary}</p>
            </div>
          )}

          {answer.tone.traits.length > 0 && (
            <div className="flex flex-col gap-space-5">
              <h3 className="text-h5 font-medium text-text">{c.traits}</h3>
              {answer.tone.traits.map((t) => (
                <div key={t.trait} className="flex flex-wrap items-center justify-between gap-space-3" data-tone-trait>
                  <span className="text-body text-text">{traitName(t.trait)}</span>
                  <Badge tone={LABEL_TONE[labelOf(t.score)]}>{c.labels[labelOf(t.score)]}</Badge>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-space-5">
            <h3 className="text-h5 font-medium text-text">{c.flags}</h3>
            {answer.tone.flags.length === 0 ? (
              <EmptyHint>{c.noFlags}</EmptyHint>
            ) : (
              <ul className="flex flex-col gap-space-4">
                {answer.tone.flags.map((f) => (
                  <li key={`${f.start}-${f.end}`} className="flex flex-col gap-space-2 rounded-card bg-surface-sunken p-space-6" data-tone-flag={f.kind}>
                    <div className="flex flex-wrap items-center gap-space-3">
                      <Badge tone={f.kind === "term" ? "danger" : f.kind === "clarity" ? "neutral" : "warning"}>{c.kinds[f.kind]}</Badge>
                      {f.trait && <span className="text-caption text-text-muted">{traitName(f.trait)}</span>}
                    </div>
                    <bdi dir="auto" className="text-body font-medium text-text">{c.quote(f.excerpt)}</bdi>
                    <p className="text-body text-text-muted">{f.kind === "term" && f.word ? c.avoidedWord(f.word) : f.issue}</p>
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
