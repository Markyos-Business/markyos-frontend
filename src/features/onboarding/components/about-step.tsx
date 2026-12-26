"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { AlertBanner, Button, InputField, SelectField } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { GOALS, HEARD_FROM, INDUSTRIES, ONBOARDING_COPY as c, TEAM_SIZES, options, pick } from "../copy";
import type { ActiveOnboarding, OnboardingPatch } from "../types";
import { ChoiceRow } from "./choice-row";
import { OnboardingShell } from "./onboarding-shell";

/**
 * Screen 2 of the spec, "About you" (Stitch a5): a name and a main goal, then
 * three optional taps. Screen 1, the studio-or-company fork, is the account
 * type chosen at sign-up, so the wizard starts here.
 */
export function AboutStep({ onboarding, onSave }: { onboarding: ActiveOnboarding; onSave: (patch: OnboardingPatch) => Promise<unknown> }) {
  const { lang } = useInterfaceLang();
  const side = onboarding.side;
  const [name, setName] = useState(onboarding.orgName);
  const [goal, setGoal] = useState(onboarding.goal);
  const [team, setTeam] = useState(onboarding.teamSize);
  const [industry, setIndustry] = useState(onboarding.industry);
  const [heard, setHeard] = useState(onboarding.heardFrom);
  const [errors, setErrors] = useState<{ name?: string; goal?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = pick(c.nameError, lang);
    if (!goal) next.goal = pick(c.goalError, lang);
    setErrors(next);
    if (next.name || next.goal) return;
    setBusy(true);
    try {
      await onSave({ orgName: name.trim(), goal, teamSize: team, industry, heardFrom: heard, step: "first" });
    } catch {
      setErrors({ form: pick(c.prepareFailed, lang) });
      setBusy(false);
    }
  }

  return (
    <OnboardingShell
      screen="about"
      title={pick(c.aboutTitle[side], lang)}
      subtitle={pick(c.aboutSub, lang)}
      step={pick(c.step(1, 2), lang)}
      footer={
        <Link href="/account?tab=profile" className="text-caption text-text-muted underline-offset-2 hover:underline">
          {pick(c.wrongType, lang)}
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-field-stack">
        <AlertBanner message={errors.form} />
        <InputField
          label={pick(c.nameLabel[side], lang)}
          placeholder={pick(c.namePlaceholder[side], lang)}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          dir="auto"
          maxLength={120}
          autoFocus
          required
        />
        <ChoiceRow label={pick(c.goalLabel, lang)} options={options(GOALS[side], lang)} value={goal} onChange={setGoal} error={errors.goal} />
        <ChoiceRow label={pick(c.teamLabel[side], lang)} options={options(TEAM_SIZES[side], lang)} value={team} onChange={setTeam} />
        <ChoiceRow label={pick(c.industryLabel[side], lang)} options={options(INDUSTRIES[side], lang)} value={industry} onChange={setIndustry} />
        <SelectField
          label={pick(c.heardLabel, lang)}
          placeholder={pick(c.heardPlaceholder, lang)}
          options={options(HEARD_FROM, lang)}
          value={heard}
          onChange={setHeard}
        />
        <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">
          {pick(c.continue, lang)}
        </Button>
      </form>
    </OnboardingShell>
  );
}
