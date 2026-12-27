import { Button, EmptyState, Icon, PageHeader } from "@/components/ui";
import { plural } from "@/lib/i18n/plural";
import type { DepartmentView } from "@/types";
import { PAGE_SECTION } from "../constants";

type DepartmentGridProps = { departments: DepartmentView[]; isAr: boolean; onOpen: (id: string) => void; onAdd: () => void };

/** Every department's page as a card (Stitch c21): what it covers, and a way in. */
export function DepartmentGrid({ departments, isAr, onOpen, onAdd }: DepartmentGridProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const add = (
    <Button variant="primary" icon={<Icon name="plus" size={16} />} onClick={onAdd}>
      {t("Add department", "إضافة قسم")}
    </Button>
  );
  return (
    <>
      <PageHeader
        title={isAr ? PAGE_SECTION.ar : PAGE_SECTION.en}
        description={t(
          "Each department gets its own page, showing only the parts of the guideline and strategy its work needs.",
          "يحصل كل قسم على صفحة خاصة تعرض فقط أجزاء الدليل والاستراتيجية التي تهم عمله.",
        )}
        actions={departments.length > 0 ? add : undefined}
      />
      {departments.length === 0 ? (
        <EmptyState
          icon="sitemap"
          title={t("No departments yet", "لا أقسام بعد")}
          description={t("Name them the way your organisation does: HR, Sales, Partnerships, Executives.", "سمّها كما تسميها مؤسستك: الموارد البشرية، المبيعات، الشراكات، أو أي اسم آخر.")}
          action={add}
        />
      ) : (
        <ul className="grid grid-cols-1 items-stretch gap-space-6 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((d) => (
            <li key={d.id} className="flex flex-col justify-between gap-space-6 rounded-card border border-hairline bg-surface-0 p-space-8" data-department-card>
              <div className="flex min-w-0 flex-col gap-space-2">
                <h2 className="text-h5 font-semibold text-text"><bdi>{d.name}</bdi></h2>
                <p dir="auto" className="line-clamp-2 text-caption text-text-muted">
                  {d.guidelineText.trim() || t("No guidance written yet.", "لم تُكتب إرشادات بعد.")}
                </p>
              </div>
              <div className="flex items-center justify-between gap-space-4 border-t border-hairline pt-space-4">
                <span className="text-caption text-text-faint">
                  {isAr
                    ? plural("ar", d.items.length, { zero: "لا عناصر مرتبطة", one: "عنصر واحد مرتبط", two: "عنصران مرتبطان", few: "{n} عناصر مرتبطة", many: "{n} عنصرًا مرتبطًا", other: "{n} عنصر مرتبط" })
                    : plural("en", d.items.length, { zero: "No linked items", one: "{n} linked item", other: "{n} linked items" })}
                </span>
                <Button variant="ghost" size="xs" onClick={() => onOpen(d.id)} aria-label={t(`Open the ${d.name} page`, `فتح صفحة ${d.name}`)}>
                  {t("Open page", "فتح الصفحة")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
