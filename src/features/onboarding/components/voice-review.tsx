"use client";

import { useState } from "react";
import { AlertBanner, Badge, Button, Icon, InputField, TextareaField } from "@/components/ui";
import type { Lang, VoiceProfileDraft } from "@/types";
import { pick } from "../copy";
import type { VoiceOrigin } from "../hooks/use-voice-setup";
import { VOICE_COPY as c } from "../voice-copy";
import { TaskCard, TaskHead } from "./task-shell";

type Copy = { en: string; ar: string };

/** "a, b؛ c" as its words. */
const split = (text: string) => text.split(/[,،;؛\n]+/).map((w) => w.trim()).filter(Boolean);

/**
 * V03: the voice to approve, one card per trait and the words beside them.
 * Each field edits the reading language's side; the other stays as drafted.
 */
export function VoiceReview({
  lang,
  initial,
  origin,
  error,
  onRetry,
  backLabel,
  onBack,
  onSave,
  onApprove,
}: {
  lang: Lang;
  initial: VoiceProfileDraft;
  origin: VoiceOrigin;
  error?: string;
  onRetry?: () => void;
  /** The way back to the source; none when there wasn't one. */
  backLabel?: Copy;
  onBack: () => void;
  onSave: (profile: VoiceProfileDraft) => void;
  onApprove?: (profile: VoiceProfileDraft) => void;
}) {
  const p = (text: Copy) => pick(text, lang);
  const ar = lang === "ar";
  const [profile, setProfile] = useState(initial);
  const [missing, setMissing] = useState(false);
  const manual = origin === "manual";

  const keys = ar ? ({ trait: "traitAr", doExample: "doExampleAr", dontExample: "dontExampleAr" } as const) : ({ trait: "trait", doExample: "doExample", dontExample: "dontExample" } as const);
  const setTrait = (i: number, key: (typeof keys)[keyof typeof keys], value: string) => {
    setMissing(false);
    setProfile((prev) => ({ ...prev, traits: prev.traits.map((t, j) => (j === i ? { ...t, [key]: value } : t)) }));
  };
  // Their picked chips come back in English only when the draft failed.
  const nameOf = (t: VoiceProfileDraft["traits"][number]) => t[keys.trait] ?? "";

  function finish(then: (profile: VoiceProfileDraft) => void) {
    if (!profile.traits.some((t) => t.trait.trim() || t.traitAr?.trim())) return setMissing(true);
    then(profile);
  }

  return (
    <TaskCard className="flex flex-col gap-space-8" data-voice-review={origin}>
      <TaskHead
        badge={origin === "draft" ? <Badge tone="info">{p(c.fromNabeeh)}</Badge> : <Badge>{p(c.byHand)}</Badge>}
        title={p(manual ? c.manualTitle : c.reviewTitle)}
        sub={p(manual ? c.manualSub : c.reviewSub)}
        side={
          <div className="flex flex-wrap gap-ctl-row">
            {onRetry && (
              <Button variant="ghost" onClick={onRetry}>
                {p(c.retry)}
              </Button>
            )}
            {backLabel && (
              <Button variant="secondary" onClick={onBack}>
                {p(backLabel)}
              </Button>
            )}
          </div>
        }
      />
      {origin === "fallback" && <AlertBanner tone="warning" message={error ? `${p(c.fallback)} (${error})` : p(c.fallback)} />}

      <div className="grid grid-cols-1 gap-space-6 md:grid-cols-2 lg:grid-cols-3">
        {profile.traits.map((t, i) => (
          <div key={i} role="group" aria-label={nameOf(t) || `${p(c.traitName)} ${i + 1}`} className="flex flex-col gap-space-5 rounded-card border border-hairline bg-surface-1 p-space-6" data-voice-trait>
            <InputField label={p(c.traitName)} dir="auto" maxLength={60} value={nameOf(t)} onChange={(e) => setTrait(i, keys.trait, e.target.value)} />
            <div className="flex flex-col gap-field-label">
              <span aria-hidden className="text-caption font-semibold text-success">{p(c.weAre)}</span>
              <TextareaField aria-label={p(c.weAre)} dir="auto" rows={3} maxLength={300} value={t[keys.doExample] ?? ""} onChange={(e) => setTrait(i, keys.doExample, e.target.value)} />
            </div>
            <div className="flex flex-col gap-field-label">
              <span aria-hidden className="text-caption font-semibold text-danger">{p(c.weAreNot)}</span>
              <TextareaField aria-label={p(c.weAreNot)} dir="auto" rows={3} maxLength={300} value={t[keys.dontExample] ?? ""} onChange={(e) => setTrait(i, keys.dontExample, e.target.value)} />
            </div>
          </div>
        ))}
      </div>
      {missing && (
        <p role="alert" className="text-caption font-semibold text-danger">
          {p(c.needOneTrait)}
        </p>
      )}

      <VoiceWords lang={lang} terms={profile.terms} onTerms={(terms) => setProfile((prev) => ({ ...prev, terms }))} />

      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        {onApprove && (
          <Button variant="secondary" size="lg" onClick={() => finish(onSave)}>
            {p(c.saveBack)}
          </Button>
        )}
        <Button variant="primary" size="lg" className="ms-auto" onClick={() => finish(onApprove ?? onSave)}>
          {p(c.approve)}
        </Button>
      </div>
    </TaskCard>
  );
}

