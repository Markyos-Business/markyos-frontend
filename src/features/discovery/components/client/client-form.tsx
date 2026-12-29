"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Icon, LangToggle, usePublicPageLocale } from "@/components/ui";
import type { Lang } from "@/types";
import { AnswerError, isEmptyAnswer, textIn, validateAnswer } from "../../utils/question-types";
import { formPalette, paletteVars } from "../../utils/theme";
import { plural } from "@/lib/i18n/plural";
import { formatDay } from "../../utils/format";
import { evaluateVisibility } from "../../utils/visibility";
import type { AnswerValue, PublicForm, PublicQuestion, UploadedFile } from "../../types";
import { CLIENT_INPUTS, field } from "./type-inputs";

// The kit's tokens LangToggle paints with, pointed at the form's own colours.
const FORM_TOGGLE_VARS = {
  "--ink-soft": "var(--f-raised)",
  "--hairline-strong": "var(--f-line)",
  "--surface-0": "var(--f-surface)",
  "--segment-on": "var(--f-segment-on)",
  "--segment-on-text": "var(--f-segment-on-text)",
  "--accent-text": "var(--f-accent-text)",
  "--text-secondary": "var(--f-muted)",
} as CSSProperties;

export type SaveState = "idle" | "saving" | "saved" | "error";

type ClientFormProps = {
  form: PublicForm;
  answers: Record<string, AnswerValue>;
  onAnswer: (questionId: string, value: AnswerValue) => void;
  saveState?: SaveState;
  /** Resolves to an error message, or null once submitted. */
  onSubmit: () => Promise<string | null>;
  submitted: boolean;
  onUpload?: (questionId: string, file: File) => Promise<UploadedFile>;
  files: Record<string, UploadedFile>;
  lang: Lang;
  onLang: (lang: Lang) => void;
  /** The studio's preview: nothing saves, and it sits inside a frame. */
  preview?: boolean;
  /** A questionnaire many leaders answer: who is answering (the report quotes them by name). */
  name?: string;
  onName?: (name: string) => void;
};

const COPY = {
  start: { en: "Start", ar: "ابدأ" },
  continue: { en: "Continue", ar: "تابع" },
  untitled: { en: "A few questions for you", ar: "بعض الأسئلة لك" },
  next: { en: "Next section", ar: "القسم التالي" },
  back: { en: "Back", ar: "رجوع" },
  submit: { en: "Submit answers", ar: "إرسال الإجابات" },
  submitting: { en: "Sending…", ar: "جارٍ الإرسال…" },
  required: { en: "Required", ar: "مطلوب" },
  answerThis: { en: "Answer this to continue.", ar: "أجب عن هذا للمتابعة." },
  saving: { en: "Saving…", ar: "جارٍ الحفظ…" },
  saved: { en: "Saved", ar: "تم الحفظ" },
  notSaved: { en: "Not saved — check your connection", ar: "لم يُحفظ — تحقّق من الاتصال" },
  resume: { en: "Your answers save as you go. Come back to this link any time to finish.", ar: "تُحفظ إجاباتك تلقائيًا. عُد إلى هذا الرابط متى شئت لإكمالها." },
  doneTitle: { en: "Your answers are in", ar: "وصلت إجاباتك" },
  step: { en: "Section", ar: "القسم" },
  of: { en: "of", ar: "من" },
  yourName: { en: "Your name", ar: "اسمك" },
  nameHint: { en: "Each leader answers on their own. Your name shows who said what in the report.", ar: "يجيب كل قائد بنفسه. يُظهر اسمك في التقرير من قال ماذا." },
  nameFirst: { en: "Add your name to start.", ar: "أضف اسمك للبدء." },
} as const;

/**
 * The questionnaire as the client sees it: the studio's brand, not Markyos's,
 * one section at a time, in the language they choose. Shared by the public
 * link and the studio's live preview.
 */
