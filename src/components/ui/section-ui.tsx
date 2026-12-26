"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { AutoTextarea } from "./auto-textarea";
import { Icon } from "./icon";
import { SwitchMark } from "./switch-mark";
import { RichText, RichTextEditor, richIsEmpty } from "./rich-text/rich-text";

/** The section's place in a numbered document ("01"), for the Section marked `lead` (Stitch c7). */
const SectionNumberContext = createContext<number | null>(null);

type SectionProps = {
  title: string;
  icon: string;
  /** Beside the title, e.g. a count or a toggle. */
  right?: ReactNode;
  /** The page's main section: a larger title, with its number in place of the icon when it has one. */
  lead?: boolean;
  children: ReactNode;
};

const Section = ({ title, icon, right, lead = false, children }: SectionProps) => {
  const number = useContext(SectionNumberContext);
  return (
  // A white card with a real hairline (Stitch, Dec 2026): the border is the
  // edge in both themes, so the panel never relies on its fill to be found.
  <section className="flex flex-col gap-space-6 rounded-card border border-hairline bg-surface-0 p-space-8">
    <div className="flex flex-wrap items-center gap-space-4">
      {lead && number !== null ? (
        <span aria-hidden className="grid h-6 min-w-8 place-items-center rounded-md border border-hairline bg-surface-2 px-space-2 font-mono text-caption text-text">
          {String(number).padStart(2, "0")}
        </span>
      ) : (
        <Icon name={icon} size={18} className="text-accent-text" />
      )}
      {/*
       * An `h2`, not a `span`.
       *
       * These are the panels every settings, strategy and governance page is
       * built from, and they were styled as headings without being headings —
       * so a screen reader got one landmark per page and no way to move
       * between the sections of it. This is the structure sighted readers are
       * already being shown; the markup just did not say so.
       */}
      <h2 dir="auto" className={`bidi-auto min-w-40 flex-1 font-bold ${lead ? "text-h3" : "text-h4"}`}>
        {title}
      </h2>
      {right}
    </div>
    {children}
  </section>
  );
};

type RowProps = { label: string; hint?: string; right: ReactNode };

const Row = ({ label, hint, right }: RowProps) => (
  // When the text and the control don't both fit (a phone, a long email
  // beside a role picker and a remove button), the control drops to its own
  // line instead of being pushed off the card.
  <div className="flex flex-wrap items-center justify-between gap-x-space-5 gap-y-space-3">
    {/* Labels and hints are a mix of translated strings and untranslated
        English, and several interpolate counts and timestamps. Each picks
        its own base direction so a Latin hint keeps Latin layout — and its
        trailing full stop — inside the Arabic UI. */}
    <div className="min-w-0 flex-1 basis-48">
      <div dir="auto" className="bidi-auto text-body font-medium [overflow-wrap:anywhere]">
        {label}
      </div>
      {hint && (
        <div dir="auto" className="bidi-auto text-caption text-text-faint [overflow-wrap:anywhere]">
          {hint}
        </div>
      )}
    </div>
    {right}
  </div>
);

type SwitchProps = {
  checked: boolean;
  onToggle: () => void;
  label: string;
  disabled?: boolean;
  /** The change is being saved: busy, and it can't be flipped again until done. */
  loading?: boolean;
};

/**
 * `label` is required, not optional, on purpose.
 *
 * A `role="switch"` with no accessible name is announced as "switch, on" — the
 * state without the subject. Sighted users read the name from the `Row` beside
 * it; a screen reader has no idea the two are related, so the name has to be on
 * the control itself. Making it required means a new switch can't ship without
 * one.
 */
const Switch = ({ checked, onToggle, label, disabled = false, loading = false }: SwitchProps) => (
  <span className="flex shrink-0 items-center gap-space-3">
    {loading && <Icon name="circle-notch" size={16} className="animate-spin text-text-muted" />}
    <button /* ctl-audit-ignore: the spec switch, 40 by 22 (MARKYOS_UI 6.6) */
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      onClick={onToggle}
      // The button is 24px tall so the target clears WCAG 2.5.8's 24px floor;
      // the switch it draws is the spec's 22px.
      className="mk-shaped relative flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-switch disabled:cursor-not-allowed disabled:opacity-58"
    >
      <SwitchMark checked={checked} />
    </button>
  </span>
);

type EmptyHintProps = { children: ReactNode };

/**
 * "Nothing here yet" inside a section: plain muted text. It used to sit on a
 * sunken box with a control's corner, which read as a field to type into (UX-D8).
 */
const EmptyHint = ({ children }: EmptyHintProps) => <p className="py-space-3 text-caption text-text-muted">{children}</p>;

type EditableFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  editing: boolean;
  multiline?: boolean;
  /** Edit as rich text — headings, lists, quotes, links and tables. */
  rich?: boolean;
  isAr?: boolean;
  onStart: () => void;
  onChange: (v: string) => void;
  onCommit: () => void;
};

const EditableField = ({
  label,
  placeholder,
  value,
  editing,
  multiline,
  rich,
  isAr,
  onStart,
  onChange,
  onCommit,
}: EditableFieldProps) => (
  <div className="flex flex-col gap-space-2">
    <span className="text-caption text-text-muted">{label}</span>
    {editing && rich ? (
      <RichTextEditor value={value} onChange={onChange} onBlur={onCommit} placeholder={placeholder} isAr={isAr} autoFocus />
    ) : editing ? (
      /*
        One auto-growing textarea for both shapes.

        It used to be a 3-row textarea (or, for single-line fields, an
        `<input>`) while the read state was a button that grew to fit — so
        clicking a long statement to edit it shrank the field and hid most of
        the text. The editor now matches the read state's height exactly and
        keeps up as you type. `multiline` only sets how tall an *empty* field
        starts, and whether Enter commits or breaks the line.
      */
      <AutoTextarea
        value={value}
        onChange={onChange}
        onBlur={onCommit}
        onEnter={multiline ? undefined : onCommit}
        minRows={multiline ? 3 : 1}
        autoFocus
        aria-label={label}
        // The kit field (MARKYOS_UI §2.6): its ground, top corners and
        // underline, the underline turning accent while you type.
        className="mk-field w-full text-ui-md font-normal leading-prose"
      />
    ) : (
      <button
        type="button"
        onClick={onStart}
        dir={richIsEmpty(value) ? undefined : "auto"}
        /* Drawn as the field it opens (review, 22 Nov 2026): the same ground,
           corners, underline and padding as the editor, so it reads as
           something to type into and the text doesn't shift on click.
           whitespace-pre-wrap keeps paragraph breaks, which a plain button
           collapsed into one run-on block. */
        className={`mk-field bidi-auto w-full cursor-text text-start text-ui-md font-normal leading-prose ${
          richIsEmpty(value) ? "text-text-faint" : "text-text"
        }${rich ? "" : " whitespace-pre-wrap"}`}
      >
        {/* A rich value renders as the markup it is; a plain one as text. */}
        {rich ? richIsEmpty(value) ? placeholder : <RichText value={value} /> : value || placeholder}
      </button>
    )}
  </div>
);

export { EditableField, EmptyHint, Row, Section, SectionNumberContext, Switch };
export type { EditableFieldProps, EmptyHintProps, RowProps, SectionProps, SwitchProps };
