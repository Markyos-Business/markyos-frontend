"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, formatDayMonth, Icon, Row, Section, useDialog, useToast } from "@/components/ui";
import { useApp, useAppActions } from "@/contexts/AppContext";
import { billingCopy, carriesAccountPlan, hasPlan, transferBlocked } from "@/features/billing";
import { ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { plural } from "@/lib/i18n/plural";
import type { Workspace } from "@/types";

/**
 * Deletes the brand for good. The server decides (only its owner, never while
 * a subscription can still charge); this says so before anyone types a name.
 */
export function DeleteBrandSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const { deleteBrand } = useAppActions();
  const { myWorkspaces } = useApp();
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const words = billingCopy(isAr);
  const lang = isAr ? "ar" : "en";

  async function cancelFirst() {
    const go = await confirm({ title: words.remove.title, body: words.remove.body(ws.name), confirmLabel: words.transfer.action, cancelLabel: words.transfer.close, isAr });
    if (go) router.push(`/w/${ws.slug}/settings?tab=billing&cancel=1`);
  }

  async function addBrandFirst() {
    const go = await confirm({ title: words.carries.title, body: words.remove.carriesBody(ws.name), confirmLabel: words.carries.action, cancelLabel: words.carries.close, isAr });
    if (go) router.push("/brands/new");
  }

  function consequences(): string[] {
    const people = ws.team.filter((m) => m.role !== "owner").length;
    const { billing } = ws;
    // An account's plan stays with the account; a brand's own ends with it.
    const until = hasPlan(billing) && billing.scope !== "account" ? billing.paidUntil ?? billing.currentPeriodEnd : undefined;
    return [
      t("Its strategy, guideline and moodboard are deleted", "تُحذف استراتيجيتها ودليلها ولوحة الإلهام"),
      t("Its uploaded files are erased, except any that another brand uses", "تُمحى ملفاتها المرفوعة، إلا ما تستخدمه علامة أخرى"),
      t("Its discovery forms, answers and analyses are deleted", "تُحذف نماذج الاكتشاف والإجابات والتحليلات"),
      t("Its guideline site and every shared link stop working", "يتوقف موقع دليلها وكل رابط شاركته منها"),
      ...(people
        ? [
            isAr
              ? plural("ar", people, { one: "يفقد شخص واحد الوصول إليها", two: "يفقد شخصان الوصول إليها", few: "يفقد {n} أشخاص الوصول إليها", many: "يفقد {n} شخصًا الوصول إليها", other: "يفقد {n} شخص الوصول إليها" })
              : plural("en", people, { one: "{n} person loses access to it", other: "{n} people lose access to it" }),
          ]
        : []),
      // A company's packs are its brand's; a builder's are the account's, and stay.
      ...(ws.ownerAccountType === "company"
        ? [t("Any AI pack uses left on it are lost", "تفقد أي استخدامات متبقية من باقات الذكاء الاصطناعي فيها")]
        : []),
      ...(until && until > Date.now()
        ? [t(`The time left on its plan, until ${formatDayMonth(new Date(until), lang, true)}, is lost`, `تفقد المدة المتبقية من خطتها حتى ${formatDayMonth(new Date(until), lang, true)}`)]
        : []),
    ];
  }

  async function remove() {
    if (transferBlocked(ws.billing)) return cancelFirst();
    // A free plan an admin gave waits for the next brand, so it never blocks.
    const another = myWorkspaces.some((w) => w.id !== ws.id && !w.isDemo && w.ownerAccountId === ws.ownerAccountId);
    if (carriesAccountPlan(ws.billing) && ws.billing.provider !== "comp" && !another) return addBrandFirst();
    const ok = await confirm({
      title: t(`Delete ${ws.name}?`, `حذف «\u2068${ws.name}\u2069»؟`),
      body: t("This can't be undone, and we can't bring the brand back.", "لا يمكن التراجع عن ذلك، ولا يمكننا استعادة العلامة."),
      consequences: consequences(),
      confirmPhrase: ws.name,
      confirmLabel: t("Delete the brand", "حذف العلامة"),
      tone: "danger",
      isAr,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await deleteBrand(ws.id);
      showToast(t(`${ws.name} was deleted.`, `حُذفت «\u2068${ws.name}\u2069».`), "success");
      router.replace("/brands");
    } catch (err) {
      setBusy(false);
      const code = err instanceof ApiError ? (err.data as { code?: string } | null)?.code : undefined;
      if (code === "subscription_active") return cancelFirst();
      if (code === "carries_account_plan") return addBrandFirst();
      showToast(errorText(err, lang, { en: "Couldn't delete the brand. Try again.", ar: "تعذّر حذف العلامة. حاول مرة أخرى." }), "danger");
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
