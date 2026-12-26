"use client";

import { useState } from "react";
import { AlertBanner, Button, ChipSelector, InputField, PageHeader, SurfaceCard, TextareaField, TypingDots } from "@/components/ui";
import type { Lang, VoiceProfileDraft, Workspace } from "@/types";
import { VOICE_ARABIC, VOICE_COPY as c, VOICE_ENGLISH, VOICE_NEVER, VOICE_TRAITS, options, pick } from "../copy";
import { useVoiceSetup } from "../hooks/use-voice-setup";
import { ChoiceRow } from "./choice-row";

const MAX_CHARS = 20_000;
const MAX_TRAITS = 5;

type Source = "paste" | "questions";

/**
 * A new company's voice (spec 4.6, Stitch a5b): paste guidelines or answer
 * five questions, the Brand Brain drafts, the person reviews and saves.
 */
export function VoiceSetupView({ ws, lang, initialSource }: { ws: Workspace; lang: Lang; initialSource: Source }) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const setup = useVoiceSetup(ws, lang);
  const [source, setSource] = useState<Source>(initialSource);

  if (setup.stage.kind === "reading") {
    return (
      <SurfaceCard className="flex flex-col items-center gap-space-6 py-space-12 text-center" role="status" aria-live="polite">
        <TypingDots label={p(c.reading)} />
        <p className="text-body text-text">{p(c.reading)}</p>
      </SurfaceCard>
    );
  }

  if (setup.stage.kind === "review") {
    return (
      <VoiceReview
        key={JSON.stringify(setup.stage.profile).length + (setup.stage.fallback ? "f" : "d")}
        lang={lang}
        initial={setup.stage.profile}
        fallback={setup.stage.fallback}
        error={setup.stage.error}
        canRetry={setup.canRetry}
        onRetry={setup.retry}
        onAccept={setup.accept}
      />
    );
  }

  return (
    <div className="flex flex-col gap-space-8">
      {source === "paste" ? (
        <PasteSource lang={lang} onSubmit={(guidelines) => void setup.draft({ source: "guidelines", guidelines })} />
      ) : (
        <QuestionsSource lang={lang} onSubmit={(answers) => void setup.draft({ source: "answers", answers })} />
      )}
      <div>
        <Button variant="ghost" onClick={() => setSource(source === "paste" ? "questions" : "paste")}>
          {p(source === "paste" ? c.switchToQuestions : c.switchToPaste)}
        </Button>
      </div>
    </div>
  );
}

function PasteSource({ lang, onSubmit }: { lang: Lang; onSubmit: (text: string) => void }) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const [text, setText] = useState("");
  const over = text.length > MAX_CHARS;
  return (
    <SurfaceCard className="flex flex-col gap-space-6">
      <PageHeader title={p(c.pasteTitle)} description={p(c.pasteHelper)} />
      <TextareaField
        label={p(c.pasteLabel)}
        dir="auto"
        rows={12}
        value={text}
        onChange={(e) => setText(e.target.value)}
        error={over ? p(c.tooLong) : undefined}
      />
      <div>
        <Button variant="primary" disabled={!text.trim() || over} onClick={() => onSubmit(text)}>
          {p(c.pasteButton)}
        </Button>
      </div>
    </SurfaceCard>
  );
}

function QuestionsSource({ lang, onSubmit }: { lang: Lang; onSubmit: (answers: { traits: string[]; never: string[]; arabic: string; english: string; words: string; sample: string }) => void }) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const [traits, setTraits] = useState<string[]>([]);
  const [own, setOwn] = useState<string[]>([]);
  const [draftOwn, setDraftOwn] = useState("");
  const [never, setNever] = useState<string[]>([]);
  const [arabic, setArabic] = useState("");
  const [english, setEnglish] = useState("");
  const [words, setWords] = useState("");
  const [sample, setSample] = useState("");
  const [error, setError] = useState("");

  const traitOptions = [...options(VOICE_TRAITS, lang), ...own.map((o) => ({ value: o, label: o }))];
  const addOwn = () => {
    const value = draftOwn.trim().slice(0, 60);
    if (!value || own.includes(value)) return;
    setOwn([...own, value]);
    if (traits.length < MAX_TRAITS) setTraits([...traits, value]);
    setDraftOwn("");
  };

  return (
    <SurfaceCard className="flex flex-col gap-space-8">
      <PageHeader title={p(c.questionsTitle)} />
      <div className="flex flex-col gap-space-4">
        <p className="text-body font-semibold text-text">{p(c.q1)}</p>
        <ChipSelector
          multiple
          label={p(c.q1)}
          options={traitOptions}
          value={traits}
          onChange={(next) => {
            setTraits(next.slice(0, MAX_TRAITS));
            setError("");
          }}
        />
        <div className="flex flex-wrap items-end gap-ctl-row">
          <div className="min-w-0 flex-1">
            <InputField
              label={p(c.addOwn)}
              value={draftOwn}
              maxLength={60}
              dir="auto"
              onChange={(e) => setDraftOwn(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addOwn();
                }
              }}
            />
          </div>
          <Button variant="secondary" disabled={!draftOwn.trim()} onClick={addOwn}>
            {p(c.addOwnButton)}
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-caption font-medium text-danger">
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-space-4">
        <p className="text-body font-semibold text-text">{p(c.q2)}</p>
        <ChipSelector multiple label={p(c.q2)} options={options(VOICE_NEVER, lang)} value={never} onChange={setNever} />
      </div>
      <ChoiceRow label={p(c.q3)} options={options(VOICE_ARABIC, lang)} value={arabic} onChange={setArabic} />
      <ChoiceRow label={p(c.q3en)} options={options(VOICE_ENGLISH, lang)} value={english} onChange={setEnglish} />
      <TextareaField label={p(c.q4)} placeholder={p(c.q4placeholder)} dir="auto" rows={3} maxLength={2000} value={words} onChange={(e) => setWords(e.target.value)} />
      <TextareaField label={p(c.q5)} hint={p(c.q5helper)} dir="auto" rows={4} maxLength={4000} value={sample} onChange={(e) => setSample(e.target.value)} />
      <div>
        <Button
          variant="primary"
          onClick={() => {
            if (!traits.length) return setError(p(c.pickTrait));
            onSubmit({ traits, never, arabic, english, words, sample });
          }}
        >
          {p(c.questionsButton)}
        </Button>
      </div>
    </SurfaceCard>
  );
}

