"use client";

import { Button, Icon, SegmentedToggle } from "@/components/ui";

type BuilderActionsProps = { draft: boolean; previewing: boolean; onPreview: (on: boolean) => void; sendHref: string; isAr: boolean };

/** The editor's top bar (Stitch b8): the questions or the client's view of them, then sending. */
export function BuilderActions({ draft, previewing, onPreview, sendHref, isAr }: BuilderActionsProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <>
      <SegmentedToggle
        label={t("View", "العرض")}
        off={{ label: t("Edit questions", "تعديل الأسئلة") }}
        on={{ label: t("Client preview", "معاينة العميل") }}
        value={previewing}
        onChange={onPreview}
      />
      <Button variant="primary" size="sm" href={sendHref} icon={<Icon name="send" size={16} />}>
        {draft ? t("Send to client", "إرسال للعميل") : t("Theme and link", "التصميم والرابط")}
      </Button>
    </>
  );
}