type Terms = VoiceProfileDraft["terms"];

/** The words the brand uses and avoids: chips to read, rows to edit. */
function VoiceWords({ lang, terms, onTerms }: { lang: Lang; terms: Terms; onTerms: (terms: Terms) => void }) {
  const p = (text: Copy) => pick(text, lang);
  const [editing, setEditing] = useState(false);
  const say = terms.map((t) => (lang === "ar" ? t.sayAr || t.say : t.say || t.sayAr)).filter(Boolean);
  const avoid = terms.flatMap((t) => split(t.avoid));
  const set = (i: number, key: "say" | "sayAr" | "avoid", value: string) => onTerms(terms.map((t, j) => (j === i ? { ...t, [key]: value } : t)));
  const add = () => onTerms([...terms, { say: "", sayAr: "", avoid: "" }]);

  return (
    <div className="flex flex-col gap-space-5">
      <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
        {[
          { title: c.preferred, words: say, color: "text-success" },
          { title: c.banned, words: avoid, color: "text-danger" },
        ].map((box) => (
          <div key={box.color} className="flex flex-col gap-space-4 rounded-card border border-hairline bg-surface-1 p-space-6">
            <h2 className={`text-caption font-semibold ${box.color}`}>{p(box.title)}</h2>
            {box.words.length ? (
              <ul className="flex flex-wrap gap-space-3">
                {box.words.map((word, i) => (
                  <li key={`${word}-${i}`}>
                    <Badge>
                      <bdi>{word}</bdi>
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-caption text-text-muted">{p(c.noWords)}</p>
            )}
          </div>
        ))}
      </div>
      {editing &&
        terms.map((term, i) => (
          <div key={i} className="grid grid-cols-1 gap-space-4 sm:grid-cols-3" data-voice-word>
            <InputField label={p(c.say)} dir="ltr" maxLength={120} value={term.say} onChange={(e) => set(i, "say", e.target.value)} />
            <InputField label={p(c.sayAr)} dir="rtl" maxLength={120} value={term.sayAr} onChange={(e) => set(i, "sayAr", e.target.value)} />
            <InputField label={p(c.avoid)} dir="auto" maxLength={120} value={term.avoid} onChange={(e) => set(i, "avoid", e.target.value)} />
          </div>
        ))}
      <div className="flex flex-wrap gap-ctl-row">
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={editing}
          onClick={() => {
            if (!editing && !terms.length) add();
            setEditing(!editing);
          }}
        >
          {p(editing ? c.doneWords : c.editWords)}
        </Button>
        {editing && (
          <Button variant="ghost" size="sm" icon={<Icon name="plus" size={16} />} onClick={add}>
            {p(c.addWord)}
          </Button>
        )}
      </div>
    </div>
  );
}
