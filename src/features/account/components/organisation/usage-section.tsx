"use client";

import { Section } from "@/components/ui";
import type { AccountPageState } from "../../hooks/use-account-page";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

/** What the account's brands hold, in numbers, then brand by brand (Stitch b14). */
export function UsageSection({ stats, brands }: AccountPageState["usage"]) {
  const { t } = useAccountLang();
  const figures: [string, number][] = [
    [t("Brands", "العلامات التجارية"), stats.workspaces],
    [t("Shared with clients", "مشاركة مع العملاء"), stats.shared],
    [t("Saved colours", "الألوان المحفوظة"), stats.colors],
    [t("Logo files", "ملفات الشعار"), stats.logos],
    [t("Sign-off notes", "ملاحظات الاعتماد"), stats.signOffs],
    [t("Change proposals", "مقترحات التغيير"), stats.approvals],
  ];
  return (
    <>
      <dl className="grid grid-cols-2 gap-space-6 md:grid-cols-3">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-space-1 rounded-card border border-hairline bg-surface-0 p-space-6">
            <dt className="text-caption font-semibold text-text-faint">{label}</dt>
            <dd className="text-h2 font-bold tabular-nums text-text"><bdi dir="ltr">{value}</bdi></dd>
          </div>
        ))}
      </dl>
      {brands.length > 0 && (
        <Section title={t("What each brand holds", "محتوى كل علامة تجارية")}>
          <ul className="divide-y divide-hairline">
            {brands.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-space-6 py-2.5">
                <span dir="auto" className="bidi-auto min-w-0 truncate text-body font-semibold text-text">{b.name}</span>
                <span className="shrink-0 text-caption tabular-nums text-text-muted">
                  {t(`${b.colors} colours · ${b.assets} assets`, `الألوان: ${b.colors} · الأصول: ${b.assets}`)}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
