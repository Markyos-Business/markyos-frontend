import { Button, EmptyHint, Icon, IconButton, SegmentedControl } from "@/components/ui";
import { ChipPicker, InputField, TextareaField } from "@/components/ui";
import { formatBytes, uid } from "@/lib/utils";
import type { PageBlock, SocialLink, Workspace } from "@/types";
import { FILE_ASSET_TYPES } from "../../templates";
import { ImagePicker } from "./image-picker";
import { Children, type ReactNode } from "react";

/**
 * An English field and its Arabic twin, in the reader's order: Arabic first in
 * the Arabic interface. Each field carries its own dir and lang, so English
 * stays left-to-right inside an Arabic panel and the other way round.
 */
function LangPair({ isAr, children }: { isAr: boolean; children: ReactNode }) {
  const [en, ar] = Children.toArray(children);
  return <>{isAr ? [ar, en] : [en, ar]}</>;
}

/** The content settings of an authored block, by kind. Design settings are the `DesignInspector`'s. */
export function BlockInspector({
  block,
  ws,
  isAr,
  onChange,
}: {
  block: PageBlock;
  ws: Workspace;
  isAr: boolean;
  onChange: (patch: Partial<PageBlock>) => void;
}) {
  const pickableFiles = ws.assets.filter((a) => FILE_ASSET_TYPES.includes(a.type));
  const ids = block.assetIds || [];
  const links = block.socialLinks || [];

  function updateLink(id: string, patch: Partial<SocialLink>) {
    onChange({ socialLinks: links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  }

  return (
    <div className="flex flex-col gap-field-stack">
      <span className="text-caption font-semibold tracking-[.08em] text-text-faint uppercase">
        {isAr ? "إعدادات العنصر" : "Block settings"}
      </span>

      {(block.kind === "brandLogo" || block.kind === "brandColors" || block.kind === "brandType" || block.kind === "brandIcons") && (
        <>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "عنوان القسم (إنجليزي)" : "Section title (English)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "عنوان القسم (عربي)" : "Section title (Arabic)"} value={block.arTitle || ""} onChange={(e) => onChange({ arTitle: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <span className="text-caption text-text-faint">
            {isAr
              ? "هذا عرض حي — لا يوجد محتوى لتعديله هنا. غيّر الشعار أو الألوان أو الخطوط أو الأيقونات من صفحاتها الخاصة وسيتحدث هذا القسم تلقائيًا."
              : "This is a live view — there's no content to edit here. Change the logo, colours, typography, or icons from their own pages and this section updates automatically."}
          </span>
        </>
      )}

      {block.kind === "files" && (
        <>
          <InputField size="sm" label={isAr ? "عنوان القسم (اختياري)" : "Section title (optional)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="auto" />
          <span className="text-caption text-text-faint">
            {isAr ? "اختر الملفات القابلة للتحميل" : "Pick downloadable files"}
          </span>
          {pickableFiles.length === 0 ? (
            <EmptyHint>{isAr ? "ارفع ملفات PDF أو خطوطًا أو ملفات تصدير في صفحة الأصول أولاً." : "Upload PDFs, fonts, or exports in Assets first."}</EmptyHint>
          ) : (
            <div className="flex flex-col gap-1.5">
              {pickableFiles.map((a) => {
                const active = ids.includes(a.id);
                return (
                  <button /* button-audit-ignore: a selectable file row (name + size), the whole row is the control */
                    key={a.id}
                    type="button"
                    onClick={() => onChange({ assetIds: active ? ids.filter((x) => x !== a.id) : [...ids, a.id] })}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg bg-surface-1 px-3 py-2.5 text-start ${
                      active ? "shadow-selected" : "shadow-none"
                    }`}
                  >
                    <Icon name="file-alt" size={14} className="shrink-0 text-accent-text" />
                    <span className="flex-1 min-w-0 truncate text-caption">{a.fileName}</span>
                    <span className="shrink-0 text-caption text-text-faint">{formatBytes(a.sizeKB)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {block.kind === "text" && (
        <>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "العنوان (إنجليزي)" : "Title (English)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "العنوان (عربي)" : "Title (Arabic)"} value={block.arTitle || ""} onChange={(e) => onChange({ arTitle: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <LangPair isAr={isAr}>
            <TextareaField size="sm" label={isAr ? "النص (إنجليزي)" : "Body (English)"} value={block.text || ""} onChange={(e) => onChange({ text: e.target.value })} rows={4} dir="ltr" lang="en" />
            <TextareaField size="sm" label={isAr ? "النص (عربي)" : "Body (Arabic)"} value={block.arText || ""} onChange={(e) => onChange({ arText: e.target.value })} dir="rtl" lang="ar" rows={4} />
          </LangPair>
        </>
      )}

      {block.kind === "quote" && (
        <>
          <LangPair isAr={isAr}>
            <TextareaField size="sm" label={isAr ? "الاقتباس (إنجليزي)" : "Quote (English)"} value={block.text || ""} onChange={(e) => onChange({ text: e.target.value })} rows={3} dir="ltr" lang="en" />
            <TextareaField size="sm" label={isAr ? "الاقتباس (عربي)" : "Quote (Arabic)"} value={block.arText || ""} onChange={(e) => onChange({ arText: e.target.value })} dir="rtl" lang="ar" rows={3} />
          </LangPair>
          <InputField size="sm" label={isAr ? "المصدر" : "Attribution"} value={block.attribution || ""} onChange={(e) => onChange({ attribution: e.target.value })} dir="auto" />
        </>
      )}

      {(block.kind === "image" || block.kind === "gallery") && (
        <>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "تسمية (إنجليزي)" : "Caption (English)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "تسمية (عربي)" : "Caption (Arabic)"} value={block.arTitle || ""} onChange={(e) => onChange({ arTitle: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <ImagePicker
            ws={ws}
            isAr={isAr}
            multiple={block.kind === "gallery"}
            selectedIds={ids}
            onChange={(next) => onChange({ assetIds: next })}
          />
        </>
      )}

      {block.kind === "video" && (
        <>
          <InputField size="sm"
            label={isAr ? "رابط الفيديو" : "Video URL"}
            value={block.videoUrl || ""}
            onChange={(e) => onChange({ videoUrl: e.target.value })}
            dir="ltr"
            placeholder="https://youtube.com/watch?v=..."
          />
          <InputField size="sm" label={isAr ? "العنوان (اختياري)" : "Heading (optional)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="auto" />
          <span className="text-caption text-text-faint">
            {isAr ? "يدعم روابط YouTube وVimeo." : "Supports YouTube and Vimeo links."}
          </span>
        </>
      )}

      {block.kind === "button" && (
        <>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "التسمية (إنجليزي)" : "Label (English)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "التسمية (عربي)" : "Label (Arabic)"} value={block.arTitle || ""} onChange={(e) => onChange({ arTitle: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <InputField size="sm" label={isAr ? "الرابط" : "Link URL"} value={block.linkUrl || ""} onChange={(e) => onChange({ linkUrl: e.target.value })} dir="ltr" placeholder="https://" />
        </>
      )}

      {block.kind === "stat" && (
        <>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "الرقم (إنجليزي)" : "Value (English)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "الرقم (عربي)" : "Value (Arabic)"} value={block.arTitle || ""} onChange={(e) => onChange({ arTitle: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "الوصف (إنجليزي)" : "Caption (English)"} value={block.text || ""} onChange={(e) => onChange({ text: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "الوصف (عربي)" : "Caption (Arabic)"} value={block.arText || ""} onChange={(e) => onChange({ arText: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
        </>
      )}

      {block.kind === "faq" && (
        <>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "السؤال (إنجليزي)" : "Question (English)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "السؤال (عربي)" : "Question (Arabic)"} value={block.arTitle || ""} onChange={(e) => onChange({ arTitle: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <LangPair isAr={isAr}>
            <TextareaField size="sm" label={isAr ? "الإجابة (إنجليزي)" : "Answer (English)"} value={block.text || ""} onChange={(e) => onChange({ text: e.target.value })} rows={3} dir="ltr" lang="en" />
            <TextareaField size="sm" label={isAr ? "الإجابة (عربي)" : "Answer (Arabic)"} value={block.arText || ""} onChange={(e) => onChange({ arText: e.target.value })} dir="rtl" lang="ar" rows={3} />
          </LangPair>
        </>
      )}

      {block.kind === "socialLinks" && (
        <>
          <div className="flex flex-col gap-field-stack-compact">
            {links.map((l) => (
              <div key={l.id} className="flex items-center gap-ctl-row">
                <InputField
                  size="sm"
                  value={l.platform}
                  onChange={(e) => updateLink(l.id, { platform: e.target.value })}
                  placeholder={isAr ? "المنصة" : "Platform"}
                  className="w-[90px] shrink-0"
                />
                <InputField
                  size="sm"
                  dir="ltr"
                  value={l.url}
                  onChange={(e) => updateLink(l.id, { url: e.target.value })}
                  placeholder="https://"
                  className="min-w-0 flex-1"
                />
                <IconButton
                  size="sm"
                  icon="times"
                  label={isAr ? "أزل الرابط" : "Remove link"}
                  onClick={() => onChange({ socialLinks: links.filter((x) => x.id !== l.id) })}
                  className="shrink-0 cursor-pointer text-text-faint"
                />
              </div>
            ))}
          </div>
          <Button variant="ghost" onClick={() => onChange({ socialLinks: [...links, { id: uid(), platform: "", url: "" }] })} className="self-start text-caption font-semibold">
            {isAr ? "+ إضافة رابط" : "+ Add link"}
          </Button>
        </>
      )}

      {block.kind === "form" && (
        <>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "العنوان (إنجليزي)" : "Heading (English)"} value={block.title || ""} onChange={(e) => onChange({ title: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "العنوان (عربي)" : "Heading (Arabic)"} value={block.arTitle || ""} onChange={(e) => onChange({ arTitle: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <LangPair isAr={isAr}>
            <InputField size="sm" label={isAr ? "الوصف (إنجليزي)" : "Description (English)"} value={block.text || ""} onChange={(e) => onChange({ text: e.target.value })} dir="ltr" lang="en" />
            <InputField size="sm" label={isAr ? "الوصف (عربي)" : "Description (Arabic)"} value={block.arText || ""} onChange={(e) => onChange({ arText: e.target.value })} dir="rtl" lang="ar" />
          </LangPair>
          <InputField size="sm"
            label={isAr ? "البريد المستقبِل" : "Receiving email"}
            value={block.linkUrl || ""}
            onChange={(e) => onChange({ linkUrl: e.target.value })}
            dir="ltr"
            placeholder="hello@studio.com"
          />
          <span className="text-caption text-text-faint">
            {isAr
              ? "عند الإرسال، يفتح تطبيق البريد لدى الزائر والرسالة جاهزة للإرسال."
              : "On submit, this opens the visitor's email app with the message ready to send."}
          </span>
        </>
      )}

      {block.kind === "spacer" && (
        <div className="flex flex-col gap-1.5">
          <span className="text-caption font-semibold text-text-faint">{isAr ? "الحجم" : "Size"}</span>
          <ChipPicker
            tone="accent"
            options={(["sm", "md", "lg"] as const).map((s) => ({ value: s, label: s.toUpperCase() }))}
            value={block.size || "md"}
            onChange={(s) => onChange({ size: s })}
          />
        </div>
      )}

      {block.kind === "embed" && (
        <>
          <span className="text-caption text-warning">
            {isAr
              ? "يتم عرض هذا الكود كما هو على موقع الدليل. يمكنك لصق كود تضمين حقيقي من Calendly أو Typeform أو Mailchimp أو غيرها."
              : "Rendered as-is on the guideline site. Paste a real embed snippet from Calendly, Typeform, Mailchimp, Google Forms, etc."}
          </span>
          <TextareaField
            size="sm"
            aria-label={isAr ? "كود التضمين" : "Embed code"}
            dir="ltr"
            value={block.embedHtml || ""}
            onChange={(e) => onChange({ embedHtml: e.target.value })}
            rows={12}
            placeholder="<div>Your HTML here</div>"
            className="font-mono"
          />
        </>
      )}

      {block.kind === "columns" && (
        <>
          <span className="text-caption font-semibold tracking-[.08em] text-text-faint uppercase">
            {isAr ? "عدد الأعمدة" : "Columns"}
          </span>
          <SegmentedControl
            fullWidth
            label={isAr ? "عدد الأعمدة" : "Columns"}
            options={[{ value: "2", label: "2" }, { value: "3", label: "3" }]}
            value={String(block.columnCount ?? 2) as "2" | "3"}
            onChange={(n) => onChange({ columnCount: Number(n) as 2 | 3 })}
          />
          <EmptyHint>
            {isAr
              ? "اضغط «أضف عنصرًا» داخل أي عمود على الصفحة لإضافة محتوى إليه."
              : "Use the “Add a block” slot inside a column on the page to fill it."}
          </EmptyHint>
        </>
      )}

      {block.kind === "divider" && (
        <EmptyHint>{isAr ? "فاصل بصري بسيط — لا يوجد ما يمكن إعداده." : "A plain visual break — nothing to configure."}</EmptyHint>
      )}
    </div>
  );
}
