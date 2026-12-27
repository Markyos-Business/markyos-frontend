"use client";

import { useMemo, useState, type DragEvent } from "react";
import { ActionsDropdown, AlertBanner, Badge, Button, Drawer, EmptyState, Icon, IconButton, SegmentedControl, Skeleton, useDialog, useToast } from "@/components/ui";
import { STATUS_META, TYPE_META, TYPE_ORDER } from "../../constants";
import type { useFormEditor } from "../../hooks/builder/use-form-editor";
import { asPublic } from "../../utils/as-public";
import { defaultConfig } from "../../utils/defaults";
import { textIn } from "../../utils/question-types";
import { editRefusal } from "../../utils/status";
import {
  addQuestion,
  addSection,
  deleteQuestion,
  deleteSection,
  duplicateQuestion,
  reorderQuestions,
  reorderSections,
  renameSection,
  updateQuestion,
} from "../../api/discovery.api";
import { plural } from "@/lib/i18n/plural";
import type { AnswerValue, DiscoveryForm, FormQuestion, LogoChoice, QuestionDraft, QuestionType } from "../../types";
import { ClientForm } from "../client/client-form";
import { publicUrl } from "../../utils/public-url";
import { LibraryPanel } from "./library-panel";
import { LocalizedInput, type EditMode } from "./localized-input";
import { QuestionCard } from "./question-card";
import { QuestionSettings } from "./question-settings";

type BuilderViewProps = {
  editor: ReturnType<typeof useFormEditor>;
  /** Show the form as the client gets it, instead of the editor. */
  previewing: boolean;
  logos: LogoChoice[];
  studioName: string;
  /** Where the form's theme and link are. */
  sendHref: string;
  isAr: boolean;
};

type Placed = { question: FormQuestion; sectionId: string; number: string };

/** Every question in display order, numbered within its section: "2.3". */
const flatten = (form: DiscoveryForm): Placed[] =>
  form.sections.flatMap((s, i) => s.questions.map((question, q) => ({ question, sectionId: s.id, number: `${i + 1}.${q + 1}` })));

