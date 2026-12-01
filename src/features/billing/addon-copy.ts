import { plural } from "@/lib/i18n/plural";
import type { AddOnKind } from "./types";

/*
 * Add-on words (pricing v5.2), both languages. Amounts arrive formatted
 * ("USD 8"); every number is the server's.
 */
type AddOnCopy = {
  title: string;
  description: string;
  names: Record<AddOnKind, string>;
  /** What one unit adds. */
  each: Record<AddOnKind, (adds: number) => string>;
  unitPrice: (amount: string) => string;
  /** How many count now: "2 units, 10 more brands". */
  counting: (kind: AddOnKind, units: number, adds: number) => string;
  none: string;
  pending: (units: number) => string;
  /** Units approved but not paid yet: they count from the next payment. */
  unpaid: (units: number) => string;
  withPlan: string;
  cancelledUntil: (date: string | null) => string;
  nextCharge: (date: string) => string;
  needsPlan: string;
  notOnSale: string;
  add: string;
  change: string;
  cancel: string;
  units: string;
  total: (amount: string) => string;
  addTitle: (name: string) => string;
  changeTitle: (name: string) => string;
  changeBody: string;
  save: string;
  close: string;
  approveTitle: string;
  approveBody: string;
  approve: string;
  confirming: string;
  added: string;
  slow: string;
  changed: string;
  refused: string;
  failed: string;
  cancelAsk: (name: string) => string;
  cancelAskBody: (date: string | null) => string;
  keep: string;
  cancelled: string;
};

const en: AddOnCopy = {
  title: "Add-ons",
  description: "Extra room on your plan, billed monthly by the unit through PayPal.",
  names: { brands: "Extra brands", seats: "Extra seats", editors: "Extra editors" },
  each: {
    brands: (n) => `+${n} brands a unit, across your account`,
    seats: (n) => `+${plural("en", n, { one: "{n} person", other: "{n} people" })} a unit, across your brands`,
    editors: (n) => `+${plural("en", n, { one: "{n} editor", other: "{n} editors" })} a unit, on this brand`,
  },
  unitPrice: (a) => `${a} a month a unit`,
  counting: (kind, u, adds) => {
    const room = u * adds;
    const what = kind === "brands" ? plural("en", room, { one: "{n} more brand", other: "{n} more brands" }) : kind === "seats" ? plural("en", room, { one: "{n} more seat", other: "{n} more seats" }) : plural("en", room, { one: "{n} more editor", other: "{n} more editors" });
    return `${plural("en", u, { one: "{n} unit", other: "{n} units" })}: ${what}`;
  },
  none: "Not added",
  pending: (u) => `Waiting for PayPal: ${plural("en", u, { one: "{n} unit", other: "{n} units" })} once approved.`,
  unpaid: (u) => `${plural("en", u, { one: "{n} more unit counts", other: "{n} more units count" })} from the next payment.`,
  withPlan: "Your add-ons are cancelled with it. Their units never last longer than the plan.",
  cancelledUntil: (d) => (d ? `Cancelled. The units last until ${d}.` : "Cancelled. The units last to the end of the month paid for."),
  nextCharge: (d) => `Next charge ${d}`,
  needsPlan: "Add-ons need an active paid plan.",
  notOnSale: "Not on sale yet.",
  add: "Add",
  change: "Change",
  cancel: "Cancel add-on",
  units: "Units",
  total: (a) => `${a} a month`,
  addTitle: (n) => `Add ${n.toLowerCase()}`,
  changeTitle: (n) => `Change ${n.toLowerCase()}`,
  changeBody: "Fewer units apply at once. More are billed from the next payment and count once it goes through.",
  save: "Save",
  close: "Close",
  approveTitle: "Approve at PayPal",
  approveBody: "PayPal asks you to approve the new amount. The units count once you have.",
  approve: "Approve at PayPal",
  confirming: "Confirming with PayPal…",
  added: "Added. The units count now.",
  slow: "PayPal is still confirming. This page updates once it has.",
  changed: "Saved.",
  refused: "PayPal's subscription didn't match what we sell, so it was cancelled. Nothing more will be charged.",
  failed: "PayPal couldn't finish this. Try again.",
  cancelAsk: (n) => `Cancel ${n.toLowerCase()}?`,
  cancelAskBody: (d) => (d ? `The units last until ${d}, then your limits go back to your plan's.` : "The units last to the end of the month paid for, then your limits go back to your plan's."),
  keep: "Keep add-on",
  cancelled: "Add-on cancelled.",
};

