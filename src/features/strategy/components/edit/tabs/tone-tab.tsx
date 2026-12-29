"use client";

import { FormEvent, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { Badge, useToast, Icon, Section, EmptyHint, Button, IconButton } from "@/components/ui";
import { ItemLangStatus, MachineDraftFlag, OtherCopyHint } from "../../shared/bilingual-ui";
import { traitIn } from "@/features/guideline-site";
import { Lang, Workspace } from "@/types";
import { InlineText, MiniInput } from "../../shared/inputs";
import { VoiceChannelsSection } from "./voice-channels";
import { hasVoicePerChannel } from "@/lib/data/accountExperience";
import { ToneScaleCard } from "./tone-scale";
import { VoiceDraftPanel } from "./voice-draft-panel";

export function ToneTab({ ws, lang }: { ws: Workspace; lang: Lang }) {
  const { addVoiceTrait, updateVoiceTrait, removeVoiceTrait, uiLang } = useAppActions();
  const { showToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [traitName, setTraitName] = useState("");
  const [traitDo, setTraitDo] = useState("");
  const [traitDont, setTraitDont] = useState("");
  const isAr = lang === "ar";

  function submitTrait(e: FormEvent) {
    e.preventDefault();
    if (!traitName.trim() || !traitDo.trim()) return;
    addVoiceTrait(
      ws.id,
      isAr
        ? {
            trait: "",
            doExample: "",
            dontExample: "",
            traitAr: traitName.trim(),
            doExampleAr: traitDo.trim(),
            dontExampleAr: traitDont.trim(),
          }
        : { trait: traitName.trim(), doExample: traitDo.trim(), dontExample: traitDont.trim() }
    );
    setTraitName("");
    setTraitDo("");
    setTraitDont("");
    setAdding(false);
    showToast(isAr ? "تمت إضافة سمة." : "Trait added.", "success");
  }

  return (
    <>
    <Section
      lead
      title={isAr ? "الشخصية والنبرة" : "Personality & tone"}
      hint={isAr ? "سمات الصوت مع أمثلة لما يُقال وما يُتجنب." : "Voice traits, each with an example of what to say and what to avoid."}
      right={
        <Button variant="secondary" icon={adding ? undefined : <Icon name="plus" size={16} />} onClick={() => setAdding((v) => !v)}>
          {adding ? (isAr ? "إلغاء" : "Cancel") : isAr ? "إضافة سمة" : "Add trait"}
        </Button>
      }
    >
      {adding && (
        <form onSubmit={submitTrait} className="rounded-card p-4 flex flex-col gap-field-stack-compact border border-hairline bg-canvas">
          <MiniInput
            value={traitName}
            onChange={setTraitName}
            placeholder={isAr ? "السمة — مثلًا: مباشرة" : "Trait — e.g. Direct"}
          />
          <MiniInput
            value={traitDo}
            onChange={setTraitDo}
            placeholder={isAr ? "افعل: جملة مثال حقيقية" : "Do: a real example sentence"}
          />
          <MiniInput
            value={traitDont}
            onChange={setTraitDont}
            placeholder={isAr ? "لا تفعل: ما يجب تجنبه" : "Don't: what to avoid"}
          />
          <Button type="submit" variant="primary" size="sm" className="self-start">
            {isAr ? "حفظ السمة" : "Save trait"}
          </Button>
        </form>
      )}
      <ToneScaleCard ws={ws} isAr={isAr} />
      {ws.strategy.voiceTraits.length === 0 ? (
        <EmptyHint>
          {isAr
            ? "لا توجد سمات بعد — مثالان على «افعل / لا تفعل» أنفع من فقرة كاملة من الصفات."
            : "No personality traits yet — a couple of do/don't examples do more than a paragraph of adjectives."}
        </EmptyHint>
      ) : (
        <div className="flex flex-col gap-space-6">
          {ws.strategy.voiceTraits.map((t) => {
            const shown = traitIn(t, lang, false);
            const flagged = ws.strategyTranslation.unreviewed.includes(`trait:${t.id}`);
            return (
              <article key={t.id} className="flex flex-col gap-space-6 rounded-card border border-hairline bg-canvas p-space-6 sm:p-space-8">
                <div className="flex items-center justify-between gap-space-6">
                  <InlineText
                    value={shown.trait}
                    isAr={isAr}
                    placeholder={isAr ? "السمة" : "Trait"}
                    className="min-w-0 flex-1 text-h5 font-semibold text-text"
                    onCommit={(next) => updateVoiceTrait(ws.id, t.id, isAr ? { traitAr: next } : { trait: next })}
                  />
                  <IconButton
                    icon="trash"
                    iconSize={16}
                    size="sm"
                    onClick={() => removeVoiceTrait(ws.id, t.id)}
                    label={isAr ? `حذف ${shown.trait || "السمة"}` : `Remove ${shown.trait || "trait"}`}
                  />
                </div>
                {/* What to say beside what to avoid (Stitch c7); one above the other on a phone. */}
                <div className="grid grid-cols-1 gap-space-6 md:grid-cols-2">
                  <div className="flex min-w-0 flex-col items-start gap-space-3 rounded-control border border-hairline bg-surface-0 p-space-6">
                    <Badge tone="success">{isAr ? "افعل (مثال)" : "Do (example)"}</Badge>
                    <InlineText
                      value={shown.doExample}
                      isAr={isAr}
                      multiline
                      placeholder={isAr ? "افعل: جملة حقيقية" : "Do: a real sentence"}
                      className="w-full min-w-0 text-body text-text"
                      onCommit={(next) => updateVoiceTrait(ws.id, t.id, isAr ? { doExampleAr: next } : { doExample: next })}
                    />
                  </div>
                  <div className="flex min-w-0 flex-col items-start gap-space-3 rounded-control border border-hairline bg-surface-0 p-space-6">
                    <Badge tone="danger">{isAr ? "تجنّب (مثال)" : "Avoid (example)"}</Badge>
                    <InlineText
                      value={shown.dontExample}
                      isAr={isAr}
                      multiline
                      placeholder={isAr ? "لا تفعل: ما يجب تجنبه" : "Don't: what to avoid"}
                      className="w-full min-w-0 text-body text-text"
                      onCommit={(next) => updateVoiceTrait(ws.id, t.id, isAr ? { dontExampleAr: next } : { dontExample: next })}
                    />
                  </div>
                </div>
                <ItemLangStatus
                  pairs={[
                    [t.trait, t.traitAr],
                    [t.doExample, t.doExampleAr],
                    [t.dontExample, t.dontExampleAr],
                  ]}
                  isAr={uiLang(ws) === "ar"}
                />
                {flagged && <MachineDraftFlag isAr={uiLang(ws) === "ar"} />}
                {isAr && (
                  <OtherCopyHint
                    rich={false}
                    text={[t.trait, t.doExample, t.dontExample].filter(Boolean).join(" · ")}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </Section>
    {hasVoicePerChannel(ws) && <VoiceChannelsSection ws={ws} isAr={uiLang(ws) === "ar"} />}
    <VoiceDraftPanel ws={ws} isAr={uiLang(ws) === "ar"} />
    </>
  );
}
