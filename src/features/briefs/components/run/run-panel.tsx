"use client";

import { useState } from "react";
import { Button, SelectInput } from "@/components/ui";
import { WARNING_META } from "../../constants";
import type { Overview } from "../../types";
import { allowanceLine } from "../../utils/cost";

type RunPanelProps = {
  overview: Overview;
  isAr: boolean;
  running: boolean;
  onRun: (language: "en" | "ar") => void;
};

/**
 * Before the first analysis: what it would read, whether that looks thin,
 * and what it uses of the month's AI limit.
 */
export function RunPanel({ overview, isAr, running, onRun }: RunPanelProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const [language, setLanguage] = useState<"en" | "ar">(isAr ? "ar" : "en");
  const { sources, quote } = overview;
  const nothing = !sources.answers && !sources.calls;

  const figures = [
    { label: t("Answers", "الإجابات"), value: t(`${sources.answers} answers`, `${sources.answers} إجابة`) },
    { label: t("Calls", "المكالمات"), value: t(`${sources.calls} ${sources.calls === 1 ? "call" : "calls"}`, `${sources.calls} مكالمة`) },
    { label: t("Total words", "إجمالي الكلمات"), value: t(`${sources.words.toLocaleString("en")} words`, `${sources.words.toLocaleString("en")} كلمة`) },
  ];

  return (
    <section aria-label={t("Run the analysis", "تشغيل التحليل")} className="flex flex-col gap-space-6">
      {/* What it would read on one side, running it on the other (Stitch c6). */}
      <div className="flex flex-wrap items-center justify-between gap-space-8 rounded-card border border-hairline bg-canvas p-space-8">
        <dl className="flex flex-wrap items-center gap-space-8">
          {figures.map((f) => (
            <div key={f.label}>
              <dt className="text-caption font-semibold text-text-faint">{f.label}</dt>
              <dd className="text-h3 font-semibold tabular-nums text-text">{f.value}</dd>
            </div>
          ))}
        </dl>
        {overview.configured && overview.canEdit && (
          <div className="flex flex-wrap items-center gap-space-3">
            <div className="w-44">
              <SelectInput
                aria-label={t("Write it in", "لغة التقرير")}
                value={language}
                onChange={(value) => setLanguage(value as "en" | "ar")}
                options={[
                  { value: "ar", label: t("Report in Arabic", "مخرجات بالعربية") },
                  { value: "en", label: t("Report in English", "مخرجات بالإنجليزية") },
                ]}
              />
            </div>
            <div className="flex flex-col items-center gap-space-1">
              <Button variant="primary" wide onClick={() => onRun(language)} disabled={running || nothing}>
                {t("Run analysis", "تشغيل التحليل")}
              </Button>
              {allowanceLine(quote, isAr) && <span className="text-caption font-semibold text-text-muted">{allowanceLine(quote, isAr)}</span>}
            </div>
          </div>
        )}
      </div>
      {!overview.configured && (
        <p className="text-caption text-text-muted">{t("The analysis isn't available right now. Try again later.", "التحليل غير متاح الآن. حاول مرة أخرى لاحقًا.")}</p>
      )}
      {sources.warnings.length > 0 && (
        <ul className="flex flex-col gap-space-1 rounded-card bg-warning-soft px-space-6 py-space-4 text-body text-warning">
          {sources.warnings.map((w) => (
            <li key={w}>{WARNING_META[w][isAr ? "ar" : "en"]}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
