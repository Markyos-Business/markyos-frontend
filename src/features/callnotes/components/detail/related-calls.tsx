"use client";

import Link from "next/link";
import { Icon } from "@/components/ui";
import { formatDay } from "@/features/discovery";
import { useRequest } from "@/hooks/useRequest";
import { KIND_META } from "../../constants";
import { listNotes } from "../../api/call-notes.api";
import { callDay } from "../../utils/format";
import { callHref } from "../discovery/discovery-view";

type RelatedCallsProps = { brandId: string; brandSlug: string; formId: string; isAr: boolean };

/** The calls linked to a form, beside its answers. */
export function RelatedCalls({ brandId, brandSlug, formId, isAr }: RelatedCallsProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const { data } = useRequest(() => listNotes({ brand: brandId, form: formId }), `${brandId}:${formId}`);
  const notes = data?.results ?? [];

  return (
    <section aria-label={t("Related calls", "المكالمات المرتبطة")} className="mt-space-3 flex flex-col gap-space-2 border-t border-hairline px-space-3 pb-space-2 pt-space-4 print:hidden">
      <h2 className="text-caption font-semibold text-text-faint">{t("Related calls", "المكالمات المرتبطة")}</h2>
      {notes.length === 0 ? (
        <p className="text-caption text-text-muted">{t("No calls linked to this questionnaire.", "لا مكالمات مرتبطة بهذا الاستبيان.")}</p>
      ) : (
        <ul className="flex flex-col gap-space-2">
          {notes.map((n) => (
            <li key={n.id}>
              <Link /* button-audit-ignore: a plain text link in a list */ href={callHref(brandSlug, n.id)} title={KIND_META[n.kind][isAr ? "ar" : "en"]} className="mk-tap flex min-w-0 items-center gap-space-2 text-caption font-semibold text-text">
                <Icon name="phone" size={14} className="shrink-0" />
                <span className="min-w-0 truncate">{n.title} ({formatDay(callDay(n.callDate), isAr)})</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link /* button-audit-ignore: a plain text link under the list */ href={`/w/${brandSlug}/discovery/calls/new`} className="mk-tap self-start text-caption font-semibold text-text-muted">{t("Add call notes", "إضافة ملاحظات مكالمة")}</Link>
    </section>
  );
}