function VoiceReview({
  lang,
  initial,
  fallback,
  error,
  canRetry,
  onRetry,
  onAccept,
}: {
  lang: Lang;
  initial: VoiceProfileDraft;
  fallback: boolean;
  error?: string;
  canRetry: boolean;
  onRetry: () => void;
  onAccept: (profile: VoiceProfileDraft) => void;
}) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const ar = lang === "ar";
  const [profile, setProfile] = useState(initial);
  const [missing, setMissing] = useState(false);

  // Each card edits the reading language's side; the other language stays as drafted.
  const keys = ar ? ({ trait: "traitAr", doExample: "doExampleAr", dontExample: "dontExampleAr" } as const) : ({ trait: "trait", doExample: "doExample", dontExample: "dontExample" } as const);
  const setTrait = (i: number, key: (typeof keys)[keyof typeof keys], value: string) =>
    setProfile((prev) => ({ ...prev, traits: prev.traits.map((t, j) => (j === i ? { ...t, [key]: value } : t)) }));
  const setTerm = (i: number, key: "say" | "sayAr" | "avoid", value: string) =>
    setProfile((prev) => ({ ...prev, terms: prev.terms.map((t, j) => (j === i ? { ...t, [key]: value } : t)) }));

  const accept = () => {
    if (!profile.traits.some((t) => t.trait.trim() || t.traitAr?.trim())) return setMissing(true);
    onAccept(profile);
  };

  return (
    <div className="flex flex-col gap-space-8" data-voice-review={fallback ? "fallback" : "draft"}>
      <PageHeader title={p(c.reviewTitle)} description={p(c.reviewSub)} />
      {fallback && <AlertBanner tone="warning" message={error ? `${p(c.fallback)} (${error})` : p(c.fallback)} />}

      <section className="flex flex-col gap-space-5" aria-labelledby="voice-traits">
        <h2 id="voice-traits" className="text-h4 font-bold text-text">
          {p(c.traits)}
        </h2>
        <div className="grid grid-cols-1 gap-space-6 lg:grid-cols-2">
          {profile.traits.map((t, i) => (
            <SurfaceCard key={i} className="flex flex-col gap-space-5" data-voice-trait>
              <InputField label={p(c.traitName)} dir="auto" maxLength={60} value={t[keys.trait] ?? ""} onChange={(e) => setTrait(i, keys.trait, e.target.value)} />
              <TextareaField label={p(c.weAre)} dir="auto" rows={2} maxLength={300} value={t[keys.doExample] ?? ""} onChange={(e) => setTrait(i, keys.doExample, e.target.value)} />
              <TextareaField label={p(c.weAreNot)} dir="auto" rows={2} maxLength={300} value={t[keys.dontExample] ?? ""} onChange={(e) => setTrait(i, keys.dontExample, e.target.value)} />
            </SurfaceCard>
          ))}
        </div>
        {missing && (
          <p role="alert" className="text-caption font-medium text-danger">
            {p(c.needOneTrait)}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-space-5" aria-labelledby="voice-words">
        <h2 id="voice-words" className="text-h4 font-bold text-text">
          {p(c.words)}
        </h2>
        {profile.terms.length ? (
          <SurfaceCard className="flex flex-col gap-space-6">
            {profile.terms.map((term, i) => (
              <div key={i} className="grid grid-cols-1 gap-space-4 sm:grid-cols-3">
                <InputField label={p(c.say)} dir="ltr" maxLength={120} value={term.say} onChange={(e) => setTerm(i, "say", e.target.value)} />
                <InputField label={p(c.sayAr)} dir="rtl" maxLength={120} value={term.sayAr} onChange={(e) => setTerm(i, "sayAr", e.target.value)} />
                <InputField label={p(c.avoid)} dir="auto" maxLength={120} value={term.avoid} onChange={(e) => setTerm(i, "avoid", e.target.value)} />
              </div>
            ))}
          </SurfaceCard>
        ) : (
          <p className="text-body text-text-muted">{p(c.noWords)}</p>
        )}
      </section>

      {profile.channels.length > 0 && (
        <section className="flex flex-col gap-space-5" aria-labelledby="voice-language">
          <h2 id="voice-language" className="text-h4 font-bold text-text">
            {p(c.language)}
          </h2>
          <SurfaceCard>
            <ul className="flex flex-col gap-space-4">
              {profile.channels.map((ch, i) => (
                <li key={i} className="flex flex-col gap-space-1">
                  <span className="text-body font-semibold text-text">{ar ? ch.channelAr || ch.channel : ch.channel}</span>
                  <span dir="auto" className="text-caption text-text-muted">
                    {ar ? ch.noteAr || ch.note : ch.note}
                  </span>
                </li>
              ))}
            </ul>
          </SurfaceCard>
        </section>
      )}

      <div className="flex flex-wrap gap-ctl-row">
        <Button variant="primary" onClick={accept}>
          {p(c.accept)}
        </Button>
        {canRetry && (
          <Button variant="secondary" onClick={onRetry}>
            {p(c.retry)}
          </Button>
        )}
      </div>
    </div>
  );
}
