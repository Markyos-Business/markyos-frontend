"use client";

import { accountExperience } from "@/lib/data/accountExperience";
import { useEffect, useState } from "react";
import { AlertBanner, Badge, Button, CopyButton, EmptyState, Icon, Row, Section, Skeleton, Switch, useDialog, useToast, PageHeader } from "@/components/ui";
import { InputField, SegmentedToggle, SelectInput, TextareaField } from "@/components/ui";
import type { AccountType, Lang } from "@/types";
import { STATUS_META } from "../../constants";
import { useFormEditor } from "../../hooks/builder/use-form-editor";
import { formPalette } from "../../utils/theme";
import { changeLink, sendForm, updateForm } from "../../api/discovery.api";
import type { AnswerValue, DiscoveryForm, FormPatch, PublicForm } from "../../types";
import { ClientForm } from "../client/client-form";
import { SaveStatus } from "../shared/save-status";
import { LocalizedInput } from "../builder/localized-input";
import { formatDay } from "../../utils/format";
import { trackProductEvent } from "@/lib/api/product-events";

/** A logo the form can carry: one of the brand's logo files. */
export type LogoChoice = { id: string; label: string; url: string };

type ThemeSendViewProps = {
  formId: string;
  logos: LogoChoice[];
  /** The brand's own colours, offered as accents. */
  swatches: { name: string; hex: string }[];
  studioName: string;
  answersHref: string;
  builderHref: string;
  isAr: boolean;
  /** The brand owner's account: a company asks its own people, not a client. */
  accountType?: AccountType;
  /** Whether this brand's forms show no "Made with Markyos" badge (a plan or a trial). */
  badgeHidden?: boolean;
  /** Why it can't be sent, on the demo brand. */
  sendOff?: string;
};

/** Where the client's link lives. */
export const publicUrl = (token: string) => `${typeof window === "undefined" ? "" : window.location.origin}/f/${token}`;

/** The message that goes with the link until someone writes their own, in the form's own language. */
const readyMessage = (lang: Lang, accountType: AccountType) =>
  accountType === "company"
    ? lang === "ar"
      ? "مرحباً، هذا استبيان قصير عن علامتنا، رأيك يهمنا:"
      : "Hi, here's a short questionnaire about our brand. Your view matters:"
    : lang === "ar"
      ? "مرحباً، هذا استبيان قصير يساعدنا على فهم علامتكم قبل أن نبدأ:"
      : "Hi, here's a short form that helps us understand your brand before we start:";

/** A WhatsApp share link with the message and the form's link. */
export const whatsappUrl = (link: string, message: string) => `https://wa.me/?text=${encodeURIComponent(`${message.trim()} ${link}`.trim())}`;

const asPublic = (form: DiscoveryForm, logos: LogoChoice[], studioName: string): PublicForm => ({
  name: form.name,
  studioName,
  languages: form.languages,
  primaryLanguage: form.primaryLanguage,
  theme: form.theme,
  logoUrl: logos.find((l) => l.id === form.theme.logoAssetId)?.url ?? null,
  status: form.status,
  closesAt: form.settings.closesAt,
  allowSaveAndResume: form.settings.allowSaveAndResume,
  sections: form.sections.map((s) => ({ id: s.id, title: s.title, questions: s.questions })),
});

