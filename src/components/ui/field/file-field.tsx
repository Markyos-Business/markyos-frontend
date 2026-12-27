"use client";

import { useId, useRef } from "react";
import type { ChangeEvent } from "react";
import { useFileDrop } from "@/hooks/useFileDrop";
import { Button } from "../button/button";
import { IconButton } from "../button/icon-button";
import { Icon } from "../icon";
import { useToast } from "../overlay/toast";
import { Progress } from "../progress";
import { accepts } from "../upload/file-rules";
import { useUiStrings } from "../ui-strings";
import { FieldLabel } from "./input-field";

type FileFieldVariant = "dropzone" | "compact";

type FileFieldProps = {
  label: string;
  /** A line under the label; defaults to the accepted types and size limit. */
  description?: string;
  /** The chosen file; the caller owns it and does the upload. */
  file: File | null;
  onFileChange: (file: File) => void;
  onRemove: () => void;
  /** Called with a message when a file is refused, and with "" when one is accepted. */
  onError?: (message: string) => void;
  /** Extensions and/or MIME types, as for `<input accept>`: ".pdf,.png,image/jpeg". */
  accept: string;
  /** What `accept` means in words, for messages: "PDF or image". */
  acceptLabel: string;
  maxBytes?: number;
  /** A full drop area, or one compact row for forms that bundle several uploads. */
  variant?: FileFieldVariant;
  uploading?: boolean;
  /** 0–100 while `uploading`. */
  progress?: number;
  disabled?: boolean;
  required?: boolean;
};

const MB = 1024 * 1024;

/**
 * Choose a file by dropping it or browsing. It checks type and size and says
 * why a file was refused (a toast, and `onError`); the upload itself is the
 * caller's, which reports back through `uploading` and `progress`.
 */
const FileField = ({
  label,
  description,
  file,
  onFileChange,
  onRemove,
  onError,
  accept,
  acceptLabel,
  maxBytes = 10 * MB,
  variant = "dropzone",
  uploading = false,
  progress = 0,
  disabled = false,
  required = false,
}: FileFieldProps) => {
  const { t } = useUiStrings();
  const id = `ff-${useId()}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const limit = `${Math.round(maxBytes / MB)}MB`;
  const fallback = t.fileLimit(acceptLabel, limit);

  const refuse = (message: string) => {
    showToast(message, "danger");
    onError?.(message);
  };
  const take = (selected: File) => {
    if (!accepts(selected, accept)) return refuse(t.wrongFileType(selected.name, acceptLabel));
    if (selected.size > maxBytes) return refuse(t.fileTooLarge(selected.name, limit));
    onError?.("");
    onFileChange(selected);
  };
  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (selected) take(selected);
  };
  const { isDragging, dropHandlers } = useFileDrop({ onFiles: (files) => take(files[0]), disabled });

  const input = (
    <input id={id} ref={inputRef} type="file" accept={accept} required={required} disabled={disabled} onChange={onPick} className="sr-only" />
  );

  if (variant === "compact") {
    return (
      <div
        {...dropHandlers}
        className={`flex items-center gap-space-4 rounded-widget p-space-5 transition-[background-color,box-shadow] ${
          isDragging ? "bg-accent-soft shadow-edge-accent" : "bg-surface-1 shadow-edge"
        }`}
      >
        <span
          aria-hidden
          className={`flex size-9.5 shrink-0 items-center justify-center rounded-lg ${file ? "bg-success-soft text-success" : "bg-surface-2 text-text-muted"}`}
        >
          <Icon name={uploading ? "circle-notch" : file ? "check-circle" : "upload"} size={16} className={uploading ? "animate-spin-quick text-accent-text" : ""} />
        </span>
        <span className="min-w-0 flex-1">
          <label htmlFor={id} className="block truncate text-body font-semibold text-text">
            {label}
            {required && (
              <span aria-hidden className="ms-0.5 text-danger">
                *
              </span>
            )}
          </label>
          {file && uploading ? (
            <span className="mt-space-2 block">
              <Progress value={progress} label={`${file.name}, ${progress}%`} size="md" showValue />
            </span>
          ) : (
            <span className="block truncate text-caption text-text-muted">{file ? file.name : (description ?? fallback)}</span>
          )}
        </span>
        {file && !uploading && <IconButton icon="times" label={t.remove(file.name)} disabled={disabled} onClick={onRemove} className="text-text-muted hover:text-text" />}
        {!file && (
          <Button variant="secondary" size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
            {t.upload}
          </Button>
        )}
        {input}
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-space-3">
      <div>
        <FieldLabel htmlFor={id} required={required}>
          {label}
        </FieldLabel>
        {description && <p className="text-caption text-text-faint">{description}</p>}
      </div>
      <label
        htmlFor={id}
        {...dropHandlers}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-card border border-dashed px-space-10 py-space-11 text-center transition-[background-color,border-color] has-disabled:cursor-not-allowed has-disabled:opacity-58 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
          isDragging ? "border-accent bg-accent-soft" : "border-line-strong bg-surface-1 hover:border-accent"
        }`}
      >
        <span aria-hidden className="mb-space-5 flex size-control items-center justify-center rounded-lg bg-accent-soft text-accent-on-soft">
          <Icon name="upload" size={22} />
        </span>
        <span className="text-body font-semibold text-text">
          {t.dragOrBrowse} <span className="text-accent-text underline">{t.browse}</span>
        </span>
        <span className="mt-space-2 text-caption text-text-muted">{fallback}</span>
        {input}
      </label>
      {file && (
        <div className="rounded-widget bg-surface-1 px-space-6 py-space-5 shadow-edge">
          <div className="flex items-center justify-between gap-space-4">
            <span className="truncate text-body text-text-secondary">{file.name}</span>
            {!uploading && (
              <Button variant="secondary" size="sm" icon={<Icon name="trash" size={16} />} onClick={onRemove}>
                {t.removeFile}
              </Button>
            )}
          </div>
          {uploading && (
            <span className="mt-space-4 block">
              <Progress value={progress} label={`${file.name}, ${progress}%`} size="md" showValue />
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export { FileField };
export type { FileFieldProps, FileFieldVariant };
