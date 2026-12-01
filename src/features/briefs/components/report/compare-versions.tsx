"use client";

import { useEffect, useState } from "react";
import { AlertBanner, Badge, Button, EmptyState, Icon, Popup, SelectField, Skeleton } from "@/components/ui";
import { errorText } from "@/lib/api/errorText";
import { formatDay } from "@/features/discovery";
import { compareVersions } from "../../api/briefs.api";
import { FIELD_LABELS, SECTION_META, SECTION_ORDER } from "../../constants";
import type { AnalysisSummary, Comparison } from "../../types";

type Change = { added?: string[]; removed?: string[]; before?: unknown; after?: unknown; changed?: boolean };

/**
 * What changed between the version on screen and another one, section by
 * section: list items added and removed, and text that was rewritten. Opens
 * on the version before this one; any other can be picked.
 */
export function CompareVersions({ current, versions, isAr }: { current: AnalysisSummary; versions: AnalysisSummary[]; isAr: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const others = versions.filter((v) => v.id !== current.id && v.status === "ready");
  const previous = others.filter((v) => v.version < current.version).sort((a, b) => b.version - a.version)[0] ?? others[0];
  const [open, setOpen] = useState(false);
  const [otherId, setOtherId] = useState<string | null>(null);
  const [result, setResult] = useState<{ id: string; data: Comparison | null; error: string | null } | null>(null);
  const against = otherId ?? previous?.id ?? null;

  useEffect(() => {
    if (!open || !against) return;
    let live = true;
    compareVersions(current.id, against)
      .then((data) => live && setResult({ id: against, data, error: null }))
      .catch((err) => live && setResult({ id: against, data: null, error: errorText(err, isAr ? "ar" : "en") }));
    return () => {
      live = false;
    };
  }, [open, against, current.id, isAr]);

  if (!previous) return null;
  const shown = result?.id === against ? result : null;
  const changed = shown?.data?.sections
    .filter((s) => s.status === "changed")
    .sort((a, b) => SECTION_ORDER.indexOf(a.key) - SECTION_ORDER.indexOf(b.key));
  const field = (key: string) => FIELD_LABELS[key]?.[isAr ? "ar" : "en"];

  return (
    <>
      <Button variant="secondary" icon={<Icon name="layer-group" size={18} />} onClick={() => setOpen(true)}>
        {t("Compare versions", "مقارنة الإصدارات")}
      </Button>
      <Popup
        open={open}
        onOpenChange={setOpen}
        variant="sheet"
        size="md"
        dir={isAr ? "rtl" : "ltr"}
        title={t(`What changed in version ${current.version}`, `ما الذي تغيّر في الإصدار ${current.version}`)}
      >
        <div className="flex flex-col gap-field-stack">
          <SelectField
            label={t("Compared with", "مقارنةً بـ")}
            value={against ?? ""}
            onChange={(value) => setOtherId(value)}
            options={others.map((v) => ({ value: v.id, label: `${t("Version", "الإصدار")} ${v.version} · ${formatDay(v.createdAt, isAr)}` }))}
          />
          <AlertBanner message={shown?.error ?? null} />
          {!shown ? (
            <Skeleton className="h-40 w-full rounded-card" />
          ) : shown.data && changed?.length === 0 ? (
            <EmptyState icon="check-circle" title={t("No changes", "لا تغييرات")} description={t("Every section reads the same in both versions.", "كل الأقسام متطابقة في الإصدارين.")} />
          ) : (
            changed?.map((section) => (
              <section key={section.key} className="flex flex-col gap-space-4 rounded-card bg-surface-sunken p-space-6 shadow-edge-soft">
                <h3 className="flex items-center gap-space-3 text-body font-medium text-text">
                  <Icon name={SECTION_META[section.key].icon} size={18} className="text-text-muted" />
                  {SECTION_META[section.key][isAr ? "ar" : "en"]}
                </h3>
                <ul className="flex flex-col gap-space-4">
                  {Object.entries(section.changes as Record<string, Change>).map(([key, change]) => (
                    <li key={key} className="flex flex-col gap-space-2 text-body">
                      {field(key) && <span className="text-caption text-text-muted">{field(key)}</span>}
                      {change.added?.map((item) => (
                        <span key={`+${item}`} className="flex items-start gap-space-3">
                          <Badge tone="success" size="sm">{t("Added", "أُضيف")}</Badge>
                          <span dir="auto" className="bidi-auto min-w-0">{item}</span>
                        </span>
                      ))}
                      {change.removed?.map((item) => (
                        <span key={`-${item}`} className="flex items-start gap-space-3">
                          <Badge tone="danger" size="sm">{t("Removed", "أُزيل")}</Badge>
                          <span dir="auto" className="bidi-auto min-w-0 text-text-muted line-through">{item}</span>
                        </span>
                      ))}
                      {(change.changed || "after" in change) && !change.added && !change.removed && (
                        <span className="flex items-start gap-space-3">
                          <Badge tone="warning" size="sm">{t("Rewritten", "أُعيدت كتابته")}</Badge>
                          {typeof change.after === "string" || typeof change.after === "number" ? (
                            <span dir="auto" className="bidi-auto min-w-0">{String(change.after)}</span>
                          ) : null}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      </Popup>
    </>
  );
}
