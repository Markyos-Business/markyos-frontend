"use client";

import { type ReactNode, useState } from "react";
import { Avatar, Button, ChipSelector, Icon, InputField, SelectField, TextareaField } from "@/components/ui";
import type { Lang } from "@/types";
import type { VoiceAnswers } from "../api/onboarding.api";
import { options, pick } from "../copy";
import { VOICE_ARABIC, VOICE_COPY as c, VOICE_ENGLISH, VOICE_NEVER, VOICE_TRAITS } from "../voice-copy";
import { TaskCard, TaskHead } from "./task-shell";

const MAX_CHARS = 20_000;
const MAX_TRAITS = 3;

const Counter = ({ value, of }: { value: number; of: number }) => (
  <span dir="ltr" className="font-mono text-caption tabular-nums text-text-muted">
    {value.toLocaleString("en")} / {of.toLocaleString("en")}
  </span>
);

/** V01: the guidelines they already have. */
export function VoicePaste({ lang, text, onText, onSubmit, onQuestions, onManual }: { lang: Lang; text: string; onText: (text: string) => void; onSubmit: () => void; onQuestions: () => void; onManual: () => void }) {
  const p = (copy: { en: string; ar: string }) => pick(copy, lang);
  const [asked, setAsked] = useState(false);
  const over = text.length > MAX_CHARS;
  const error = over ? p(c.tooLong) : asked && !text.trim() ? p(c.pasteEmpty) : undefined;
  return (
    <TaskCard className="flex flex-col gap-space-8 mk-quiet-fields" data-voice-source="paste">
      <TaskHead title={p(c.pasteTitle)} sub={p(c.pasteHelper)} side={<Avatar variant="nabeeh" size={40} />} />
      <div className="flex flex-col gap-space-3">
        <TextareaField label={p(c.pasteLabel)} dir="auto" rows={9} value={text} onChange={(e) => onText(e.target.value)} error={error} />
        <div className="flex justify-end">
          <Counter value={text.length} of={MAX_CHARS} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-space-4 rounded-frame border border-hairline bg-canvas px-space-6 py-space-4">
        <span className="text-caption text-text-muted">{p(c.filesLater)}</span>
        <Button variant="ghost" size="inline" className="text-caption underline underline-offset-4" onClick={onQuestions}>
          {p(c.switchToQuestions)}
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <Button variant="secondary" size="lg" onClick={onManual}>
          {p(c.manual)}
        </Button>
        <Button variant="primary" size="lg" iconEnd={<Icon name="sparkles" size={16} />} onClick={() => (text.trim() && !over ? onSubmit() : setAsked(true))}>
          {p(c.pasteButton)}
        </Button>
      </div>
    </TaskCard>
  );
}

function Question({ n, title, side, children }: { n: number; title: string; side?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-4">
      <div className="flex items-center justify-between gap-space-4">
        <h2 className="text-h5 font-semibold text-text">
          {n}. {title}
        </h2>
        {side}
      </div>
      {children}
    </div>
  );
}

/** V02: five quick groups for a brand with nothing written down. */
export function VoiceQuestions({ lang, answers, onAnswers, onSubmit, onPaste, onManual }: { lang: Lang; answers: VoiceAnswers; onAnswers: (next: VoiceAnswers) => void; onSubmit: () => void; onPaste: () => void; onManual: () => void }) {
  const p = (copy: { en: string; ar: string }) => pick(copy, lang);
  const [asked, setAsked] = useState(false);
  const set = (patch: Partial<VoiceAnswers>) => onAnswers({ ...answers, ...patch });
  // Being something and never being it can't both hold.
  const both = VOICE_TRAITS.filter((t) => answers.traits.includes(t.value) && answers.never.includes(t.value)).map(p);
  const full = answers.traits.length >= MAX_TRAITS;
  const error = both.length ? p(c.conflict(both.join(lang === "ar" ? "، " : ", "))) : asked && !answers.traits.length ? p(c.pickTrait) : "";
  const unset = { value: "", label: p(c.notSet) };
  return (
    <TaskCard className="flex flex-col gap-space-9 mk-quiet-fields" data-voice-source="questions">
      <TaskHead
        title={p(c.questionsTitle)}
        sub={p(c.questionsHelper)}
        side={
          <Button variant="ghost" size="inline" className="text-caption underline underline-offset-4" onClick={onPaste}>
            {p(c.switchToPaste)}
          </Button>
        }
      />
      <Question n={1} title={p(c.q1)} side={<Counter value={answers.traits.length} of={MAX_TRAITS} />}>
        <ChipSelector
          multiple
          tone="ink"
          label={p(c.q1)}
          options={options(VOICE_TRAITS, lang).map((o) => ({ ...o, disabled: full && !answers.traits.includes(o.value) }))}
          value={answers.traits}
          onChange={(traits) => set({ traits })}
        />
      </Question>
      <Question n={2} title={p(c.q2)}>
        <ChipSelector multiple tone="danger" label={p(c.q2)} options={options(VOICE_NEVER, lang)} value={answers.never} onChange={(never) => set({ never })} />
        {error && (
          <p role="alert" className="text-caption font-semibold text-danger">
            {error}
          </p>
        )}
      </Question>
      <Question n={3} title={p(c.q3)}>
        <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
          <SelectField label={p(c.arabic)} value={answers.arabic} onChange={(arabic) => set({ arabic })} options={[unset, ...options(VOICE_ARABIC, lang)]} />
          <SelectField label={p(c.english)} value={answers.english} onChange={(english) => set({ english })} options={[unset, ...options(VOICE_ENGLISH, lang)]} />
        </div>
      </Question>
      <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
        <InputField label={`4. ${p(c.q4)}`} placeholder={p(c.q4placeholder)} dir="auto" maxLength={2000} value={answers.words} onChange={(e) => set({ words: e.target.value })} />
        <InputField label={`5. ${p(c.q5)}`} placeholder={p(c.q5placeholder)} dir="auto" maxLength={4000} value={answers.sample} onChange={(e) => set({ sample: e.target.value })} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <Button variant="secondary" size="lg" onClick={onManual}>
          {p(c.manual)}
        </Button>
        <Button variant="primary" size="lg" onClick={() => (answers.traits.length && !both.length ? onSubmit() : setAsked(true))}>
          {p(c.questionsButton)}
        </Button>
      </div>
    </TaskCard>
  );
}
