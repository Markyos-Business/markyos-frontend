"use client";

import { type FormEvent, useState } from "react";
import { AlertBanner, Button, Icon, InputField, RadioCardGroup } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { ONBOARDING_COPY as c, PROJECT_TYPES, options, pick } from "../copy";
import { useFirstMove } from "../hooks/use-first-move";
import type { ActiveOnboarding, OnboardingPatch } from "../types";
import { ChoiceRow } from "./choice-row";
import { OnboardingShell } from "./onboarding-shell";

/**
 * Screen 3, "The first move" (Stitch a5). A studio names its first client and
 * gets that questionnaire ready to send; a company starts on its voice. Both
 * can skip, and the checklist offers the same move later.
 */
export function FirstStep({ onboarding, onSave }: { onboarding: ActiveOnboarding; onSave: (patch: OnboardingPatch) => Promise<unknown> }) {
  const { lang } = useInterfaceLang();
  const side = onboarding.side;
  const move = useFirstMove(onSave);
  const [client, setClient] = useState("");
  const [type, setType] = useState("new_brand");
  const [errors, setErrors] = useState<{ client?: string; form?: string }>({});
  const [busy, setBusy] = useState<"" | "prepare" | "skip" | "voice" | "demo">("");

  async function run(kind: typeof busy, action: () => Promise<void>) {
    setBusy(kind);
    setErrors({});
    try {
      await action();
    } catch {
      setErrors({ form: pick(kind === "demo" ? c.demoFailed : c.prepareFailed, lang) });
      setBusy("");
    }
  }

  function prepare(e: FormEvent) {
    e.preventDefault();
    if (!client.trim()) return setErrors({ client: pick(c.clientError, lang) });
    void run("prepare", () => move.prepareForm(client.trim(), type, lang));
  }

  const footer = (
    <div className="flex flex-col items-center gap-space-3">
      <Button variant="secondary" size="sm" icon={<Icon name="eye" size={16} />} disabled={!!busy} loading={busy === "demo"} onClick={() => void run("demo", move.tryDemo)}>
        {pick(c.tryDemo[side], lang)}
      </Button>
      <Button variant="ghost" size="sm" disabled={!!busy} loading={busy === "skip"} onClick={() => void run("skip", () => move.skip(side, onboarding.orgName))}>
        {pick(c.skip[side], lang)}
      </Button>
      <Button variant="ghost" size="sm" icon={<Icon name="arrow-left" size={16} />} disabled={!!busy} onClick={() => void move.back()}>
        {pick(c.back, lang)}
      </Button>
      <p className="text-caption text-text-muted">{pick(c.editable, lang)}</p>
    </div>
  );

  return (
    <OnboardingShell screen="first" title={pick(c.firstTitle[side], lang)} subtitle={pick(c.firstSub[side], lang)} step={pick(c.step(2, 2), lang)} footer={footer}>
      <AlertBanner message={errors.form} />
      {side === "studio" ? (
        <form onSubmit={prepare} noValidate className="flex flex-col gap-field-stack">
          <InputField
            label={pick(c.clientLabel, lang)}
            placeholder={pick(c.clientPlaceholder, lang)}
            value={client}
            onChange={(e) => setClient(e.target.value)}
            error={errors.client}
            dir="auto"
            maxLength={120}
            autoFocus
            required
          />
          <ChoiceRow label={pick(c.typeLabel, lang)} options={options(PROJECT_TYPES, lang)} value={type} onChange={setType} />
          <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy === "prepare"} disabled={!!busy && busy !== "prepare"}>
            {pick(busy === "prepare" ? c.preparing : c.prepare, lang)}
          </Button>
        </form>
      ) : (
        <RadioCardGroup
          label={pick(c.firstTitle.company, lang)}
          value={null}
          onChange={(source) => void run("voice", () => move.startVoice(onboarding.orgName, source as "paste" | "questions"))}
          options={[
            { value: "paste", label: pick(c.voiceA, lang), hint: pick(c.voiceALine, lang), icon: "clipboard-list" },
            { value: "questions", label: pick(c.voiceB, lang), hint: pick(c.voiceBLine, lang), icon: "pen" },
          ]}
        />
      )}
    </OnboardingShell>
  );
}
