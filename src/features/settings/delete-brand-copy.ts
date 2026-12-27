import { formatDayMonth } from "@/components/ui";
import { plural } from "@/lib/i18n/plural";
import type { Workspace } from "@/types";
import type { DeleteBlocker } from "./api/deletion.api";

type Block = { title: string; body: string; action: string; href: string };

/** What to do before the brand can be deleted, and where. */
export function deleteBlock(blocker: DeleteBlocker, ws: Pick<Workspace, "name" | "slug">, isAr: boolean): Block {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const name = isAr ? `«\u2068${ws.name}\u2069»` : ws.name;
  const billing = `/w/${ws.slug}/settings?tab=billing`;
  const openBilling = t("Open billing", "فتح الفوترة");
  switch (blocker) {
    case "cancel_plan":
      return {
        title: t("Cancel the subscription first", "ألغِ الاشتراك أولًا"),
        body: t(`${name} has a subscription that can still charge, so it can't be deleted yet. Cancel it, then delete the brand.`, `لدى ${name} اشتراك قد يُحصِّل مبالغ، فلا يمكن حذفها الآن. ألغِه، ثم احذف العلامة.`),
        action: t("Cancel the subscription", "إلغاء الاشتراك"),
        href: `${billing}&cancel=1`,
      };
    case "cancel_addon":
      return {
        title: t("Cancel the add-on first", "ألغِ الإضافة أولًا"),
        body: t(`${name} has an add-on that can still charge. Cancel it under Add-ons in Billing, then delete the brand.`, `لدى ${name} إضافة قد تُحصِّل مبالغ. ألغِها من قسم الإضافات في الفوترة، ثم احذف العلامة.`),
        action: openBilling,
        href: billing,
      };
    case "add_brand":
      return {
        title: t("Add another brand first", "أضف علامة أخرى أولًا"),
        body: t(`${name} carries your account's plan and is your only brand, so the plan has nowhere to move. Add another brand, then delete this one.`, `تحمل ${name} خطة حسابك وهي علامتك الوحيدة، فلا مكان تنتقل إليه الخطة. أضف علامة أخرى، ثم احذف هذه العلامة.`),
        action: t("Add a brand", "إضافة علامة"),
        href: "/brands/new",
      };
    case "paid_time":
      return {
        title: t("Your plan still has paid time", "ما زالت في خطتك مدة مدفوعة"),
        body: t(`${name} carries your account's plan and is your only brand. You can delete it once the paid time ends.`, `تحمل ${name} خطة حسابك وهي علامتك الوحيدة. يمكنك حذفها بعد انتهاء المدة المدفوعة.`),
        action: openBilling,
        href: billing,
      };
    case "stopping":
      return {
        title: t("PayPal is still stopping a subscription", "ما زال PayPal يوقف اشتراكًا"),
        body: t(`A subscription on ${name} is being cancelled at PayPal. There's nothing for you to do: try again in a few minutes, and contact us if it's still blocked tomorrow.`, `يجري إلغاء اشتراك على ${name} في PayPal. لا يلزمك فعل شيء: حاول مرة أخرى بعد دقائق، وتواصل معنا إن بقي الحذف متوقفًا غدًا.`),
        action: openBilling,
        href: billing,
      };
    case "contact":
      return {
        title: t("Contact us to end this subscription", "تواصل معنا لإنهاء هذا الاشتراك"),
        body: t(`${name} has an older subscription that can't be cancelled here. Contact us and we'll end it, then you can delete the brand.`, `لدى ${name} اشتراك قديم لا يمكن إلغاؤه من هنا. تواصل معنا لننهيه، ثم يمكنك حذف العلامة.`),
        action: openBilling,
        href: billing,
      };
  }
}

/** What goes with the brand, for the owner to read before typing its name. */
export function deleteConsequences(ws: Pick<Workspace, "team" | "billing" | "ownerAccountType">, isAr: boolean, now: number): string[] {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const { billing } = ws;
  const people = ws.team.filter((m) => m.role !== "owner").length;
  const lines = [
    t("Its strategy, guideline, moodboard and drafts are deleted", "تُحذف استراتيجيتها ودليلها ولوحة الإلهام ومسوداتها"),
    t("Its questionnaires, answers, call notes and analyses are deleted", "تُحذف استبياناتها وإجاباتها وملاحظات المكالمات والتحليلات"),
    t("Its uploaded files are erased, except any that another brand uses", "تُمحى ملفاتها المرفوعة، إلا ما تستخدمه علامة أخرى"),
    t("Its guideline site and every shared link stop working", "يتوقف موقع دليلها وكل رابط شاركته منها"),
  ];
  if (people)
    lines.push(
      isAr
        ? plural("ar", people, { one: "يفقد شخص واحد الوصول إليها", two: "يفقد شخصان الوصول إليها", few: "يفقد {n} أشخاص الوصول إليها", many: "يفقد {n} شخصًا الوصول إليها", other: "يفقد {n} شخص الوصول إليها" })
        : plural("en", people, { one: "{n} person loses access to it", other: "{n} people lose access to it" })
    );
  // A company's packs are its brand's; a builder's are the account's, and stay.
  if (ws.ownerAccountType === "company") lines.push(t("Any AI pack uses left on it are lost", "تفقد أي استخدامات متبقية من حزم الذكاء الاصطناعي فيها"));
  // An account's plan stays with the account, on this brand or covering it; a brand's own ends with it.
  const own = billing.plan !== "free" && billing.plan !== "trial" && billing.scope !== "account" && !billing.coveredBy;
  const until = own ? billing.paidUntil ?? billing.currentPeriodEnd : undefined;
  if (until && until > now) {
    const date = formatDayMonth(new Date(until), isAr ? "ar" : "en", true);
    lines.push(t(`The time left on its plan, until ${date}, is lost`, `تفقد المدة المتبقية من خطتها حتى ${date}`));
  }
  return lines;
}
