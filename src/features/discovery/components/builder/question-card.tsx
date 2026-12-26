"use client";

import type { DragEvent, ReactNode } from "react";
import { ActionsDropdown, Badge, Icon, IconButton } from "@/components/ui";
import { TYPE_META } from "../../constants";
import type { FormQuestion, QuestionDraft } from "../../types";
import { textIn } from "../../utils/question-types";
import { LocalizedInput, type EditMode } from "./localized-input";
import { TYPE_EDITORS } from "./type-editors";

type QuestionCardProps = {
  question: FormQuestion;
  /** Its place, section first: "2.3". */
  number: string;
  /** Opened for editing; closed, a question is one line. */
  open: boolean;
  onToggle: () => void;
  onPatch: (draft: QuestionDraft) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMove: (step: -1 | 1) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  dragProps: { draggable: boolean; onDragStart: (e: DragEvent) => void; onDragEnd: () => void };
  dropProps: { onDragOver: (e: DragEvent) => void; onDrop: (e: DragEvent) => void };
  mode: EditMode;
  languages: ("en" | "ar")[];
  /** Sent: only wording can change; structure controls are off. */
  locked: boolean;
  /** Submitted: nothing can change. */
  readOnly: boolean;
  isAr: boolean;
  /** The question's settings, beside its wording while it's open. */
  children: ReactNode;
};

/**
 * One question in the builder (Stitch b8): a line with its number, wording
 * and type. Opened, it shows its wording in both languages, its type's own
 * fields and its settings. The ⋯ menu moves, copies and removes it.
 */
export function QuestionCard(props: QuestionCardProps) {
  const { question, number, open, onToggle, onPatch, mode, languages, locked, readOnly, isAr, children } = props;
  const type = TYPE_META[question.type];
  const Editor = TYPE_EDITORS[question.type];
  const conditional = !!question.visibility?.conditions.length;
  const lang = isAr ? "ar" : "en";
  const otherLang = isAr ? "en" : "ar";
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const title = textIn(question.title, lang);
  const other = languages.length === 2 ? question.title[otherLang] : null;
  const sent = locked ? t("Sent: the questions are locked", "أُرسل: الأسئلة مقفلة") : undefined;

  return (
    <article {...props.dropProps} aria-label={t(`Question ${number}`, `السؤال ${number}`)} className="shadow-rule-t first:shadow-none">
      <div className="flex items-start gap-space-4 px-space-8 py-space-6">
        <button /* button-audit-ignore: a drag handle for reordering, grab cursor */
          type="button"
          {...props.dragProps}
          aria-label={t("Drag to reorder", "اسحب لإعادة الترتيب")}
          disabled={locked}
          className="grid size-ctl-xs shrink-0 cursor-grab place-items-center rounded-md text-text-muted active:cursor-grabbing disabled:cursor-not-allowed disabled:text-text-disabled"
        >
          <Icon name="grip-vertical" size={16} />
        </button>
        <button /* button-audit-ignore: the question's line, opens it for editing */
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-w-0 flex-1 flex-col gap-space-1 rounded-md text-start"
        >
          <span className="flex flex-wrap items-center gap-x-space-4 gap-y-space-2">
            <span className="flex min-w-0 gap-space-2 text-body font-semibold text-text">
              <span className="tabular-nums">{number}</span>
              <span className="min-w-0" dir="auto">{title}</span>
            </span>
            <Badge icon={<Icon name={type.icon} size={16} />}>{type[lang]}</Badge>
            {question.required && <Badge tone="info">{t("Required", "إلزامي")}</Badge>}
            {conditional && <Badge tone="warning">{t("Conditional", "مشروط")}</Badge>}
          </span>
          {other && other !== title && (
            <span className="text-caption text-text-muted">
              <bdi lang={otherLang}>{other}</bdi>
            </span>
          )}
        </button>
        <div className="flex shrink-0 items-center gap-ctl-row">
          <IconButton
            icon={open ? "angle-up" : "pen"}
            label={open ? t("Close question", "إغلاق السؤال") : t("Edit question", "تعديل السؤال")}
            aria-expanded={open}
            onClick={onToggle}
            className="text-text-muted"
          />
          <ActionsDropdown
            iconOnly
            align="end"
            label={t("Question actions", "إجراءات السؤال")}
            items={[
              // Keyboard twins of dragging.
              { label: t("Move up", "تحريك للأعلى"), icon: "angle-up", onSelect: () => props.onMove(-1), disabled: locked || !props.canMoveUp, reason: sent },
              { label: t("Move down", "تحريك للأسفل"), icon: "angle-down", onSelect: () => props.onMove(1), disabled: locked || !props.canMoveDown, reason: sent },
              { label: t("Duplicate question", "تكرار السؤال"), icon: "copy", onSelect: props.onDuplicate, disabled: readOnly },
              { label: t("Delete question", "حذف السؤال"), icon: "trash", tone: "danger", onSelect: props.onDelete, disabled: locked, reason: sent },
            ]}
          />
        </div>
      </div>

      {open && (
        <div className="grid grid-cols-1 items-start gap-space-8 px-space-8 pb-space-8 2xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-space-6">
            <LocalizedInput
              label={{ en: "Question", ar: "السؤال" }}
              value={question.title}
              onCommit={(next) => onPatch({ title: next })}
              mode={mode}
              languages={languages}
              disabled={readOnly}
              isAr={isAr}
            />
            <LocalizedInput
              label={{ en: "Help text", ar: "نص توضيحي" }}
              value={question.help}
              onCommit={(help) => onPatch({ help })}
              mode={mode}
              languages={languages}
              placeholder={{ en: "What a good answer looks like (optional)", ar: "كيف تبدو الإجابة الجيدة (اختياري)" }}
              disabled={readOnly}
              isAr={isAr}
            />
            <Editor question={question} onConfig={(config) => onPatch({ config })} mode={mode} languages={languages} locked={locked} isAr={isAr} />
          </div>
          <aside aria-label={t("Question settings", "إعدادات السؤال")} className="rounded-lg border border-hairline bg-canvas p-space-6">
            {children}
          </aside>
        </div>
      )}
    </article>
  );
}
