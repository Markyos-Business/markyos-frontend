"use client";

import { FormEvent, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, EditableField, Section, EmptyHint, Button, IconButton } from "@/components/ui";
import { FieldLangStatus, ItemLangStatus, MachineDraftFlag, OtherCopyHint } from "../../shared/bilingual-ui";
import { personaIn, strategyText, textKey } from "@/features/guideline-site";
import { Lang, Workspace } from "@/types";
import { InlineText, MiniInput } from "../../shared/inputs";

export function AudienceTab({ ws, lang }: { ws: Workspace; lang: Lang }) {
  const { setStrategyText, addPersona, updatePersona, removePersona, uiLang } = useAppActions();
  const { showToast } = useToast();
  const [summaryDraft, setSummaryDraft] = useState<string | null>(null);
  const [addingPersona, setAddingPersona] = useState(false);
  const [personaName, setPersonaName] = useState("");
  const [personaRole, setPersonaRole] = useState("");
  const [personaDesc, setPersonaDesc] = useState("");
  const isAr = lang === "ar";
  const summary = strategyText(ws.strategy, "targetAudienceSummary", lang, false);

  function submitPersona(e: FormEvent) {
    e.preventDefault();
    if (!personaName.trim() || !personaRole.trim()) return;
    addPersona(
      ws.id,
      isAr
        ? {
            name: "",
            role: "",
            description: "",
            nameAr: personaName.trim(),
            roleAr: personaRole.trim(),
            descriptionAr: personaDesc.trim(),
          }
        : { name: personaName.trim(), role: personaRole.trim(), description: personaDesc.trim() }
    );
    setPersonaName("");
    setPersonaRole("");
    setPersonaDesc("");
    setAddingPersona(false);
    showToast(isAr ? "تمت إضافة شخصية." : "Persona added.", "success");
  }

  return (
    <div className="flex flex-col gap-field-stack">
      <Section lead title={isAr ? "الجمهور المستهدف" : "Target audience"} icon="users">
        <FieldLangStatus
          rich={false}
          en={strategyText(ws.strategy, "targetAudienceSummary", "en", false)}
          ar={strategyText(ws.strategy, "targetAudienceSummary", "ar", false)}
          isAr={uiLang(ws) === "ar"}
        />
        {ws.strategyTranslation.unreviewed.includes(textKey("targetAudienceSummary", lang)) && (
          <MachineDraftFlag isAr={uiLang(ws) === "ar"} />
        )}
        <EditableField
          label={isAr ? "لمن هذه العلامة" : "Who this is for"}
          placeholder={isAr ? "لمن بُنيت هذه العلامة فعلًا؟" : "Who is this brand actually built for?"}
          value={summaryDraft ?? summary}
          editing={summaryDraft !== null}
          multiline
          isAr={isAr}
          onStart={() => setSummaryDraft(summary)}
          onChange={setSummaryDraft}
          onCommit={() => {
            if (summaryDraft !== null) setStrategyText(ws.id, "targetAudienceSummary", summaryDraft.trim(), lang);
            setSummaryDraft(null);
          }}
        />
        {isAr && (
          <OtherCopyHint rich={false} text={strategyText(ws.strategy, "targetAudienceSummary", "en", false)} />
        )}
      </Section>

      <Section
        title={isAr ? "الشخصيات" : "Personas"}
        icon="users"
        right={
          <Button variant={addingPersona ? "secondary" : "primary"} size="sm" onClick={() => setAddingPersona((v) => !v)}>
            {addingPersona ? (isAr ? "إلغاء" : "Cancel") : isAr ? "+ إضافة" : "+ Add"}
          </Button>
        }
      >
        {addingPersona && (
          <form onSubmit={submitPersona} className="rounded-card p-4 flex flex-col gap-field-stack-compact border border-hairline bg-canvas">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <MiniInput
                value={personaName}
                onChange={setPersonaName}
                placeholder={isAr ? "الاسم — مثلًا: ليلى" : "Name — e.g. Layla"}
              />
              <MiniInput
                value={personaRole}
                onChange={setPersonaRole}
                placeholder={isAr ? "الدور — مثلًا: مديرة التسويق" : "Role — e.g. Marketing lead"}
              />
            </div>
            <MiniInput
              value={personaDesc}
              onChange={setPersonaDesc}
              placeholder={isAr ? "ماذا يحتاجون من هذا الدليل؟" : "What do they need from this guideline?"}
            />
            <Button type="submit" variant="primary" size="sm" className="self-start">
              {isAr ? "إضافة شخصية" : "Add persona"}
            </Button>
          </form>
        )}
        {ws.strategy.personas.length === 0 ? (
          <EmptyHint>
            {isAr
              ? "لا توجد شخصيات بعد — أضف من يفتح هذا الدليل فعلًا ولماذا."
              : "No personas yet — add who actually opens this guideline and why."}
          </EmptyHint>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {ws.strategy.personas.map((p) => {
              const shown = personaIn(p, lang, false);
              const flagged = ws.strategyTranslation.unreviewed.includes(`persona:${p.id}`);
              return (
                <div key={p.id} className="rounded-card p-4 flex flex-col gap-1 mk-card border border-hairline bg-canvas">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <InlineText
                        value={shown.name}
                        isAr={isAr}
                        placeholder={isAr ? "الاسم" : "Name"}
                        className="font-semibold text-[13px] block"
                        onCommit={(next) => updatePersona(ws.id, p.id, isAr ? { nameAr: next } : { name: next })}
                      />
                      <InlineText
                        value={shown.role}
                        isAr={isAr}
                        placeholder={isAr ? "الدور" : "Role"}
                        className="text-caption block"
                        style={{ color: "var(--text-faint)" }}
                        onCommit={(next) => updatePersona(ws.id, p.id, isAr ? { roleAr: next } : { role: next })}
                      />
                    </div>
                    <IconButton
                      icon="times"
                      iconSize={16}
                      size="xs"
                      onClick={() => removePersona(ws.id, p.id)}
                      label={
                        isAr ? `حذف ${shown.name || "الشخصية"}` : `Remove ${shown.name || "persona"}`
                      }
                      className="shrink-0"
                    />
                  </div>
                  <InlineText
                    value={shown.description}
                    isAr={isAr}
                    multiline
                    placeholder={isAr ? "ماذا يحتاجون من هذا الدليل؟" : "What do they need from this guideline?"}
                    className="text-[12px] mt-1"
                    style={{ color: "var(--text-secondary)" }}
                    onCommit={(next) =>
                      updatePersona(ws.id, p.id, isAr ? { descriptionAr: next } : { description: next })
                    }
                  />
                  <ItemLangStatus
                    pairs={[
                      [p.name, p.nameAr],
                      [p.role, p.roleAr],
                      [p.description, p.descriptionAr],
                    ]}
                    isAr={uiLang(ws) === "ar"}
                  />
                  {flagged && <MachineDraftFlag isAr={uiLang(ws) === "ar"} />}
                  {isAr && (
                    <OtherCopyHint rich={false} text={[p.name, p.role, p.description].filter(Boolean).join(" — ")} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Section>
    </div>
  );
}
