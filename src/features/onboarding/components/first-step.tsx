"use client";

import { type FormEvent, useState } from "react";
import { AlertBanner, Button, Icon, InputField, RadioCardGroup, SegmentedControl, SelectField } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { FIRST_TASK, ONBOARDING_COPY as c, PROJECT_TYPES, options, pick } from "../copy";
import { useFirstMove } from "../hooks/use-first-move";
import type { ActiveOnboarding, OnboardingPatch } from "../types";
import { strategyWays, type StrategyStart } from "../strategy-copy";
import { OnboardingShell } from "./onboarding-shell";

/** The "Add a new one…" choice in the list of brands. */
const NEW = "new";

/**
 * A03 (Stitch a5): the start of the task their goal opens. Most ask one
 * thing, which brand it's for: a name, or one of the brands they already
 * have (someone changing their goal). "Later" goes to the workspace, where
 * the first steps offer the same task.
 */
export function FirstStep({ onboarding, onSave }: { onboarding: ActiveOnboarding; onSave: (patch: OnboardingPatch) => Promise<unknown> }) {
  const { lang } = useInterfaceLang();
  const company = onboarding.side === "company";
  const goal = FIRST_TASK[onboarding.goal] ? onboarding.goal : company ? "strategy" : "discovery";
  const task = FIRST_TASK[goal];
  const move = useFirstMove(onboarding, onSave);
  const [chosen, setChosen] = useState(move.brands[0]?.id ?? NEW);
  // A company's brand carries its own name; a studio's is its client's.
  const [name, setName] = useState(company ? onboarding.orgName : "");
  const [type, setType] = useState("new_brand");
  const [source, setSource] = useState<"paste" | "questions">("paste");
  const [way, setWay] = useState<StrategyStart>("file");
  const [errors, setErrors] = useState<{ name?: string; form?: string }>({});
  const [busy, setBusy] = useState<"" | "start" | "skip" | "back" | "demo">("");

  async function run(kind: typeof busy, action: () => Promise<unknown>) {
    setBusy(kind);
    setErrors({});
    try {
      await action();
    } catch {
      setErrors({ form: pick(kind === "demo" ? c.demoFailed : c.prepareFailed, lang) });
      setBusy("");
    }
  }

  const fresh = chosen === NEW;
  // The strategy and the writing check ask what they have, not a name: it's the company's own brand.
  const asksName = goal !== "check" && goal !== "strategy";

  function start(e: FormEvent) {
    e.preventDefault();
    if (fresh && !name.trim()) return setErrors({ name: pick(c.brandError, lang) });
    move.withBrand(fresh ? { name: name.trim() } : { id: chosen }, (brand) =>
      void run("start", () => move.open(goal, brand, { name: fresh ? name.trim() : brand.name, template: type, lang, source: goal === "voice" ? "questions" : source, way }))
    );
  }

  const skip = () => void run("skip", () => move.skip());
  const other = (kind: typeof busy) => !!busy && busy !== kind;

  return (
    <OnboardingShell screen="first" step={3} eyebrow={pick(task.eyebrow, lang)} title={pick(task.title, lang)} subtitle={pick(task.sub, lang)} saveState="saved" onOpenWorkspace={skip} busy={!!busy}>
      <form onSubmit={start} noValidate className="flex flex-col gap-field-stack">
        <AlertBanner message={errors.form} />
        {asksName && move.brands.length > 0 && (
          <SelectField
            label={pick(company ? c.companyBrandLabel : c.brandLabel, lang)}
            value={chosen}
            onChange={setChosen}
            options={[...move.brands.map((b) => ({ value: b.id, label: b.name })), { value: NEW, label: pick(c.newBrand, lang) }]}
          />
        )}
        {asksName && fresh && (
          <InputField
            label={task.label ? pick(task.label, lang) : undefined}
            placeholder={pick(company ? c.namePlaceholder.company : c.clientPlaceholder, lang)}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            dir="auto"
            maxLength={120}
            autoFocus
            required
          />
        )}
        {goal === "discovery" && <SegmentedControl fullWidth label={pick(c.typeLabel, lang)} options={options(PROJECT_TYPES, lang)} value={type} onChange={setType} />}
        {goal === "strategy" && <RadioCardGroup columns={1} label={pick(task.title, lang)} value={way} onChange={setWay} options={strategyWays(lang)} />}
        {goal === "check" && (
          <RadioCardGroup
            columns={1}
            label={pick(task.title, lang)}
            value={source}
            onChange={setSource}
            options={[
              { value: "paste", label: pick(c.voiceA, lang), hint: pick(c.voiceALine, lang), icon: "clipboard-list" },
              { value: "questions", label: pick(c.voiceB, lang), hint: pick(c.voiceBLine, lang), icon: "voice" },
            ]}
          />
        )}
        {(goal === "sites" || goal === "hub") && (
          <p className="flex items-center gap-space-3 rounded-frame border border-hairline bg-canvas px-space-5 py-space-4 text-caption text-text-muted">
            <Icon name="lock" size={16} className="shrink-0" />
            {pick(c.privateNote, lang)}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy === "start"} disabled={other("start")} iconEnd={<Icon name="arrow-right" size={16} />}>
          {pick(task.cta, lang)}
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-ctl-row">
          <Button variant="ghost" className="text-text-muted" icon={<Icon name="arrow-left" size={16} />} loading={busy === "back"} disabled={other("back")} onClick={() => void run("back", move.back)}>
            {pick(c.back, lang)}
          </Button>
          <div className="flex items-center gap-ctl-row">
            <Button variant="ghost" loading={busy === "demo"} disabled={other("demo")} onClick={() => void run("demo", move.tryDemo)}>
              {pick(c.tryDemo, lang)}
            </Button>
            <Button variant="ghost" className="text-text-muted" loading={busy === "skip"} disabled={other("skip")} onClick={skip}>
              {pick(c.later, lang)}
            </Button>
          </div>
        </div>
      </form>
    </OnboardingShell>
  );
}