const ar: AddOnCopy = {
  title: "الإضافات",
  description: "مساحة إضافية على خطتك، تُدفع شهريًا بالوحدة عبر PayPal.",
  names: { brands: "علامات إضافية", seats: "مقاعد إضافية", editors: "محرّرون إضافيون" },
  each: {
    brands: (n) => `+${n} علامات لكل وحدة، في حسابك كله`,
    seats: (n) => `+${plural("ar", n, { one: "شخص واحد", two: "شخصان", few: "{n} أشخاص", other: "{n} شخص" })} لكل وحدة، في كل علاماتك`,
    editors: (n) => `+${plural("ar", n, { one: "محرّر واحد", two: "محرّران", few: "{n} محرّرين", other: "{n} محرّر" })} لكل وحدة، في هذه العلامة`,
  },
  unitPrice: (a) => `${a} شهريًا للوحدة`,
  counting: (kind, u, adds) => {
    const room = u * adds;
    const what =
      kind === "brands"
        ? plural("ar", room, { one: "علامة إضافية واحدة", two: "علامتان إضافيتان", few: "{n} علامات إضافية", other: "{n} علامة إضافية" })
        : kind === "seats"
          ? plural("ar", room, { one: "مقعد إضافي واحد", two: "مقعدان إضافيان", few: "{n} مقاعد إضافية", other: "{n} مقعدًا إضافيًا" })
          : plural("ar", room, { one: "محرّر إضافي واحد", two: "محرّران إضافيان", few: "{n} محرّرين إضافيين", other: "{n} محرّرًا إضافيًا" });
    return `${plural("ar", u, { one: "وحدة واحدة", two: "وحدتان", few: "{n} وحدات", other: "{n} وحدة" })}: ${what}`;
  },
  none: "غير مضافة",
  pending: (u) => `بانتظار PayPal: ${plural("ar", u, { one: "وحدة واحدة", two: "وحدتان", few: "{n} وحدات", other: "{n} وحدة" })} بعد الموافقة.`,
  unpaid: (u) => `${plural("ar", u, { one: "وحدة إضافية واحدة تُحتسب", two: "وحدتان إضافيتان تُحتسبان", few: "{n} وحدات إضافية تُحتسب", other: "{n} وحدة إضافية تُحتسب" })} من الدفعة التالية.`,
  withPlan: "تُلغى إضافاتك معها، ولا تبقى وحداتها بعد انتهاء الخطة.",
  cancelledUntil: (d) => (d ? `أُلغيت. تبقى الوحدات حتى ${d}.` : "أُلغيت. تبقى الوحدات حتى نهاية الشهر المدفوع."),
  nextCharge: (d) => `الدفعة التالية ${d}`,
  needsPlan: "تحتاج الإضافات إلى خطة مدفوعة نشطة.",
  notOnSale: "غير متاحة للبيع بعد.",
  add: "إضافة",
  change: "تغيير",
  cancel: "إلغاء الإضافة",
  units: "الوحدات",
  total: (a) => `${a} شهريًا`,
  addTitle: (n) => `إضافة ${n}`,
  changeTitle: (n) => `تغيير ${n}`,
  changeBody: "تُطبَّق الوحدات الأقل فورًا. أما الوحدات الإضافية فتُحصَّل من الدفعة التالية وتُحتسب بعد إتمامها.",
  save: "حفظ",
  close: "إغلاق",
  approveTitle: "الموافقة في PayPal",
  approveBody: "يطلب PayPal موافقتك على المبلغ الجديد. تُحتسب الوحدات بعد موافقتك.",
  approve: "الموافقة في PayPal",
  confirming: "جارٍ التأكيد مع PayPal…",
  added: "أُضيفت. تُحتسب الوحدات الآن.",
  slow: "ما زال PayPal يؤكد. تتحدّث هذه الصفحة بعد التأكيد.",
  changed: "حُفظ.",
  refused: "لم يطابق اشتراك PayPal ما نبيعه، فأُلغي. لن يُحصَّل أي مبلغ آخر.",
  failed: "تعذّر على PayPal إتمام ذلك. حاول مرة أخرى.",
  cancelAsk: (n) => `إلغاء ${n}؟`,
  cancelAskBody: (d) => (d ? `تبقى الوحدات حتى ${d}، ثم تعود حدودك إلى حدود خطتك.` : "تبقى الوحدات حتى نهاية الشهر المدفوع، ثم تعود حدودك إلى حدود خطتك."),
  keep: "إبقاء الإضافة",
  cancelled: "أُلغيت الإضافة.",
};

export const addOnCopy = (isAr: boolean): AddOnCopy => (isAr ? ar : en);
export type { AddOnCopy };
