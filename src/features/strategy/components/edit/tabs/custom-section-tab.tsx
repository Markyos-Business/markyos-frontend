"use client";

import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { ActionsDropdown, EditableField, Section, richIsEmpty, ToggleField, useDialog, useToast } from "@/components/ui";
import { customIn, customSectionsOf } from "@/features/guideline-site";
import type { CustomSection, Lang, Workspace } from "@/types";
import { strategyCopy } from "../../../copy";
import { FieldLangStatus, OtherCopyHint } from "../../shared/bilingual-ui";
import { InlineText } from "../../shared/inputs";

/**
 * A section the brand added itself (ticket 24 Dec 2026): its name and its
 * text, in the language being edited, with a ⋯ menu to move it among the
 * brand's own sections or delete it. Marked internal (28 Dec 2026), it stays
 * with the team.
 */
export function CustomSectionTab({ ws, lang, section }: { ws: Workspace; lang: Lang; section: CustomSection }) {
  const { updateCustomSection, moveCustomSection, removeCustomSection, uiLang } = useAppActions();
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const [draft, setDraft] = useState<string | null>(null);
  const isAr = lang === "ar";
  const uiAr = uiLang(ws) === "ar";
  const c = strategyCopy(isAr).custom;
  const shown = customIn(section, lang, false);
  const name = customIn(section, lang).title || c.unnamed;
  const own = customSectionsOf(ws.strategy);
  const at = own.findIndex((s) => s.id === section.id);

  async function remove() {
    const ok = await confirm({ title: c.removeTitle(name), body: c.removeBody, confirmLabel: c.remove, tone: "danger" });
    if (!ok) return;
    // The page then moves to the nearest section left (useStrategyPage).
    removeCustomSection(ws.id, section.id);
    showToast(c.removed, "success");
  }

  return (
    <Section
      lead
      title={name}
      right={
        <ActionsDropdown
          iconOnly
          size="sm"
          label={c.actions(name)}
          items={[
            ...(at > 0 ? [{ label: c.moveUp, icon: "angle-up", onSelect: () => moveCustomSection(ws.id, section.id, -1) }] : []),
            ...(at < own.length - 1 ? [{ label: c.moveDown, icon: "angle-down", onSelect: () => moveCustomSection(ws.id, section.id, 1) }] : []),
            { label: c.remove, icon: "trash", tone: "danger" as const, onSelect: () => void remove() },
          ]}
        />
      }
    >
      <p dir="auto" className="bidi-auto -mt-space-1 text-caption text-text-muted">{section.internal ? c.hintInternal : c.hint}</p>
      <ToggleField label={c.internal} description={c.internalNote} checked={Boolean(section.internal)} onChange={(internal) => updateCustomSection(ws.id, section.id, { internal })} />
      {/* Labelled like Content below, so the name reads as something to change. */}
      <span className="-mb-space-3 text-ui-xs text-text-muted">{c.name}</span>
      <InlineText
        value={shown.title}
        isAr={isAr}
        placeholder={c.name}
        className="text-body font-semibold"
        onCommit={(next) => {
          // A section always has a name in one language or the other: the
          // server refuses one with neither, which would stop the whole save.
          const other = isAr ? section.title : section.titleAr;
          if (!next && !other?.trim()) return;
          updateCustomSection(ws.id, section.id, isAr ? { titleAr: next } : { title: next });
        }}
      />
      <FieldLangStatus en={section.body} ar={section.bodyAr ?? ""} isAr={uiAr} rich />
      <EditableField
        label={c.body}
        placeholder={c.bodyPlaceholder}
        value={draft ?? shown.body}
        editing={draft !== null}
        multiline
        rich
        isAr={isAr}
        onStart={() => setDraft(shown.body)}
        onChange={setDraft}
        onCommit={() => {
          if (draft !== null) {
            const body = richIsEmpty(draft) ? "" : draft;
            updateCustomSection(ws.id, section.id, isAr ? { bodyAr: body } : { body });
          }
          setDraft(null);
        }}
      />
      {isAr && <OtherCopyHint text={section.body} rich />}
    </Section>
  );
}
