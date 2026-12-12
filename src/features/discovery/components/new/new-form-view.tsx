"use client";

import Link from "next/link";
import { plural, withUnit } from "@/lib/i18n/plural";
import { useRef, useState } from "react";
import { AlertBanner, Button, Icon, PageHeader, Skeleton, showFirstError } from "@/components/ui";
import { InputField, RadioCardGroup, RadioField, SegmentedToggle, SelectField } from "@/components/ui";
import type { AccountType, Lang } from "@/types";
import { useTemplates } from "../../hooks/use-templates";
import { createForm } from "../../api/discovery.api";
import { textIn } from "../../utils/question-types";
import type { DiscoveryForm } from "../../types";
import { errorText } from "@/lib/api/errorText";
import { accountCapabilities, accountExperience } from "@/lib/data/accountExperience";

/** A brand the form can go on; its owner's type decides the templates. */
type Brand = { id: string; name: string; ownerAccountType?: AccountType };

type NewFormViewProps = {
  /** Brands this account can add a form to. */
  brands: Brand[];
  defaultBrandId?: string;
  isAr: boolean;
  onCreated: (form: DiscoveryForm) => void;
  onCancel: () => void;
};

type LanguageChoice = "both" | "en" | "ar";

const BLANK = "blank";

/** Name the form, pick the brand, its languages and a starting template. */
export function NewFormView({ brands, defaultBrandId, isAr, onCreated, onCancel }: NewFormViewProps) {
  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState(defaultBrandId ?? brands[0]?.id ?? "");
  const templates = useTemplates(brandId || undefined);
  // A company brand starts only Leadership alignment: no blank questionnaire either.
  const ownerType = brands.find((b) => b.id === brandId)?.ownerAccountType;
  const blankAllowed = !ownerType || accountCapabilities(ownerType).discovery;
  const [languages, setLanguages] = useState<LanguageChoice>("both");
  const [first, setFirst] = useState<Lang>(isAr ? "ar" : "en");
  const [template, setTemplate] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; template?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const lang = isAr ? "ar" : "en";
  // Create sits below the templates; a refused create brings its reason into view.
  const root = useRef<HTMLDivElement>(null);

  const chosen = templates.data?.find((t) => t.key === template);

  async function create() {
    const field: typeof errors = {};
    if (!name.trim()) field.name = isAr ? "سمِّ الاستبيان." : "Name the questionnaire.";
    if (!template) field.template = isAr ? "اختر قالبًا أو ابدأ من الصفر." : "Pick a template, or start blank.";
    setErrors(field);
    if (Object.keys(field).length) return showFirstError(() => root.current);
    setBusy(true);
    try {
      const picked: Lang[] = languages === "both" ? ["ar", "en"] : [languages];
      const form = await createForm({
        brandId,
        name: name.trim(),
        templateKey: template === BLANK ? "" : template!,
        languages: picked,
        primaryLanguage: languages === "both" ? first : languages,
      });
      onCreated(form);
    } catch (err) {
      setErrors({ form: errorText(err, lang, { en: "That didn't save.", ar: "لم يُحفظ ذلك." }) });
      setBusy(false);
      showFirstError(() => root.current);
    }
  }

  return (
    <div ref={root} className="flex flex-col gap-field-stack">
      <PageHeader
        breadcrumb={
          <Link href="/forms" className="inline-flex items-center gap-space-2 text-text-muted hover:text-text">
            <Icon name="arrow-left" size={16} />
            {isAr ? "الاستبيانات" : "Questionnaires"}
          </Link>
        }
        title={isAr ? "استبيان جديد" : "New questionnaire"}
        description={isAr ? "اختر من أين تبدأ؛ يمكنك تعديل كل سؤال لاحقًا." : "Choose a starting point; every question can be edited after."}
      />

      <AlertBanner message={errors.form} />

      <section className="mk-surface flex flex-col gap-space-8 rounded-card bg-surface-1 p-space-10">
        <div className="grid grid-cols-1 gap-space-8 md:grid-cols-2">
          <InputField
            label={isAr ? "اسم الاستبيان" : "Questionnaire name"}
            placeholder={isAr ? "استكشاف هوية مقهى الرياض" : "Riyadh café discovery"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
            dir="auto"
            autoFocus
          />
          <SelectField
            label={isAr ? "العلامة" : "Brand"}
            value={brandId}
            onChange={(value) => setBrandId(value)}
            options={brands.map((b) => ({ value: b.id, label: b.name }))}
          />
        </div>
        <div className="grid grid-cols-1 gap-space-8 md:grid-cols-2">
          <RadioField
            label={isAr ? "لغات الاستبيان" : "Questionnaire languages"}
            value={languages}
            onChange={(v) => setLanguages(v as LanguageChoice)}
            options={[
              { value: "both", label: isAr ? "العربية والإنجليزية" : "Arabic and English" },
              { value: "ar", label: isAr ? "العربية فقط" : "Arabic only" },
              { value: "en", label: isAr ? "الإنجليزية فقط" : "English only" },
            ]}
          />
          {languages === "both" && (
            <div className="flex flex-col gap-space-3">
              <span className="text-caption text-text-muted">{accountExperience(ownerType ?? "studio", isAr ? "ar" : "en").formLanguageFirst}</span>
              <SegmentedToggle
                label={isAr ? "اللغة الأولى" : "First language"}
                off={{ label: "العربية" }}
                on={{ label: "English" }}
                value={first === "en"}
                onChange={(en) => setFirst(en ? "en" : "ar")}
              />
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-space-6">
        <h2 className="text-h5 font-medium">{isAr ? "ابدأ من" : "Start from"}</h2>
        {templates.loading && !templates.data ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-28 rounded-card" />
            ))}
          </div>
        ) : (
          <RadioCardGroup
            label={isAr ? "القالب" : "Template"}
            columns={3}
            value={template}
            onChange={(key) => {
              setTemplate(key);
              setErrors((e) => ({ ...e, template: undefined }));
            }}
            error={errors.template}
            options={[
              ...(templates.data ?? []).map((t) => ({
                value: t.key,
                label: textIn(t.name, lang),
                hint: `${textIn(t.description, lang)} ${plural(lang, t.questionCount, isAr ? { one: "سؤال واحد", two: "سؤالان", few: "{n} أسئلة", many: "{n} سؤالًا", other: "{n} سؤال" } : { one: "{n} question", other: "{n} questions" })} · ${withUnit(t.estimatedMinutes, isAr ? "دقيقة" : "min")}`,
                icon: "clipboard-list",
              })),
              ...(blankAllowed
                ? [
                    {
                      value: BLANK,
                      label: isAr ? "من الصفر" : "Start blank",
                      hint: isAr ? "استبيان فارغ تضيف إليه أسئلة من المكتبة." : "An empty questionnaire you fill from the question library.",
                      icon: "plus",
                    },
                  ]
                : []),
            ]}
          />
        )}
      </section>

      {chosen && (
        // The template, section by section, with one question shown in both
        // languages: what the client will actually be asked.
        <section className="mk-surface flex flex-col rounded-card bg-surface-1">
          <div className="flex items-center justify-between gap-space-5 px-space-10 py-space-6 shadow-rule-b">
            <h3 className="text-h5 font-medium">{textIn(chosen.name, lang)}</h3>
            <span className="text-caption text-text-muted">
              {plural(lang, chosen.sections.length, isAr ? { one: "قسم واحد", two: "قسمان", few: "{n} أقسام", many: "{n} قسمًا", other: "{n} قسم" } : { one: "{n} section", other: "{n} sections" })}
            </span>
          </div>
          {chosen.sectionPreviews.map((section, i) => (
            <div key={i} className="grid grid-cols-1 gap-space-5 px-space-10 py-space-6 shadow-rule-t first:shadow-none md:grid-cols-[200px_1fr_1fr]">
              <div>
                <div className="text-body font-medium">{textIn(section.title, lang)}</div>
                <div className="text-caption text-text-muted">{plural(lang, section.count, isAr ? { one: "سؤال واحد", two: "سؤالان", few: "{n} أسئلة", many: "{n} سؤالًا", other: "{n} سؤال" } : { one: "{n} question", other: "{n} questions" })}</div>
              </div>
              {section.sample && (
                // Marked as an example: one question of the section, not all of it.
                <div className="flex flex-col gap-space-3 md:col-span-2">
                  <span className="text-caption text-text-muted">{isAr ? "سؤال للمثال" : "Sample question"}</span>
                  <div className="grid grid-cols-1 gap-space-5 md:grid-cols-2">
                    <p dir="ltr" lang="en" className="text-body text-text-secondary">
                      {section.sample.title.en}
                    </p>
                    <p dir="rtl" lang="ar" className="text-body leading-[1.7] text-text-secondary">
                      {section.sample.title.ar}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Stays in view while the templates are compared, so Create is never a scroll away. */}
      <div className="sticky bottom-0 z-10 -mx-space-2 flex flex-wrap justify-end gap-ctl-row bg-canvas px-space-2 py-space-5 shadow-rule-t">
        <Button variant="secondary" onClick={onCancel}>
          {isAr ? "إلغاء" : "Cancel"}
        </Button>
        <Button variant="primary" onClick={() => void create()} disabled={busy} icon={<Icon name="arrow-right" size={18} />}>
          {busy ? (isAr ? "جارٍ الإنشاء…" : "Creating…") : isAr ? "إنشاء الاستبيان" : "Create questionnaire"}
        </Button>
      </div>
    </div>
  );
}
