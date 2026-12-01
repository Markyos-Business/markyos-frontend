"use client";

import { Icon, LangStatus, RichText, richIsEmpty, richToPlainText } from "@/components/ui";

/**
 * Small shared pieces for editing the strategy in two languages.
 */

/** Marks a field the machine wrote and nobody has read yet. */
export function MachineDraftFlag({ isAr }: { isAr: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 self-start text-caption font-semibold px-2 py-1 rounded-md"
      style={{ background: "var(--warning-soft)", color: "var(--warning)" }}
    >
      <Icon name="language" size={11} />
      {isAr ? "مسودة آلية — راجعها" : "Machine draft — review"}
    </span>
  );
}

/**
 * The other language's version of the same field, for reference while writing.
 *
 * Translating without the source in view means switching tabs to re-read a
 * sentence, then switching back having half-forgotten it. Showing it inline is
 * the difference between translating and remembering.
 *
 * Collapsed by default to a single line so it never competes with the field
 * being written — it's a reference, not content.
 */
export function OtherCopyHint({ text, rich = true, label }: { text: string; rich?: boolean; label?: string }) {
  const empty = rich ? richIsEmpty(text) : !text.trim();
  if (empty) return null;
  const preview = rich ? richToPlainText(text) : text;

  return (
    <details className="group rounded-lg overflow-hidden" style={{ background: "var(--surface-1)" }}>
      <summary
        className="flex items-center gap-2 px-3 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[11.5px]"
        style={{ color: "var(--text-faint)" }}
      >
        <Icon name="language" size={11} />
        <span className="font-semibold shrink-0">{label ?? "English"}</span>
        <span dir="auto" className="flex-1 min-w-0 truncate bidi-auto">{preview}</span>
        <Icon
          name="angle-down"
          size={11}
          className="shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="px-3 pb-3 pt-1 text-[13px] leading-[1.6]" style={{ color: "var(--text-secondary)" }}>
        {rich ? <RichText value={text} /> : <p dir="auto" className="bidi-auto whitespace-pre-wrap">{text}</p>}
      </div>
    </details>
  );
}

/** A strategy field's AR/EN status, under its title: which languages are written (UX audit F11). */
export function FieldLangStatus({ en, ar, isAr, rich = true }: { en: string; ar: string; isAr: boolean; rich?: boolean }) {
  const written = (text: string) => (rich ? !richIsEmpty(text) : text.trim() !== "");
  return <LangStatus en={written(en)} ar={written(ar)} isAr={isAr} className="self-start" />;
}

/**
 * The same status for a list item (a core value, persona, voice trait) made of
 * several plain-text fields, each an [English, Arabic] pair. A language counts
 * as written when it has text and no field written in the other language is
 * still blank in it, so a value with both titles but an English-only
 * description still reads as missing its Arabic.
 */
export function ItemLangStatus({ pairs, isAr }: { pairs: [string | undefined, string | undefined][]; isAr: boolean }) {
  const has = (text: string | undefined) => !!text && text.trim() !== "";
  const complete = (side: 0 | 1) =>
    pairs.some((pair) => has(pair[side])) && !pairs.some((pair) => has(pair[1 - side]) && !has(pair[side]));
  return <LangStatus en={complete(0)} ar={complete(1)} isAr={isAr} className="self-start" />;
}