/** Theme the client form with the studio's brand, then send the link. */
export function ThemeSendView({ formId, logos, swatches, studioName, answersHref, builderHref, isAr, accountType = "studio", badgeHidden = false, sendOff }: ThemeSendViewProps) {
  const words = accountExperience(accountType, isAr ? "ar" : "en");
  const editor = useFormEditor(formId, isAr);
  const { form, run } = editor;
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [previewLang, setPreviewLang] = useState<Lang | null>(null);
  const [previewAnswers, setPreviewAnswers] = useState<Record<string, AnswerValue>>({});
  const [hex, setHex] = useState("");
  // Null until they change it: it follows the form's language.
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const t = (en: string, ar: string) => (isAr ? ar : en);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the saved accent into the hex field
    if (form) setHex(form.theme.accent ?? "");
  }, [form]);

  if (editor.loadError) return <EmptyState icon="exclamation-circle" title={t("Couldn't open this questionnaire", "تعذّر فتح الاستبيان")} description={editor.loadError} />;
  if (!form) return <Skeleton className="h-96 w-full rounded-card" />;

  const save = (patch: FormPatch) => run(() => updateForm(form.id, patch));
  const { warnings } = formPalette(form.theme);
  const lang = previewLang ?? form.primaryLanguage;
  const note = message ?? readyMessage(form.primaryLanguage, accountType);
  const link = form.publicToken ? publicUrl(form.publicToken) : null;
  const status = STATUS_META[form.status];
  const closes = form.settings.closesAt ? form.settings.closesAt.slice(0, 10) : "";

  const send = async () => {
    if (form.status === "draft" && !form.recipientEmail) {
      const ok = await confirm({
        title: t("Send without an email?", "الإرسال دون بريد إلكتروني؟"),
        body: t("The questionnaire is marked as sent and you'll copy the link to your client yourself.", "سيُعلَّم الاستبيان كمُرسل، وتنسخ الرابط لعميلك بنفسك."),
        confirmLabel: t("Mark as sent", "تعليمه كمُرسل"),
        isAr,
      });
      if (!ok) return;
    }
    setSending(true);
    const ok = await run(() => sendForm(form.id, {}));
    setSending(false);
    if (ok)
      showToast(
        form.recipientEmail
          ? t("Sent. We'll tell you when your client answers.", "أُرسل. سنخبرك حين يجيب عميلك.")
          : t("Marked as sent. Copy the link or share it on WhatsApp.", "عُلِّم كمُرسل. انسخ الرابط أو شاركه عبر واتساب."),
        "success",
      );
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={form.name}
        description={<>
          <div className="flex flex-wrap items-center gap-ctl-row">
            <Badge tone={status.tone} dot>
              {status[isAr ? "ar" : "en"]}
            </Badge>
            <SaveStatus saving={editor.saving} savedAt={editor.savedAt} error={editor.error} isAr={isAr} />
          </div>
        </>}
        actions={<>
        <Button variant="secondary" href={builderHref} icon={<Icon name="arrow-left" size={16} />}>
          {t("Questions", "الأسئلة")}
        </Button>
        {form.status !== "draft" && (
          <Button variant="secondary" href={answersHref}>
            {t("Answers", "الإجابات")}
          </Button>
        )}
        </>}
      />

      <AlertBanner message={editor.error} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-field-stack">
          <Section title={t("Theme", "التصميم")} icon="palette">
            <div className="flex flex-col gap-field-stack-compact">
              <span className="text-caption text-text-muted">{t("Logo", "الشعار")}</span>
              <SelectInput
                aria-label={t("Logo", "الشعار")}
                value={form.theme.logoAssetId ?? ""}
                onChange={(value) => save({ theme: { logoAssetId: value || null } })}
                options={[{ value: "", label: t("No logo, show the studio name", "بلا شعار، اعرض اسم الاستوديو") }, ...logos.map((l) => ({ value: l.id, label: l.label }))]}
              />
            </div>

            <div className="flex flex-col gap-space-3">
              <span className="text-caption text-text-muted">{t("Accent colour", "لون التمييز")}</span>
              <div className="flex flex-wrap items-center gap-ctl-row">
                {swatches.slice(0, 8).map((s) => (
                  <button /* button-audit-ignore: a colour swatch that picks the accent */
                    key={s.hex}
                    type="button"
                    aria-label={`${s.name} ${s.hex}`}
                    aria-pressed={form.theme.accent?.toLowerCase() === s.hex.toLowerCase()}
                    onClick={() => save({ theme: { accent: s.hex.toLowerCase() } })}
                    className={`size-ctl-sm rounded-md shadow-edge-chip ${form.theme.accent?.toLowerCase() === s.hex.toLowerCase() ? "outline-2 outline-offset-2 outline-accent" : ""}`}
                    style={{ background: s.hex }}
                  />
                ))}
                <input
                  aria-label={t("Accent hex", "رمز اللون")}
                  dir="ltr"
                  value={hex}
                  placeholder="#0062b8"
                  onChange={(e) => setHex(e.target.value)}
                  onBlur={() => {
                    const clean = hex.trim().toLowerCase();
                    if (/^#[0-9a-f]{6}$/.test(clean) && clean !== form.theme.accent) save({ theme: { accent: clean } });
                    else if (!clean && form.theme.accent) save({ theme: { accent: null } });
                  }}
                  className="mk-field w-28 font-mono"
                />
              </div>
              {warnings.length > 0 && (
                <p role="status" className="rounded-lg bg-warning-soft px-space-5 py-space-4 text-caption text-warning shadow-edge">
                  {warnings.includes("accent_as_text")
                    ? t(
                        "This accent is hard to read as text on this background, so links and selected labels will use the text colour. Buttons keep the accent.",
                        "يصعب قراءة هذا اللون كنص على هذه الخلفية، لذا ستستخدم الروابط والعناصر المحددة لون النص. وتحتفظ الأزرار باللون."
                      )
                    : t("Text on this accent may be hard to read.", "قد يصعب قراءة النص على هذا اللون.")}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-space-3">
              <span className="text-caption text-text-muted">{t("Background", "الخلفية")}</span>
              <SegmentedToggle
                label={t("Background", "الخلفية")}
                off={{ label: t("Light", "فاتحة"), icon: "sun" }}
                on={{ label: t("Dark", "داكنة"), icon: "moon" }}
                value={form.theme.background === "dark"}
                onChange={(dark) => save({ theme: { background: dark ? "dark" : "light" } })}
              />
            </div>

            <LocalizedInput
              label={{ en: "Welcome text", ar: "نص الترحيب" }}
              value={form.theme.welcome}
              onCommit={(welcome) => save({ theme: { welcome } })}
              mode="both"
              languages={form.languages}
              multiline
              placeholder={{ en: "Thanks for making time for this. It takes about 20 minutes.", ar: "شكرًا لتخصيص وقتكم. يستغرق نحو 20 دقيقة." }}
              isAr={isAr}
            />

            {/* Not a switch: the server decides from the brand's plan (free shows it; a plan or trial doesn't). */}
            <Row
              label={t("“Made with Markyos” badge", "شارة «صُنع بماركيوس»")}
              hint={
                badgeHidden
                  ? t("This brand's forms don't show the badge. Its plan or trial hides it.", "لا تظهر الشارة على نماذج هذه العلامة، فخطتها أو تجربتها تخفيها.")
                  : t("Forms from a free brand show a small badge in the corner. Upgrading removes it from every public page.", "تظهر شارة صغيرة في زاوية نماذج العلامات المجانية. الترقية تزيلها من كل الصفحات العامة.")
              }
              right={null}
            />
          </Section>

          <Section title={t("Send", "الإرسال")} icon="envelope">
            <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
              <InputField
                label={t("Client name", "اسم العميل")}
                defaultValue={form.recipientName}
                dir="auto"
                placeholder={t("Nour Haddad", "نور حداد")}
                onBlur={(e) => e.target.value !== form.recipientName && save({ recipientName: e.target.value })}
              />
              <InputField
                label={t("Client email", "بريد العميل")}
                type="email"
                dir="ltr"
                defaultValue={form.recipientEmail}
                placeholder="nour@client.com"
                onBlur={(e) => e.target.value !== form.recipientEmail && save({ recipientEmail: e.target.value })}
              />
            </div>

            {link ? (
              <div className="flex flex-col gap-space-3">
                <span className="text-caption text-text-muted">{t("Client link", "رابط العميل")}</span>
                <div className="flex flex-wrap items-center gap-ctl-row">
                  <code dir="ltr" className="min-w-0 flex-1 truncate rounded-md bg-surface-2 px-space-4 py-space-3 text-caption text-text-secondary">
                    {link}
                  </code>
                  <CopyButton
                    text={link}
                    label={t("Copy", "نسخ")}
                    copiedLabel={t("Copied", "تم النسخ")}
                    copiedMessage={t("Link copied", "نُسخ الرابط")}
                    failedMessage={t("Couldn't copy. Select the link and copy it.", "تعذّر النسخ. حدّد الرابط وانسخه.")}
                    onCopied={() => trackProductEvent("brief_shared", { method: "copy" }, form.workspaceId)}
                  />
                  <Button asChild variant="secondary" icon={<Icon name="share-alt" />}>
                    <a
                      href={whatsappUrl(link, note)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackProductEvent("brief_shared", { method: "whatsapp" }, form.workspaceId)}
                    >
                      {t("Share on WhatsApp", "شارك عبر واتساب")}
                    </a>
                  </Button>
                </div>
                <TextareaField
                  label={t("Message to send with it", "نص جاهز للإرسال")}
                  hint={t("Goes with the link on WhatsApp. Change it as you like.", "يُرسل مع الرابط عبر واتساب. عدّله كما تشاء.")}
                  dir="auto"
                  rows={3}
                  maxLength={600}
                  value={note}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <div className="flex flex-wrap gap-ctl-row">
                  <Button variant="ghost" onClick={() => run(() => changeLink(form.id, "regenerate"))}>
                    {t("New link", "رابط جديد")}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      const ok = await confirm({
                        title: t("Switch off this link?", "إيقاف هذا الرابط؟"),
                        body: words.linkOffNotice,
                        confirmLabel: t("Switch off", "إيقاف"),
                        tone: "danger",
                        isAr,
                      });
                      if (ok) await run(() => changeLink(form.id, "revoke"));
                    }}
                  >
                    {t("Switch off link", "إيقاف الرابط")}
                  </Button>
                </div>
              </div>
            ) : (
              form.linkRevoked && <p className="text-caption text-text-muted">{t("The link is switched off. Send again for a new one.", "الرابط موقوف. أرسل مجددًا لرابط جديد.")}</p>
            )}

            <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
              <label className="flex flex-col gap-field-stack-compact">
                <span className="text-caption text-text-muted">{t("Link closes", "يُغلق الرابط")}</span>
                <input
                  type="date"
                  value={closes}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => save({ settings: { closesAt: e.target.value ? `${e.target.value}T23:59:00Z` : null } })}
                  className="mk-field w-full"
                />
                <span className="text-caption text-text-faint">{closes ? formatDay(form.settings.closesAt, isAr) : t("Stays open", "يبقى مفتوحًا")}</span>
              </label>
              <label className="flex flex-col gap-field-stack-compact">
                <span className="text-caption text-text-muted">{t("Remind after", "تذكير بعد")}</span>
                <SelectInput
                  aria-label={t("Remind after", "تذكير بعد")}
                  value={form.settings.remindAfterDays ? String(form.settings.remindAfterDays) : ""}
                  onChange={(value) => save({ settings: { remindAfterDays: value ? Number(value) : null } })}
                  options={[
                    { value: "", label: t("No reminder", "بلا تذكير") },
                    ...[2, 3, 5, 7].map((n) => ({ value: String(n), label: t(`${n} days without answers`, `${n} أيام دون إجابات`) })),
                  ]}
                />
              </label>
            </div>

            <Row
              label={t("Save and resume", "الحفظ والمتابعة لاحقًا")}
              hint={t("The client can leave and come back to finish.", "يمكن للعميل المغادرة والعودة لإكمال الاستبيان.")}
              right={
                <Switch label={t("Save and resume", "الحفظ والمتابعة")} checked={form.settings.allowSaveAndResume} onToggle={() => save({ settings: { allowSaveAndResume: !form.settings.allowSaveAndResume } })} />
              }
            />
            <Row
              label={t("Notify me after each section", "إشعاري بعد كل قسم")}
              hint={t("You're always told about the first answer and the submission.", "تصلك دائمًا إشعارات أول إجابة والتسليم.")}
              right={
                <Switch label={t("Notify after each section", "الإشعار بعد كل قسم")} checked={form.settings.notifyOnSection} onToggle={() => save({ settings: { notifyOnSection: !form.settings.notifyOnSection } })} />
              }
            />

            <div className="flex justify-end">
              <Button variant="primary" onClick={() => void send()} disabled={sending || form.status === "submitted"} disabledReason={sendOff} icon={<Icon name="envelope" size={16} />}>
                {form.status === "draft" ? t("Send to client", "أرسل إلى العميل") : t("Send again", "أرسل مجددًا")}
              </Button>
            </div>
          </Section>
        </div>

        <div className="flex flex-col gap-space-4 lg:sticky lg:top-0">
          <div className="flex items-center justify-between">
            <h2 className="text-h5 font-bold">{t("Live preview", "معاينة مباشرة")}</h2>
            <span className="text-caption text-text-muted">{words.respondentSees}</span>
          </div>
          <div className="mk-surface h-[640px] overflow-y-auto rounded-card">
            <ClientForm
              form={asPublic(form, logos, studioName)}
              answers={previewAnswers}
              onAnswer={(id, value) => setPreviewAnswers((a) => ({ ...a, [id]: value }))}
              onSubmit={async () => t("This is a preview; nothing is sent.", "هذه معاينة؛ لا يُرسل شيء.")}
              submitted={false}
              files={{}}
              lang={lang}
              onLang={setPreviewLang}
              preview
            />
          </div>
        </div>
      </div>
    </div>
  );
}
