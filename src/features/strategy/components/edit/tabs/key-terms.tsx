"use client";

import { useEffect, useRef, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { ActionsDropdown, Button, Icon, InputField, Section, SelectInput, useDialog } from "@/components/ui";
import { uid } from "@/lib/utils";
import type { KeyTerm, Workspace } from "@/types";
import { strategyCopy } from "../../../copy";


/**
 * The term base (key terms, 22 Nov 2026; its own tab 12 Dec 2026): the
 * brand's own words, a row per term — a preferred term or a product name,
 * said this way in English, this way in Arabic, not like this, and a note. Each field
 * saves as you type (a moment after you stop) and when it loses focus;
 * removing a term is in the row's ⋯ menu and asks first. The brand home shows
 * the list read-only.
 *
 * A new row is kept on this page until something is written in it, so an
 * unused "Add term" never leaves an empty row in the brand (QA 16 Dec 2026:
 * seven saved empty rows read as lost terms).
 */
export function KeyTermsSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = strategyCopy(isAr).keyTerms;
  const { setKeyTerms, saveKeyTerm } = useAppActions();
  const { confirm } = useDialog();
  const stored = ws.strategy.keyTerms ?? [];
  // Rows added here and not written in yet: on the page, not in the brand.
  const [fresh, setFresh] = useState<KeyTerm[]>([]);
  const terms = [...stored, ...fresh.filter((f) => !stored.some((t) => t.id === f.id))];

  function update(t: KeyTerm, patch: Partial<KeyTerm>) {
    if (stored.some((x) => x.id === t.id)) return saveKeyTerm(ws.id, t.id, patch);
    if (isBlank({ ...t, ...patch })) {
      setFresh((rows) => rows.map((x) => (x.id === t.id ? { ...x, ...patch } : x)));
      return;
    }
    saveKeyTerm(ws.id, t.id, patch, t);
    setFresh((rows) => rows.filter((x) => x.id !== t.id));
  }

  async function remove(t: KeyTerm) {
    if (!stored.some((x) => x.id === t.id)) {
      setFresh((rows) => rows.filter((x) => x.id !== t.id)); // never saved: nothing to ask
      return;
    }
    const name = t.say || t.sayAr || c.unnamed;
    const ok = await confirm({ title: c.removeTitle(name), body: c.removeBody, confirmLabel: c.remove, tone: "danger" });
    if (ok) setKeyTerms(ws.id, stored.filter((x) => x.id !== t.id));
  }

  return (
    <Section lead title={c.title} icon="language">
      <p className="text-body text-text-muted">{c.hint}</p>
      {terms.length === 0 ? (
        <p className="text-body text-text-faint">{c.empty}</p>
      ) : (
        <div role="table" aria-label={c.title} className="flex flex-col gap-space-2">
          <div role="row" className="hidden grid-cols-[9rem_1fr_1fr_1fr_1fr_auto] gap-ctl-row px-space-2 text-caption text-text-muted lg:grid">
            <span role="columnheader">{c.kind}</span>
            <span role="columnheader">{c.say}</span>
            <span role="columnheader">{c.arabic}</span>
            <span role="columnheader">{c.avoid}</span>
            <span role="columnheader">{c.note}</span>
            <span role="columnheader" className="w-ctl-sm" />
          </div>
          {terms.map((t) => (
            <div role="row" key={t.id} className="grid grid-cols-1 items-end gap-ctl-row pt-space-4 shadow-rule-t first:pt-0 first:shadow-none sm:grid-cols-2 lg:grid-cols-[9rem_1fr_1fr_1fr_1fr_auto] lg:items-center lg:pt-0 lg:shadow-none">
              <span role="cell" className="flex min-w-0 flex-col gap-field-label-sm">
                {/* The column names show above each field until the table has room for its header row. */}
                <span aria-hidden className="text-caption text-text-muted lg:hidden">{c.kind}</span>
                <SelectInput
                  size="sm"
                  aria-label={c.kind}
                  value={t.kind ?? "term"}
                  options={[{ value: "term", label: c.kinds.term }, { value: "product", label: c.kinds.product }]}
                  onChange={(v) => update(t, { kind: v as KeyTerm["kind"] })}
                />
              </span>
              <TermInput value={t.say} label={c.say} placeholder={c.sayHint} dir="ltr" onCommit={(v) => update(t, { say: v })} />
              <TermInput value={t.sayAr} label={c.arabic} placeholder={c.arabicHint} dir="rtl" onCommit={(v) => update(t, { sayAr: v })} />
              <TermInput value={t.avoid} label={c.avoid} placeholder={c.avoidHint} dir="auto" onCommit={(v) => update(t, { avoid: v })} />
              <TermInput value={t.note ?? ""} label={c.note} placeholder={c.noteHint} dir="auto" onCommit={(v) => update(t, { note: v })} />
              <span role="cell">
                <ActionsDropdown
                  iconOnly
                  size="sm"
                  label={c.actions(t.say || t.sayAr || c.unnamed)}
                  items={[{ label: c.remove, icon: "trash", tone: "danger", onSelect: () => void remove(t) }]}
                />
              </span>
            </div>
          ))}
        </div>
      )}
      <div>
        <Button
          variant="ghost"
          size="sm"
          icon={<Icon name="plus" size={16} />}
          onClick={() => setFresh((rows) => [...rows, { id: uid(), kind: "term", say: "", sayAr: "", avoid: "", note: "" }])}
        >
          {c.add}
        </Button>
      </div>
    </Section>
  );
}

