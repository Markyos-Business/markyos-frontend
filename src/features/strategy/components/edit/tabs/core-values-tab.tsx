"use client";

import { FormEvent, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, Section, EmptyHint, Button, IconButton } from "@/components/ui";
import { ItemLangStatus, MachineDraftFlag, OtherCopyHint } from "../../shared/bilingual-ui";
import { valueIn } from "@/features/guideline-site";
import { Lang, Workspace } from "@/types";
import { InlineText, MiniInput } from "../../shared/inputs";

export function CoreValuesTab({ ws, lang }: { ws: Workspace; lang: Lang }) {
  const { addCoreValue, updateCoreValue, removeCoreValue, uiLang } = useAppActions();
  const { showToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const isAr = lang === "ar";

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    // Adding while the Arabic copy is open writes the Arabic side of a new
    // value, leaving the English blank for whoever writes that — rather than
    // silently filing Arabic text in the English field.
    addCoreValue(
      ws.id,
      isAr
        ? { title: "", description: "", titleAr: title.trim(), descriptionAr: description.trim() }
        : { title: title.trim(), description: description.trim() }
    );
    setTitle("");
    setDescription("");
    setAdding(false);
    showToast(isAr ? "تمت إضافة قيمة." : "Core value added.", "success");
  }

  return (
    <Section
      lead
      title={isAr ? "القيم الجوهرية" : "Core values"}
      icon="bullseye"
      right={
        <Button variant={adding ? "secondary" : "primary"} size="sm" onClick={() => setAdding((v) => !v)}>
          {adding ? (isAr ? "إلغاء" : "Cancel") : isAr ? "+ إضافة" : "+ Add"}
        </Button>
      }
    >
      {adding && (
        <form onSubmit={submit} className="rounded-card p-4 flex flex-col gap-field-stack-compact border border-hairline bg-canvas">
          <MiniInput
            value={title}
            onChange={setTitle}
            placeholder={isAr ? "القيمة — مثلًا: العربية أولًا" : "Value — e.g. Set the Arabic first"}
          />
          <MiniInput
            value={description}
            onChange={setDescription}
            placeholder={isAr ? "ماذا تعني هذه القيمة عمليًا؟" : "What does this actually mean in practice?"}
          />
          <Button type="submit" variant="primary" size="sm" className="self-start">
            {isAr ? "إضافة قيمة" : "Add value"}
          </Button>
        </form>
      )}
      {ws.strategy.coreValues.length === 0 ? (
        <EmptyHint>
          {isAr
            ? "لا توجد قيم بعد — القواعد القليلة التي لا تتنازل عنها هذه العلامة."
            : "No core values yet — the few rules this brand won't bend on."}
        </EmptyHint>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {ws.strategy.coreValues.map((v) => {
            const shown = valueIn(v, lang, false);
            const flagged = ws.strategyTranslation.unreviewed.includes(`value:${v.id}`);
            return (
              <div
                key={v.id}
                className="rounded-card p-4 flex flex-col gap-1 mk-card"
                style={{ background: "var(--canvas)" }}
              >
                <div className="flex items-start justify-between gap-ctl-row">
                  <InlineText
                    value={shown.title}
                    isAr={isAr}
                    placeholder={isAr ? "اسم القيمة" : "Value name"}
                    className="font-semibold text-[13px] flex-1 min-w-0"
                    onCommit={(next) => updateCoreValue(ws.id, v.id, isAr ? { titleAr: next } : { title: next })}
                  />
                  <IconButton
                    icon="times"
                    iconSize={16}
                    size="xs"
                    onClick={() => removeCoreValue(ws.id, v.id)}
                    label={
                      isAr ? `حذف ${shown.title || "القيمة"}` : `Remove ${shown.title || "value"}`
                    }
                    className="shrink-0"
                  />
                </div>
                <InlineText
                  value={shown.description}
                  isAr={isAr}
                  multiline
                  placeholder={isAr ? "ماذا تعني عمليًا؟" : "What does it mean in practice?"}
                  className="text-[12px] mt-1"
                  style={{ color: "var(--text-secondary)" }}
                  onCommit={(next) =>
                    updateCoreValue(ws.id, v.id, isAr ? { descriptionAr: next } : { description: next })
                  }
                />
                <ItemLangStatus
                  pairs={[
                    [v.title, v.titleAr],
                    [v.description, v.descriptionAr],
                  ]}
                  isAr={uiLang(ws) === "ar"}
                />
                {flagged && <MachineDraftFlag isAr={uiLang(ws) === "ar"} />}
                {isAr && <OtherCopyHint rich={false} text={[v.title, v.description].filter(Boolean).join(" — ")} />}
              </div>
            );
          })}
        </div>
      )}
    </Section>
  );
}
