"use client";

import { useState, type ComponentProps } from "react";
import { AlertBanner, Avatar, Badge, Button, CopyButton, EmptyHint, PageHeader, SegmentedControl, SelectField, SurfaceCard, TextareaField } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { api } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";
import { strategyCopy } from "@/features/strategy";
import { toneCopy, type ToneLabel, type WritingMode } from "../tone-copy";
import { applyFix, byImportance, insteadOf, rewrittenSentence, sentenceGroups, sentenceOf, severityOf, type ToneFlag } from "../utils/tone-result";
import { TonedText } from "./toned-text";
import { useSearchParams } from "next/navigation";
import { FIRST_CHECK_SAMPLE, FirstCheckHint, FirstCheckNext } from "@/features/onboarding";
import { trackProductEvent } from "@/lib/api/product-events";

const MAX_CHARS = 4000;

type Allowance = { tool: string; limit: number | null; left: number | null; enforced: boolean };
type ToneAnswer = {
  score: number;
  label: ToneLabel;
  /** One line on why the label fits; "" or absent: worded from the label. */
  verdict?: string;
  /** The text as checked, which the offsets refer to. Absent on an older server. */
  text?: string;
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
const SEVERITY_TONE: Record<"high" | "medium" | "low", BadgeTone> = { high: "danger", medium: "warning", low: "neutral" };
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
  // Onboarding's guided first check (?first=1): a sample text, then the next step.
  const first = useSearchParams().get("first") === "1";
  const traits = ws.strategy.voiceTraits ?? [];
  const channels = ws.strategy.voiceChannels ?? [];
  const [text, setText] = useState("");
  const [channel, setChannel] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<WritingMode>("quick");
  const [target, setTarget] = useState<"en" | "ar" | "">("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The tone result as Replace changes it: the text and the notes still open.
  const [checked, setChecked] = useState<{ text: string; flags: ToneFlag[]; replaced: number; channel: string } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  // Translate goes to the other language unless someone picks one.
  const into = target || (hasArabic(text) ? "en" : "ar");

  function showTone(m: WritingMode, tone: ToneAnswer) {
    trackProductEvent("tone_check_completed", { mode: m, label: tone.label, first: first ? 1 : 0 }, ws.id);
    setAnswer({ mode: m, tone });
    setChecked({ text: tone.text ?? text.trim(), flags: tone.flags, replaced: 0, channel });
    setSelected(null);
  }

  async function check() {
    setBusy(true);
    setError(null);
    const language = isAr ? "ar" : "en";
    const brand = `/brands/${encodeURIComponent(ws.id)}/ai`;
    try {
      if (mode === "quick") {
        const tone = await api<ToneAnswer>(`${brand}/tone-check/`, { method: "POST", body: { text, channel, language } });
        showTone(mode, tone);
      } else if (mode === "deep") {
        const tone = await api<ToneAnswer>(`${brand}/writing/`, { method: "POST", body: { mode, text, channel, language } });
        showTone(mode, tone);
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
  const traitOf = (name: string) => traits.find((t) => t.trait === name || t.traitAr === name);
  const traitName = (name: string) => {
    const known = traitOf(name);
    return known ? (isAr ? known.traitAr || known.trait : known.trait || known.traitAr) || name : name;
  };
  // The voice rule or Glossary term a note breaks, from the brand's own strategy.
  const ruleOf = (f: ToneFlag): { rule: string; example?: string } => {
    if (f.kind === "term" && f.word) return { rule: c.ruleTerm(f.word, insteadOf(f.word, ws.strategy.keyTerms ?? [], isAr)) };
    if (f.kind === "trait" && f.trait) {
      const t = traitOf(f.trait);
      const example = t ? (isAr ? t.dontExampleAr || t.dontExample : t.dontExample || t.dontExampleAr) : "";
      return { rule: c.ruleTrait(traitName(f.trait)), example: example || undefined };
    }
    if (f.kind === "register") {
      const ch = channels.find((x) => x.channel === checked?.channel);
      const register = ch ? strategyCopy(isAr).voice.registers[ch.register] : "";
      return { rule: ch && register ? c.ruleRegister(isAr ? ch.channelAr || ch.channel : ch.channel, register) : c.ruleRegisterAny };
    }
    return { rule: c.ruleClarity };
  };
  // Replace edits the text as checked; once the writing is changed by hand the offsets no longer fit.
  const inSync = !!checked && text.trim() === checked.text;
  function replace(f: ToneFlag) {
    if (!checked || !inSync) return;
    const next = applyFix(checked.text, checked.flags, f);
    setChecked({ ...checked, text: next.text, flags: next.flags, replaced: checked.replaced + 1 });
    setText(next.text);
    setSelected(null);
  }
  const groups = checked ? sentenceGroups(checked.flags) : [];
  const shown = checked
    ? byImportance(selected === null ? checked.flags : checked.flags.filter((f) => sentenceOf(f)[0] >= selected && sentenceOf(f)[0] < (groups.find((g) => g.start === selected)?.end ?? selected + 1)))
    : [];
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
            setChecked(null);
          }}
          options={MODES.map((value) => ({ value, label: c.modes[value] }))}
        />
        {first && mode === "quick" && <FirstCheckHint lang={isAr ? "ar" : "en"} onSample={() => setText(FIRST_CHECK_SAMPLE(isAr ? "ar" : "en"))} />}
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
            <h3 className="flex items-center gap-space-3 text-h5 font-bold text-text">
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

      {answer?.tone && checked && (
        <SurfaceCard className="flex flex-col gap-space-8" data-tone-result>
          <div className="flex flex-col gap-space-3" data-tone-verdict={answer.tone.label}>
            <div className="flex flex-wrap items-center gap-space-5">
              <Avatar variant="nabeeh" size={24} />
              <span className="text-body text-text-muted">{c.score}</span>
              <Badge tone={LABEL_TONE[answer.tone.label]}>{c.labels[answer.tone.label]}</Badge>
            </div>
            <p dir="auto" className="text-body text-text">{answer.tone.verdict || c.verdictFallback[answer.tone.label]}</p>
          </div>

          {answer.tone.summary && (
            <div className="flex flex-col gap-space-2" data-tone-summary>
              <h3 className="text-h5 font-bold text-text">{c.summary}</h3>
              <p className="text-body text-text">{answer.tone.summary}</p>
            </div>
          )}

          {groups.length > 0 && (
            <div className="flex flex-col gap-space-3">
              <h3 className="text-h5 font-bold text-text">{c.yourText}</h3>
              <p className="text-caption text-text-muted">{c.yourTextHint}</p>
              <div className="rounded-card bg-surface-sunken p-space-6">
                <TonedText text={checked.text} groups={groups} selected={selected} onSelect={(start) => setSelected(selected === start ? null : start)} label={c.sentenceNotes} />
              </div>
            </div>
          )}
          {!inSync && <AlertBanner tone="info" message={c.textChanged} />}

          <div className="flex flex-col gap-space-5">
            <div className="flex flex-wrap items-center justify-between gap-ctl-row">
              <h3 className="text-h5 font-bold text-text">{c.flags}</h3>
              {selected !== null && (
                <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                  {c.showAll}
                </Button>
              )}
            </div>
            {checked.flags.length === 0 ? (
              checked.replaced > 0 ? <AlertBanner tone="success" message={c.allHandled} /> : <EmptyHint>{c.noFlags}</EmptyHint>
            ) : (
              <ul className="flex flex-col gap-space-4">
                {shown.map((f) => {
                  const { rule, example } = ruleOf(f);
                  const rewrite = rewrittenSentence(checked.text, f);
                  const severity = severityOf(f);
                  return (
                    <li key={`${f.start}-${f.end}-${f.kind}`} className="flex flex-col gap-space-3 rounded-card bg-surface-sunken p-space-6" data-tone-flag={f.kind} data-tone-severity={severity}>
                      <div className="flex flex-wrap items-center gap-space-3">
                        <Badge tone={SEVERITY_TONE[severity]}>{c.severity[severity]}</Badge>
                        <Badge tone="neutral">{c.kinds[f.kind]}</Badge>
                      </div>
                      <bdi dir="auto" className="text-body font-medium text-text">{c.quote(f.excerpt)}</bdi>
                      {/* A Glossary word's rule below says it all; other notes say what's wrong first. */}
                      {!(f.kind === "term" && f.word) && f.issue && <p dir="auto" className="text-body text-text-muted">{f.issue}</p>}
                      <p className="text-body text-text" data-tone-rule>
                        <span className="text-text-muted">{c.breaks} </span>
                        {rule}
                        {example && (
                          <>
                            {" "}
                            <bdi dir="auto" className="text-text-muted">{c.notLike(example)}</bdi>
                          </>
                        )}
                      </p>
                      {rewrite && (
                        <div className="flex flex-col gap-space-2" data-tone-rewrite>
                          <span className="text-caption text-text-muted">{c.rewriteLabel}</span>
                          <bdi dir="auto" className="text-body text-text">{rewrite}</bdi>
                          <div>
                            <Button variant="secondary" size="sm" disabled={!inSync} disabledReason={inSync ? undefined : c.textChanged} onClick={() => replace(f)}>
                              {c.replace}
                            </Button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {answer.tone.traits.length > 0 && (
            <div className="flex flex-col gap-space-5">
              <h3 className="text-h5 font-bold text-text">{c.traits}</h3>
              {answer.tone.traits.map((t) => (
                <div key={t.trait} className="flex flex-wrap items-center justify-between gap-space-3" data-tone-trait>
                  <span className="text-body text-text">{traitName(t.trait)}</span>
                  <Badge tone={LABEL_TONE[labelOf(t.score)]}>{c.traitLabels[labelOf(t.score)]}</Badge>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      )}

      {first && answer?.tone && <FirstCheckNext lang={isAr ? "ar" : "en"} teamHref={`/w/${ws.slug}/team`} />}

      <p className="max-w-prose text-caption text-text-muted">{c.privacy}</p>
    </div>
  );
}
