"use client";

import Link from "next/link";
import { type FormEvent, useId, useState } from "react";
import { AlertBanner, Button, Icon, InputField, RadioCardGroup, SelectField } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { GOALS, HEARD_FROM, INDUSTRIES, ONBOARDING_COPY as c, TEAM_SIZES, options, pick } from "../copy";
import { useFirstMove } from "../hooks/use-first-move";
import type { ActiveOnboarding, OnboardingPatch } from "../types";
import { ChoiceRow } from "./choice-row";
import { OnboardingShell } from "./onboarding-shell";
import type { SaveStateKind } from "./task-bar";

/**
 * A02 (Stitch a5): the workspace's name and what to start with, then a few
 * optional details folded away. Name and goal are kept as they're given, so
 * leaving and coming back finds them.
 */
export function AboutStep({ onboarding, onSave }: { onboarding: ActiveOnboarding; onSave: (patch: OnboardingPatch) => Promise<unknown> }) {
  const { lang } = useInterfaceLang();
  const side = onboarding.side;
  const move = useFirstMove(onboarding, onSave);
  const [name, setName] = useState(onboarding.orgName);
  const [goal, setGoal] = useState(onboarding.goal);
  const [team, setTeam] = useState(onboarding.teamSize);
  const [industry, setIndustry] = useState(onboarding.industry);
  const [heard, setHeard] = useState(onboarding.heardFrom);
  const [more, setMore] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; goal?: string; form?: string }>({});
  const [busy, setBusy] = useState<"" | "next" | "skip">("");
  const [draft, setDraft] = useState<SaveStateKind>("idle");
  const moreId = useId();

  async function keep(patch: OnboardingPatch) {
    setDraft("saving");
    try {
      await onSave(patch);
      setDraft("saved");
    } catch {
      setDraft("failed");
    }
  }

  async function leave(kind: "next" | "skip", action: () => Promise<unknown>) {
    setBusy(kind);
    try {
      await action();
    } catch {
      setErrors({ form: pick(c.prepareFailed, lang) });
      setBusy("");
    }
  }

  const answers = () => ({ orgName: name.trim(), goal, teamSize: team, industry, heardFrom: heard });

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = pick(c.nameError, lang);
    if (!goal) next.goal = pick(c.goalError, lang);
    setErrors(next);
    if (next.name || next.goal) return;
    void leave("next", () => onSave({ ...answers(), step: "first" }));
  }

  const skip = () => void leave("skip", () => move.skip(answers()));

  return (
    <OnboardingShell
      screen="about"
      step={2}
      title={pick(c.aboutTitle, lang)}
      subtitle={pick(c.aboutSub, lang)}
      saveState={draft}
      onOpenWorkspace={skip}
      busy={!!busy}
      footer={
        <Link href="/account?tab=profile" className="text-caption text-text-muted underline-offset-2 hover:underline">
          {pick(c.wrongType, lang)}
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-field-stack">
        <AlertBanner message={errors.form} />
        <InputField
          label={pick(c.nameLabel, lang)}
          placeholder={pick(c.namePlaceholder[side], lang)}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          onBlur={() => name.trim() && name.trim() !== onboarding.orgName && void keep({ orgName: name.trim() })}
          error={errors.name}
          dir="auto"
          maxLength={120}
          autoFocus
          required
        />
        <div className="flex flex-col gap-field-label">
          <p className="text-body font-semibold text-text">{pick(c.goalLabel, lang)}</p>
          <RadioCardGroup
            inline
            label={pick(c.goalLabel, lang)}
            options={GOALS[side].map((g) => ({ value: g.value, label: pick(g, lang), hint: pick(g.hint, lang), icon: g.icon }))}
            value={goal || null}
            onChange={(value) => {
              setGoal(value);
              setErrors((prev) => ({ ...prev, goal: undefined }));
              void keep({ goal: value });
            }}
            error={errors.goal}
          />
        </div>
        <div className="flex flex-col overflow-hidden rounded-frame border border-hairline bg-canvas">
          <Button
            variant="ghost"
            block
            aria-expanded={more}
            aria-controls={moreId}
            onClick={() => setMore(!more)}
            iconEnd={<Icon name={more ? "angle-up" : "angle-down"} size={16} />}
            className="justify-between text-caption text-text-muted [&>span:first-child]:w-full [&>span:first-child>span]:justify-between"
          >
            {pick(c.optional, lang)}
          </Button>
          {more && (
            <div id={moreId} className="flex flex-col gap-field-stack border-t border-hairline px-space-6 py-space-6">
              <ChoiceRow label={pick(c.teamLabel[side], lang)} options={options(TEAM_SIZES[side], lang)} value={team} onChange={setTeam} />
              <ChoiceRow label={pick(c.industryLabel[side], lang)} options={options(INDUSTRIES[side], lang)} value={industry} onChange={setIndustry} />
              <SelectField label={pick(c.heardLabel, lang)} placeholder={pick(c.heardPlaceholder, lang)} options={options(HEARD_FROM, lang)} value={heard} onChange={setHeard} />
            </div>
          )}
        </div>
        <Button type="submit" variant="primary" size="lg" loading={busy === "next"} disabled={busy === "skip"} iconEnd={<Icon name="arrow-right" size={16} />} className="w-full">
          {pick(c.continue, lang)}
        </Button>
        <div className="flex justify-end">
          <Button variant="ghost" className="text-text-muted" disabled={busy === "next"} loading={busy === "skip"} onClick={skip}>
            {pick(c.skip, lang)}
          </Button>
        </div>
      </form>
    </OnboardingShell>
  );
}
