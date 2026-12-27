"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Icon, Row, Section, useDialog, useToast } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";

/** The way out of the demo brand: delete it, with whatever was tried in it. */
export function DeleteDemoSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const { deleteBrand } = useAppActions();
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const t = (en: string, ar: string) => (isAr ? ar : en);

  async function remove() {
    const ok = await confirm({
      title: t(`Delete the demo ${ws.name}?`, `حذف «${ws.name}» التجريبية؟`),
      body: t(
        "Everything you tried in it goes, and it can't be undone. You can open a fresh example later, but the AI tries you've used stay used.",
        "يُحذف كل ما جرّبته فيها، ولا يمكن التراجع عن ذلك. يمكنك فتح مثال جديد لاحقاً، لكن محاولات الذكاء الاصطناعي المستخدمة لا تعود."
      ),
      confirmLabel: t("Delete the demo", "حذف التجربة"),
      tone: "danger",
      isAr,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await deleteBrand(ws.id);
      showToast(t("Demo deleted.", "حُذفت التجربة."), "success");
      router.replace("/brands");
    } catch (err) {
      setBusy(false);
      showToast(errorText(err, isAr ? "ar" : "en", { en: "Couldn't delete the demo. Try again.", ar: "تعذّر حذف التجربة. حاول مرة أخرى." }), "danger");
    }
  }

  return (
    <Section title={t("Delete the demo", "حذف التجربة")} icon="trash">
      <Row
        label={t("Done looking around?", "انتهيت من الاستكشاف؟")}
        hint={t("Removes this demo from your brands. Your own work isn't touched.", "يزيل هذه التجربة من علاماتك، ولا يمس عملك.")}
        right={
          <Button variant="danger" size="sm" icon={<Icon name="trash" size={16} />} loading={busy} onClick={() => void remove()}>
            {t("Delete the demo", "حذف التجربة")}
          </Button>
        }
      />
    </Section>
  );
}
