import type { ReactNode } from "react";
import { Button, Icon, Section } from "@/components/ui";
import type { Workspace } from "@/types";

/** Guideline site design lives in the Guidelines editor; this points there, with the badge switch above the button (Stitch c26). */
export function GuidelineDesignSection({ ws, isAr, children }: { ws: Workspace; isAr: boolean; children?: ReactNode }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <Section
      title={t("Guideline site design", "تصميم موقع الدليل")}
      hint={t("Change the published sections, colours and fonts in the guideline site editor.", "عدّل تخطيط الأقسام والألوان والخطوط المنشورة عبر محرر موقع الدليل.")}
    >
      <div className="mt-auto flex flex-col gap-space-4">
        {children}
        <Button variant="secondary" size="lg" block href={`/w/${ws.slug}/builder`} icon={<Icon name="web" size={16} />}>
          {t("Open the guideline site editor", "فتح محرر موقع الدليل")}
        </Button>
      </div>
    </Section>
  );
}
