"use client";

import { sanitizeRichHtml } from "@/lib/safeHtml";
import { useCallback, useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { Icon } from "../icon";
import { useDialog } from "../overlay/dialog";

/**
 * A small rich-text editor for brand copy — headings, emphasis, lists, quotes,
 * links and tables — and, with `tools="article"`, website articles (two
 * heading levels, images and dividers as well).
 *
 * Strategy used to store plain strings, which is fine for a one-line purpose
 * and wrong for everything else: a competitive analysis is a table, a set of
 * principles is a list, and a positioning statement often needs a term
 * emphasised. Those are structural, so they are stored as structure.
 *
 * Built on `document.execCommand`. It is formally deprecated and still the
 * only editing API every browser implements the same way; the alternative is
 * a 100KB editor framework for six buttons. The tradeoff is written here
 * rather than discovered later.
 */

/** Detects whether a stored value is already an HTML fragment. */
function isHtml(value: string): boolean {
  return /<(p|h[1-6]|ul|ol|li|table|blockquote|div|br|strong|em|a|figure|img|hr|pre|aside)\b/i.test(value);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Normalises a stored value to renderable HTML.
 *
 * Values written before this field became rich text — and everything the file
 * importer produces — are plain text. They are escaped and split on blank
 * lines into paragraphs, so old data keeps rendering correctly with no
 * migration step and no risk of a half-converted field.
 */
const toRichHtml = (value: string, { media = false, help = false }: { media?: boolean; help?: boolean } = {}): string => {
  if (!value.trim()) return "";
  if (isHtml(value)) return sanitizeRichHtml(value, { media, help });
  return value
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p.trim()).replace(/\n/g, "<br>")}</p>`)
    .join("");
};

const NAMED_ENTITIES: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };

/**
 * Plain text of a rich value — for word counts, linting, "is it empty?" and
 * anywhere a rich field is shown as a title or one line. Pure string work, so
 * the server and the browser produce the same text and hydration agrees.
 */
const richToPlainText = (value: string): string => {
  if (!value) return "";
  if (!isHtml(value)) return value;
  return value
    // A block ending is a break between words, not nothing.
    .replace(/<\/(p|div|h[1-6]|li|blockquote|tr)>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, code: string) =>
      code[0] !== "#" ? NAMED_ENTITIES[code.toLowerCase()] ?? m
        : String.fromCodePoint(parseInt(code[1].toLowerCase() === "x" ? code.slice(2) : code.slice(1), code[1].toLowerCase() === "x" ? 16 : 10)))
    .replace(/\s+/g, " ")
    .trim();
};

const richIsEmpty = (value: string): boolean => {
  return richToPlainText(value).trim().length === 0;
};

type ToolAction =
  | "heading"
  | "subheading"
  | "image"
  | "divider"
  | "bold"
  | "italic"
  | "bullets"
  | "numbers"
  | "quote"
  | "link"
  | "table"
  | "row"
  | "clear"
  | "code"
  | "note"
  | "warning"
  | "video";

/**
 * Declared once at module scope rather than rebuilt per render. Building the
 * list inside the component meant every entry closed over the editor ref
 * during render, which is both a lint error and the thing the rule exists to
 * prevent — the dispatcher below reads the ref only when a button is pressed.
 */
const TOOLS: { action: ToolAction; icon: string; en: string; ar: string }[] = [
  { action: "heading", icon: "heading", en: "Heading", ar: "عنوان" },
  { action: "bold", icon: "bold", en: "Bold", ar: "عريض" },
  { action: "italic", icon: "italic", en: "Italic", ar: "مائل" },
  { action: "bullets", icon: "list-ul", en: "Bulleted list", ar: "قائمة نقطية" },
  { action: "numbers", icon: "list-ol", en: "Numbered list", ar: "قائمة مرقمة" },
  { action: "quote", icon: "quote-right", en: "Quote", ar: "اقتباس" },
  { action: "link", icon: "link", en: "Link", ar: "رابط" },
  { action: "table", icon: "table", en: "Insert table", ar: "إدراج جدول" },
  { action: "row", icon: "plus", en: "Add row to table", ar: "أضف صفًا للجدول" },
  { action: "clear", icon: "undo", en: "Clear formatting", ar: "إزالة التنسيق" },
];

/**
 * The article set, for website content: two heading levels (an article's
 * sections and their parts), images and dividers on top of the rest.
 */
const ARTICLE_TOOLS: typeof TOOLS = [
  { action: "heading", icon: "heading", en: "Heading", ar: "عنوان" },
  { action: "subheading", icon: "font", en: "Subheading", ar: "عنوان فرعي" },
  ...TOOLS.filter((t) => !["heading", "table", "row", "clear"].includes(t.action)),
  { action: "image", icon: "image", en: "Insert image", ar: "إدراج صورة" },
  { action: "divider", icon: "minus", en: "Insert divider", ar: "إدراج فاصل" },
  ...TOOLS.filter((t) => ["table", "row", "clear"].includes(t.action)),
];

/**
 * The Help Center set: the article tools plus code blocks, two kinds of
 * callout and a video link (YouTube or Vimeo; the website embeds it).
 */
const HELP_TOOLS: typeof TOOLS = [
  ...ARTICLE_TOOLS.filter((t) => !["table", "row", "clear"].includes(t.action)),
  { action: "code", icon: "file-code", en: "Code block", ar: "كتلة شيفرة" },
  { action: "note", icon: "info-circle", en: "Note callout", ar: "تنبيه ملاحظة" },
  { action: "warning", icon: "exclamation-circle", en: "Warning callout", ar: "تنبيه تحذير" },
  { action: "video", icon: "play", en: "Video", ar: "فيديو" },
  ...ARTICLE_TOOLS.filter((t) => ["table", "row", "clear"].includes(t.action)),
];

/** A video link the website can embed: YouTube or Vimeo, https only. */
const VIDEO_HOST = /^https:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i;

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  isAr?: boolean;
  minHeight?: number;
  autoFocus?: boolean;
  /** Nothing can change and the tools are off; the text is dimmed. */
  disabled?: boolean;
  /** The text can be read and selected, not changed; the tools are off. */
  readOnly?: boolean;
  /** Typing or pasting past this many characters of text is refused. */
  maxLength?: number;
  /**
   * `article` adds a second heading level, images and dividers, for website
   * content. Brand copy keeps the standard set, which has no images.
   */
  tools?: "standard" | "article" | "help";
  /** With `article` tools: asks for an image (a media picker); null cancels. */
  onInsertImage?: () => Promise<{ url: string; alt: string } | null>;
  /** Ids and states for the editable area, from a Field around it. */
  editorProps?: {
    id?: string;
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
    "aria-required"?: true;
  };
};

const RichTextEditor = ({
  value,
  onChange,
  onBlur,
  placeholder,
  isAr = false,
  minHeight = 140,
  autoFocus = false,
  disabled = false,
  readOnly = false,
  maxLength,
  tools = "standard",
  onInsertImage,
  editorProps,
}: RichTextEditorProps) => {
  const help = tools === "help";
  // The Help set is a superset of the article set (two heading levels, images, dividers).
  const article = tools === "article" || help;
  const toolbar = (help ? HELP_TOOLS : article ? ARTICLE_TOOLS : TOOLS).filter((t) => t.action !== "image" || onInsertImage);
  const ref = useRef<HTMLDivElement | null>(null);
  // The HTML this editor last sent: when `value` comes back as that, it's our
  // own typing and the DOM already shows it; anything else came from outside.
  const sent = useRef<string | null>(null);
  const empty = richIsEmpty(value);
  const editable = !disabled && !readOnly;
  const { prompt } = useDialog();

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    sent.current = el.innerHTML;
    onChange(el.innerHTML);
  }, [onChange]);

  // A value set from outside (a form reset, another record) replaces the text.
  useEffect(() => {
    const el = ref.current;
    if (!el || value === sent.current) return;
    const html = toRichHtml(value, { media: article, help });
    if (el.innerHTML !== html) el.innerHTML = html;
    sent.current = value;
  }, [value, article, help]);

  // maxLength counts text, not tags, so it's checked before each insertion.
  useEffect(() => {
    const el = ref.current;
    if (!el || !maxLength) return;
    const onBeforeInput = (e: InputEvent) => {
      if (!e.inputType.startsWith("insert")) return;
      const adding = e.data ?? e.dataTransfer?.getData("text/plain") ?? (e.inputType === "insertParagraph" ? "\n" : "");
      const replacing = window.getSelection()?.toString().length ?? 0;
      if ((el.textContent ?? "").length - replacing + adding.length > maxLength) e.preventDefault();
    };
    el.addEventListener("beforeinput", onBeforeInput);
    return () => el.removeEventListener("beforeinput", onBeforeInput);
  }, [maxLength]);

  /**
   * React must not own this node's children. Re-rendering a contentEditable
   * from state resets the caret to the start on every keystroke, so the
   * initial HTML is written once through a callback ref and React never
   * touches it again.
   */
  const attach = useCallback(
    (el: HTMLDivElement | null) => {
      ref.current = el;
      if (!el) return;
      el.innerHTML = toRichHtml(value, { media: article, help });
      sent.current = value;
      if (autoFocus) {
        el.focus();
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    },
    // Intentionally not re-running on `value`: see the comment above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [autoFocus, article, help]
  );

  const run = useCallback(
    (action: ToolAction) => {
      const el = ref.current;
      if (!el) return;
      el.focus();

      const exec = (command: string, arg?: string) => {
        document.execCommand(command, false, arg);
        sync();
      };

      /**
       * Asks a question without losing the caret.
       *
       * `execCommand` acts on the live selection, and opening a dialog moves
       * focus out of this contentEditable, which discards it. So the range is
       * cloned before the dialog opens and put back before the command runs —
       * without this, "Link" would wrap nothing, or the wrong thing.
       */
      const askKeepingSelection = async <T,>(ask: () => Promise<T>): Promise<T> => {
        const sel = window.getSelection();
        const saved = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
        const answer = await ask();
        el.focus();
        if (saved) {
          const live = window.getSelection();
          live?.removeAllRanges();
          live?.addRange(saved);
        }
        return answer;
      };

      const insertTable = (c: number, r: number) => {
        const head = `<tr>${Array.from({ length: c }, () => "<th>&nbsp;</th>").join("")}</tr>`;
        const body = Array.from(
          { length: r },
          () => `<tr>${Array.from({ length: c }, () => "<td>&nbsp;</td>").join("")}</tr>`
        ).join("");
        exec("insertHTML", `<table><thead>${head}</thead><tbody>${body}</tbody></table><p><br></p>`);
      };

      switch (action) {
        case "heading":
          // Articles have two levels; brand copy has one, which stays an h3.
          return exec("formatBlock", article ? "h2" : "h3");
        case "subheading":
          return exec("formatBlock", "h3");
        case "divider":
          return exec("insertHorizontalRule");
        case "image": {
          if (!onInsertImage) return;
          void (async () => {
            const picked = await askKeepingSelection(onInsertImage);
            if (!picked?.url) return;
            exec(
              "insertHTML",
              `<figure><img src="${escapeAttr(picked.url)}" alt="${escapeAttr(picked.alt ?? "")}"></figure><p><br></p>`
            );
          })();
          return;
        }
        case "bold":
          return exec("bold");
        case "italic":
          return exec("italic");
        case "bullets":
          return exec("insertUnorderedList");
        case "numbers":
          return exec("insertOrderedList");
        case "quote":
          return exec("formatBlock", "blockquote");
        case "clear":
          return exec("removeFormat");
        case "code":
          return exec("formatBlock", "pre");
        case "note":
        case "warning": {
          const text = window.getSelection()?.toString().trim() || (isAr ? "اكتب التنبيه هنا." : "Write the callout here.");
          return exec("insertHTML", `<aside class="callout-${action}"><p>${escapeAttr(text)}</p></aside><p><br></p>`);
        }
        case "video": {
          void (async () => {
            const url = await askKeepingSelection(() =>
              prompt({
                title: isAr ? "إضافة فيديو" : "Add a video",
                label: isAr ? "رابط يوتيوب أو فيميو" : "YouTube or Vimeo link",
                placeholder: "https://www.youtube.com/watch?v=…",
                confirmLabel: isAr ? "إضافة" : "Add",
                isAr,
              })
            );
            if (!url) return;
            if (!VIDEO_HOST.test(url.trim())) {
              // Any other address stays a plain link; only these two are embedded.
              exec("createLink", url.trim());
              return;
            }
            const safe = escapeAttr(url.trim());
            exec("insertHTML", `<p><a class="video-embed" href="${safe}">${safe}</a></p><p><br></p>`);
          })();
          return;
        }
        case "link": {
          void (async () => {
            const url = await askKeepingSelection(() =>
              prompt({
                title: isAr ? "إضافة رابط" : "Add a link",
                label: isAr ? "عنوان الرابط" : "Link URL",
                placeholder: "https://",
                confirmLabel: isAr ? "ربط" : "Link",
                isAr,
              })
            );
            if (url) exec("createLink", url);
          })();
          return;
        }
        case "table": {
          void (async () => {
            const size = await askKeepingSelection(() =>
              prompt({
                title: isAr ? "إدراج جدول" : "Insert a table",
                label: isAr ? "الأعمدة × الصفوف" : "Columns × rows",
                initialValue: "3x3",
                hint: isAr
                  ? "حتى ٨ أعمدة و٢٠ صفًا، بدون صف العنوان."
                  : "Up to 8 columns and 20 rows, not counting the header.",
                confirmLabel: isAr ? "إدراج" : "Insert",
                isAr,
              })
            );
            if (!size) return;
            // One field instead of two prompts in a row: the second native
            // prompt used to arrive after the first had already been answered,
            // with no way back to change it.
            const [rawCols, rawRows] = size.toLowerCase().split(/[x×*,\s]+/);
            const cols = Number(rawCols);
            const rows = Number(rawRows ?? rawCols);
            if (!Number.isFinite(cols) || !Number.isFinite(rows) || cols < 1 || rows < 1) return;
            insertTable(Math.min(cols, 8), Math.min(rows, 20));
          })();
          return;
        }
        case "row": {
          // Walks up from the caret to the table it sits in, so "add row"
          // applies to the table being edited rather than the first on screen.
          let node = window.getSelection()?.anchorNode as HTMLElement | null;
          while (node && node !== el && node.nodeName !== "TABLE") node = node.parentElement;
          if (!node || node.nodeName !== "TABLE") return;
          const table = node as HTMLTableElement;
          const width = table.rows[0]?.cells.length ?? 0;
          if (!width) return;
          const tr = document.createElement("tr");
          tr.innerHTML = Array.from({ length: width }, () => "<td>&nbsp;</td>").join("");
          (table.tBodies[0] ?? table).appendChild(tr);
          return sync();
        }
      }
    },
    [sync, isAr, prompt, article, onInsertImage]
  );

  return (
    // A field (MARKYOS_UI §2.6): the control ground, top corners and the
    // underline, which turns accent while the text has focus and danger when
    // invalid. The toolbar and the text sit inside it.
    <div
      data-readonly={readOnly || undefined}
      className="mk-field flex flex-col overflow-hidden p-0 font-normal"
    >
      <div /* ctl-audit-ignore: the editor toolbar's tight row of formatting icons */
        className="flex shrink-0 flex-wrap items-center gap-0.5 px-2 py-1.5 text-text-muted shadow-rule-b"
      >
        {toolbar.map((t) => {
          const label = isAr ? t.ar : t.en;
          return (
            <button
              key={t.action}
              type="button"
              title={label}
              aria-label={label}
              // The editor loses focus (and the selection with it) the moment a
              // toolbar button takes it, so the press must not move focus at all.
              // On a touch screen the 28px button gets a 44px target around it (UX-D6).
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run(t.action)}
              disabled={!editable}
              className="relative grid size-ctl-xs cursor-pointer place-items-center rounded-md enabled:hover:text-text disabled:cursor-not-allowed disabled:text-text-disabled [@media(pointer:coarse)]:before:absolute [@media(pointer:coarse)]:before:-inset-2 [@media(pointer:coarse)]:before:content-['']"
            >
              <Icon name={t.icon} size={16} />
            </button>
          );
        })}
      </div>

      <div className="relative">
        {empty && placeholder && (
          <span className="pointer-events-none absolute start-3 top-3 text-ui-md text-text-faint">
            {placeholder}
          </span>
        )}
        <div
          {...editorProps}
          ref={attach}
          contentEditable={editable}
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-readonly={readOnly || undefined}
          aria-disabled={disabled || undefined}
          // Read-only text can still be reached and read; disabled can't.
          tabIndex={disabled ? -1 : 0}
          dir="auto"
          onInput={sync}
          onBlur={onBlur}
          className={`rich-text bidi-auto px-3 py-3 text-ui-md outline-none ${disabled ? "cursor-not-allowed text-text-disabled" : "text-text"}`}
          style={{ minHeight }}
        />
      </div>
    </div>
  );
};

type RichTextProps = {
  value: string;
  className?: string;
  style?: CSSProperties;
  /** Lets images through, for website articles (see sanitizeRichHtml). */
  media?: boolean;
};

/** Read-only rendering of a rich value, on either surface. */
const RichText = ({
  value,
  className = "",
  style,
  media = false,
}: RichTextProps) => {
  if (richIsEmpty(value)) return null;
  return (
    <div
      dir="auto"
      className={`rich-text bidi-auto ${className}`}
      style={style}
      dangerouslySetInnerHTML={{ __html: toRichHtml(value, { media }) }}
    />
  );
};

export { richIsEmpty, RichText, RichTextEditor, richToPlainText, toRichHtml };
export type { RichTextEditorProps, RichTextProps };
