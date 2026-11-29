"use client";

import { Button } from "@/components/ui";
import type { Template } from "../constants";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";

/** One template: its palette, what it's for, its type pairing, and the way to start from it. */
export function TemplateCard({ template: t, onApply }: { template: Template; onApply: (t: Template) => void }) {
  const { isAr } = useInterfaceLang();
  const name = isAr ? t.arName : t.name;
  return (
    <div className="flex flex-col overflow-hidden rounded-card bg-surface-1">
      <div className="grid grid-cols-4">
        {t.colors.map((c) => (
          // The template's own palette: content, so the hex is data.
          <div key={c.name} className="h-[64px]" style={{ background: c.hex }} title={c.name} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <h2 className="font-display text-[16px] font-semibold">{name}</h2>
        <p className="flex-1 text-[13px] text-text-muted">{isAr ? t.arTagline : t.tagline}</p>
        <div dir="ltr" className="flex gap-ctl-row text-caption text-text-faint">
          <span className="rounded-lg bg-surface-2 px-2 py-1">{t.latinFamily}</span>
          <span className="rounded-lg bg-surface-2 px-2 py-1">{t.arabicFamily}</span>
        </div>
        {/* Named for the template it starts: four buttons all reading "Use
            this template" are four identical choices to a screen reader. */}
        <Button variant="primary" size="sm" block onClick={() => onApply(t)} aria-label={isAr ? `استخدم قالب \u2068${name}\u2069` : `Use the ${name} template`} className="mt-1">
          {isAr ? "استخدم هذا القالب" : "Use this template"}
        </Button>
      </div>
    </div>
  );
}
