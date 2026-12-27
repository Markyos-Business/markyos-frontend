"use client";

import { Icon, SliderField } from "@/components/ui";
import type { TypeLabView as TypeLabViewProps } from "../hooks/use-type-lab-page";
import { LangPanel } from "./lang-panel";

/** The sandbox: the two specimens with their controls, then both side by side. */
export function TypeLabView({ isAr, fontCss, anyUploaded, latin, arabic }: TypeLabViewProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <div className="mk-column-wide flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto pb-24 pt-space-8">
      {/* Plain tag — a fully dynamic styled-jsx body compiles to nothing, so
          the sandbox was tuning the interface font while claiming to be
          tuning the brand's. See the same note in TypographyContent. */}
      <style>{fontCss}</style>
      <h2 className="sr-only">{t("Type lab", "مختبر الخطوط")}</h2>
      {/* Both scripts at once, with the two settings that matter most (Stitch c14).
          One size drives both: the Latin line keeps the comp's 22-to-28 step under the Arabic. */}
      <section className="flex shrink-0 flex-col gap-space-8 rounded-card border border-hairline bg-surface-0 p-space-8 sm:p-space-10">
        <div className="flex flex-wrap items-center justify-between gap-space-6 border-b border-hairline pb-space-6">
          <h3 className="text-h5 font-semibold">{t("Live type preview", "معاينة حية للخطوط")}</h3>
          <div className="flex flex-wrap items-center gap-space-8">
            <SliderField inline label={t("Size", "الحجم")} value={arabic.size} min={16} max={48} valueText={`${arabic.size}px`} onChange={(v) => { arabic.onSize(v); latin.onSize(Math.max(16, Math.round((v * 22) / 28))); }} />
            <SliderField inline label={t("Line spacing", "تباعد الأسطر")} value={arabic.leading} min={1} max={2} step={0.05} valueText={arabic.leading.toFixed(2).replace(/0$/, "")} onChange={(v) => { arabic.onLeading(v); latin.onLeading(v); }} />
          </div>
        </div>
        {[arabic, latin].map((line) => (
          <p
            key={line.dir}
            dir={line.dir}
            className={`text-pretty ${line.dir === "rtl" ? "text-text" : "text-text-muted"}`}
            // The specimen's own settings: live values, so inline.
            style={{ fontFamily: line.fontVar, fontSize: line.size, lineHeight: line.leading, fontWeight: line.weight, letterSpacing: "tracking" in line ? `${line.tracking}em` : undefined }}
          >
            {line.text || t("Type something below.", "اكتب شيئًا أدناه.")}
          </p>
        ))}
      </section>

      {!anyUploaded && (
        <div className="flex shrink-0 items-start gap-space-4 rounded-card border border-hairline bg-canvas px-space-6 py-space-5 text-caption text-text-muted">
          <Icon name="info-circle" size={15} className="mt-px shrink-0 text-warning" />
          <span>
            {t(
              "No brand font file is applied yet, so this is previewing the interface font. Upload a .woff2 on the Typography tab: these numbers only transfer if they were measured on the real face.",
              "لم يُطبَّق ملف خط للعلامة بعد، لذلك تعرض المعاينة خط الواجهة. ارفع ملف ‎.woff2 من تبويب الخطوط، فهذه القيم لا تصح إلا إذا قيست على الخط الحقيقي."
            )}
          </span>
        </div>
      )}

      <div className="grid shrink-0 grid-cols-1 gap-space-6 lg:grid-cols-2">
        <LangPanel {...arabic} />
        <LangPanel {...latin} />
      </div>
    </div>
  );
}
