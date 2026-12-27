"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Icon, Row, Section, useDialog, useToast } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import type { Workspace } from "@/types";
import { getDeleteBlocker, type DeleteBlocker } from "../../api/deletion.api";
import { deleteBlock, deleteConsequences } from "../../delete-brand-copy";

/**
 * Deletes the brand for good. The server says what stands in the way, if
 * anything, before the owner is asked to type the brand's name, and decides
 * again on the delete itself.
 */
export function DeleteBrandSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const { deleteBrand } = useAppActions();
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const t = (en: string, ar: string) => (isAr ? ar : en);

  async function explain(blocker: DeleteBlocker) {
    const block = deleteBlock(blocker, ws, isAr);
    const go = await confirm({ title: block.title, body: block.body, confirmLabel: block.action, cancelLabel: t("Close", "إغلاق"), isAr });
    if (go) router.push(block.href);
  }

  async function remove() {
    setBusy(true);
    try {
      const blocker = await getDeleteBlocker(ws.id);
      if (blocker) {
        setBusy(false);
        return await explain(blocker);
      }
      const ok = await confirm({
        title: t(`Delete ${ws.name}?`, `حذف «\u2068${ws.name}\u2069»؟`),
        body: t("This can't be undone, and we can't bring the brand back.", "لا يمكن التراجع عن ذلك، ولا يمكننا استعادة العلامة."),
        consequences: deleteConsequences(ws, isAr, Date.now()),
        confirmPhrase: ws.name,
        confirmLabel: t("Delete the brand", "حذف العلامة"),
        tone: "danger",
        isAr,
      });
      if (!ok) return setBusy(false);
      await deleteBrand(ws.id);
      showToast(t(`${ws.name} was deleted.`, `حُذفت «\u2068${ws.name}\u2069».`), "success");
      router.replace("/brands");
    } catch (err) {
      setBusy(false);
      // Something changed while they were confirming.
      const blocker = err instanceof ApiError ? (err.data as { blocker?: DeleteBlocker } | null)?.blocker : undefined;
      if (blocker) return explain(blocker);
      showToast(errorText(err, isAr ? "ar" : "en", { en: "Couldn't delete the brand. Try again.", ar: "تعذّر حذف العلامة. حاول مرة أخرى." }), "danger");
    }
  }

  return (
    <Section title={t("Delete this brand", "حذف هذه العلامة")} icon="trash">
      <Row
        label={t("Delete it for good", "حذفها نهائيًا")}
        hint={t("Removes the brand and everything in it, for you and everyone on it.", "يزيل العلامة وكل ما فيها، لك ولكل من يعمل عليها.")}
        right={
          <Button variant="danger" size="sm" icon={<Icon name="trash" size={16} />} loading={busy} onClick={() => void remove()}>
            {t("Delete the brand", "حذف العلامة")}
          </Button>
        }
      />
    </Section>
  );
}