/** Nothing written in the row yet (its kind alone isn't a term). */
function isBlank(t: KeyTerm) {
  return ![t.say, t.sayAr, t.avoid, t.note].some((v) => (v ?? "").trim());
}

/** How long typing pauses before a field saves. */
const SAVE_AFTER_MS = 500;

/**
 * One field of a term. It saves a moment after typing stops, on blur, on Enter
 * and when the page goes away, so nothing typed waits for a blur that may
 * never come (a reload, another page). While nobody is typing in it, it shows
 * what is stored: an undo, a Drafts accept or another tab's save appear.
 */
function TermInput({ value, label, placeholder, dir, onCommit }: { value: string; label: string; placeholder: string; dir: "ltr" | "rtl" | "auto"; onCommit: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  const [typing, setTyping] = useState(false);
  const [shown, setShown] = useState(value);
  if (value !== shown) {
    // The stored value moved: follow it unless this field holds unsaved typing.
    setShown(value);
    if (!typing) setDraft(value);
  }

  const latest = useRef({ draft: value, value, onCommit, pending: false });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    latest.current.value = value;
    latest.current.onCommit = onCommit;
  });

  function flush(trim: boolean) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const l = latest.current;
    if (!l.pending) return;
    l.pending = false;
    const next = trim ? l.draft.trim() : l.draft;
    if (next !== l.value) l.onCommit(next);
  }

  // Leaving the page saves what was typed.
  useEffect(() => () => flush(true), []);

  return (
    <span role="cell" className="flex min-w-0 flex-col gap-field-label-sm">
      <span aria-hidden className="text-caption text-text-muted lg:hidden">{label}</span>
      <InputField
        size="sm"
        aria-label={label}
        value={draft}
        dir={dir}
        placeholder={placeholder}
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          setTyping(true);
          latest.current.draft = next;
          latest.current.pending = true;
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => flush(false), SAVE_AFTER_MS);
        }}
        onBlur={() => {
          flush(true);
          setTyping(false);
          setDraft((d) => d.trim());
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            if (timer.current) clearTimeout(timer.current);
            timer.current = null;
            latest.current.pending = false;
            latest.current.draft = value;
            setDraft(value);
            setTyping(false);
          }
        }}
      />
    </span>
  );
}
