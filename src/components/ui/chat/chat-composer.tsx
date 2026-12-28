"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { formatBytes } from "@/lib/utils";
import { IconButton } from "../button/icon-button";
import { Icon } from "../icon";

export type ComposerFile = { id: string; name: string; /** Bytes. */ size: number };

export interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  /** Enter (without Shift) or the send button. */
  onSend: () => void;
  /** The field's name for screen readers; the box shows no label. */
  label: string;
  placeholder?: string;
  maxLength?: number;
  /** A reply is on its way: the send button spins and sending waits. */
  busy?: boolean;
  sendLabel: string;
  /** Files chosen and waiting to go with the next message, as chips. */
  files?: ComposerFile[];
  /** The chips' list name, e.g. "Files to send". */
  filesLabel?: string;
  /** Files alone can't be sent; the message needs text (default true). */
  needsText?: boolean;
  onRemoveFile?: (id: string) => void;
  removeFileLabel?: (name: string) => string;
  /** The attach button; it opens the picker and hands back what was chosen. */
  attach?: {
    label: string;
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    /** Reading the chosen files. */
    loading?: boolean;
    onFiles: (files: FileList | null) => void;
  };
  /** Extra controls in the tool row, after the attach button. */
  tools?: ReactNode;
  /** "12 of 2000 characters", read out beside the count. */
  countLabel?: (current: number, max: number) => string;
  /** Under the box, centred: the keys, the allowance. */
  footer?: ReactNode;
  autoFocus?: boolean;
  maxRows?: number;
  className?: string;
}

/**
 * A chat's message box: the files going with the message as chips, a field
 * that grows with the text, and a tool row (attach, extra tools, the count
 * and send). One box drawn as a card-cornered field: the control ground, a
 * hairline edge; while you type in it, the accent edge and a soft halo.
 */
export function ChatComposer({
  value,
  onChange,
  onSend,
  label,
  placeholder,
  maxLength,
  busy = false,
  sendLabel,
  files = [],
  filesLabel,
  needsText = true,
  onRemoveFile,
  removeFileLabel = (name) => `Remove ${name}`,
  attach,
  tools,
  countLabel,
  footer,
  autoFocus,
  maxRows = 6,
  className = "",
}: ChatComposerProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const canSend = (value.trim().length > 0 || (!needsText && files.length > 0)) && !busy;
  const near = maxLength ? value.length > maxLength * 0.9 : false;

  // As tall as the text, from one line up to `maxRows`, then it scrolls.
  useLayoutEffect(() => {
    const node = field.current;
    if (!node) return;
    const line = parseFloat(getComputedStyle(node).lineHeight) || 21;
    node.style.height = "auto";
    const max = line * maxRows;
    node.style.height = `${Math.min(node.scrollHeight, max)}px`;
    node.style.overflowY = node.scrollHeight > max + 1 ? "auto" : "hidden";
  }, [value, maxRows]);

  return (
    <div className={`flex flex-col gap-space-3 ${className}`}>
      <div
        className="flex flex-col rounded-card bg-surface-1 shadow-edge outline outline-4 outline-transparent transition-[box-shadow,outline-color] duration-fast ease-standard focus-within:shadow-edge-primary focus-within:outline-ink-soft"
        onClick={(e) => {
          // A click on the box's empty space puts the caret in the field.
          if (e.target === e.currentTarget) field.current?.focus();
        }}
        data-chat-composer
      >
        {files.length > 0 && (
          <ul className="flex flex-wrap gap-space-3 px-space-4 pt-space-4" aria-label={filesLabel} data-chat-composer-files>
            {files.map((f) => (
              <li key={f.id} className="flex animate-scale-in items-center gap-space-3 rounded-lg bg-surface-1 py-space-1 shadow-edge-soft ps-space-1 pe-space-1">
                <span className="grid size-ctl-xs place-items-center rounded-md bg-accent-soft text-accent" aria-hidden>
                  <Icon name="file-alt" size={16} />
                </span>
                <bdi dir="auto" className="max-w-40 truncate text-caption font-semibold text-text">
                  {f.name}
                </bdi>
                <span className="text-caption tabular-nums text-text-muted">{formatBytes(f.size / 1024)}</span>
                {onRemoveFile && <IconButton icon="times" iconSize={16} size="xs" label={removeFileLabel(f.name)} onClick={() => onRemoveFile(f.id)} />}
              </li>
            ))}
          </ul>
        )}
        <label htmlFor={`${id}-input`} className="sr-only">
          {label}
        </label>
        <textarea
          ref={field}
          id={`${id}-input`}
          rows={1}
          // Empty, it follows the page, so an Arabic placeholder ends on its own side.
          dir={value ? "auto" : undefined}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          autoFocus={autoFocus}
          // The box around it shows focus (its accent edge), so the field opts
          // out of the global ring, which yields only to an inline outline.
          style={{ outline: "none" }}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends; Shift+Enter adds a line, and so does Enter while an
            // input method is still composing a word.
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              if (canSend) onSend();
            }
          }}
          className="block w-full resize-none bg-transparent px-space-6 pb-space-3 pt-space-6 text-body text-text outline-none placeholder:text-text-muted" /* ctl-audit-ignore: the composer box draws the field; the textarea inside is bare */
          data-chat-composer-input
        />
        <div className="flex items-center gap-space-1 px-space-4 pb-space-4">
          {attach && (
            <>
              <IconButton
                icon="paperclip"
                size="sm"
                label={attach.label}
                loading={attach.loading}
                disabled={attach.disabled}
                onClick={() => picker.current?.click()}
                data-chat-composer-attach
              />
              <input
                ref={picker}
                type="file"
                multiple={attach.multiple ?? true}
                accept={attach.accept}
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  attach.onFiles(e.target.files);
                  e.target.value = "";
                  field.current?.focus();
                }}
                data-chat-composer-file-input
              />
            </>
          )}
          {tools}
          {maxLength !== undefined && (
            <span
              className={`ms-auto me-space-3 text-caption tabular-nums transition-colors duration-fast ${near ? "text-warning" : "text-text-muted"}`}
              aria-label={countLabel?.(value.length, maxLength)}
              data-chat-composer-count
            >
              <bdi dir="ltr">
                {value.length}/{maxLength}
              </bdi>
            </span>
          )}
          <IconButton
            icon="arrow-up"
            size="sm"
            variant={canSend || busy ? "primary" : "secondary"}
            label={sendLabel}
            loading={busy}
            disabled={!canSend}
            onClick={onSend}
            className={maxLength === undefined ? "ms-auto" : ""}
            data-chat-composer-send
          />
        </div>
      </div>
      {footer && <div className="flex flex-wrap items-center justify-center gap-x-space-3 gap-y-space-1 text-center text-caption text-text-muted">{footer}</div>}
    </div>
  );
}