export function ClientForm({ form, answers, onAnswer, saveState = "idle", onSubmit, submitted, onUpload, files, lang, onLang, preview = false, name = "", onName }: ClientFormProps) {
  const Heading = preview ? "h3" : "h1";
  const [step, setStep] = useState(0);
  const [nameError, setNameError] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const c = (key: keyof typeof COPY) => COPY[key][lang];
  const { palette } = formPalette(form.theme);
  const isAr = lang === "ar";
  // On the public page, the Made with Markyos badge reads in the visitor's chosen language.
  usePublicPageLocale(lang);

  const all = useMemo(() => form.sections.flatMap((s) => s.questions), [form]);
  const visible = useMemo(() => evaluateVisibility(all, answers), [all, answers]);
  const sections = form.sections;
  const section = step >= 1 ? sections[step - 1] : null;
  const last = step === sections.length;

  /** The visible required questions of `ids` that are still unanswered. */
  const missing = (questions: PublicQuestion[]) => {
    const found: Record<string, string> = {};
    for (const q of questions) {
      if (!visible.has(q.id)) continue;
      const value = answers[q.id] ?? null;
      if (q.required && isEmptyAnswer(q.type, value)) found[q.id] = c("answerThis");
      else if (!isEmptyAnswer(q.type, value)) {
        try {
          validateAnswer(q.type, q.config, value);
        } catch (err) {
          if (err instanceof AnswerError) found[q.id] = err.in(lang);
        }
      }
    }
    return found;
  };

  const go = (to: number) => {
    setStep(to);
    setErrors({});
    if (!preview) window.scrollTo({ top: 0 });
  };

  const next = async () => {
    if (!section) return go(1);
    const found = missing(section.questions);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (!last) return go(step + 1);
    // The whole form, in case an earlier section changed after it was left.
    for (let i = 0; i < sections.length; i++) {
      const earlier = missing(sections[i].questions);
      if (Object.keys(earlier).length) {
        setStep(i + 1);
        setErrors(earlier);
        return;
      }
    }
    setSubmitting(true);
    setSubmitError(await onSubmit());
    setSubmitting(false);
  };

  const change = (q: PublicQuestion, value: AnswerValue) => {
    // Typed text and links are checked when leaving the section; anything with
    // a limit (picks, files) is refused at once with the reason.
    if (q.type !== "text" && q.type !== "link") {
      try {
        validateAnswer(q.type, q.config, value);
      } catch (err) {
        if (err instanceof AnswerError) return setErrors((e) => ({ ...e, [q.id]: err.in(lang) }));
      }
    }
    setErrors((e) => {
      const rest = { ...e };
      delete rest[q.id];
      return rest;
    });
    onAnswer(q.id, value);
  };

  // Where a returning client left off: the first section with something left.
  const answered = all.filter((q) => visible.has(q.id) && !isEmptyAnswer(q.type, answers[q.id] ?? null)).length;
  const unfinished = sections.findIndex((s) => s.questions.some((q) => visible.has(q.id) && isEmptyAnswer(q.type, answers[q.id] ?? null)));
  const resumeAt = unfinished === -1 ? sections.length : unfinished + 1;
  // A questionnaire named after its studio would read "Acme, from Acme".
  const named = form.name.trim().toLowerCase() !== form.studioName.trim().toLowerCase();

  const progress = sections.length ? Math.min(step, sections.length) / sections.length : 0;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      style={paletteVars(palette)}
      className={`flex flex-col bg-[var(--f-background)] pb-[var(--mk-badge-reserve,0px)] text-[var(--f-text)] ${preview ? "min-h-full" : "min-h-screen"} ${isAr ? "font-arabic" : ""}`}
    >
      <header className="flex min-h-16 items-center justify-between gap-space-5 bg-[var(--f-surface)] px-space-6 shadow-[inset_0_-1px_0_var(--f-line)]">
        <div className="flex min-w-0 items-center gap-space-4">
          {form.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.logoUrl} alt={form.studioName} className="h-8 w-auto max-w-40 object-contain" />
          ) : (
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--f-accent)] text-body font-bold text-[var(--f-accent-ink)]">
              {[...form.studioName.trim()][0] ?? ""}
            </span>
          )}
          {/* Which questionnaire, and whose: the comp's "<form> · prepared by <studio>". */}
          <span className="flex min-w-0 flex-col">
            <span dir="auto" className="truncate text-body font-bold">{named ? form.name : form.studioName}</span>
            {named && (
              <span className="truncate text-caption text-[var(--f-muted)]">
                {isAr ? <>أعدّه <bdi>{form.studioName}</bdi></> : <>Prepared by <bdi>{form.studioName}</bdi></>}
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-space-4">
          {!submitted && saveState !== "idle" && (
            <span role="status" aria-live="polite" className={`flex items-center gap-space-2 text-caption font-semibold ${saveState === "saved" ? "text-[var(--f-success)]" : "text-[var(--f-muted)]"}`}>
              {saveState === "saved" && <Icon name="cloud-check" size={16} />}
              {saveState === "saving" ? c("saving") : saveState === "saved" ? c("saved") : c("notSaved")}
            </span>
          )}
          {form.languages.length > 1 && (
            // The kit's switch, on the form's palette rather than the app's.
            <span style={FORM_TOGGLE_VARS} className="contents">
              <LangToggle value={lang} onChange={onLang} label={isAr ? "اللغة" : "Language"} scope="form" />
            </span>
          )}
        </div>
      </header>

      {step >= 1 && !submitted && (
        <div className="px-space-6 pt-space-8">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-space-4 rounded-frame bg-[var(--f-surface)] p-space-6 shadow-[inset_0_0_0_1px_var(--f-line)]">
            <span className="flex items-baseline justify-between gap-space-4 text-body">
              <span className="font-semibold text-[var(--f-text)]">
                {c("step")} {step} {c("of")} {sections.length}
                {sections[step - 1] ? <>: <bdi>{textIn(sections[step - 1].title, lang)}</bdi></> : null}
              </span>
              <span dir="ltr" className="font-mono tabular-nums text-[var(--f-text)]">{Math.round(progress * 100)}%</span>
            </span>
            {/* Width, not a scaled fill: it grows from this form's own start edge.
                `rtl:` would also match the page around an English form. */}
            <span
              role="progressbar"
              aria-label={isAr ? "التقدّم" : "Progress"}
              aria-valuemin={0}
              aria-valuemax={sections.length}
              aria-valuenow={Math.min(step, sections.length)}
              className="h-1.5 overflow-hidden rounded-full bg-[var(--f-line)]"
            >
              <span
                className="block h-full rounded-full bg-[var(--f-accent)] transition-[width] duration-base motion-reduce:transition-none"
                style={{ width: `${progress * 100}%` }}
              />
            </span>
            {/* Where each section stands; the buttons below still move between them. */}
            {sections.length > 1 && (
              <ol className="hidden gap-space-2 sm:grid" style={{ gridTemplateColumns: `repeat(${Math.min(sections.length, 6)}, minmax(0, 1fr))` }}>
                {sections.map((s, i) => {
                  const state = i + 1 < step ? "done" : i + 1 === step ? "current" : "next";
                  return (
                    <li
                      key={s.id}
                      aria-current={state === "current" ? "step" : undefined}
                      className={`flex min-w-0 items-center gap-space-2 rounded-control px-space-4 py-space-3 text-caption ${
                        state === "current"
                          ? "bg-[var(--f-accent)] font-semibold text-[var(--f-accent-ink)]"
                          : state === "done"
                            ? "bg-[var(--f-raised)] font-semibold text-[var(--f-success)] shadow-[inset_0_0_0_1px_var(--f-line)]"
                            : "bg-[var(--f-raised)] text-[var(--f-muted)]"
                      }`}
                    >
                      {state === "done" && <Icon name="check-circle" size={16} />}
                      <span className="truncate">{i + 1}. {textIn(s.title, lang)}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      )}

      <main className="flex flex-1 flex-col px-space-6 py-space-8">
        {/* Keyed by step, so a new section crossfades in (120ms; off under reduced motion). */}
        <div key={submitted ? "done" : step} className={`mx-auto flex w-full animate-fade-in flex-col gap-space-8 ${submitted || step === 0 ? "my-auto max-w-160" : "max-w-4xl"}`}>
          {submitted ? (
            <div className="flex flex-col items-start gap-space-5 rounded-frame bg-[var(--f-surface)] p-space-10 shadow-[inset_0_0_0_1px_var(--f-line)]">
              <span className="grid size-control place-items-center rounded-lg bg-[var(--f-accent)] text-[var(--f-accent-ink)]">
                <Icon name="check" size={22} />
              </span>
              {/* Which questionnaire, and who has it now: a client may answer more than one. */}
              <span dir="auto" style={{ textAlign: isAr ? "right" : "left" }} className="self-stretch text-caption text-[var(--f-muted)]">{form.name}</span>
              <Heading className={`text-h3 font-semibold ${isAr ? "leading-[1.3]" : ""}`}>{c("doneTitle")}</Heading>
              <p className={`text-body text-[var(--f-muted)] ${isAr ? "leading-[1.7]" : ""}`}>
                {isAr ? <>أصبحت لدى <bdi>{form.studioName}</bdi>، وسيتواصل معك قريبًا.</> : <><bdi>{form.studioName}</bdi> has them now and will be in touch.</>}
              </p>
            </div>
          ) : step === 0 ? (
            <div className="flex flex-col gap-space-8 rounded-frame bg-[var(--f-surface)] p-space-8 shadow-[inset_0_0_0_1px_var(--f-line)] sm:p-space-10">
              <div className="flex flex-col gap-space-4">
                {/* The studio writes the title in one language; it keeps its own
                    direction inside the other without moving the layout. */}
                <Heading dir={named ? "auto" : undefined} style={{ textAlign: isAr ? "right" : "left" }} className={`text-h2 font-semibold ${isAr ? "leading-[1.3]" : ""}`}>
                  {named ? form.name : c("untitled")}
                </Heading>
                <p className={`whitespace-pre-line text-body text-[var(--f-muted)] ${isAr ? "leading-[1.7]" : ""}`}>
                  {textIn(form.theme.welcome, lang) ||
                    (isAr ? <>ستساعد إجاباتك <bdi>{form.studioName}</bdi> على فهم ما تحتاج إليه.</> : <>Your answers help <bdi>{form.studioName}</bdi> understand what you need.</>)}
                </p>
              </div>
              <ul className="flex flex-col gap-space-4 text-body">
                <StartFact icon="file-alt">
                  {answered > 0
                    ? isAr
                      ? `أجبت عن ${answered} من ${visible.size}`
                      : `${answered} of ${visible.size} answered`
                    : isAr
                      ? `${plural("ar", all.length, { one: "سؤال واحد", two: "سؤالان", few: "{n} أسئلة", many: "{n} سؤالًا", other: "{n} سؤال" })} في ${plural("ar", sections.length, { one: "قسم واحد", two: "قسمين", few: "{n} أقسام", many: "{n} قسمًا", other: "{n} قسم" })}`
                      : `${plural("en", all.length, { one: "{n} question", other: "{n} questions" })} in ${plural("en", sections.length, { one: "{n} section", other: "{n} sections" })}`}
                </StartFact>
                {form.closesAt && (
                  <StartFact icon="calendar">
                    {isAr ? "يُغلق في" : "Closes"} <bdi>{formatDay(form.closesAt, isAr)}</bdi>
                  </StartFact>
                )}
                {form.allowSaveAndResume && <StartFact icon="check-circle">{c("resume")}</StartFact>}
              </ul>
              {form.manyRespondents && (
                <label className="flex flex-col gap-space-2">
                  <span className="text-body font-semibold text-[var(--f-text)]">{c("yourName")}</span>
                  <input
                    dir="auto"
                    autoComplete="name"
                    maxLength={120}
                    value={name}
                    onChange={(e) => {
                      onName?.(e.target.value);
                      if (e.target.value.trim()) setNameError(false);
                    }}
                    aria-invalid={nameError || undefined}
                    aria-describedby="respondent-name-hint"
                    className={`${field} ${isAr ? "leading-[1.7]" : ""}`}
                  />
                  <span id="respondent-name-hint" role={nameError ? "alert" : undefined} className={`text-caption ${nameError ? "font-semibold text-[var(--f-text)]" : "text-[var(--f-muted)]"}`}>
                    {nameError ? c("nameFirst") : c("nameHint")}
                  </span>
                </label>
              )}
              <button
                type="button"
                onClick={() => {
                  if (form.manyRespondents && !preview && !name.trim()) return setNameError(true);
                  go(answered > 0 ? resumeAt : 1);
                }}
                className="flex h-11 items-center justify-center gap-space-3 rounded-lg bg-[var(--f-accent)] px-space-8 text-body font-semibold text-[var(--f-accent-ink)] sm:self-start"
              >
                {answered > 0 ? c("continue") : c("start")}
                <Icon name="arrow-right" size={16} />
              </button>
            </div>
          ) : (
            section && (
              <div className="flex flex-col gap-space-8 rounded-frame bg-[var(--f-surface)] p-space-6 shadow-[inset_0_0_0_1px_var(--f-line)] sm:p-space-10">
                <Heading className={`pb-space-6 text-h2 font-bold shadow-[inset_0_-1px_0_var(--f-line)] ${isAr ? "leading-[1.3]" : ""}`}>{textIn(section.title, lang)}</Heading>
                {section.questions
                  .filter((q) => visible.has(q.id))
                  .map((q, i) => {
                    const Input = CLIENT_INPUTS[q.type];
                    const noteId = `q-${q.id}-note`;
                    const help = textIn(q.help, lang);
                    return (
                      <section key={q.id} aria-labelledby={`q-${q.id}`} className="flex flex-col gap-space-3">
                        <h2 id={`q-${q.id}`} className={`text-body font-semibold ${isAr ? "leading-[1.6]" : ""}`}>
                          <span className="tabular-nums">{i + 1}.</span> {textIn(q.title, lang)}
                          {q.required && (
                            <span className="ms-space-2 text-caption text-[var(--f-muted)]">
                              <span aria-hidden>*</span>
                              <span className="sr-only">{c("required")}</span>
                            </span>
                          )}
                        </h2>
                        {help && <p className={`text-caption text-[var(--f-muted)] ${isAr ? "leading-[1.7]" : ""}`}>{help}</p>}
                        <Input
                          question={q}
                          value={answers[q.id] ?? null}
                          onChange={(value) => change(q, value)}
                          lang={lang}
                          onUpload={onUpload ? (file) => onUpload(q.id, file) : undefined}
                          files={files}
                          invalid={!!errors[q.id]}
                          describedBy={noteId}
                        />
                        <p id={noteId} role={errors[q.id] ? "alert" : undefined} className="text-caption font-semibold text-[var(--f-text)]">
                          {errors[q.id] ?? ""}
                        </p>
                      </section>
                    );
                  })}
                {submitError && (
                  <p role="alert" className="rounded-lg bg-[var(--f-raised)] px-space-6 py-space-5 text-body shadow-[inset_0_0_0_1px_var(--f-line)]">
                    {submitError}
                  </p>
                )}
                <div className="flex flex-wrap justify-between gap-space-4 pt-space-6 shadow-[inset_0_1px_0_var(--f-line)]">
                  <button
                    type="button"
                    onClick={() => go(step - 1)}
                    className="flex h-11 items-center gap-space-3 rounded-lg px-space-6 text-body font-semibold text-[var(--f-text)] shadow-[inset_0_0_0_1px_var(--f-line)]"
                  >
                    <Icon name="arrow-left" size={16} />
                    {c("back")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void next()}
                    disabled={submitting}
                    className="flex h-11 items-center gap-space-3 rounded-lg bg-[var(--f-accent)] px-space-8 text-body font-semibold text-[var(--f-accent-ink)] disabled:opacity-70"
                  >
                    {last ? (submitting ? c("submitting") : c("submit")) : c("next")}
                    {!last && <Icon name="arrow-right" size={16} />}
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </main>

    </div>
  );
}

/** One line of what to expect, on the start card. */
function StartFact({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-space-4">
      <span aria-hidden className="flex h-[1lh] items-center text-[var(--f-muted)]">
        <Icon name={icon} size={16} />
      </span>
      <span>{children}</span>
    </li>
  );
}