const NOTE_KEY = "mk.forms.draftNoteSeen";
const noteSeen = () => {
  try {
    return typeof window !== "undefined" && localStorage.getItem(NOTE_KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * The form builder (Stitch b8): the list of sections on one side, and the
 * sections themselves beside it, one open at a time. A question is one line
 * until it's opened for editing, with its settings next to its wording; the
 * library opens as a drawer. Every change saves as it's made. Once the form
 * is sent, only wording and new optional questions can change, and the
 * builder says so instead of offering what the server would refuse.
 */
export function BuilderView({ editor, previewing, logos, studioName, sendHref, isAr }: BuilderViewProps) {
  const { form, run } = editor;
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const [sectionId, setSectionId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modeChoice, setModeChoice] = useState<EditMode | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState<Record<string, AnswerValue>>({});
  const [previewLang, setPreviewLang] = useState<"en" | "ar" | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  // Said until dismissed, once per browser. Nothing here renders on the server: the form loads first.
  const [noteOpen, setNoteOpen] = useState(() => !noteSeen());
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const hideNote = () => {
    setNoteOpen(false);
    try {
      localStorage.setItem(NOTE_KEY, "1");
    } catch {}
  };

  const placed = useMemo(() => (form ? flatten(form) : []), [form]);

  const link = form?.publicToken ? publicUrl(form.publicToken) : null;
  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast(t("Link copied", "نُسخ الرابط"), "success");
    } catch {
      showToast(t("Couldn't copy. Copy it from the Theme and link page.", "تعذّر النسخ. انسخه من صفحة التصميم والرابط."), "danger");
    }
  };

  const section = form?.sections.find((s) => s.id === sectionId) ?? form?.sections[0];

  if (editor.loadError) return <EmptyState icon="exclamation-circle" title={t("Couldn't open this questionnaire", "تعذّر فتح الاستبيان")} description={editor.loadError} />;
  if (!form || !section) return <Skeleton className="h-96 w-full rounded-card" />;

  const languages = form.languages;
  const both = languages.length === 2;
  const mode: EditMode = both ? (modeChoice ?? "both") : languages[0];
  const selected = placed.find((p) => p.question.id === selectedId) ?? null;
  const locked = editRefusal(form.status, "structure") !== null;
  const readOnly = editRefusal(form.status, "wording") !== null;
  const canAdd = editRefusal(form.status, "add_optional_question") === null;
  const added = new Set(placed.map((p) => p.question.sourceLibraryQuestionId).filter((id): id is string => !!id));
  const status = STATUS_META[form.status];
  const lang = isAr ? "ar" : "en";
  const otherLang = isAr ? "en" : "ar";
  const sectionName = (s: DiscoveryForm["sections"][number], i: number) => textIn(s.title, lang) || t(`Section ${i + 1}`, `القسم ${i + 1}`);
  const questionCount = (n: number) =>
    isAr ? plural("ar", n, { zero: "بلا أسئلة", one: "سؤال واحد", two: "سؤالان", few: "{n} أسئلة", many: "{n} سؤالًا", other: "{n} سؤال" }) : plural("en", n, { one: "{n} question", other: "{n} questions" });
  const sectionCount = (n: number) =>
    isAr ? plural("ar", n, { one: "قسم واحد", two: "قسمان", few: "{n} أقسام", many: "{n} قسمًا", other: "{n} قسم" }) : plural("en", n, { one: "{n} section", other: "{n} sections" });

  const openSection = (id: string) => {
    setSectionId(id);
    setSelectedId(null);
    setRenaming(false);
  };

  /** The id of the question a change added, so it can be selected. */
  const newest = (before: DiscoveryForm, after: DiscoveryForm) => {
    const old = new Set(flatten(before).map((p) => p.question.id));
    return flatten(after).find((p) => !old.has(p.question.id))?.question.id ?? null;
  };

  const add = (draft: QuestionDraft) =>
    run(async () => {
      const next = await addQuestion(form.id, { sectionId: section.id, ...draft });
      setSelectedId(newest(form, next));
      return next;
    });

  const addBlank = (type: QuestionType) =>
    add({
      type,
      title: { en: languages.includes("en") ? "New question" : null, ar: languages.includes("ar") ? "سؤال جديد" : null },
      config: defaultConfig(type),
    });

  const patch = (question: FormQuestion, draft: QuestionDraft) => run(() => updateQuestion(form.id, question.id, draft));

  const remove = async (question: FormQuestion) => {
    const ok = await confirm({
      title: t("Delete this question?", "حذف هذا السؤال؟"),
      body: t("It's removed from the questionnaire. The library keeps its own copy.", "سيُحذف من الاستبيان، وتبقى نسخته في المكتبة."),
      confirmLabel: t("Delete", "حذف"),
      tone: "danger",
      isAr,
    });
    if (ok) await run(() => deleteQuestion(form.id, question.id));
  };

  /** The whole order with `id` moved to sit before `beforeId` (or at the end of `toSection`). */
  const reorder = (id: string, toSection: string, beforeId: string | null) => {
    const items = placed.filter((p) => p.question.id !== id).map((p) => ({ id: p.question.id, sectionId: p.sectionId }));
    const at = beforeId ? items.findIndex((i) => i.id === beforeId) : -1;
    const endOfSection = items.reduce((last, item, i) => (item.sectionId === toSection ? i + 1 : last), items.findIndex((i) => i.sectionId === toSection));
    const index = at >= 0 ? at : endOfSection >= 0 ? endOfSection : items.length;
    items.splice(index, 0, { id, sectionId: toSection });
    return run(() => reorderQuestions(form.id, items));
  };

  const move = (question: FormQuestion, step: -1 | 1) => {
    const inSection = section.questions;
    const i = inSection.findIndex((q) => q.id === question.id);
    const target = inSection[i + step];
    if (!target) return;
    // Moving down is moving the next one above this.
    if (step === -1) reorder(question.id, section.id, target.id);
    else reorder(target.id, section.id, question.id);
  };

  const sectionIndex = form.sections.findIndex((s) => s.id === section.id);
  const lockedReason = t("Sent: the order of sections is locked", "أُرسل: ترتيب الأقسام مقفل");

  /** One step earlier or later; the server refuses an order that would break a condition. */
  const moveSection = (step: -1 | 1) => {
    const ids = form.sections.map((s) => s.id);
    const to = sectionIndex + step;
    if (to < 0 || to >= ids.length) return;
    [ids[sectionIndex], ids[to]] = [ids[to], ids[sectionIndex]];
    return run(() => reorderSections(form.id, ids));
  };

  const removeSection = async () => {
    const ok = await confirm({
      title: t("Delete this section?", "حذف هذا القسم؟"),
      consequences: [t(`Its ${section.questions.length} questions go with it`, `ستُحذف أسئلته الـ${section.questions.length} معه`)],
      confirmLabel: t("Delete section", "حذف القسم"),
      tone: "danger",
      isAr,
    });
    if (ok) {
      openSection("");
      await run(() => deleteSection(form.id, section.id));
    }
  };

  const dragProps = (question: FormQuestion) => ({
    draggable: !locked,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", question.id);
      setDragging(question.id);
    },
    onDragEnd: () => setDragging(null),
  });

  const dropProps = (beforeId: string | null, toSection: string) => ({
    onDragOver: (e: DragEvent) => {
      if (dragging) e.preventDefault();
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      const id = e.dataTransfer.getData("text/plain");
      setDragging(null);
      if (id && id !== beforeId) reorder(id, toSection, beforeId);
    },
  });

  return (
    <div className="flex flex-col gap-space-8">
      {/* The name and its size, one line on what this is, and the client's link (Stitch b8). */}
      <header className="flex flex-wrap items-center justify-between gap-space-6">
        <div className="flex min-w-0 flex-col gap-space-1">
          <div className="flex flex-wrap items-center gap-x-space-4 gap-y-space-2">
            <h1 className="text-h1 font-bold text-text"><bdi>{form.name}</bdi></h1>
            <Badge dot tone="info">{`${questionCount(placed.length)} · ${sectionCount(form.sections.length)}`}</Badge>
            {form.status !== "draft" && <Badge tone={status.tone} dot>{status[isAr ? "ar" : "en"]}</Badge>}
          </div>
          <p className="text-body text-text-muted">{t("Arrange the sections, reorder the questions or add your own before you share the link.", "نظّم الأقسام، أعد ترتيب الأسئلة أو أضف أسئلة مخصصة قبل مشاركة الرابط مع العميل.")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-space-3">
          {both && !previewing && (
            // Which language to edit in is a "choose one" (MARKYOS_UI §2.5), the
            // kit pill like every language switch, not a row of tabs.
            <SegmentedControl
              label={t("Edit in", "التحرير بـ")}
              options={[
                { value: "en", label: "English" },
                { value: "ar", label: "العربية" },
                { value: "both", label: t("Both", "كلتاهما") },
              ]}
              value={mode}
              onChange={setModeChoice}
            />
          )}
          {/* A draft has no link yet: the page where it gets one. */}
          {link ? (
            <Button variant="secondary" onClick={() => void copyLink(link)} icon={<Icon name="copy" size={16} />}>{t("Copy questionnaire link", "نسخ رابط الاستبيان")}</Button>
          ) : (
            <Button variant="secondary" href={sendHref} icon={<Icon name="link" size={16} />}>{t("Get the link", "إنشاء رابط الاستبيان")}</Button>
          )}
        </div>
      </header>

      {previewing ? (
        <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-frame border border-hairline">
          <ClientForm
            form={asPublic(form, logos, studioName)}
            answers={previewAnswers}
            onAnswer={(id, value) => setPreviewAnswers((a) => ({ ...a, [id]: value }))}
            onSubmit={async () => t("This is a preview; nothing is sent.", "هذه معاينة؛ لا يُرسل شيء.")}
            submitted={false}
            files={{}}
            lang={previewLang ?? form.primaryLanguage}
            onLang={setPreviewLang}
            preview
          />
        </div>
      ) : (
      <div className="flex min-w-0 flex-col gap-space-6">
      <AlertBanner message={editor.error} />
      {readOnly ? (
        <AlertBanner message={t("This questionnaire was submitted. Reopen it from its answers to change questions.", "سُلِّم هذا الاستبيان. أعد فتحه من صفحة الإجابات لتعديل الأسئلة.")} />
      ) : form.status === "draft" ? (
        <AlertBanner
          tone="info"
          message={noteOpen ? t("Your edits are saved as a draft. Nobody else sees them until you send the link.", "تُحفظ تعديلاتك كمسودة. لا يراها غيرك حتى ترسل الرابط.") : undefined}
          action={<IconButton icon="times" size="sm" label={t("Dismiss", "إخفاء")} onClick={hideNote} />}
        />
      ) : (
        locked && (
          <p className="rounded-lg bg-warning-soft px-space-6 py-space-5 text-body text-warning shadow-edge">
            {t(
              "This questionnaire has been sent. Wording, help text and new optional questions can still change; anything that could break an answer is locked.",
              "أُرسل هذا الاستبيان. ما زال بالإمكان تعديل الصياغة والنص التوضيحي وإضافة أسئلة اختيارية؛ وكل ما قد يُفسد إجابة مقفل."
            )}
          </p>
        )
      )}

      <div className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-[212px_minmax(0,1fr)]">
        <nav aria-label={t("Sections", "الأقسام")} className="flex flex-col gap-space-1 rounded-card border border-hairline bg-canvas p-space-3 lg:sticky lg:top-0">
          <span className="px-space-3 pb-space-2 pt-space-1 text-caption font-semibold text-text-faint">{t("Questionnaire sections", "أقسام الاستبيان")}</span>
          {form.sections.map((s, i) => {
            const on = s.id === section.id;
            return (
              <button /* button-audit-ignore: an item in the sections side navigation */
                key={s.id}
                type="button"
                aria-current={on ? "true" : undefined}
                onClick={() => openSection(s.id)}
                {...dropProps(null, s.id)}
                className={`flex min-h-10 items-center justify-between gap-space-3 rounded-md border px-space-3 text-start text-body font-semibold ${
                  on ? "border-hairline bg-surface-0 text-text" : "border-transparent text-text-muted hover:text-text"
                }`}
              >
                <span className="flex min-w-0 gap-space-2">
                  <span className="tabular-nums">{i + 1}.</span>
                  <span className="truncate" dir="auto">{sectionName(s, i)}</span>
                </span>
                <span className="text-caption tabular-nums">{s.questions.length}</span>
              </button>
            );
          })}
          <Button
            variant="ghost"
            className="mt-space-3 w-full border border-dashed border-text-faint"
            disabled={!canAdd}
            icon={<Icon name="plus" size={16} />}
            onClick={() =>
              run(async () => {
                const next = await addSection(form.id, {
                  en: languages.includes("en") ? "New section" : null,
                  ar: languages.includes("ar") ? "قسم جديد" : null,
                });
                openSection(next.sections[next.sections.length - 1].id);
                setRenaming(true);
                return next;
              })
            }
          >
            {t("Add section", "إضافة قسم")}
          </Button>
        </nav>

        <div className="flex min-w-0 flex-col gap-space-6">
          {form.sections.map((s, i) => {
            const open = s.id === section.id;
            const other = both ? s.title[otherLang] : null;
            const heading = (
              <div className="min-w-0 flex-1">
                <h2 className="flex gap-space-2 text-h5 font-semibold text-text">
                  <span className="tabular-nums">{i + 1}.</span>
                  <span className="min-w-0" dir="auto">{sectionName(s, i)}</span>
                </h2>
                <p className="text-caption text-text-muted">
                  {questionCount(s.questions.length)}
                  {other && <> · <bdi lang={otherLang}>{other}</bdi></>}
                </p>
              </div>
            );

            if (!open)
              return (
                <section key={s.id} {...dropProps(null, s.id)} className="flex flex-wrap items-center gap-space-5 rounded-card border border-hairline bg-surface-0 px-space-8 py-space-6">
                  {heading}
                  <Button size="sm" onClick={() => openSection(s.id)} aria-label={`${t("Show questions", "عرض الأسئلة")}: ${sectionName(s, i)}`}>
                    {t("Show questions", "عرض الأسئلة")}
                  </Button>
                </section>
              );

            return (
              <section key={s.id} aria-label={sectionName(s, i)} className="rounded-card border border-hairline bg-surface-0">
                <div className="flex flex-col gap-space-6 rounded-t-card bg-canvas px-space-8 py-space-6 shadow-rule-b">
                  <div className="flex flex-wrap items-center gap-ctl-row">
                    {heading}
                    {canAdd && (
                      <ActionsDropdown
                        label={t("Add question", "إضافة سؤال")}
                        icon="plus"
                        align="end"
                        items={[
                          { label: t("From the library", "من المكتبة"), icon: "book", onSelect: () => setLibraryOpen(true) },
                          ...TYPE_ORDER.map((type) => ({
                            label: TYPE_META[type][lang],
                            icon: TYPE_META[type].icon,
                            onSelect: () => void addBlank(type),
                          })),
                        ]}
                      />
                    )}
                    {!readOnly && (
                      <IconButton
                        icon="pen"
                        label={t("Rename section", "إعادة تسمية القسم")}
                        aria-expanded={renaming}
                        onClick={() => setRenaming(!renaming)}
                        className="text-text-muted"
                      />
                    )}
                    <ActionsDropdown
                      iconOnly
                      align="end"
                      label={t("Section actions", "إجراءات القسم")}
                      items={[
                        {
                          label: t("Move earlier", "نقل إلى الأمام"),
                          icon: "angle-up",
                          onSelect: () => moveSection(-1),
                          disabled: locked || sectionIndex === 0,
                          reason: locked ? lockedReason : undefined,
                        },
                        {
                          label: t("Move later", "نقل إلى الخلف"),
                          icon: "angle-down",
                          onSelect: () => moveSection(1),
                          disabled: locked || sectionIndex === form.sections.length - 1,
                          reason: locked ? lockedReason : undefined,
                        },
                        {
                          label: t("Delete section", "حذف القسم"),
                          icon: "trash",
                          tone: "danger",
                          disabled: locked || form.sections.length <= 1,
                          reason: locked ? lockedReason : form.sections.length <= 1 ? t("A questionnaire needs one section", "يحتاج الاستبيان إلى قسم واحد على الأقل") : undefined,
                          onSelect: () => void removeSection(),
                        },
                      ]}
                    />
                  </div>
                  {renaming && (
                    <LocalizedInput
                      label={{ en: "Section title", ar: "عنوان القسم" }}
                      value={section.title}
                      onCommit={(title) => run(() => renameSection(form.id, section.id, title))}
                      mode={mode}
                      languages={languages}
                      disabled={readOnly}
                      isAr={isAr}
                    />
                  )}
                </div>

                {section.questions.length === 0 && (
                  <EmptyState
                    icon="clipboard-list"
                    title={t("No questions in this section", "لا أسئلة في هذا القسم")}
                    description={t("Add one from the library, or write your own.", "أضف سؤالًا من المكتبة، أو اكتب سؤالك.")}
                  />
                )}

                {section.questions.map((question, q) => {
                  const at = placed.findIndex((p) => p.question.id === question.id);
                  return (
                    <QuestionCard
                      key={question.id}
                      question={question}
                      number={placed[at].number}
                      open={question.id === selected?.question.id}
                      onToggle={() => setSelectedId(question.id === selectedId ? null : question.id)}
                      onPatch={(draft) => patch(question, draft)}
                      onDuplicate={() => run(() => duplicateQuestion(form.id, question.id))}
                      onDelete={() => void remove(question)}
                      onMove={(step) => move(question, step)}
                      canMoveUp={q > 0}
                      canMoveDown={q < section.questions.length - 1}
                      dragProps={dragProps(question)}
                      dropProps={dropProps(question.id, section.id)}
                      mode={mode}
                      languages={languages}
                      locked={locked}
                      readOnly={readOnly}
                      isAr={isAr}
                    >
                      <QuestionSettings
                        question={question}
                        earlier={placed.slice(0, at)}
                        onPatch={(draft) => patch(question, draft)}
                        locked={locked}
                        isAr={isAr}
                      />
                    </QuestionCard>
                  );
                })}
              </section>
            );
          })}
        </div>
      </div>
      </div>
      )}

      <Drawer open={libraryOpen && canAdd} title={t("Question library", "مكتبة الأسئلة")} onClose={() => setLibraryOpen(false)} closeLabel={t("Close", "إغلاق")}>
        <LibraryPanel added={added} onAdd={(id) => add({ libraryQuestionId: id })} disabled={!canAdd} isAr={isAr} />
      </Drawer>
    </div>
  );
}
